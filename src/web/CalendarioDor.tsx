import { useState } from "react";
import { pct } from "./insights";
import { RegistroDia } from "./JanelaResumo";
import { fmtDay } from "./api";
import { IconAvancar, IconRemedio } from "./Icons";
import { dataLocal, type DiaResumo, type Periodo } from "./insights";

const estados = ["Sem registro","Sem crise","Leve","Moderada","Forte","Sem nota"];
function nivel(d:DiaResumo) {
  if(!d.dor.length) return d.check ? 1 : 0;
  return d.intensidade==null?5:d.intensidade<=3?2:d.intensidade<=6?3:4;
}
export function CalendarioDor({p}:{p:Periodo}) {
  const [dia,abrir]=useState<DiaResumo|null>(null);
  const meses = [...new Set(p.dias.map(d=>d.key.slice(0,7)))];
  const [indice,set] = useState(meses.length-1);
  const dias = p.dias.filter(d=>d.key.startsWith(meses[indice]));
  const primeiro = dataLocal(dias[0].key);
  const titulo = primeiro.toLocaleDateString("pt-BR",{month:"long",year:"numeric"});
  return <section className="card ins-cal">
    <div className="ins-mes">
      <button aria-label="Mês anterior" onClick={()=>set(indice-1)} disabled={!indice}><IconAvancar/></button>
      <h3 aria-live="polite">{titulo}</h3>
      <button aria-label="Próximo mês" onClick={()=>set(indice+1)} disabled={indice===meses.length-1}><IconAvancar/></button>
    </div>
    <div className="ins-dias">
      {["D","S","T","Q","Q","S","S"].map((l,i)=><small key={i}>{l}</small>)}
      {dias.map((d,i)=>{
        const n=nivel(d);
        const label=fmtDay(d.key)+", "+estados[n]+(d.meds.length?", com remédio":"");
        return <button key={d.key} data-semana={dataLocal(d.key).toLocaleDateString("pt-BR",{weekday:"short"})} style={i===0?{gridColumnStart:primeiro.getDay()+1}:undefined} aria-label={label} aria-haspopup="dialog" onClick={()=>abrir(d)}>
          <span data-n={n}>{Number(d.key.slice(-2))}{!!d.meds.length&&<IconRemedio/>}</span>
        </button>;
      })}
    </div>
    <div className="ins-legenda">{[1,2,3,4,5,0].map(i=><span key={i}><i data-n={i}/>{estados[i]}</span>)}<span><IconRemedio/>Remédio</span></div>
    <div className="cal-total">
      <b>Período completo</b>
      <div className="trio">
        <div><strong>{p.dor.length}</strong>Com dor</div>
        <div><strong>{p.sem.length}</strong>Sem crise</div>
        <div><strong>{p.dias.length-p.preenchidos}</strong>Sem registro</div>
      </div>
      <div className="ins-cobertura">
        <span>{p.preenchidos} de {p.dias.length} dias preenchidos</span>
        <b>{pct(p.preenchidos,p.dias.length)}</b>
        <div className="meter"><i style={{width:pct(p.preenchidos,p.dias.length)}}/></div>
      </div>
    </div>
    <p className="muted small">Cada data mostra a maior intensidade do dia. Toque para ver os registros.</p>
    {dia&&<RegistroDia dia={dia} fechar={()=>abrir(null)}/>}
  </section>;
}
