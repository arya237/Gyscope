import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

// Gyscope frontend — live Overview integration.
// The Go API listens on 127.0.0.1:8000 (hardcoded in cmd/Gyscope/main.go).
// Requests from the app use relative /api/v1 paths, which Vite proxies in dev
// and preview. Target can be overridden with GYSCOPE_API_TARGET if needed.
const DEFAULT_API_TARGET = "http://127.0.0.1:8000";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget =
    env.GYSCOPE_API_TARGET || process.env.GYSCOPE_API_TARGET || DEFAULT_API_TARGET;
  const proxy = {
    "/api": {
      target: apiTarget,
      changeOrigin: false,
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      port: 5173,
      strictPort: false,
      proxy,
    },
    preview: {
      port: 4173,
      proxy,
    },
    build: {
      rolldownOptions: {
        output: {
          // Keep the charting and React runtimes in stable vendor chunks for
          // long-term caching and a quieter, smaller app chunk.
          codeSplitting: {
            groups: [
              {
                name: "charts",
                test: /node_modules[\\/](recharts|victory-vendor|d3-[^\\/]+|es-toolkit|react-redux|@reduxjs|immer|reselect|decimal\.js-light|eventemitter3|tiny-invariant|use-sync-external-store)/,
              },
              {
                name: "react",
                test: /node_modules[\\/](react|react-dom|scheduler|cookie|set-cookie-parser)[\\/]/,
              },
              {
                name: "ui",
                test: /node_modules[\\/](@radix-ui|lucide-react|class-variance-authority|clsx|tailwind-merge)/,
              },
            ],
          },
        },
      },
    },
  };
});
