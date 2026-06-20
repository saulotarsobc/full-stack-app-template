package config

import "os"

// Config carrega as opcoes do sentinel a partir do ambiente.
type Config struct {
	// ListenAddr e o endereco HTTP do servidor (default ":8088").
	ListenAddr string
}

func Load() Config {
	addr := os.Getenv("LISTEN_ADDR")
	if addr == "" {
		addr = ":8088"
	}
	return Config{ListenAddr: addr}
}
