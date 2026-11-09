package http

import "github.com/gin-gonic/gin"

func NewRouter(handler *Handler) *gin.Engine {
	router := gin.Default()

	router.Use(gin.Recovery())

	api := router.Group("/api/v1")
	{
		api.GET("/system", handler.GetSystem)
	}

	router.GET("/healthz", handler.Health)

	return router
}
