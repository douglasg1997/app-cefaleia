import { type Plano } from "../acompanhamento";
import { IconPrato,IconRemedio } from "./Icons";
import { fmtDay } from "./api";
import type { Periodo } from "./insights";
import { antesDepois,compararRotina,uso } from "./medidas";

function Tabela({linhas,a,b}:{linhas:string[][];a:string;b:string}){
  return <table className="doses novas"><thead><tr><th>Indicador</th><th>{a}</th><th>{b}</th></tr></thead>
    <tbody>{linhas.map(([nome,x,y])=><tr key={nome}><th scope="row">{nome}</th><td>{x}</td><td>{y}</td></tr>)}</tbody></table>;
}
export function RotinaResumo({p}:{p:Periodo}){
  return <section className="card sobre"><h3><IconPrato/>Nutrição e sono</h3>
    <Tabela linhas={compararRotina(p).filter(l=>l.slice(1).some(v=>v!=="—"))} a="Com dor" b="Sem crise"/>
    <p className="muted small">Médias com o número de dias entre parênteses. Cafeína de 4 ou mais conta como 4. Jejum e álcool mostram dias marcados sobre dias informados. O check-in tem prioridade sobre a crise. As associações não confirmam causas.</p>
  </section>;
}

export function UsoResumo({p}:{p:Periodo}) {
  return <div className="subgrupo"><h4>Tomadas no período</h4><div className="sobre-linhas">
    {uso(p).map(([k,v])=><div key={k}>{k}<b>{v}</b></div>)}
  </div><small className="muted">A ordem segue o registro. O tempo até a primeira tomada usa horários conhecidos até 24 h após o início. O alívio é o informado por tomada. O traço indica dados insuficientes.</small></div>;
}
export function PlanosResumo({plans,p,prev}:{plans:Plano[];p:Periodo;prev:Periodo}){
  const ativos=plans.filter(t=>t.start<=p.dias[p.dias.length-1].key&&(!t.end||t.end>=p.dias[0].key));
  const dias=p.dias.flatMap(d=>d.check?.nutrition?.adherence?[d.check.nutrition.adherence]:[]);
  if(!ativos.length&&!dias.length)return null;
  return <section className="card sobre"><h3><IconRemedio/>Tratamento contínuo</h3>
    {dias.length?<p>Seguiu o tratamento em {dias.filter(x=>x==="Sim").length} de {dias.length} dias respondidos · Parcialmente em {dias.filter(x=>x==="Parcialmente").length} · Não em {dias.filter(x=>x==="Não").length}</p>:<p>Sem respostas sobre adesão no período.</p>}
    {ativos.map((t,i)=>{
      const r=antesDepois(t,p,prev);
      return <div className="subgrupo" key={i}><h4>{t.name}</h4>
        <p>{[t.kind,t.dose,t.frequency,fmtDay(t.start)+(t.end?" até "+fmtDay(t.end):" em diante")].filter(Boolean).join(" · ")}</p>
        {r?<><small>{r.periodos}</small><Tabela linhas={r.linhas} a="Antes" b="Depois"/></>:<small>Inclua o início do tratamento e os dias anteriores no período para comparar.</small>}
      </div>;
    })}
    <p className="muted small">A resposta diária vale para o conjunto dos tratamentos. Comparamos até 30 dias de cada lado da data de início. Diferenças observadas não comprovam efeito do tratamento.</p>
  </section>;
}
