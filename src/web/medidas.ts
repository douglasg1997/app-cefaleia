import { type Nutricao, type Plano, intervalos } from "../acompanhamento";
import { type DiaResumo, type Periodo, decimal,resumo } from "./insights";
import { faixa,nota,tempo } from "./formatarResumo";
import { efficacy as eficaciaMedia } from "./stats";
import { rotulo,ALIMENTOS } from "./opcoes";

export function textoNutricao(n?:Nutricao) {
  return [n?.water!=null&&n.water+" ml",n?.gap&&"Jejum · "+n.gap,n?.caffeine!=null&&"Cafeína · "+n.caffeine+(n.caffeine===4?"+":""),
    n?.drinks?.join(", "),n?.adherence&&"Tratamento · "+n.adherence,
    ...Object.entries(n?.times??{}).map(([k,v])=>rotulo(ALIMENTOS,k)+" · "+v)].filter(Boolean).join(" / ");
}
function indicadores(ds:DiaResumo[]) {
  const cada=ds.map(d=>{
    const registros=[d.check,...d.inicios].flatMap(c=>c?.nutrition?[c.nutrition]:[]);
    return {agua:registros.find(n=>n.water!=null)?.water,cafe:registros.find(n=>n.caffeine!=null)?.caffeine,
      gap:registros.find(n=>n.gap)?.gap};
  });
  const media=(valores:(number|undefined|null)[],f:(n:number)=>string)=>{
    const a=valores.filter((n):n is number=>n!=null);
    return a.length?f(a.reduce((s,n)=>s+n,0)/a.length)+" ("+a.length+")":"—";
  };
  const indice=(a:boolean[])=>a.length?a.filter(Boolean).length+"/"+a.length:"—";
  return [
    media(cada.map(d=>d.agua),n=>decimal(n/1000)+" L"),
    media(cada.map(d=>d.cafe),decimal),
    media(ds.map(d=>d.sono),n=>tempo(n*60)),
    indice(cada.filter(d=>d.gap&&d.gap!=="Não sei").map(d=>intervalos.indexOf(d.gap!)>=2)),
    indice(ds.filter(d=>d.habits.length||d.revisado).map(d=>d.habits.includes("alcool")))
  ];
}
export function compararRotina(p:Periodo) {
  const a=indicadores(p.dor),b=indicadores(p.sem);
  return ["Água","Cafeína (porções)","Sono","Jejum > 5 h","Álcool"].map((k,i)=>[k,a[i],b[i]]);
}

export function antesDepois(plano:Plano,p:Periodo,prev:Periodo){
  const todos=[...prev.dias,...p.dias];
  const i=todos.findIndex(d=>d.key===plano.start);
  if(i<1)return null;
  const n=Math.min(i,30,todos.slice(i).filter(d=>!plano.end||d.key<=plano.end).length);
  if(!n)return null;
  const antes=resumo(todos.slice(i-n,i)),depois=resumo(todos.slice(i,i+n));
  const valores=(r:Periodo)=>[r.preenchidos+"/"+n,r.preenchidos?String(r.dor.length):"—",nota(r.avgIntensity),tempo(r.avgDurationMin),r.preenchidos||r.meds.length?String(r.daysWithMedication):"—"];
  const a=valores(antes),b=valores(depois);
  return {periodos:faixa(antes)+" × "+faixa(depois),linhas:["Dias preenchidos","Dias com dor","Intensidade média","Duração média","Dias com remédio"].map((k,j)=>[k,a[j],b[j]])};
}
export function uso(p:Periodo) {
  const grupos=new Map<number,typeof p.meds>();
  for(const d of p.meds)grupos.set(d.id,[...grupos.get(d.id)??[],d]);
  const todos=[...grupos.values()];
  // A primeira tomada mantém os campos da crise. Uma dose adicional pode cair sozinha no período.
  const primeira=p.meds.filter(d=>!d.ordem),outras=p.meds.filter(d=>!!d.ordem);
  const a=eficaciaMedia(primeira),b=eficaciaMedia(outras);
  return [
    ["Tomadas",String(p.meds.length)],
    ["Crises com várias tomadas",String(todos.filter(g=>g.length>1).length)],
    ["Crises com remédios diferentes",String(todos.filter(g=>new Set(g.flatMap(d=>d.medication?[d.medication.trim().toLowerCase()]:[])).size>1).length)],
    ["Até a primeira tomada",tempo(a.tempoMedio)],
    ["Alívio na primeira tomada",nota(a.media)],
    ["Alívio nas seguintes",nota(b.media)]
  ];
}
