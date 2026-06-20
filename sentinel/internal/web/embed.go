package web

import (
	"embed"
	"io/fs"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

// distFS embute a SPA Vite buildada. O diretorio dist precisa existir em tempo
// de compilacao (ha um index.html placeholder versionado; o Docker sobrescreve
// com o build real do Vite).
//
//go:embed all:dist
var distFS embed.FS

// RegisterSPA serve os assets estaticos e faz fallback para index.html (SPA).
// Precisa ser registrado DEPOIS das rotas /api/*.
func RegisterSPA(r *gin.Engine) {
	sub, err := fs.Sub(distFS, "dist")
	if err != nil {
		panic(err)
	}
	fileServer := http.FileServer(http.FS(sub))

	r.NoRoute(func(c *gin.Context) {
		path := c.Request.URL.Path
		if strings.HasPrefix(path, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}
		// Se o asset existe, serve direto; senao cai no index.html (client routing).
		trimmed := strings.TrimPrefix(path, "/")
		if trimmed != "" {
			if _, statErr := fs.Stat(sub, trimmed); statErr == nil {
				fileServer.ServeHTTP(c.Writer, c.Request)
				return
			}
		}
		c.Request.URL.Path = "/"
		fileServer.ServeHTTP(c.Writer, c.Request)
	})
}
