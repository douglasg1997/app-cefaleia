import { useState } from "react";
import { Crisis, dayKey, fmtDay, fmtTime, plural } from "./api";
import { DayCard } from "./DayCard";
import { Pergunta } from "./Pergunta";
import { useCrises } from "./useCrises";
import { Semanas } from "./Semanas";
import { diaCurto } from "./logic";
import { IconAvancar, IconRelogio } from "./Icons";

type K = ReturnType<typeof useCrises>;
type Props = { k: K; sel: string; setSel: (d: string) => void; onEditar: (c: Crisis) => void; setFlash: (s: string) => void };

export function Historico({ k, sel, setSel, onEditar, setFlash }: Props) {
  const [ask, setAsk] = useState<{ texto: string; onSim: () => void } | null>(null);
  const hoje = dayKey(k.today);
  const [gravando,setGravando] = useState(false);
  const contagem = new Map<string, number>();
  for (const c of k.list) if (c.day !== sel) contagem.set(c.day, (contagem.get(c.day) ?? 0) + 1);
  const recentes = [...contagem.keys()].sort().reverse().slice(0, 4);
  function pedirApagar(c: Crisis) {
    setAsk({
      texto: `Apagar o registro de ${fmtDay(c.day)}, ${fmtTime(c.at)}?`,
      onSim: async () => { setAsk(null); if (await k.remove(c)) setFlash("Registro apagado"); }
    });
  }
  async function adicionar() { if (gravando) return; setGravando(true); const c = await k.create(sel); setGravando(false); if (c && c !== "pendente") onEditar(c); }
  return (
    <>
      <Semanas hoje={k.today} sel={sel} lista={k.list} selecionar={setSel} />
      {ask && <Pergunta texto={ask.texto} sim="Apagar" nao="Cancelar" perigo onSim={ask.onSim} onNao={() => setAsk(null)} />}
      {k.err && <p className="err" role="alert">{k.err}</p>}
      <DayCard gravando={gravando} day={sel} today={hoje} list={k.list.filter((c) => c.day === sel)} onAdd={adicionar} onEdit={onEditar} onRemove={pedirApagar} onFinish={async (c) => { await k.finish(c); }} />
      {recentes.length > 0 && <section className="recentes"><h3><IconRelogio/>Outros dias com crise</h3>
        {recentes.map(dia => <button key={dia} onClick={() => { setSel(dia); window.scrollTo(0,0); }}>
          <b>{diaCurto(dia)} {dia.slice(0,4) !== hoje.slice(0,4) && dia.slice(0,4)}</b>
          <span>{plural(contagem.get(dia)!, "crise", "crises")}</span><IconAvancar/>
        </button>)}
      </section>}
    </>
  );
}
