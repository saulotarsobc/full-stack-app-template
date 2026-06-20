package api

import (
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

func (h *Handler) ScaleService(c *gin.Context) {
	var req struct {
		Replicas uint64 `json:"replicas"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "body invalido: " + err.Error()})
		return
	}
	if err := h.docker.Scale(c.Request.Context(), c.Param("name"), req.Replicas); err != nil {
		// 409: conflito de versao (out of sequence) ou service nao replicado
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}
	c.Status(http.StatusNoContent)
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
	if err := h.docker.UpdateResources(c.Request.Context(), c.Param("name"), req.CPUs, req.Memory); err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}
	c.Status(http.StatusNoContent)
}

func (h *Handler) RestartService(c *gin.Context) {
	if err := h.docker.Restart(c.Request.Context(), c.Param("name")); err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}
	c.Status(http.StatusNoContent)
}
