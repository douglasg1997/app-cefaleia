import { useCallback, useEffect, useState } from "react";
import { addDays, api, Crisis, dayKey, pad } from "./api";

const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
// Convencao: registro em dia passado sem hora real grava 12:00:59.999 (segundos=59, ms=999).
// Esse marcador significa "sem hora" e e exibido assim. Horas reais de "agora" nao usam esse par.
const isNoTime = (d: Date) => d.getHours() === 12 && d.getMinutes() === 0 && d.getSeconds() === 59 && d.getMilliseconds() === 999;
const fmtTime = (iso: string) => { const d = new Date(iso); return isNoTime(d) ? "sem hora" : `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export function Crises() {
  const [extra, setExtra] = useState(0); // dias extras antes da semana
  const [list, setList] = useState<Crisis[]>([]);
  const [today, setToday] = useState(() => new Date());
  const [sel, setSel] = useState(dayKey(new Date()));
  const [flash, setFlash] = useState("");
  const [intensity, setIntensity] = useState("");
  const [notes, setNotes] = useState("");
  const todayKey = dayKey(today);
  useEffect(() => {
    const h = () => { if (!document.hidden) setToday(new Date()); };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);
  const start = addDays(today, -3 - extra);
  const days = Array.from({ length: 7 + extra }, (_, i) => addDays(start, i));

  const load = useCallback(async () => {
    setList(await api<Crisis[]>(`/crises?from=${dayKey(days[0])}&to=${dayKey(days[days.length - 1])}`));
  }, [extra, todayKey]); // eslint-disable-line
  useEffect(() => { load().catch(() => {}); }, [load]);

  async function add(day: string, at: Date, i?: number | null, n?: string) {
    await api("/crises", "POST", { day, at: at.toISOString(), intensity: i ?? null, notes: n || null });
    await load();
  }
  async function now() {
    const d = new Date();
    try { await add(dayKey(d), d); setFlash(`Registrado às ${fmtTime(d.toISOString())}`); }
    catch (e) { setFlash((e as Error).message); }
    setTimeout(() => setFlash(""), 4000);
  }
  async function addToSelected(e: React.FormEvent) {
    e.preventDefault();
    const [y, m, d] = sel.split("-").map(Number);
    const n = new Date();
    if (sel > dayKey(n)) { setFlash("Não é possível registrar em dias futuros."); return; }
    const at = sel === dayKey(n) ? n : new Date(y, m - 1, d, 12, 0, 59, 999);
    await add(sel, at, intensity === "" ? null : Number(intensity), notes);
    setIntensity(""); setNotes("");
  }
  async function remove(id: number) {
    if (!confirm("Apagar este registro?")) return;
    await api(`/crises/${id}`, "DELETE"); await load();
  }
  const count = (k: string) => list.filter((c) => c.day === k).length;
  const selList = list.filter((c) => c.day === sel);

  return (
    <>
      <button className="big" onClick={now}>Registrar enxaqueca agora</button>
      {flash && <p className="flash" role="status">{flash}</p>}

      <div className="days">
        {days.map((d) => {
          const k = dayKey(d); const n = count(k);
          return (
            <button key={k} className={`day ${k === sel ? "sel" : ""} ${k === todayKey ? "today" : ""} ${n ? "has" : ""}`} onClick={() => setSel(k)}>
              <span>{WD[d.getDay()]}</span><strong>{d.getDate()}</strong>
              <em>{n ? "●".repeat(Math.min(n, 3)) : "·"}</em>
            </button>
          );
        })}
      </div>
      <button className="link" onClick={() => setExtra(extra + 7)}>Mostrar mais 7 dias anteriores</button>
      {extra > 0 && <button className="link" onClick={() => setExtra(0)}>Voltar para a semana</button>}

      <section className="card">
        <h3>{sel.split("-").reverse().join("/")}</h3>
        {selList.length === 0 && <p className="muted">Nenhuma crise registrada neste dia.</p>}
        {selList.map((c) => (
          <div className="row" key={c.id}>
            <span>{fmtTime(c.at)}{c.intensity != null && ` · intensidade ${c.intensity}`}{c.notes && ` · ${c.notes}`}</span>
            <button className="link" onClick={() => remove(c.id)}>Apagar</button>
          </div>
        ))}
        <form onSubmit={addToSelected}>
          <label>Intensidade (0 a 10, opcional)<input type="number" min={0} max={10} inputMode="numeric" value={intensity} onChange={(e) => setIntensity(e.target.value)} /></label>
          <label>Observação (opcional)<input value={notes} maxLength={1000} onChange={(e) => setNotes(e.target.value)} /></label>
          <button className="primary" disabled={sel > todayKey}>Registrar neste dia</button>
          {sel > todayKey && <p className="muted">Dia futuro: registro bloqueado.</p>}
        </form>
      </section>
    </>
  );
}
