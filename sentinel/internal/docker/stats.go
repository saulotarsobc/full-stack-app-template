package docker

import (
	"context"
	"encoding/json"
	"sync"

	"github.com/docker/docker/api/types/container"
)

// cpuSample guarda os contadores cumulativos de CPU de um container.
type cpuSample struct {
	total  uint64
	system uint64
}

type rawStat struct {
	total    uint64
	system   uint64
	online   uint64
	memBytes int64
}

type liveStat struct {
	cpuPercent float64
	memBytes   int64
}

// statsForContainers le os stats (one-shot) de cada container em paralelo e
// retorna o uso por container. O %CPU vem do delta contra a amostra anterior
// (cacheada), no estilo `docker stats` — primeiro poll de um container retorna
// 0% (sem baseline).
func (s *Service) statsForContainers(ctx context.Context, cids []string) map[string]liveStat {
	type item struct {
		cid string
		raw rawStat
		ok  bool
	}

	var wg sync.WaitGroup
	ch := make(chan item)
	for _, cid := range cids {
		wg.Add(1)
		go func(cid string) {
			defer wg.Done()
			raw, ok := s.readOne(ctx, cid)
			ch <- item{cid: cid, raw: raw, ok: ok}
		}(cid)
	}
	go func() { wg.Wait(); close(ch) }()

	var items []item
	for it := range ch {
		if it.ok {
			items = append(items, it)
		}
	}

	out := make(map[string]liveStat, len(items))
	newPrev := make(map[string]cpuSample, len(items))

	s.mu.Lock()
	defer s.mu.Unlock()
	for _, it := range items {
		cur := cpuSample{total: it.raw.total, system: it.raw.system}
		var pct float64
		if prev, ok := s.prevCPU[it.cid]; ok {
			cpuDelta := float64(cur.total) - float64(prev.total)
			sysDelta := float64(cur.system) - float64(prev.system)
			if cpuDelta > 0 && sysDelta > 0 {
				pct = (cpuDelta / sysDelta) * float64(it.raw.online) * 100
			}
		}
		newPrev[it.cid] = cur
		out[it.cid] = liveStat{cpuPercent: pct, memBytes: it.raw.memBytes}
	}
	// substitui o cache (poda containers que sumiram)
	s.prevCPU = newPrev
	return out
}

func (s *Service) readOne(ctx context.Context, cid string) (rawStat, bool) {
	resp, err := s.cli.ContainerStatsOneShot(ctx, cid)
	if err != nil {
		return rawStat{}, false
	}
	defer resp.Body.Close()

	var st container.StatsResponse
	if err := json.NewDecoder(resp.Body).Decode(&st); err != nil {
		return rawStat{}, false
	}

	online := uint64(st.CPUStats.OnlineCPUs)
	if online == 0 {
		online = uint64(len(st.CPUStats.CPUUsage.PercpuUsage))
	}
	if online == 0 {
		online = 1
	}

	mem := int64(st.MemoryStats.Usage)
	if v, ok := st.MemoryStats.Stats["inactive_file"]; ok {
		mem -= int64(v)
	}
	if mem < 0 {
		mem = 0
	}

	return rawStat{
		total:    st.CPUStats.CPUUsage.TotalUsage,
		system:   st.CPUStats.SystemUsage,
		online:   online,
		memBytes: mem,
	}, true
}
