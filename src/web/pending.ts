import { api, ApiError, CrisisInput, getToken } from "./api";
import { apagarLocal, gravarLocal, lerLocal } from "./store";

// Registros que falharam por rede ou sessao expirada ficam aqui ate o reenvio.
const KEY = "pendentes";
const ler = (): CrisisInput[] => { try { const v = JSON.parse(lerLocal(KEY) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const gravar = (l: CrisisInput[]) => (l.length ? gravarLocal(KEY, JSON.stringify(l)) : apagarLocal(KEY));

export const contarPendentes = () => ler().length;
export const guardarPendente = (c: CrisisInput) => gravar([...ler(), c]);

let enviando = false;
/** Reenvia na ordem. Para no primeiro erro de rede/sessao; descarta o que o servidor recusar. Devolve quantos foram enviados. */
export async function reenviarPendentes(): Promise<number> {
  if (enviando || !getToken()) return 0;
  enviando = true;
  let enviados = 0;
  try {
    for (const item of ler()) {
      try { await api("/crises", "POST", item); enviados++; }
      catch (e) { if (e instanceof ApiError && e.recuperavel) break; }
      gravar(ler().slice(1));
    }
  } finally { enviando = false; }
  return enviados;
}
