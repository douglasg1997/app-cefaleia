import { useSyncExternalStore } from "react";
import { gravarLocal, lerLocal } from "./store";

export type Tema = "noite" | "pulso" | "brisa";
export const TEMAS: { id: Tema; label: string; bg: string }[] = [
  { id: "noite", label: "Noite", bg: "#14112a" },
  { id: "pulso", label: "Pulso", bg: "#1b1f24" },
  { id: "brisa", label: "Brisa", bg: "#f7efe2" }
];
const KEY = "tema";
const KEY_ANIM = "animacoes";
const EVT = "tema-mudou";

// Valores antigos (auto/escuro/claro) caem no padrao Noite.
export const lerTema = (): Tema => { const v = lerLocal(KEY); return v === "pulso" || v === "brisa" ? v : "noite"; };

export function aplicarTema(t: Tema) {
  const html = document.documentElement;
  html.removeAttribute("data-theme");
  html.setAttribute("data-tema", t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", TEMAS.find((x) => x.id === t)!.bg);
}
export function salvarTema(t: Tema) { gravarLocal(KEY, t); aplicarTema(t); window.dispatchEvent(new Event(EVT)); }

/** Animacoes: ligadas por padrao, desligadas se o sistema pede menos movimento. */
export const lerAnimacoes = (): boolean => {
  const v = lerLocal(KEY_ANIM);
  if (v === "on") return true;
  if (v === "off") return false;
  return !(typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches);
};
export function aplicarAnimacoes(on: boolean) { document.documentElement.setAttribute("data-anim", on ? "on" : "off"); }
export function salvarAnimacoes(on: boolean) { gravarLocal(KEY_ANIM, on ? "on" : "off"); aplicarAnimacoes(on); window.dispatchEvent(new Event(EVT)); }

const sub = (cb: () => void) => { window.addEventListener(EVT, cb); return () => window.removeEventListener(EVT, cb); };
export const useTema = (): Tema => useSyncExternalStore(sub, lerTema);
export const useAnimacoes = (): boolean => useSyncExternalStore(sub, lerAnimacoes);
