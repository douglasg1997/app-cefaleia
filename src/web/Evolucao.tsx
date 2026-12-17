import type { Plano } from "../acompanhamento";
import { useState } from "react";
import { IconResumo } from "./Icons";
import { curta, decimal, resumo, type DiaResumo, type Periodo } from "./insights";
import { fmtDay } from "./api";
import { tempo } from "./formatarResumo";

export function meses(dias:DiaResumo[]) {
  const grupos = new Map<string,DiaResumo[]>();
  for (const d of dias) {
    const mes=d.key.slice(0,7);
    if(!grupos.has(mes)) grupos.set(mes,[]);
    grupos.get(mes)!.push(d);
  }
  return [...grupos.values()];
}
const metricas = ["Dias com dor","Crises iniciadas","Intensidade média","Tempo com dor","Dias com remédio"];
function valor(p:Periodo,i:number) {
  return [p.dor.length,p.total,p.avgIntensity,p.minutos,p.daysWithMedication][i];
}
export function Evolucao({p,prev,plans}:{p:Periodo;prev:Periodo;plans:Plano[]}) {
  const [i,set] = useState(0);
  const n=p.dias.length;
  const bloco=n<=14?1:n<=42?7:15;
  const grupos=n>90?meses(p.dias):Array.from({length:Math.ceil(n/bloco)},(_,j)=>p.dias.slice(j*bloco,(j+1)*bloco));
  const medida=(r:Periodo)=>r.preenchidos||(i===4&&r.meds.length)?valor(r,i):null;
  const formato=(v:number|null)=>v==null?"—":i===3?tempo(v):decimal(v)+(i===2?"/10":"");
  const max=Math.max(1,medida(p)??0,medida(prev)??0);
  function datas(g:DiaResumo[],comAno=false) {
    const data=comAno?fmtDay:curta;
    return g.length===1?data(g[0].key):data(g[0].key)+" a "+data(g[g.length-1].key);
  }
  const linhas=grupos.map(g=>{
    const inicio=p.dias.indexOf(g[0]);
    return [g,prev.dias.slice(inicio,inicio+g.length)];
  });
  return <div className="ins-evolucao">
    <h3><IconResumo/>Evolução</h3>
    <select aria-label="Indicador de evolução" value={i} onChange={e=>set(+e.target.value)}>
      {metricas.map((m,j)=><option value={j} key={m}>{m}</option>)}
    </select>
    {[p,prev].map((r,j)=>{
      const v=medida(r);
      return <div className="ins-compara" key={j}>
        <b>{j===0?"Período escolhido":"Período anterior"}</b>
        <small>{datas(r.dias,true)}</small>
        <strong>{formato(v)}</strong>
        <div className="meter" aria-hidden="true"><i style={{width:100*(v??0)/max+"%"}}/></div>
        {plans.flatMap(t=>[["Início",t.start],["Fim",t.end]].filter(([,d])=>d>=r.dias[0].key&&d<=r.dias[r.dias.length-1].key).map(([tipo,d],k)=><small className="marco" key={t.name+d+k}>◆ {fmtDay(d)} · {tipo} · {t.name}</small>))}
      </div>;
    })}
    <p className="muted small">{n===1?"Comparação com o dia anterior.":"Comparamos os "+n+" dias escolhidos com os "+n+" dias imediatamente anteriores."}
      {i===3&&(p.parcial||prev.parcial)?" O tempo inclui apenas durações informadas.":""}
      {linhas.some(par=>par.some(g=>medida(resumo(g))==null))?" O traço indica falta de dados.":""}</p>
    {linhas.length>1&&<details>
      <summary>Ver comparação por datas</summary>
      <div className="ins-bloco"><b>Escolhido</b><b>Anterior</b></div>
      {linhas.map(par=><div className="ins-bloco" key={par[0][0].key}>
        {par.map(g=><span key={g[0].key}>{datas(g,n>365)}<b>{formato(medida(resumo(g)))}</b></span>)}
      </div>)}
    </details>}
  </div>;
}
