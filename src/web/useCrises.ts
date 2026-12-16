import { useCallback, useEffect, useState } from "react";
import { addDays, api, ApiError, Crisis, dayKey, minutosDesde, noTimeAt } from "./api";
import { contarPendentes, guardarPendente, reenviarPendentes } from "./pending";
import { weekDays } from "./WeekStrip";

/** Dados e acoes da tela Crises. `create` devolve "pendente" quando guardou para reenviar. */
export function useCrises() {
  const [extra, setExtra] = useState(0);
  const [list, setList] = useState<Crisis[]>([]);
  const [today, setToday] = useState(() => new Date());
  const [err, setErr] = useState("");
  const [pend, setPend] = useState(contarPendentes());
  const days = weekDays(today, extra);
  // Carrega ~13 meses de uma vez: o Inicio precisa da ultima crise, mesmo antiga.
  const from = dayKey(addDays(today, -395));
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
    enviarPendentes();
    return () => { document.removeEventListener("visibilitychange", visivel); window.removeEventListener("online", visivel); };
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
  async function remove(c: Crisis): Promise<boolean> {
    try { await api(`/crises/${c.id}`, "DELETE"); await load(); return true; }
    catch (e) { setErr((e as Error).message); return false; }
  }
  /** "Terminou agora": duracao = agora - inicio. */
  async function finish(c: Crisis): Promise<Crisis | null> {
    try {
      const n = await api<Crisis>(`/crises/${c.id}`, "PATCH", { duration_min: minutosDesde(c.at) });
      await load();
      return n;
    } catch (e) { setErr((e as Error).message); return null; }
  }
  return { extra, setExtra, list, today, err, setErr, pend, days, load, create, remove, finish };
}
