import { tomadas } from "./linha";
import { useEffect, useState } from "react";
import { Crisis, novaCrise, dayKey, fmtDay, fmtTime, plural } from "./api";
import { CheckInHistorico } from "./CheckIn";
import { temRascunho } from "./rascunho";
import { continua, diaRemedio } from "./insights";
import { ImpactoSalvo } from "./ImpactoRotina";
import { DayCard } from "./DayCard";
import { useCrises } from "./useCrises";
import { Semanas } from "./Semanas";
import { diaCurto } from "./logic";
import { IconAvancar, IconRelogio } from "./Icons";

type K = ReturnType<typeof useCrises>;
type Props = { k: K; sel: string; setSel: (d: string) => void; onEditar: (c: Crisis) => void; setFlash: (s: string) => void };

export function Historico({ k, sel, setSel, onEditar, setFlash }: Props) {
  const [apagados, setApagados] = useState<Crisis[]>([]);
  const apagado = apagados[apagados.length - 1];
  const [encerrada,setEncerrada]=useState<number|null>(null);
  const registro=k.list.find(c=>c.id===encerrada&&c.day===sel);
  const hoje = dayKey(k.today);
  const extras = k.list.filter(c => c.day !== sel && (continua(c,sel,new Date()) || (tomadas(c).some(d=>diaRemedio(d)===sel))));
  const temDor = extras.some(c => continua(c,sel,new Date()));
  const nova = novaCrise(sel);
  const contagem = new Map<string, number>();
  for (const c of k.list) if (c.day !== sel) contagem.set(c.day, (contagem.get(c.day) ?? 0) + 1);
  const recentes = [...contagem.keys()].sort().reverse().slice(0, 4);
  // Apaga na hora e oferece "Desfazer" por 10 s (recria o registro com os mesmos dados).
  useEffect(() => { if (!apagados.length) return; const t = setTimeout(() => setApagados([]), 10000); return () => clearTimeout(t); }, [apagados]);
  async function apagar(c: Crisis) { if (await k.remove(c)) setApagados(a => [...a, c]); }
  async function desfazerApagar() { if (!apagado) return; const c = apagado; setApagados(a => a.slice(0, -1)); if (await k.restore(c)) setFlash("Registro restaurado"); }
  return (
    <>
      <Semanas hoje={k.today} sel={sel} lista={k.list} selecionar={setSel} />
      {apagado && <p className="desfazer-barra" role="status">Registro de {fmtDay(apagado.day)}, {fmtTime(apagado.at)} apagado.<button type="button" className="link" onClick={desfazerApagar}>Desfazer</button></p>}
      {k.err && <p className="err" role="alert">{k.err}</p>}
      {extras.map(c => <button key={c.id} className="secondary wide" onClick={()=>onEditar(c)}>{continua(c,sel,new Date()) ? "Continuação da crise" : "Remédio da crise"} de {fmtDay(c.day)}<IconAvancar/></button>)}
      <DayCard continuacao={temDor} retomar={temRascunho(nova)} day={sel} today={hoje} list={k.list.filter((c) => c.day === sel)} onAdd={() => onEditar(nova)} onEdit={onEditar} onRemove={apagar} onFinish={async (c) => { const r=await k.finish(c); if(r) setEncerrada(r.id); }} />
      {registro&&<section className="card"><ImpactoSalvo c={registro} recarregar={k.load} erro={setFlash}/></section>}
      {sel <= hoje && <CheckInHistorico key={sel} day={sel} hoje={hoje} temCrise={temDor || k.list.some(c => c.day === sel)} setFlash={setFlash}/>}
      {recentes.length > 0 && <section className="recentes"><h3><IconRelogio/>Outros dias com crise</h3>
        {recentes.map(dia => <button key={dia} onClick={() => { setSel(dia); window.scrollTo(0,0); }}>
          <b>{diaCurto(dia)} {dia.slice(0,4) !== hoje.slice(0,4) && dia.slice(0,4)}</b>
          <span>{plural(contagem.get(dia)!, "crise", "crises")}</span><IconAvancar/>
        </button>)}
      </section>}
    </>
  );
}
