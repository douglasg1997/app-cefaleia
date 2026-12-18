import { useState } from "react";
import { dayKey, fmtTime, type Crisis } from "./api";
import { ALIVIO } from "./opcoes";
import { eventos, leituras, pico } from "./linha";
import type { Dose, Linha } from "../acompanhamento";
import { IconRemedio } from "./Icons";

export function LinhaCrise({c}:{c:Crisis}){
  const itens=eventos(c);
  return itens.length?<div className="linha-crise">{itens.map((e,i)=><div key={i}><time>{e.hora}</time><span>{e.label}
    {e.score!=null&&<i style={{width:e.score*10+"%"}}/>}</span></div>)}</div>:null;
}
export function HistoricoDor({c,mudar}:{c:Crisis;mudar:(v:Partial<Crisis>)=>void}){
  const pain=leituras(c);
  if(!pain.length)return null;
  return <details className="v3"><summary>Evolução da dor · {pain.length}</summary>
    <LinhaCrise c={c}/>
    {pain.length>1&&<button className="secondary wide" type="button" onClick={()=>{
      const antes=pain.slice(0,-1);
      mudar({...pico(antes),tracking:{...c.tracking,pain:antes}});
    }}>Desfazer última nota</button>}
  </details>;
}
const local=(iso:string)=>dayKey(new Date(iso))+"T"+fmtTime(iso);
export function OutrasDoses({c,set}:{c:Crisis;set:(v:Linha)=>void}){
  const linha=c.tracking??{}, doses=linha.doses??[];
  const [aberta,abrir]=useState(-1);
  const update=(i:number,patch:Partial<Dose>)=>set({...linha,doses:doses.map((d,j)=>i===j?{...d,...patch}:d)});
  if(!c.medication&&!doses.length)return null;
  return <div className="v3 extras">
    <button type="button" className="secondary wide" onClick={()=>{
      abrir(doses.length);
      set({...linha,doses:[...doses,{medication:"",med_qty:1,med_dose:null,med_at:null,med_relief_kind:null,med_relief_score:null,effects:""}]});
      requestAnimationFrame(()=>document.querySelector(".extras details[open]")?.scrollIntoView({block:"start"}));
    }}><IconRemedio/>Adicionar outra tomada</button>
    <label>Efeitos indesejados da primeira tomada<input value={linha.effects??""} maxLength={500} placeholder="Opcional" onChange={e=>set({...linha,effects:e.target.value})}/></label>
    {doses.map((d,i)=><details key={i} open={aberta===i} onToggle={e=>{if(e.currentTarget.open) abrir(i)}}>
      <summary>{i+2}ª tomada · {d.medication||"Novo medicamento"} {d.med_at&&fmtTime(d.med_at)}</summary>
      <label>Medicamento<input value={d.medication} maxLength={200} onChange={e=>update(i,{medication:e.target.value})}/></label>
      <div className="pair"><label>Dose<input maxLength={40} value={d.med_dose??""} onChange={e=>update(i,{med_dose:e.target.value||null})}/></label>
      <label>Quantidade<input type="number" min={1} max={20} value={d.med_qty??""} onChange={e=>update(i,{med_qty:e.target.value?+e.target.value:null})}/></label></div>
      <button type="button" className="link" onClick={()=>update(i,{med_at:new Date().toISOString()})}>Usar horário de agora</button>
      <label>Data e hora<input type="datetime-local" max={local(new Date().toISOString())} value={d.med_at?local(d.med_at):""} onChange={e=>update(i,{med_at:e.target.value?new Date(e.target.value).toISOString():null})}/></label>
      <label>Alívio percebido<select value={d.med_relief_kind??d.med_relief_score??""} onChange={e=>{
        const x=e.target.value;
        update(i,{med_relief_kind:x in ALIVIO?x as keyof typeof ALIVIO:null,med_relief_score:x&&!isNaN(+x)?+x:null});
      }}><option value="">Sem avaliação</option>{Object.entries(ALIVIO).map(([v,n])=><option key={v} value={v}>{n}</option>)}
      {Array.from({length:11},(_,n)=><option key={n} value={n}>{n}/10</option>)}</select></label>
      <label>Efeitos indesejados<input value={d.effects} maxLength={500} onChange={e=>update(i,{effects:e.target.value})}/></label>
      <button type="button" className="link" onClick={()=>{abrir(-1);set({...linha,doses:doses.filter((_,j)=>j!==i)})}}>Remover esta tomada</button>
    </details>)}

    {!!doses.length&&<LinhaCrise c={c}/>}
  </div>;
}
