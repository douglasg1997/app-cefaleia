import { build } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import react from "@vitejs/plugin-react";

// Reaproveita as telas do app, com dados locais, fontes e arte embutidas.
const { output } = await build({
  configFile: false, root: "src/web", mode: "previa", plugins: [react()],
  publicDir: "../../public",
  build: {
    cssCodeSplit: false, write: false, assetsInlineLimit: 100000,
    rollupOptions: { input: "src/web/main.tsx", output: { inlineDynamicImports: true, format: "iife" } }
  }
});
const js = output.find(a => a.type === "chunk").code;
const css = output.find(a => a.fileName.endsWith(".css")).source
  .replace(/\/(lume|brisa)\.png/g, (_, nome) => "data:image/png;base64," + readFileSync("public/" + nome + ".png","base64"));
const html = readFileSync("src/web/index.html","utf8")
  .replace(/<link rel="apple-touch-icon".*\/>/, "")
  .replace(/<link rel="icon".*\/>/, () => "<style>" + css + "</style>")
  .replace(/<script type="module".*<\/script>/, () => "<script>" + js.replaceAll("</script", "<\\/script") + "</script>")
  .replace("<title>", "<title>Prévia local · ");
writeFileSync("preview/diario-enxaqueca.html", html);
