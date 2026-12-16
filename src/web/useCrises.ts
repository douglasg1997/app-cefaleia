import { useCallback, useEffect, useState } from "react";
import { addDays, api, ApiError, Crisis, dayKey, noTimeAt } from "./api";
import { minutosEntre } from "./logic";
import { contarPendentes, guardarPendente, reenviarPendentes } from "./pending";
export const DIAS_ANTERIORES = 395; // 57 semanas, incluindo hoje e os próximos três dias.

/** Dados e acoes da tela Crises. `create` devolve "pendente" quando guardou para reenviar. */
export function useCrises() {

  const [list, setList] = useState<Crisis[]>([]);
  const [today, setToday] = useState(() => new Date());
  const [err, setErr] = useState("");
  const [pend, setPend] = useState(contarPendentes());

  // Carrega ~13 meses de uma vez: o Inicio precisa da ultima crise, mesmo antiga.
  const from = dayKey(addDays(today, -DIAS_ANTERIORES));
  const to = dayKey(addDays(today, 3));

  const load = useCallback(async () => { setList(await api<Crisis[]>(`/crises?from=${from}&to=${to}`)); }, [from, to]);
  useEffect(() => { load().catch((e) => setErr(e.message)); }, [load]);

  const enviarPendentes = useCallback(async () => {
    const n = await reenviarPendentes();
    setPend(contarPendentes());
    if (n > 0) await load().catch(() => {});
    return n;
  }, [load]);

  useEffect(() => {
    const visivel = () => { if (!document.hidden) { setToday(new Date()); enviarPendentes(); } };
    document.addEventListener("visibilitychange", visivel);
    window.addEventListener("online", visivel);
    // Aba aberta na virada da meia-noite: atualiza "hoje".
    const relogio = setInterval(() => setToday((t) => (dayKey(t) === dayKey(new Date()) ? t : new Date())), 60000);
    enviarPendentes();
    return () => { document.removeEventListener("visibilitychange", visivel); window.removeEventListener("online", visivel); clearInterval(relogio); };
  }, [enviarPendentes]);

  async function create(day: string): Promise<Crisis | "pendente" | null> {
    setErr("");
    const now = new Date();
    const input = { day, at: (day === dayKey(now) ? now : noTimeAt(day)).toISOString() };
    try {
      const c = await api<Crisis>("/crises", "POST", input);
      await load().catch(() => {});
      return c;
    } catch (e) {
      if (e instanceof ApiError && e.recuperavel) { guardarPendente(input); setPend(contarPendentes()); return "pendente"; }
      setErr((e as Error).message);
      return null;
    }
  }
  /** "A dor voltou": reabre a crise (duração em branco). */
  async function reopen(c: Crisis): Promise<Crisis | null> {
    try { const n = await api<Crisis>(`/crises/${c.id}`, "PATCH", { duration_min: null }); await load().catch(() => {}); return n; }
    catch (e) { setErr((e as Error).message); return null; }
  }
  async function remove(c: Crisis): Promise<boolean> {
    try { await api(`/crises/${c.id}`, "DELETE"); await load().catch(() => {}); return true; }
    catch (e) { setErr((e as Error).message); return false; }
  }
  /** Desfaz um apagar: recria o registro com os mesmos campos (recebe um id novo). */
  async function restore(c: Crisis): Promise<boolean> {
    const { id: _id, ...campos } = c;
    try { await api("/crises", "POST", campos); await load().catch(() => {}); return true; }
    catch (e) { setErr((e as Error).message); return false; }
  }
  /** "A dor passou": duracao = fim - inicio (fim = agora, se não for informado). */
  async function finish(c: Crisis, fim: Date = new Date()): Promise<Crisis | null> {
    try {
      const n = await api<Crisis>(`/crises/${c.id}`, "PATCH", { duration_min: minutosEntre(c.at, fim) });
      await load().catch(() => {});
      return n;
    } catch (e) { setErr((e as Error).message); return null; }
  }
  return { list, today, err, setErr, pend, load, create, remove, restore, finish, reopen };
}
