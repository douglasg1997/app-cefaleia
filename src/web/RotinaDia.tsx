import { useEffect, useState } from "react";
import { adesao,bebidas,intervalos,tratamentos,turnos,type Nutricao,type Plano } from "../acompanhamento";
import { api,dayKey,fmtDay,type Profile } from "./api";
import { ALIMENTOS, rotulo } from "./opcoes";
import { IconRemedio } from "./Icons";
import { Chip } from "./Chip";
import "./rotina.css";

export function Planos({value,mudar}:{value:Plano[];mudar:(v:Plano[])=>void}){
  const [novo,abrir]=useState(-1);
  const [remover,pedir]=useState<number|null>(null);
  return <div className="v3 planos">
    <h3><IconRemedio/>Meu tratamento</h3>
    <p className="muted small">Acompanhamentos contínuos. Registre os remédios de crise na própria crise.</p>
    {value.map((p,i)=>{
      const set=(patch:Partial<Plano>)=>mudar(value.map((a,j)=>i===j?{...a,...patch}:a));
      return <details key={i} open={novo===i}>
        <summary>{p.name||"Novo tratamento"} · {p.start?fmtDay(p.start):"Definir início"}{p.end&&" a "+fmtDay(p.end)}</summary>
        <label>Tipo<select value={p.kind} onChange={e=>set({kind:e.target.value})}>{tratamentos.map(t=><option key={t}>{t}</option>)}</select></label>
        <label>Nome<input required maxLength={200} value={p.name} onChange={e=>set({name:e.target.value})}/></label>
        <div className="pair">
          <label>Dosagem<input maxLength={200} value={p.dose} onChange={e=>set({dose:e.target.value})}/></label>
          <label>Frequência<input maxLength={200} value={p.frequency} onChange={e=>set({frequency:e.target.value})}/></label>
        </div>
        <div className="pair">
          <label>Início<input required type="date" value={p.start} onChange={e=>set({start:e.target.value})}/></label>
          <label>Fim opcional<input type="date" min={p.start} value={p.end} onChange={e=>set({end:e.target.value})}/></label>
        </div>
        <p className="small muted">Para registrar uma mudança, preencha o fim e adicione uma nova etapa.</p>
        {remover===i?<div className="duo">
          <button type="button" className="secondary" onClick={()=>pedir(null)}>Cancelar</button>
          <button type="button" className="secondary" onClick={()=>{mudar(value.filter((_,j)=>i!==j));pedir(null)}}>Confirmar exclusão</button>
        </div>:<button type="button" className="link" onClick={()=>pedir(i)}>Excluir tratamento</button>}
      </details>;
    })}
    <button type="button" className="secondary wide" onClick={()=>{abrir(value.length);mudar([...value,{kind:tratamentos[0],name:"",dose:"",frequency:"",start:dayKey(new Date()),end:""}])}}>＋ Adicionar tratamento</button>
  </div>;
}

export function Adesao({day,value,mudar}:{day:string;value?:string;mudar:(v?:string)=>void}){
  const [lista,set]=useState<Plano[]>([]);
  useEffect(()=>{api<Profile>("/profile").then(p=>set(p.plans??[])).catch(()=>{})},[]);
  const ativos=lista.filter(p=>p.start<=day&&(!p.end||p.end>=day));
  if(!ativos.length&&!value)return null;
  return <div className="v3 adesao">
    <strong>Seguiu seu tratamento neste dia?</strong>
    <small>{ativos.map(p=>p.name).join(" · ")}</small>
    <div className="chips">{adesao.map(a=><Chip key={a} on={a===value} onClick={()=>mudar(value===a?undefined:a)}>{a}</Chip>)}</div>
  </div>;
}

export function Nutrientes({n,foods,mudar}:{n:Nutricao;foods:string[];mudar:(v:Nutricao)=>void}){
  const set=(patch:Nutricao)=>mudar({...n,...patch});
  const agua=n.water??0;
  const drinks=n.drinks??[];
  return <details className="v3 nutrientes">
    <summary>Água, refeições e cafeína</summary>
    <strong>Água consumida · {n.water==null?"—":(agua/1000).toLocaleString("pt-BR")+" L"}</strong>
    <div className="agua">
      <button type="button" className="secondary" disabled={!agua} onClick={()=>set({water:Math.max(0,agua-250)})}>−250 ml</button>
      <button type="button" className="secondary" disabled={agua>=20000} onClick={()=>set({water:Math.min(20000,agua+250)})}>+250 ml</button>
      <button type="button" className="link" disabled={n.water==null} onClick={()=>set({water:undefined})}>Limpar</button>
    </div>
    <div className="chips">{[500,1000,1500,2000,2500].map(v=><Chip key={v} on={n.water===v} onClick={()=>set({water:v})}>{(v/1000).toLocaleString("pt-BR")} L</Chip>)}</div>
    <label>Maior intervalo sem comer<select value={n.gap??""} onChange={e=>set({gap:e.target.value||undefined})}><option value="">Não informado</option>
      {intervalos.map(v=><option key={v}>{v}</option>)}</select></label>
    <strong>Porções de cafeína</strong>
    <div className="chips">{["Nenhuma","1","2","3","4+"].map((v,i)=><Chip key={v} on={n.caffeine===i} onClick={()=>set({caffeine:n.caffeine===i?undefined:i,drinks:i===0||n.caffeine===i?[]:drinks})}>{v}</Chip>)}</div>
    {!!n.caffeine&&<div className="chips">{bebidas.map(v=><Chip key={v} on={drinks.includes(v)} onClick={()=>set({drinks:drinks.includes(v)?drinks.filter(x=>x!==v):[...drinks,v]})}>{v}</Chip>)}</div>}
  </details>;
}
export function Horarios({n,foods,mudar}:{n:Nutricao;foods:string[];mudar:(v:Nutricao)=>void}){
  if(!foods.length)return null;
  return <details className="v3 horarios"><summary>Horários dos alimentos</summary>
    {foods.map(id=>{
      const valor=n.times?.[id]??"";
      function set(t:string){
        const times={...n.times}; if(t)times[id]=t;else delete times[id];
        mudar({...n,times});
      }
      return <div key={id}><strong>{rotulo(ALIMENTOS,id)}</strong>
        <div className="chips">{turnos.map(v=><Chip key={v} on={valor===v} onClick={()=>set(valor===v?"":v)}>{v}</Chip>)}</div>
        <label>Ou hora exata<input type="time" value={valor.includes(":")?valor:""} onChange={e=>set(e.target.value)}/></label>
      </div>;
    })}
  </details>;
}
export function limparHorarios(n:Nutricao|undefined,foods:string[]) {
  if(!n?.times)return n;
  return {...n,times:Object.fromEntries(Object.entries(n.times).filter(([id])=>foods.includes(id)))};
}
