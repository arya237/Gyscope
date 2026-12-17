package http

import (
	"io/fs"
	"net/http"
	"path"
	"strings"

	"github.com/gin-gonic/gin"
)

func NewRouter(handler *Handler, frontendFS fs.FS) *gin.Engine {
	gin.SetMode(gin.ReleaseMode)

	router := gin.New()
	router.Use(gin.Recovery())

	api := router.Group("/api/v1")
	{
		api.GET("/system", handler.GetSystem)
	}

	router.GET("/healthz", handler.Health)

	if frontendFS != nil {
		registerFrontendRoutes(router, frontendFS)
	}

	return router
}

func registerFrontendRoutes(router *gin.Engine, frontendFS fs.FS) {
	fileServer := http.FileServer(http.FS(frontendFS))
	indexHTML, _ := fs.ReadFile(frontendFS, "index.html")

	router.NoRoute(func(c *gin.Context) {
		if strings.HasPrefix(c.Request.URL.Path, "/api/") {
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
			return
		}

		reqPath := strings.TrimPrefix(path.Clean(c.Request.URL.Path), "/")
		if reqPath != "" && reqPath != "." && reqPath != "index.html" {
			if info, err := fs.Stat(frontendFS, reqPath); err == nil && !info.IsDir() {
				fileServer.ServeHTTP(c.Writer, c.Request)
				return
			}
		}

		if len(indexHTML) == 0 {
			c.Status(http.StatusNotFound)
			return
		}

		c.Data(http.StatusOK, "text/html; charset=utf-8", indexHTML)
	})
}
