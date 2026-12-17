package http

import (
	"context"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"time"
)

type Server struct {
	server   *http.Server
	listener net.Listener
}

func NewServer(address string, snapshotReader snapshotReader, frontendFS fs.FS) *Server {
	handler := NewHandler(snapshotReader)
	router := NewRouter(handler, frontendFS)

	return &Server{
		server: &http.Server{
			Addr:              address,
			Handler:           router,
			ReadHeaderTimeout: 5 * time.Second,
			IdleTimeout:       60 * time.Second,
		},
	}
}

// Listen binds to the configured address and falls back to an ephemeral localhost port if busy.
func (s *Server) Listen() (string, error) {
	ln, err := net.Listen("tcp", s.server.Addr)
	if err != nil {
		ln, err = net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			return "", err
		}
	}

	s.listener = ln
	return fmt.Sprintf("http://%s", ln.Addr().String()), nil
}

func (s *Server) Serve() error {
	if s.listener == nil {
		return s.server.ListenAndServe()
	}
	return s.server.Serve(s.listener)
}

func (s *Server) Shutdown(ctx context.Context) error {
	return s.server.Shutdown(ctx)
}
