package docker

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/docker/docker/api/types"
	"github.com/docker/docker/api/types/filters"
	"github.com/docker/docker/api/types/swarm"
	units "github.com/docker/go-units"
)

const stackLabel = "com.docker.stack.namespace"

// Erros de autorizacao/validacao mapeados para HTTP na camada de API.
var (
	ErrNotManaged  = errors.New("service fora da whitelist do sentinel")
	ErrMinReplicas = errors.New("minimo de 1 replica (evita derrubar o service)")
)

// List retorna apenas os services gerenciados (whitelist), com replicas, limites
// e contagem de tasks rodando. (Uso ao vivo fica no endpoint de containers.)
func (s *Service) List(ctx context.Context) ([]ServiceView, error) {
	managed, err := s.managedServices(ctx)
	if err != nil {
		return nil, err
	}

	running := map[string]int{}
	if tasks, terr := s.runningTasks(ctx); terr == nil {
		for _, t := range tasks {
			if _, ok := managed[t.ServiceID]; ok {
				running[t.ServiceID]++
			}
		}
	}

	views := make([]ServiceView, 0, len(managed))
	for id, svc := range managed {
		views = append(views, toView(svc, running[id]))
	}
	sort.Slice(views, func(i, j int) bool { return views[i].Name < views[j].Name })
	return views, nil
}

// ListContainers retorna o uso ao vivo de CPU/RAM por container (replica) dos
// services gerenciados.
func (s *Service) ListContainers(ctx context.Context) ([]ContainerStat, error) {
	managed, err := s.managedServices(ctx)
	if err != nil {
		return nil, err
	}
	tasks, err := s.runningTasks(ctx)
	if err != nil {
		return nil, err
	}

	type entry struct {
		svcID string
		cid   string
		slot  int
	}
	var entries []entry
	var cids []string
	for _, t := range tasks {
		if _, ok := managed[t.ServiceID]; !ok {
			continue
		}
		cs := t.Status.ContainerStatus
		if cs == nil || cs.ContainerID == "" {
			continue
		}
		entries = append(entries, entry{svcID: t.ServiceID, cid: cs.ContainerID, slot: t.Slot})
		cids = append(cids, cs.ContainerID)
	}

	stats := s.statsForContainers(ctx, cids)

	out := make([]ContainerStat, 0, len(entries))
	for _, e := range entries {
		svc := managed[e.svcID]
		short := shortName(svc.Spec.Name, svc.Spec.Labels[stackLabel])
		cpus, memLimit := limitsOf(svc)
		st := stats[e.cid]
		out = append(out, ContainerStat{
			Service:       svc.Spec.Name,
			ShortService:  short,
			Replica:       e.slot,
			Label:         fmt.Sprintf("%s.%d", short, e.slot),
			ContainerID:   shortID(e.cid),
			CPUPercent:    st.cpuPercent,
			CPUsLimit:     cpus,
			MemBytes:      st.memBytes,
			MemLimitBytes: memLimit,
		})
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].ShortService != out[j].ShortService {
			return out[i].ShortService < out[j].ShortService
		}
		return out[i].Replica < out[j].Replica
	})
	return out, nil
}

// managedServices lista os services e devolve so os da whitelist, indexados por ID.
func (s *Service) managedServices(ctx context.Context) (map[string]swarm.Service, error) {
	services, err := s.cli.ServiceList(ctx, types.ServiceListOptions{})
	if err != nil {
		return nil, err
	}
	managed := make(map[string]swarm.Service)
	for _, svc := range services {
		if s.isManaged(svc) {
			managed[svc.ID] = svc
		}
	}
	return managed, nil
}

func (s *Service) runningTasks(ctx context.Context) ([]swarm.Task, error) {
	f := filters.NewArgs()
	f.Add("desired-state", "running")
	tasks, err := s.cli.TaskList(ctx, types.TaskListOptions{Filters: f})
	if err != nil {
		return nil, err
	}
	out := tasks[:0]
	for _, t := range tasks {
		if t.Status.State == swarm.TaskStateRunning {
			out = append(out, t)
		}
	}
	return out, nil
}

func toView(svc swarm.Service, running int) ServiceView {
	v := ServiceView{
		ID:           svc.ID,
		Name:         svc.Spec.Name,
		Image:        shortImage(svc.Spec.TaskTemplate.ContainerSpec.Image),
		Stack:        svc.Spec.Labels[stackLabel],
		RunningTasks: running,
	}
	switch {
	case svc.Spec.Mode.Replicated != nil:
		v.Mode = "replicated"
		v.Replicas = svc.Spec.Mode.Replicated.Replicas
	case svc.Spec.Mode.Global != nil:
		v.Mode = "global"
	}
	cpus, memLimit := limitsOf(svc)
	v.CPUs = cpus
	v.MemoryMB = memLimit / (1 << 20)
	if !svc.UpdatedAt.IsZero() {
		v.UpdatedAt = svc.UpdatedAt.UTC().Format(time.RFC3339)
	}
	return v
}

// Scale ajusta o numero de replicas. Minimo 1 (nunca derruba para 0).
func (s *Service) Scale(ctx context.Context, name string, replicas uint64) error {
	svc, _, err := s.cli.ServiceInspectWithRaw(ctx, name, types.ServiceInspectOptions{})
	if err != nil {
		return err
	}
	if !s.isManaged(svc) {
		return ErrNotManaged
	}
	if replicas < 1 {
		return ErrMinReplicas
	}
	spec := svc.Spec
	if spec.Mode.Replicated == nil {
		return fmt.Errorf("service %q nao e replicado (nao da pra escalar)", name)
	}
	spec.Mode.Replicated.Replicas = &replicas
	_, err = s.cli.ServiceUpdate(ctx, svc.ID, svc.Version, spec, types.ServiceUpdateOptions{})
	return err
}

// UpdateResources ajusta os limites de CPU/memoria. Campos vazios sao mantidos.
// cpus: ex. "0.5"; memory: ex. "256M" / "2G".
func (s *Service) UpdateResources(ctx context.Context, name, cpus, memory string) error {
	svc, _, err := s.cli.ServiceInspectWithRaw(ctx, name, types.ServiceInspectOptions{})
	if err != nil {
		return err
	}
	if !s.isManaged(svc) {
		return ErrNotManaged
	}
	spec := svc.Spec
	if spec.TaskTemplate.Resources == nil {
		spec.TaskTemplate.Resources = &swarm.ResourceRequirements{}
	}
	limits := &swarm.Limit{}
	if spec.TaskTemplate.Resources.Limits != nil {
		*limits = *spec.TaskTemplate.Resources.Limits
	}
	if c := strings.TrimSpace(cpus); c != "" {
		val, perr := strconv.ParseFloat(c, 64)
		if perr != nil || val < 0 {
			return fmt.Errorf("cpus invalido: %q", cpus)
		}
		limits.NanoCPUs = int64(val * 1e9)
	}
	if m := strings.TrimSpace(memory); m != "" {
		bytes, merr := units.RAMInBytes(m)
		if merr != nil || bytes < 0 {
			return fmt.Errorf("memory invalido: %q", memory)
		}
		limits.MemoryBytes = bytes
	}
	spec.TaskTemplate.Resources.Limits = limits
	_, err = s.cli.ServiceUpdate(ctx, svc.ID, svc.Version, spec, types.ServiceUpdateOptions{})
	return err
}

// Restart forca um redeploy (rolling) do service incrementando ForceUpdate.
func (s *Service) Restart(ctx context.Context, name string) error {
	svc, _, err := s.cli.ServiceInspectWithRaw(ctx, name, types.ServiceInspectOptions{})
	if err != nil {
		return err
	}
	if !s.isManaged(svc) {
		return ErrNotManaged
	}
	spec := svc.Spec
	spec.TaskTemplate.ForceUpdate++
	_, err = s.cli.ServiceUpdate(ctx, svc.ID, svc.Version, spec, types.ServiceUpdateOptions{})
	return err
}

// isManaged decide se o service esta na whitelist (match no nome curto).
func (s *Service) isManaged(svc swarm.Service) bool {
	short := shortName(svc.Spec.Name, svc.Spec.Labels[stackLabel])
	for _, p := range s.managed {
		if strings.HasSuffix(p, "*") {
			if strings.HasPrefix(short, strings.TrimSuffix(p, "*")) {
				return true
			}
		} else if short == p {
			return true
		}
	}
	return false
}

func limitsOf(svc swarm.Service) (cpus float64, memBytes int64) {
	if r := svc.Spec.TaskTemplate.Resources; r != nil && r.Limits != nil {
		cpus = float64(r.Limits.NanoCPUs) / 1e9
		memBytes = r.Limits.MemoryBytes
	}
	return
}

func shortName(fullName, stack string) string {
	if stack != "" {
		return strings.TrimPrefix(fullName, stack+"_")
	}
	return fullName
}

func shortID(id string) string {
	if len(id) > 12 {
		return id[:12]
	}
	return id
}

func shortImage(img string) string {
	if i := strings.Index(img, "@"); i != -1 {
		return img[:i]
	}
	return img
}
