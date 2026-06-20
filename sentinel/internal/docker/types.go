package docker

// ServiceView e o DTO exposto pela API HTTP (desacopla os tipos do SDK).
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
	// uso ao vivo (somado entre as replicas em execucao)
	CPUPercent float64 `json:"cpuPercent"`
	MemBytes   int64   `json:"memBytes"`
	UpdatedAt  string  `json:"updatedAt,omitempty"`
}
