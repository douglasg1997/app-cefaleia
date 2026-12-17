import type { Plano } from "../acompanhamento";
import { Evolucao } from "./Evolucao";
import { IconCalendario, IconPulso, IconRelogio, IconRemedio } from "./Icons";
import type { Periodo } from "./insights";
import { faixa, diasTexto, nota, tempo } from "./formatarResumo";
export function Indicadores({p}:{p:Periodo}) {
  return <>
    <div className="dupla-principal">
      <div><strong>{p.dor.length}</strong>{p.dor.length===1?"Dia com dor":"Dias com dor"}</div>
      <div><strong>{p.total}</strong>{p.total===1?"Crise iniciada":"Crises iniciadas"}</div>
    </div>
    <div className="trio">
      <div><IconPulso/><strong>{nota(p.avgIntensity)}</strong>Intensidade média</div>
      <div><IconRelogio/><strong>{tempo(p.minutos)}</strong>Tempo com dor{p.parcial?"*":""}</div>
      <div><IconRemedio/><strong>{p.daysWithMedication}</strong>Dias com remédio</div>
    </div>
    {p.parcial&&<p className="muted small">* Apenas durações informadas.</p>}
  </>;
}

export function CardsResumo({p,prev,plans}:{p:Periodo;prev:Periodo;plans:Plano[]}) {
  const dif=p.dor.length-prev.dor.length;
  const completo=p.preenchidos===p.dias.length&&prev.preenchidos===prev.dias.length;
  const variacao=completo&&prev.dor.length&&dif?Math.round(Math.abs(dif)*100/prev.dor.length):0;
  const mudanca=dif===0?"Mesmo número de dias com dor":diasTexto(Math.abs(dif))+" com dor a "+(dif>0?"mais":"menos");
  return <section className="card sintese">
    <h3><IconCalendario/>{faixa(p)}</h3>
    <Indicadores p={p}/>
    <p className="sintese-frase">{!p.preenchidos?"Sem registros de dor ou check-ins no período.":!prev.preenchidos?"Sem registros no período anterior.":mudanca+(variacao?" ("+variacao+"%)":"")+" em relação a "+faixa(prev)+"."}</p>
    {!!p.preenchidos&&!!prev.preenchidos&&(p.preenchidos<p.dias.length||prev.preenchidos<prev.dias.length)&&
      <p className="muted small">Dias preenchidos · {p.preenchidos} de {p.dias.length} agora e {prev.preenchidos} antes. Dias sem registro ficam em aberto.</p>}
    <details><summary>Comparar períodos</summary><Evolucao plans={plans} p={p} prev={prev}/></details>
  </section>;
}
