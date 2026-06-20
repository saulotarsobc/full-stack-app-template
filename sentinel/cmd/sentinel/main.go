package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/syntor/sentinel/internal/api"
	"github.com/syntor/sentinel/internal/config"
	"github.com/syntor/sentinel/internal/docker"
)

func main() {
	cfg := config.Load()

	d, err := docker.New(cfg.Managed)
	if err != nil {
		log.Fatalf("docker client: %v", err)
	}
	log.Printf("services gerenciados: %v", cfg.Managed)
	defer d.Close()

	srv := &http.Server{
		Addr:    cfg.ListenAddr,
		Handler: api.NewRouter(d),
	}

	go func() {
		log.Printf("sentinel ouvindo em %s", cfg.ListenAddr)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("listen: %v", err)
		}
	}()

	// Graceful shutdown (Swarm manda SIGTERM em scale-down/rollout).
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	log.Println("encerrando...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("shutdown: %v", err)
	}
}
