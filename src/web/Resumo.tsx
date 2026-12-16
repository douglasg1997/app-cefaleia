import { useEffect, useMemo, useState } from "react";
import { addDays, api, Crisis, dayKey } from "./api";
import { Chip } from "./Chip";
import { inPeriod, inPrevPeriod } from "./stats";
import { ResumoCorpo } from "./ResumoCorpo";

const PERIODOS = [30, 90, 365];

export function Resumo({ onIrParaCrises }: { onIrParaCrises: () => void }) {
  const [days, setDays] = useState(30);
  const [all, setAll] = useState<Crisis[] | null>(null);
  const [err, setErr] = useState("");
  const now = useMemo(() => new Date(), [days]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setAll(null); setErr("");
    // busca 2 periodos: o atual e o anterior (para comparar)
    api<Crisis[]>(`/crises?from=${dayKey(addDays(now, -(days * 2 - 1)))}&to=${dayKey(now)}`).then(setAll).catch((e) => setErr(e.message));
  }, [days, now]);

  const list = useMemo(() => (all ? inPeriod(all, days, now) : []), [all, days, now]);
  const prev = useMemo(() => (all ? inPrevPeriod(all, days, now) : []), [all, days, now]);

  return (
    <>
      <h2>Resumo</h2>
      <div className="chips" role="group" aria-label="Período">
        {PERIODOS.map((p) => <Chip key={p} on={days === p} onClick={() => setDays(p)}>{p} dias</Chip>)}
      </div>
      <p className="aviso">Padrões ajudam a conversar com o médico, não confirmam causa.</p>
      {err && <p className="err" role="alert">{err}</p>}
      {!all && !err && <p className="muted" role="status">Carregando...</p>}
      {all && <ResumoCorpo list={list} prevTotal={prev.length} days={days} now={now} onIrParaCrises={onIrParaCrises} />}
    </>
  );
}
