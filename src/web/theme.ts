import { gravarLocal, lerLocal } from "./store";

export type Tema = "auto" | "escuro" | "claro";
export const TEMAS: { id: Tema; label: string }[] = [{ id: "auto", label: "Auto" }, { id: "escuro", label: "Escuro" }, { id: "claro", label: "Claro suave" }];
const KEY = "tema";

export const lerTema = (): Tema => { const v = lerLocal(KEY); return v === "auto" || v === "claro" || v === "escuro" ? v : "escuro"; };

export function aplicarTema(t: Tema) {
  const html = document.documentElement;
  if (t === "auto") html.removeAttribute("data-theme"); else html.setAttribute("data-theme", t);
  const claro = t === "claro" || (t === "auto" && window.matchMedia("(prefers-color-scheme: light)").matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", claro ? "#ece6dc" : "#14181f");
}
export function salvarTema(t: Tema) { gravarLocal(KEY, t); aplicarTema(t); }
