package docker

// ServiceView e o DTO da tabela de controle (replicas + limites).
type ServiceView struct {
	ID           string  `json:"id"`
	Name         string  `json:"name"`
	Image        string  `json:"image"`
	Stack        string  `json:"stack,omitempty"`
	Mode         string  `json:"mode"` // "replicated" | "global"
	Replicas     *uint64 `json:"replicas"`
	RunningTasks int     `json:"runningTasks"`
	CPUs         float64 `json:"cpus"`     // limite de CPU (NanoCPUs/1e9); 0 = sem limite
	MemoryMB     int64   `json:"memoryMb"` // limite de memoria em MB; 0 = sem limite
	UpdatedAt    string  `json:"updatedAt,omitempty"`
}

// ContainerStat e o uso ao vivo de UM container (replica).
type ContainerStat struct {
	Service       string  `json:"service"`      // nome completo do service (syntor_worker-olts)
	ShortService  string  `json:"shortService"` // sem o prefixo do stack (worker-olts)
	Replica       int     `json:"replica"`      // slot da task
	Label         string  `json:"label"`        // ex. worker-olts.3
	ContainerID   string  `json:"containerId"`  // curto (12 chars)
	CPUPercent    float64 `json:"cpuPercent"`   // 100 = 1 core
	CPUsLimit     float64 `json:"cpusLimit"`    // limite em cores; 0 = sem limite
	MemBytes      int64   `json:"memBytes"`
	MemLimitBytes int64   `json:"memLimitBytes"` // 0 = sem limite
}
