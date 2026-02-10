import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration for deepseek-frontend
// Proxies /api/* to local Ollama instance to avoid CORS issues during development
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Proxy all /api requests to Ollama running on localhost:11434
      "/api": {
        target: "http://localhost:11434",
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    target: "esnext",
    minify: "terser",
    outDir: "dist",
  },
});
