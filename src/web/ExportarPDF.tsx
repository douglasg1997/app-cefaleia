import { useState } from "react";
import type { Profile } from "./api";
import type { Periodo } from "./insights";
import { IconDownload } from "./Icons";

export function ExportarPDF({p,prev,perfil}:{p:Periodo;prev:Periodo;perfil:Profile|null}){
  const [nome,incluir]=useState(false),[notas,anotar]=useState(false);
  const [erro,msg]=useState(""),[busy,set]=useState(false);
  async function baixar(){
    set(true);msg("");
    try{
      const {gerarPDF}=await import("./relatorioPDF");
      const bytes=await gerarPDF(p,prev,perfil,nome,notas);
      const a=document.createElement("a");
      a.href=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:"application/pdf"}));
      a.download="Diario-"+p.dias[0].key+"-"+p.dias[p.dias.length-1].key+".pdf";
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    }catch{msg("Não foi possível gerar o PDF. Tente novamente.")}
    finally{set(false)}
  }
  return <div className="v3 exportar">
    <button className="primary wide" onClick={baixar} disabled={busy||!p.preenchidos&&!p.meds.length}><IconDownload/>{busy?"Preparando…":"Baixar relatório em PDF"}</button>
    <small>Gerado neste aparelho. Contém dados de saúde e textos dos registros.</small>
    <details><summary>O que incluir no PDF</summary>
      <label><input type="checkbox" checked={nome} onChange={e=>incluir(e.target.checked)}/>Nome e dados do perfil</label>
      <label><input type="checkbox" checked={notas} onChange={e=>anotar(e.target.checked)}/>Anotações das crises</label>
    </details>
    {erro&&<p role="alert">{erro}</p>}
  </div>;
}
