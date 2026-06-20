package api

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"

	"github.com/syntor/sentinel/internal/docker"
)

type Handler struct {
	docker *docker.Service
}

func (h *Handler) Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func (h *Handler) ListServices(c *gin.Context) {
	views, err := h.docker.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, views)
}

func (h *Handler) ListContainers(c *gin.Context) {
	stats, err := h.docker.ListContainers(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, stats)
}

func (h *Handler) ScaleService(c *gin.Context) {
	var req struct {
		Replicas uint64 `json:"replicas"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "body invalido: " + err.Error()})
		return
	}
	h.respond(c, h.docker.Scale(c.Request.Context(), c.Param("name"), req.Replicas))
}

func (h *Handler) UpdateResources(c *gin.Context) {
	var req struct {
		CPUs   string `json:"cpus"`
		Memory string `json:"memory"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "body invalido: " + err.Error()})
		return
	}
	h.respond(c, h.docker.UpdateResources(c.Request.Context(), c.Param("name"), req.CPUs, req.Memory))
}

func (h *Handler) RestartService(c *gin.Context) {
	h.respond(c, h.docker.Restart(c.Request.Context(), c.Param("name")))
}

// respond mapeia os erros do dominio para status HTTP.
func (h *Handler) respond(c *gin.Context, err error) {
	switch {
	case err == nil:
		c.Status(http.StatusNoContent)
	case errors.Is(err, docker.ErrNotManaged):
		c.JSON(http.StatusForbidden, gin.H{"error": err.Error()})
	case errors.Is(err, docker.ErrMinReplicas):
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
	default:
		// inclui conflito de versao (out of sequence) e service nao replicado
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
	}
}
