import type { Crisis } from "./api";
import { IRRADIACOES, LADOS, SINTOMAS, TIPOS_DOR, rotulo } from "./opcoes";
import { distribution } from "./stats";
import { Frequencia } from "./CardAnalise";

const campos = {
  sides:["Regiões marcadas",LADOS], irradiation:["Irradiação",IRRADIACOES],
  pain_types:["Tipos de dor",TIPOS_DOR], symptoms:["Sintomas",SINTOMAS]
} as const;

export function Distribuicoes({list,camposVisiveis=["sides","irradiation","pain_types","symptoms"],compacto=false}:
  {list:Crisis[];camposVisiveis?:(keyof typeof campos)[];compacto?:boolean}) {
  return <>{camposVisiveis.map(k=>{
    const [titulo,opcoes]=campos[k];
    const linhas=distribution(list,k);
    if(compacto) return <p className="dist" key={k}><b>{titulo}</b> {linhas.map(r=>rotulo(opcoes,r.id)+" ("+r.count+")").join(", ")||"—"}</p>;
    return <div className="subgrupo" key={k}>
      <h4>{titulo}</h4>
      {!linhas.length&&<p className="muted small">Sem registros no período.</p>}
      {linhas.map(r=><Frequencia key={r.id} nome={rotulo(opcoes,r.id)} n={r.count} total={list.length}/>)}
    </div>;
  })}</>;
}
