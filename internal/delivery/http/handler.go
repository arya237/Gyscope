package http

import (
	"Gyscope/internal/domain/system"
	"net/http"

	"github.com/gin-gonic/gin"
)

type snapshotReader interface {
	Snapshot() system.Snapshot
}

type Handler struct {
	snapshotReader snapshotReader
}

func NewHandler(snapshotReader snapshotReader) *Handler {
	return &Handler{
		snapshotReader: snapshotReader,
	}
}

func (h *Handler) GetSystem(c *gin.Context) {
	snapshot := h.snapshotReader.Snapshot()

	response := MapSnapshot(snapshot)

	c.JSON(http.StatusOK, response)
}

func (h *Handler) Health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "ok",
	})
}
