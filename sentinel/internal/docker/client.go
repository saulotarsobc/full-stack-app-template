package docker

import (
	"sync"

	"github.com/docker/docker/client"
)

// Service envolve o client do Docker SDK.
type Service struct {
	cli     *client.Client
	managed []string

	// cache da ultima amostra de CPU por container, para calcular o delta (% real)
	// entre polls sem precisar abrir stream de stats.
	mu      sync.Mutex
	prevCPU map[string]cpuSample
}

// New cria o client a partir do ambiente (DOCKER_HOST, DOCKER_API_VERSION) e
// negocia a versao da API com o daemon. managed define quais services o sentinel
// pode listar/controlar.
func New(managed []string) (*Service, error) {
	cli, err := client.NewClientWithOpts(
		client.FromEnv,
		client.WithAPIVersionNegotiation(),
	)
	if err != nil {
		return nil, err
	}
	return &Service{
		cli:     cli,
		managed: managed,
		prevCPU: map[string]cpuSample{},
	}, nil
}

func (s *Service) Close() error {
	return s.cli.Close()
}
