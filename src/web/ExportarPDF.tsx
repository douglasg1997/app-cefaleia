import { useState } from "react";
import { fmtDay, type Profile } from "./api";
import type { Periodo } from "./insights";
import type { OpcoesPDF } from "./relatorioPDF";
import { JanelaResumo } from "./JanelaResumo";
import { IconDownload, IconLivro, IconPrato, IconPulso, IconCalendario } from "./Icons";
import "./exportar.css";

const formatos=[
  ["completa","Consulta completa","2 páginas",IconLivro],
  ["medico","Médico","1 página",IconPulso],
  ["nutricional","Nutricional","1 página",IconPrato],
  ["diario","Diário detalhado","Extensão variável",IconCalendario]
] as const;
const anexos=[["crises","Histórico das crises"],["meds","Linha do tempo das medicações"],["rotina","Diário alimentar completo"]] as const;
const inicial:OpcoesPDF={formato:"completa",perfil:false,crises:false,meds:false,rotina:false,notas:[]};

export function ExportarPDF({p,prev,perfil}:{p:Periodo;prev:Periodo;perfil:Profile|null}){
  const [aberto,abrir]=useState(false),[op,setOp]=useState(inicial);
  const [erro,msg]=useState(""),[busy,set]=useState(false);
  const diario=op.formato==="diario";
  const notas=p.list.filter(c=>c.notes?.trim());
  async function baixar(){
    set(true);msg("");
    try{
      const {gerarPDF}=await import("./relatorioPDF");
      const bytes=await gerarPDF(p,prev,perfil,op);
      const a=document.createElement("a");
      a.href=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:"application/pdf"}));
      a.download="Enxaqueca-"+op.formato+"-"+p.dias[0].key+"-"+p.dias[p.dias.length-1].key+".pdf";
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      abrir(false);
    }catch{msg("Não foi possível gerar o PDF. Tente novamente.")}
    finally{set(false)}
  }
  return <div className="v3 exportar">
    <button className="primary wide" onClick={()=>{setOp(inicial);msg("");abrir(true)}} disabled={!p.preenchidos&&!p.meds.length}><IconDownload/>Gerar relatório</button>
    <small>Escolha o formato e os anexos. O PDF é gerado neste aparelho.</small>
    {aberto&&<JanelaResumo titulo="Gerar relatório" fechar={()=>abrir(false)}>
      <div className="pdf-op">
        <p>{fmtDay(p.dias[0].key)} a {fmtDay(p.dias[p.dias.length-1].key)} · {p.preenchidos} de {p.dias.length} dias</p>
        <div className="pdf-formatos" role="group" aria-label="Formato do relatório">
          {formatos.map(([id,t,n,Icon])=><button type="button" key={id} aria-pressed={op.formato===id} onClick={()=>setOp({...op,formato:id})}><Icon/><b>{t}</b><span>{n}</span></button>)}
        </div>
        <h4>Dados e anexos</h4>
        <label><input type="checkbox" checked={op.perfil} disabled={!perfil} onChange={e=>setOp({...op,perfil:e.target.checked})}/>Nome e dados do perfil</label>
        {anexos.map(([k,t])=><label key={k}><input type="checkbox" disabled={diario} checked={diario||op[k]} onChange={e=>setOp({...op,[k]:e.target.checked})}/>{t}</label>)}
        {!!notas.length&&<details><summary>Anotações pessoais · {op.notas.length} de {notas.length}</summary>
          <button type="button" className="link" onClick={()=>setOp({...op,notas:op.notas.length?[]:notas.map(c=>c.id)})}>{op.notas.length?"Limpar seleção":"Selecionar todas"}</button>
          {notas.map(c=><label key={c.id}><input type="checkbox" checked={op.notas.includes(c.id)} onChange={e=>setOp({...op,notas:e.target.checked?[...op.notas,c.id]:op.notas.filter(i=>i!==c.id)})}/><span><b>{fmtDay(c.day)}</b> · {c.notes}</span></label>)}
        </details>}
        <p>{diario?"Inclui os três anexos.":"Anexos ampliam o PDF."} Revise os dados de saúde antes de compartilhar.</p>
        {erro&&<p role="alert">{erro}</p>}
        <div className="ins-voltar"><button className="primary wide" disabled={busy} onClick={baixar}><IconDownload/>{busy?"Preparando…":"Baixar PDF"}</button></div>
      </div>
    </JanelaResumo>}
  </div>;
}
