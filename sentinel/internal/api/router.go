package api

import (
	"github.com/gin-gonic/gin"

	"github.com/syntor/sentinel/internal/docker"
	"github.com/syntor/sentinel/internal/web"
)

// NewRouter monta o engine Gin: rotas /api/* e a SPA embedada no resto.
func NewRouter(d *docker.Service) *gin.Engine {
	gin.SetMode(gin.ReleaseMode)
	r := gin.New()
	r.Use(gin.Recovery(), gin.Logger())

	h := &Handler{docker: d}

	grp := r.Group("/api")
	{
		grp.GET("/healthz", h.Health)
		grp.GET("/services", h.ListServices)
		grp.GET("/containers", h.ListContainers)
		grp.POST("/services/:name/scale", h.ScaleService)
		grp.PATCH("/services/:name/resources", h.UpdateResources)
		grp.POST("/services/:name/restart", h.RestartService)
	}

	web.RegisterSPA(r)
	return r
}
