import { useEffect, useState } from "react";
import { Crisis, dayKey, fmtDay, fmtTime, plural } from "./api";
import { DayCard } from "./DayCard";
import { useCrises } from "./useCrises";
import { Semanas } from "./Semanas";
import { diaCurto } from "./logic";
import { IconAvancar, IconRelogio } from "./Icons";

type K = ReturnType<typeof useCrises>;
type Props = { k: K; sel: string; setSel: (d: string) => void; onEditar: (c: Crisis, nova?: boolean) => void; setFlash: (s: string) => void };

export function Historico({ k, sel, setSel, onEditar, setFlash }: Props) {
  const [apagado, setApagado] = useState<Crisis | null>(null);
  const hoje = dayKey(k.today);
  const [gravando,setGravando] = useState(false);
  const contagem = new Map<string, number>();
  for (const c of k.list) if (c.day !== sel) contagem.set(c.day, (contagem.get(c.day) ?? 0) + 1);
  const recentes = [...contagem.keys()].sort().reverse().slice(0, 4);
  // Apaga na hora e oferece "Desfazer" por 10 s (recria o registro com os mesmos dados).
  useEffect(() => { if (!apagado) return; const t = setTimeout(() => setApagado(null), 10000); return () => clearTimeout(t); }, [apagado]);
  async function apagar(c: Crisis) { if (await k.remove(c)) setApagado(c); }
  async function desfazerApagar() { if (!apagado) return; const c = apagado; setApagado(null); if (await k.restore(c)) setFlash("Registro restaurado"); }
  async function adicionar() { if (gravando) return; setGravando(true); const c = await k.create(sel); setGravando(false); if (c && c !== "pendente") onEditar(c, true); }
  return (
    <>
      <Semanas hoje={k.today} sel={sel} lista={k.list} selecionar={setSel} />
      {apagado && <p className="desfazer-barra" role="status">Registro de {fmtDay(apagado.day)}, {fmtTime(apagado.at)} apagado.<button type="button" className="link" onClick={desfazerApagar}>Desfazer</button></p>}
      {k.err && <p className="err" role="alert">{k.err}</p>}
      <DayCard gravando={gravando} day={sel} today={hoje} list={k.list.filter((c) => c.day === sel)} onAdd={adicionar} onEdit={onEditar} onRemove={apagar} onFinish={async (c) => { await k.finish(c); }} />
      {recentes.length > 0 && <section className="recentes"><h3><IconRelogio/>Outros dias com crise</h3>
        {recentes.map(dia => <button key={dia} onClick={() => { setSel(dia); window.scrollTo(0,0); }}>
          <b>{diaCurto(dia)} {dia.slice(0,4) !== hoje.slice(0,4) && dia.slice(0,4)}</b>
          <span>{plural(contagem.get(dia)!, "crise", "crises")}</span><IconAvancar/>
        </button>)}
      </section>}
    </>
  );
}
