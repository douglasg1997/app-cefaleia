import { dayKey, fmtTime, isNoTime, type Crisis } from "./api";
import { ALIVIO, intensidadeFaixa } from "./opcoes";
import type { Leitura } from "../acompanhamento";

export type Tomada=Crisis & {ordem?:number};
export function tomadas(c:Crisis):Tomada[] {
  const primeira=c.medication?.trim()||c.med_relief_score!=null||c.med_relief_kind?[c]:[];
  return [...primeira,...(c.tracking?.doses??[]).map((d,i)=>({...c,...d,ordem:i+2,tracking:{effects:d.effects}}))];
}
export function leituras(c:Crisis):Leitura[] {
  return c.tracking?.pain?.length?c.tracking.pain:c.intensity==null?[]:[{at:c.at,value:c.intensity,approx:c.intensity_approx===1}];
}
export function pico(pain:Leitura[]) {
  const max=[...pain].sort((a,b)=>b.value-a.value||Number(a.approx)-Number(b.approx))[0];
  return {intensity:max?.value??null,intensity_approx:max?Number(max.approx):null};
}
export function novaNota(c:Crisis,value:number,approx=false) {
  const pain=[...leituras(c),{at:new Date().toISOString(),value,approx}];
  return {...pico(pain),tracking:{...c.tracking,pain}};
}
export function eventos(c:Crisis) {
  const registros=[
    ...leituras(c).map(p=>({at:p.at,label:"Dor · "+(p.approx?intensidadeFaixa(p.value):p.value+"/10"),score:p.value})),
    ...tomadas(c).map((d,i)=>({at:d.med_at,label:[(i+1)+"ª tomada",d.medication||"Remédio",d.med_dose,d.med_qty&&"Qtd. "+d.med_qty,
      d.med_relief_score!=null?"Alívio "+d.med_relief_score+"/10":d.med_relief_kind&&ALIVIO[d.med_relief_kind],
      d.tracking?.effects&&"Efeitos · "+d.tracking.effects].filter(Boolean).join(" · "),score:null}))
  ];
  if(c.duration_min!=null&&!isNoTime(new Date(c.at))) registros.push({at:new Date(+new Date(c.at)+c.duration_min*60000).toISOString(),label:"Crise encerrada",score:null});
  return registros.sort((a,b)=>{
    if(!a.at||!b.at)return Number(!a.at)-Number(!b.at);
    return Math.floor(Date.parse(a.at)/60000)-Math.floor(Date.parse(b.at)/60000);
  }).map(e=>({...e,hora:e.at&&!isNoTime(new Date(e.at))?
    (dayKey(new Date(e.at))!==c.day?new Date(e.at).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})+" ":"")+fmtTime(e.at):"Sem hora"}));
}
