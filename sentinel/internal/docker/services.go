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

// List retorna apenas os services gerenciados (whitelist), com replicas, limites,
// tasks rodando e uso ao vivo de CPU/RAM.
func (s *Service) List(ctx context.Context) ([]ServiceView, error) {
	services, err := s.cli.ServiceList(ctx, types.ServiceListOptions{})
	if err != nil {
		return nil, err
	}

	// filtra para os gerenciados e indexa por ID
	managed := make(map[string]swarm.Service)
	for _, svc := range services {
		if s.isManaged(svc) {
			managed[svc.ID] = svc
		}
	}

	// tasks rodando -> contagem + container IDs por service (so dos gerenciados)
	running := map[string]int{}
	svcContainers := map[string][]string{}
	f := filters.NewArgs()
	f.Add("desired-state", "running")
	tasks, terr := s.cli.TaskList(ctx, types.TaskListOptions{Filters: f})
	if terr == nil {
		for _, t := range tasks {
			if _, ok := managed[t.ServiceID]; !ok {
				continue
			}
			if t.Status.State != swarm.TaskStateRunning {
				continue
			}
			running[t.ServiceID]++
			if cs := t.Status.ContainerStatus; cs != nil && cs.ContainerID != "" {
				svcContainers[t.ServiceID] = append(svcContainers[t.ServiceID], cs.ContainerID)
			}
		}
	}

	stats := s.collectStats(ctx, svcContainers)

	views := make([]ServiceView, 0, len(managed))
	for id, svc := range managed {
		v := toView(svc, running[id])
		if st, ok := stats[id]; ok {
			v.CPUPercent = st.cpuPercent
			v.MemBytes = st.memBytes
		}
		views = append(views, v)
	}
	sort.Slice(views, func(i, j int) bool { return views[i].Name < views[j].Name })
	return views, nil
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
	if r := svc.Spec.TaskTemplate.Resources; r != nil && r.Limits != nil {
		v.CPUs = float64(r.Limits.NanoCPUs) / 1e9
		v.MemoryMB = r.Limits.MemoryBytes / (1 << 20)
	}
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

// isManaged decide se o service esta na whitelist (match no nome curto, sem o
// prefixo do stack). Padrao terminado em "*" e prefixo; senao match exato.
func (s *Service) isManaged(svc swarm.Service) bool {
	stack := svc.Spec.Labels[stackLabel]
	short := svc.Spec.Name
	if stack != "" {
		short = strings.TrimPrefix(short, stack+"_")
	}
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

func shortImage(img string) string {
	if i := strings.Index(img, "@"); i != -1 {
		return img[:i]
	}
	return img
}
