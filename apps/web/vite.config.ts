import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({ mode }) => ({
  plugins: [
    tailwindcss(),
    react(),
    ...(mode === "cloudflare" ? [cloudflare()] : []),
  ],
  server: {
    proxy: { "/api": { target: "http://localhost:8787", changeOrigin: true } },
  },
}));
