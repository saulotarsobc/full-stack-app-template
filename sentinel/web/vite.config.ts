import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Build sai direto para o local do go:embed (internal/web/dist).
// Em dev, /api e proxiado para o sentinel rodando em :8088.
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    outDir: "../internal/web/dist",
    emptyOutDir: true,
  },
  server: {
    proxy: {
      "/api": "http://localhost:8088",
    },
  },
});
