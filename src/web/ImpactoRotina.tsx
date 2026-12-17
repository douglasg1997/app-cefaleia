import { useState } from "react";
import { api, fmtDuration, plural, type Crisis } from "./api";
import { IconCalendario, IconCheck, IconLua } from "./Icons";
import { AREAS, IMPACTO } from "./opcoes";
import { contarImpacto, type Impacto } from "./impacto";
import "./impacto.css";

const descricoes=["Segui minha rotina normalmente.","Continuei com algum desconforto.","Reduzi minhas atividades.","Interrompi minhas atividades."];
const cores=["#86dfb4","#ffe07d","#ffb47e","#ff7c80"];
const desenhos:Record<string,string>={
  trabalho:"M3 7h18v13H3z M8 7V4h8v3 M3 11q9 4 18 0 M12 12v3",
  estudos:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  casa:"M2 11 12 3l10 8 M5 9v12h5v-7h4v7h5V9",
  exercicio:"M2 12h20 M5 6v12 M8 4v16 M16 4v16 M19 6v12",
  social:"M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M2 20q0-6 6-6t6 6 M16 5a3 3 0 0 1 0 6 M17 14q5 0 5 6",
  repouso:"M2 5v15m0-4h20v4 M2 13h20v3 M10 13V8h8q4 0 4 5 M8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  tempo:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2"
};
function Simbolo({id}:{id:string}){
  return <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={desenhos[id]}/></svg>;
}

export function ImpactoSalvo({c,recarregar,salvo,erro}:{
  c:Crisis; recarregar:()=>Promise<unknown>; salvo?:(c:Crisis)=>void; erro:(s:string)=>void;
}) {
  const [busy,setBusy]=useState(false);
  async function mudar(campos:Impacto) {
    setBusy(true);
    try {
      const r=await api<Crisis>("/crises/"+c.id,"PATCH",campos);
      salvo?.(r);
      await recarregar();
    } catch(e) { erro((e as Error).message); }
    finally { setBusy(false); }
  }
  return <PerguntaImpacto c={c} busy={busy} mudar={mudar}/>;
}

export function PerguntaImpacto({c,mudar,busy=false}:{c:Impacto;mudar:(v:Impacto)=>void;busy?:boolean}) {
  const areas=c.impact_areas??[], h=Math.floor((c.lost_min??0)/60), m=(c.lost_min??0)%60;
  function alternar(id:string){
    const proximas=areas.includes(id)?areas.filter(a=>a!==id && !(id==="trabalho"&&a==="falta")):[...areas,id];
    mudar({...campos,impact_areas:proximas});
  }
  const campos={impact:c.impact,impact_areas:areas,lost_min:c.lost_min};
  return <fieldset className="impacto" disabled={busy}>
    <legend>Quanto essa crise afetou seu dia?</legend>
    <p className="muted small">Opcional · Toque de novo para desmarcar.</p>
    {IMPACTO.map((nome,i)=><button key={nome} type="button" aria-pressed={c.impact===i}
      onClick={()=>mudar({impact:c.impact===i?null:i,impact_areas:i>=2&&c.impact!==i?areas:[],lost_min:i>=2&&c.impact!==i?c.lost_min:null})}>
      <i style={{background:cores[i]}}/><span><b>{nome}</b><small>{descricoes[i]}</small></span>
      {c.impact===i&&<IconCheck/>}
    </button>)}
    {(c.impact??0)>=2&&<>
      <b>O que mudou na sua rotina?</b>
      <div className="areas-impacto">{AREAS.slice(0,6).map(a=><button type="button" key={a.id} aria-pressed={areas.includes(a.id)} onClick={()=>alternar(a.id)}>
        <Simbolo id={a.id}/>{a.label}</button>)}</div>
      {areas.includes("trabalho")&&<button type="button" aria-pressed={areas.includes("falta")} onClick={()=>alternar("falta")}>
        <IconCalendario/>Faltei ao trabalho{areas.includes("falta")&&<IconCheck/>}</button>}
      <b>Tempo perdido nas atividades</b>
      <div className="tempo-impacto">
        {["Horas","Minutos"].map((nome,i)=><label key={nome}>{nome}
          <select value={c.lost_min==null?"":i?m:h} onChange={e=>{
            const n=Number(e.target.value);
            mudar({...campos,lost_min:e.target.value===""?null:i?h*60+n:Math.min(4320,n*60+m)});
          }}><option value="">—</option>
          {Array.from({length:i?(h===72?1:60):73},(_,n)=><option key={n} value={n}>{n}</option>)}</select>
        </label>)}
        <button type="button" disabled={c.lost_min==null} onClick={()=>mudar({...campos,lost_min:null})}>Limpar</button>
      </div>
    </>}
  </fieldset>;
}

export function ResumoImpacto({list,relatorio=false}:{list:Crisis[];relatorio?:boolean}) {
  const r=contarImpacto(list);
  return <section className={relatorio?"impacto-resumo":"card impacto-resumo"}>
    <h3><IconCalendario/>Impacto na rotina</h3>
    {!r.respostas?<p className="muted">Sem respostas neste período. Você pode informar o impacto ao encerrar a crise ou em Duração no histórico.</p>:<>
      <div className="impacto-grade">
        <div><IconCalendario/><strong>{plural(r.dias,"dia","dias")}</strong>Com atividades afetadas</div>
        <div><Simbolo id="tempo"/><strong>{r.minutos==null?"—":fmtDuration(r.minutos)}</strong>Tempo perdido</div>
        <div><IconLua/><strong>{plural(r.repouso,"crise","crises")}</strong>Com repouso</div>
        <div><Simbolo id="trabalho"/><strong>{plural(r.faltas,"dia","dias")}</strong>Com falta ao trabalho</div>
      </div>
      <p className="muted small">Impacto informado em {r.respostas} de {plural(list.length,"crise","crises")}. Tempo informado em {plural(r.tempos,"crise","crises")}. Dias afetados incluem impacto moderado ou alto e são contados pela data de início.</p>
    </>}
  </section>;
}
