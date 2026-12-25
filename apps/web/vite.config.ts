import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === "cloudflare" ? [cloudflare()] : [])],
  server: {
    proxy: { "/api": { target: "http://localhost:8787", changeOrigin: true } },
  },
}));
