import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [cloudflare()],
  server: {
    port: 8787,
    strictPort: true,
    // Worker CORS middleware handles preflight; Vite's own CORS lacks credentials.
    cors: false,
  },
  build: {
    minify: true,
  },
});
