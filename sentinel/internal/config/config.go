package config

import (
	"os"
	"strings"
)

// Config carrega as opcoes do sentinel a partir do ambiente.
type Config struct {
	// ListenAddr e o endereco HTTP do servidor (default ":8088").
	ListenAddr string
	// Managed sao os padroes de services que o sentinel pode listar/controlar.
	// Entrada terminada em "*" e match por prefixo; senao match exato (nome curto,
	// sem o prefixo do stack). Default: "api,web,worker*".
	Managed []string
}

func Load() Config {
	return Config{
		ListenAddr: env("LISTEN_ADDR", ":8088"),
		Managed:    splitList(env("SENTINEL_MANAGED", "api,web,worker*")),
	}
}

func env(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}

func splitList(s string) []string {
	var out []string
	for _, p := range strings.Split(s, ",") {
		if p = strings.TrimSpace(p); p != "" {
			out = append(out, p)
		}
	}
	return out
}
