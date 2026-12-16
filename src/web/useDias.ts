import { useCallback, useEffect, useState } from "react";
import { addDays, api, Dia, dayKey } from "./api";

/** Check-ins dos últimos dias (para o cartão do Início). Se a API falhar, `ok` fica falso e o cartão some. */
export function useDias(today: Date, dia?: string) {
  const [dias, setDias] = useState<Dia[]>([]);
  const [ok, setOk] = useState(false);
  const de = dia ?? dayKey(addDays(today, -14)), ate = dia ?? dayKey(today);
  const carregar = useCallback(async () => {
    try { setDias(await api<Dia[]>(`/dias?from=${de}&to=${ate}`)); setOk(true); } catch { setOk(false); }
  }, [de, ate]);
  useEffect(() => { void carregar(); }, [carregar]);
  /** Grava (ou atualiza) o check-in de um dia. Corpo vazio = "dia sem crise" sem detalhes. */
  async function salvar(day: string, body: Partial<Omit<Dia, "day">> = {}): Promise<boolean> {
    try { await api(`/dias/${day}`, "PUT", body); await carregar(); return true; } catch { return false; }
  }
  async function remover(day: string) {
    try { await api("/dias/" + day, "DELETE"); await carregar(); return true; }
    catch { return false; }
  }
  return { dias, ok, salvar, remover };
}
