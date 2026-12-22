import { chaveDiario, lerLocal } from "./store";

/** Texto do lembrete, ou null. Só quando há registros e a cópia nunca foi feita ou tem mais de 30 dias. */
export function lembreteBackup(registros: number, agora = Date.now()): string | null {
  if (import.meta.env.MODE !== "pages" || !registros) return null;
  const ultimo = Date.parse(lerLocal(chaveDiario + ".ultimoBackup") ?? "");
  if (!ultimo) return "Você ainda não baixou um backup. Os registros só existem neste aparelho.";
  return agora - ultimo > 30 * 86400000 ? "Seu último backup tem mais de 30 dias." : null;
}
