import { textoNutricao } from "./medidas";
import { LinhaCrise } from "./LinhaCrise";
import { textoImpacto } from "./impacto";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { IconFechar } from "./Icons";
import { dayKey, fmtDay, fmtDuration, fmtTime, type Crisis, type Dia } from "./api";
import { dataLocal, decimal, type DiaResumo } from "./insights";
import { emAndamento } from "./logic";
import { ALIMENTOS, ALIVIO, HABITOS, LADOS, SINTOMAS, intensidadeFaixa, irradiacao, remedioTexto, rotulos, tipoDor } from "./opcoes";

export function JanelaResumo({titulo,fechar,children}:{titulo:string;fechar:()=>void;children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} className="ins-janela" aria-labelledby="ins-titulo" onCancel={fechar}
    onClick={e=>{if(e.target===e.currentTarget) fechar()}}>
    <div>
      <div className="ins-topo">
        <h3 id="ins-titulo">{titulo}</h3>
        <button type="button" aria-label="Fechar" onClick={fechar}><IconFechar/></button>
      </div>
      <div className="ins-conteudo">{children}</div>
    </div>
  </dialog>;
}

function Campo({nome,valor}:{nome:string;valor?:string|null}) {
  return valor?<p><b>{nome}</b> · {valor}</p>:null;
}

function Rotina({item}:{item:Crisis|Dia}) {
  return <>
    {item.sleep_hours!=null&&<Campo nome="Sono" valor={decimal(item.sleep_hours)+" h"}/>}
    {item.stress!=null&&<Campo nome="Estresse" valor={item.stress+"/10"}/>}
    <Campo nome="Rotina do dia" valor={textoNutricao(item.nutrition)}/>
    <Campo nome="Hábitos" valor={rotulos(HABITOS,item.habits)}/>
    <Campo nome="Alimentos" valor={rotulos(ALIMENTOS,item.foods.filter(f=>f!=="outro"||!item.foods_other))}/>
    <Campo nome="Outro alimento" valor={item.foods_other}/>
  </>;
}

function Remedio({c}:{c:Crisis}) {
  const quando=c.med_at && [fmtDay(dayKey(new Date(c.med_at))),fmtTime(c.med_at)].join(" às ");
  const alivio=c.med_relief_score!=null?c.med_relief_score+"/10":c.med_relief_kind&&ALIVIO[c.med_relief_kind];
  return <>
    {c.medication&&<Campo nome="Remédio" valor={[remedioTexto(c),quando].filter(Boolean).join(" · ")}/>}
    <Campo nome="Alívio" valor={alivio}/>
  </>;
}

export function RegistroDia({dia,fechar}:{dia:DiaResumo;fechar:()=>void}) {
  const titulo=dataLocal(dia.key).toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"});
  return <JanelaResumo titulo={titulo} fechar={fechar}>
    {!dia.dor.length&&!dia.check&&<p>{dia.meds.length?"Nenhuma crise registrada nesta data.":"Nenhum registro neste dia."}</p>}
    {dia.min>0&&(dia.dor.length>1||dia.dor.some(c=>c.day!==dia.key||c.duration_min!=null&&c.duration_min>dia.min))&&
      <Campo nome="Tempo registrado neste dia" valor={fmtDuration(Math.round(dia.min))}/>}
    {dia.dor.map(c=>{
      const continuacao=c.day!==dia.key;
      const inicio=continuacao?"Continuação de "+fmtDay(c.day):"Crise";
      const hora=fmtTime(c.at);
      return <article key={c.id}>
        <strong>{inicio} · {hora}</strong>
        {c.intensity!=null&&<Campo nome="Intensidade" valor={(c.intensity_approx===1?"":c.intensity+"/10 · ")+intensidadeFaixa(c.intensity)}/>}
        {c.duration_min!=null?<Campo nome="Duração da crise" valor={fmtDuration(c.duration_min)}/>:
          !!emAndamento([c],new Date())&&<p>Em andamento</p>}
        <Campo nome="Local" valor={rotulos(LADOS,c.sides)}/>
        <Campo nome="Tipo de dor" valor={tipoDor(c)}/>
        <Campo nome="Irradiação" valor={irradiacao(c)}/>
        <Campo nome="Sintomas" valor={rotulos(SINTOMAS,c.symptoms)}/>
        {c.tracking?.pain?.length||c.tracking?.doses?.length||c.tracking?.effects?<LinhaCrise c={c}/>:<Remedio c={c}/>}
        <Campo nome="Impacto na rotina" valor={textoImpacto(c)}/>
        <Rotina item={c}/>
        <Campo nome="Anotações" valor={c.notes}/>
      </article>;
    })}
    {dia.meds.filter(c=>!dia.dor.some(d=>d.id===c.id)).map((c,i)=><article key={i}>
      <strong>Remédio da crise de {fmtDay(c.day)}</strong><Remedio c={c}/>
    </article>)}
    {dia.check&&<article><strong>{dia.dor.length?"Check-in do dia":"Dia sem crise"}</strong><Rotina item={dia.check}/></article>}
    <div className="ins-voltar"><button className="primary wide" onClick={fechar}>Voltar ao calendário</button></div>
  </JanelaResumo>;
}
