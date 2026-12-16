import { useState } from "react";
import { Crisis, dayKey, fmtDay, fmtTime } from "./api";
import { DayCard } from "./DayCard";
import { Pergunta } from "./Pergunta";
import { useCrises } from "./useCrises";
import { WeekStrip } from "./WeekStrip";

type K = ReturnType<typeof useCrises>;
type Props = { k: K; sel: string; setSel: (d: string) => void; onEditar: (c: Crisis) => void; setFlash: (s: string) => void };

export function Historico({ k, sel, setSel, onEditar, setFlash }: Props) {
  const [ask, setAsk] = useState<{ texto: string; onSim: () => void } | null>(null);
  const hoje = dayKey(k.today);
  function pedirApagar(c: Crisis) {
    setAsk({
      texto: `Apagar o registro de ${fmtDay(c.day)}, ${fmtTime(c.at)}?`,
      onSim: async () => { setAsk(null); if (await k.remove(c)) setFlash("Registro apagado"); }
    });
  }
  async function adicionar() { const c = await k.create(sel); if (c && c !== "pendente") onEditar(c); }
  return (
    <>
      <h2>Histórico</h2>
      {ask && <Pergunta texto={ask.texto} sim="Apagar" nao="Cancelar" perigo onSim={ask.onSim} onNao={() => setAsk(null)} />}
      {k.err && <p className="err" role="alert">{k.err}</p>}
      <WeekStrip days={k.days} today={hoje} sel={sel} list={k.list} onSelect={setSel} />
      <div className="week-actions">
        <button type="button" className="link" onClick={() => k.setExtra(k.extra + 7)}>Mostrar mais 7 dias</button>
        {k.extra > 0 && <button type="button" className="link" onClick={() => k.setExtra(0)}>Voltar para a semana</button>}
      </div>
      <DayCard day={sel} today={hoje} list={k.list.filter((c) => c.day === sel)} onAdd={adicionar} onEdit={onEditar} onRemove={pedirApagar} onFinish={async (c) => { await k.finish(c); }} />
    </>
  );
}
