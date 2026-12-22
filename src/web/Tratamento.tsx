import { UsoResumo } from "./NovosIndicadores";
import { IconRemedio } from "./Icons";
import { gruposRemedio, decimal, type Periodo } from "./insights";
import { nota, tempo, faixa } from "./formatarResumo";
import { efficacy } from "./stats";
import { EficaciaRemedio } from "./EficaciaRemedio";
import { CardAnalise } from "./CardAnalise";
import { ALIVIO } from "./opcoes";
import { fmtDay, fmtTime, dayKey } from "./api";

type Dose = ReturnType<typeof gruposRemedio>[number];

function DetalhesDose({g}:{g:Dose}) {
  return <div className="subgrupo">
    <h4>{g.dose||"Dose não informada"}</h4>
    <div className="sobre-linhas">
      <div>Usos registrados<b>{g.total}</b></div>
      {g.quantidades>0&&<div>Comprimidos<b>{decimal(g.qtd)} no total</b></div>}
      <div>Notas de alívio<b>{g.notas} de {g.total}</b></div>
      <div>Tempo médio até tomar<b>{tempo(g.tempoMedio)}</b></div>
      {g.cedo!=null&&g.tarde!=null&&<>
        <div>Alívio até 1 h do início<b>{nota(g.cedo)}</b></div>
        <div>Alívio após 1 h<b>{nota(g.tarde)}</b></div>
      </>}
    </div>
    {g.quantidades>0&&g.quantidades<g.total&&<p className="muted small">Quantidade informada em {g.quantidades} de {g.total} registros.</p>}
    <details><summary>Respostas individuais</summary>
      {g.registros.map((c,i)=><div className="ins-par" key={i}>
        <span>{c.med_at?fmtDay(dayKey(new Date(c.med_at)))+" · "+fmtTime(c.med_at):fmtDay(c.day)+" · sem hora"}{c.tracking?.effects&&" · "+c.tracking.effects}</span>
        <b>{c.med_relief_score!=null?nota(c.med_relief_score):c.med_relief_kind?ALIVIO[c.med_relief_kind]:"Sem avaliação"}</b>
      </div>)}
    </details>
  </div>;
}

export function Medicamentos({p,compacto=false}:{p:Periodo;compacto?:boolean}) {
  const nomes=new Map<string,Dose[]>();
  for(const g of gruposRemedio(p.meds)) {
    const chave=g.nome.toLocaleLowerCase("pt-BR").replace(/\s+/g," ");
    if(!nomes.has(chave)) nomes.set(chave,[]);
    nomes.get(chave)!.push(g);
  }
  if(!nomes.size) return <p className="muted">Nenhum remédio registrado.</p>;
  return <div className={compacto?"med-relatorio":"sobre grade-remedios"}>
    {[...nomes].map(([k,doses])=>{
      const titulo=doses[0].nome;
      const tabela=<table className="doses" aria-label={titulo}>
        <thead><tr><th>Dose</th><th>Dias</th><th>Alívio médio</th><th>Avaliações</th></tr></thead>
        <tbody>{doses.map(g=><tr key={g.key}><th scope="row">{g.dose||"Não informada"}</th><td>{g.dias}</td>
          <td>{g.media==null?"sem nota":nota(g.media)}</td><td>{g.total-g.semResposta} de {g.total}</td></tr>)}</tbody>
      </table>;
      return compacto?<div key={k}><h4>{titulo}</h4>{tabela}</div>:
        <CardAnalise key={k} icone={<IconRemedio/>} titulo={titulo}>
          {tabela}
          <details><summary>Ver detalhes</summary>{doses.map(g=><DetalhesDose key={g.key} g={g}/>)}</details>
        </CardAnalise>;
    })}
  </div>;
}

export function Tratamento({p,prev,diasUlt30}:{p:Periodo;prev:Periodo;diasUlt30:number}) {
  const anterior=prev.preenchidos||prev.meds.length?prev.daysWithMedication:null;
  const max=Math.max(1,p.daysWithMedication,anterior??0);
  return <>
    <section className="card sobre uso-geral">
      <h3><IconRemedio/>Uso e alívio</h3>
      <div className="graficos-duplos">
        <div className="subgrupo"><h4>Dias com remédio</h4>
          {[p,prev].map((periodo,i)=>{
            const dias=i?anterior:p.daysWithMedication;
            return <div key={i} className="ins-compara">
              <b>{i?"Período anterior":"Período escolhido"}</b>
              <small>{faixa(periodo)}</small>
              <strong>{dias??"—"}</strong>
              <div className="meter" aria-hidden="true"><i style={{width:100*(dias??0)/max+"%"}}/></div>
            </div>;
          })}
        </div>
        <EficaciaRemedio e={efficacy(p.meds)} diasUlt30={diasUlt30}/>
      </div>
      <UsoResumo p={p}/>
      <details><summary>Como calculamos</summary>
        <p className="muted small">Contamos a data da tomada ou, sem horário, a data da crise. Cada tomada tem sua própria avaliação. O tempo médio vai do início da crise até a tomada.</p>
        <p className="muted small">Ajudou inclui notas de 7 a 10, em parte de 4 a 6 e não ajudou de 0 a 3. As avaliações incluem respostas por faixa. Só notas numéricas entram na média. O traço indica falta de dados.</p>
      </details>
    </section>
    {!!p.meds.length&&<Medicamentos p={p}/>}
  </>;
}
