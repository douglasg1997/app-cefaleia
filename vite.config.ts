import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const base = mode === "pages" ? "/app-cefaleia/" : "/";
  return {
  base,
  root: "src/web",
  publicDir: "../../public",
  build: { outDir: "../../dist", emptyOutDir: true },
  server: { proxy: { "/api/": "http://127.0.0.1:8787" } },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: mode === "pages" ? false : "auto",
      includeAssets: [],
      manifest: {
        name: "Diário de Enxaqueca",
        short_name: "Enxaqueca",
        description: "Registro rápido de crises de enxaqueca",
        lang: "pt-BR",
        id: base,
        start_url: base,
        display: "standalone",
        background_color: "#111029",
        theme_color: "#111029",
        scope: base,
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
        ]
      },
      workbox: { skipWaiting: true, clientsClaim: true, navigateFallback: base + "index.html", globPatterns: ["**/*.{js,css,html,svg,png,woff,woff2,gz}"], maximumFileSizeToCacheInBytes: 3000000, navigateFallbackDenylist: [/^\/api\//, /\/cabeca3d\.html$/] }
    })
  ]
  };
});
