import { lerLocal, gravarLocal } from "./store";

const ULTIMO = "ultimo_remedio";
export type UltimoRemedio = { medication: string; med_dose: string | null; med_qty: number | null };

export function lerUltimoRemedio(): UltimoRemedio | null {
  try { const j = JSON.parse(lerLocal(ULTIMO) ?? "null"); return j && typeof j.medication === "string" && j.medication ? j : null; } catch { return null; }
}
export const gravarUltimoRemedio = (u: UltimoRemedio) => gravarLocal(ULTIMO, JSON.stringify(u));
/** Ex.: "Dipirona 500 mg × 1". */
export const textoRemedio = (u: UltimoRemedio) => [u.medication, u.med_dose, u.med_qty ? `× ${u.med_qty}` : ""].filter(Boolean).join(" ");
