import type { Crisis } from "./api";
import { apagarLocal, gravarLocal, lerLocal } from "./store";

const prefixo = "rascunho_assistente";
type Rasc = { id: number; t: number; c: Crisis; base: Crisis };
const chave = (c: Crisis) => prefixo + "." + (c.id || "novo." + c.day);

export function lerRascunho(c: Crisis): Rasc | null {
  try {
    const key = chave(c);
    const raw = lerLocal(key) ?? lerLocal(prefixo);
    if (!raw) return null;
    const r = JSON.parse(raw) as Rasc;
    if (!r?.base || !r.c || r.id !== c.id || (!c.id && r.base.day !== c.day)) return null;
    return Date.now() - r.t < 12 * 3600000 ? r : null;
  } catch { return null; }
}
export const temRascunho = (c: Crisis) => !!lerRascunho(c);
export function guardarRascunho(base: Crisis, c: Crisis) {
  gravarLocal(chave(base), JSON.stringify({ id: base.id, t: Date.now(), c, base }));
}
export function limparRascunho(base: Crisis) {
  apagarLocal(chave(base));
  if (lerRascunho(base)) apagarLocal(prefixo);
}
