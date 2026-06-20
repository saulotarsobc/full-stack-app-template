package docker

import "github.com/docker/docker/client"

// Service envolve o client do Docker SDK.
type Service struct {
	cli *client.Client
}

// New cria o client a partir do ambiente (DOCKER_HOST, DOCKER_API_VERSION) e
// negocia a versao da API com o daemon. Importante neste ambiente: o daemon
// (Docker 29) tem teto de API 1.54; fixar DOCKER_API_VERSION=1.51 no service via
// FromEnv evita o 400 que o provider Swarm do Traefik sofre. A negociacao serve
// de fallback quando a env nao esta setada.
func New() (*Service, error) {
	cli, err := client.NewClientWithOpts(
		client.FromEnv,
		client.WithAPIVersionNegotiation(),
	)
	if err != nil {
		return nil, err
	}
	return &Service{cli: cli}, nil
}

func (s *Service) Close() error {
	return s.cli.Close()
}
