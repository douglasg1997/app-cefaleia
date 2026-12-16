import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  root: "src/web",
  publicDir: "../../public",
  build: { outDir: "../../dist", emptyOutDir: true },
  server: { proxy: { "/api": "http://localhost:8787" } },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Diário de Enxaqueca",
        short_name: "Enxaqueca",
        description: "Registro rápido de crises de enxaqueca",
        lang: "pt-BR",
        start_url: "/",
        display: "standalone",
        background_color: "#111827",
        theme_color: "#111827",
        scope: "/",
        icons: [
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
          { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
        ]
      },
      workbox: { navigateFallbackDenylist: [/^\/api\//] }
    })
  ]
});
