import { fmtDay, isNoTime, plural } from "./api";
import { nota, tempo } from "./formatarResumo";
import { IconPulso } from "./Icons";
import { curta, type Periodo } from "./insights";
import "./sobre-crises.css";

export function SobreCrises({p}:{p:Periodo}) {
  const longa = [...p.duracoes].sort((a,b)=>b.duration_min!-a.duration_min!)[0];
  const forte = p.list.filter(c=>c.intensity!=null&&c.intensity_approx!==1).sort((a,b)=>b.intensity!-a.intensity!)[0];
  const data = p.dias[0].key.slice(0,4)===p.dias[p.dias.length-1].key.slice(0,4) ? curta : fmtDay;
  const semNota = p.total-p.faixas.leve-p.faixas.moderada-p.faixas.forte;
  const faixas = [
    {nome:"Leves", n:p.faixas.leve, cor:"var(--dor-leve)"},
    {nome:"Moderadas", n:p.faixas.moderada, cor:"var(--dor-media)"},
    {nome:"Fortes", n:p.faixas.forte, cor:"var(--dor-forte)"},
    ...(semNota ? [{nome:"Sem nota", n:semNota, cor:"#c7c7d1"}] : [])
  ];

  return <section className="card sobre crises-grupo">
    <h3><IconPulso/>Intensidade e duração</h3>
        {p.total ? <>
          <div className="sobre-barra" aria-hidden="true">
            {faixas.filter(f=>f.n).map(f=><i key={f.nome} style={{flex:f.n,background:f.cor}}/>)}
          </div>
          <div className="sobre-faixas">
            {faixas.map(f=><div key={f.nome}>
              <strong>{f.n}</strong><span><i style={{background:f.cor}}/>{f.nome}</span>
            </div>)}
          </div>
        </> : <p>Nenhuma crise iniciada neste período.</p>}
      <p className="muted small">{plural(p.fortes,"dia","dias")} com dor forte. Uma crise pode durar mais de um dia.</p>
        <div className="sobre-linhas">
          <div>Duração média<b>{tempo(p.avgDurationMin)}</b></div>
          <div>Crise mais longa<b>{longa?<>{tempo(longa.duration_min)} <time dateTime={longa.day}>em {data(longa.day)}</time></>:"—"}</b></div>
          <div>Maior nota de dor<b>{forte?<>{nota(forte.intensity)} <time dateTime={forte.day}>em {data(forte.day)}</time></>:"—"}</b></div>
        </div>
    <div className="sobre-nota">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/></svg>
      <p>{p.total>0&&<>Médias calculadas com {plural(p.nIntensidadeExata,"nota numérica","notas numéricas")} e {plural(p.duracoes.length,"duração informada","durações informadas")}. </>}
        Dias com dor incluem crises iniciadas em dias anteriores.
        {p.dor.some(d=>d.dor.some(c=>isNoTime(new Date(c.at))))&&" Sem hora de início, a duração inteira fica no dia informado e pode coincidir com outra crise."}</p>
    </div>
  </section>;
}
