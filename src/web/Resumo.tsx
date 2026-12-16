import { useEffect, useMemo, useState } from "react";
import { addDays, api, bmi, Crisis, Dia, dayKey, Profile } from "./api";
import { IconPerfil } from "./Icons";
import { inPeriod, inPrevPeriod } from "./stats";
import { ResumoCorpo } from "./ResumoCorpo";

const PERIODOS = [30, 90, 365];

export function Resumo({ onIrParaInicio }: { onIrParaInicio: () => void }) {
  const [perfil, setPerfil] = useState<Profile | null>(null);
  useEffect(() => { api<Profile>("/profile").then(setPerfil).catch(() => {}); }, []);
  const [days, setDays] = useState(30);
  const [all, setAll] = useState<Crisis[] | null>(null);
  const [dias, setDias] = useState<Dia[]>([]);
  const [err, setErr] = useState("");
  const now = useMemo(() => new Date(), [days]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setAll(null); setErr("");
    let ativo = true;
    const buscar = (fim: number) => api<Crisis[]>(`/crises?from=${dayKey(addDays(now, fim - days + 1))}&to=${dayKey(addDays(now, fim))}`);
    // Cada intervalo cabe no limite de 400 dias da API.
    Promise.all([buscar(0), buscar(-days), api<Dia[]>(`/dias?from=${dayKey(addDays(now, 1 - days))}&to=${dayKey(now)}`).catch(() => [] as Dia[])])
      .then(([atual, anterior, d]) => { if (ativo) { setAll([...atual, ...anterior]); setDias(d); } })
      .catch(e => { if (ativo) setErr(e.message); });
    return () => { ativo = false; };
  }, [days, now]);

  const list = useMemo(() => (all ? inPeriod(all, days, now) : []), [all, days, now]);
  const prev = useMemo(() => (all ? inPrevPeriod(all, days, now) : []), [all, days, now]);

  return (
    <>
      <div className="periodos" role="group" aria-label="Período">
        {PERIODOS.map((p) => <button key={p} aria-pressed={days === p} onClick={() => setDays(p)}>{p} dias</button>)}
      </div>
      <p className="nota">Os padrões ajudam na conversa com o médico e não confirmam causas.</p>
      {err && <p className="err" role="alert">{err}</p>}
      {!all && !err && <p className="muted" role="status">Carregando...</p>}
      {all && <ResumoCorpo list={list} dias={dias} prevTotal={prev.length} days={days} now={now} onIrParaInicio={onIrParaInicio} />}
      {perfil && <section className="card perfil-resumo">
        <h3><IconPerfil/>Perfil atual</h3>
        <strong>{perfil.name}</strong>
        <div className="info">
          {perfil.sex && <span>{perfil.sex === "M" ? "Masculino" : perfil.sex === "F" ? "Feminino" : "Outro"}</span>}
          {perfil.weight_kg && <span>{perfil.weight_kg.toLocaleString("pt-BR")} kg</span>}
          {perfil.height_cm && <span>{perfil.height_cm} cm</span>}
          {perfil.weight_kg && perfil.height_cm && <span>IMC {bmi(perfil.weight_kg, perfil.height_cm).toFixed(1).replace(".", ",")}</span>}
        </div>
      </section>}
    </>
  );
}
