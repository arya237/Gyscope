package http

import (
	"context"
	"log"
	"net/http"
	"time"
)

type Server struct {
	server *http.Server
}

func NewServer(address string, snapshotReader snapshotReader) *Server {
	handler := NewHandler(snapshotReader)
	router := NewRouter(handler)

	return &Server{
		server: &http.Server{
			Addr:    address,
			Handler: router,
			ReadHeaderTimeout: 5 * time.Second,
			IdleTimeout:       60 * time.Second,
		},
	}
}

func (s *Server) ListenAndServe() error {
	log.Println("server started on: ", s.server.Addr)
	return s.server.ListenAndServe()
}

func (s *Server) Shutdown(ctx context.Context) error {
	return s.server.Shutdown(ctx)
}