import { ExportarPDF } from "./ExportarPDF";
import { UsoResumo,RotinaResumo,PlanosResumo } from "./NovosIndicadores";
import { ResumoImpacto } from "./ImpactoRotina";
import { IconDownload, IconPerfil, IconLivro, IconPulso, IconLocal, IconRemedio, IconPrato, IconEditar } from "./Icons";
import { bmi, fmtDay, fmtTime, type Profile } from "./api";
import { SobreCrises } from "./SobreCrises";
import { CardsResumo, Indicadores } from "./CardsResumo";
import { baixarCsv, crisesParaCsv, diasParaCsv } from "./csv";
import { CalendarioDor } from "./CalendarioDor";
import { meses } from "./Evolucao";
import { Padroes } from "./Padroes";
import { Tratamento, Medicamentos } from "./Tratamento";
import { Distribuicoes } from "./Distribuicoes";
import { nota, tempo } from "./formatarResumo";
import { ALIMENTOS, HABITOS, rotulo } from "./opcoes";
import { comparar, decimal, resumo, type Periodo } from "./insights";
import { POUCOS_DADOS } from "./stats";

type Props = {p:Periodo;prev:Periodo;perfil:Profile|null;aba:number;diasUlt30:number};
export function ResumoCorpo({p,prev,aba,diasUlt30,perfil}:Props) {
  const fim=p.dias[p.dias.length-1].key;
  const checks=p.dias.flatMap(d=>d.check?[d.check]:[]);
  const notas=p.list.filter(c=>c.notes?.trim());
  const plans=perfil?.plans??[];
  const acompanhamento=<PlanosResumo plans={plans} p={p} prev={prev}/>;
  const cabecalho=<CardsResumo p={p} prev={prev} plans={plans}/>;
  if(aba===0) return <>
    {cabecalho}
    <div className="visao-dupla"><CalendarioDor p={p}/><SobreCrises p={p}/></div>
    <ResumoImpacto list={p.list}/>
  </>;
  const aviso=p.total<POUCOS_DADOS&&<p className="nota">Poucos registros de crise. Evite tirar conclusões.</p>;
  if(aba===1) return <>{aviso}<Padroes p={p}/><RotinaResumo p={p}/></>;
  if(aba===2) return <>{aviso}<Tratamento p={p} prev={prev} diasUlt30={diasUlt30}/>{acompanhamento}</>;
  function frequencias(campo:"habits"|"foods") {
    const {linhas,com,sem}=comparar(p,campo);
    if(!linhas.length) return <p>Sem {campo==="foods"?"alimentos":"hábitos"} registrados.</p>;
    return <table className="doses rotina-tabela"><thead><tr><th>{campo==="foods"?"Alimentos":"Hábitos"}</th><th>Com dor</th><th>Sem crise</th></tr></thead>
      <tbody>{linhas.map(l=><tr key={l.id}><th scope="row">{rotulo(campo==="foods"?ALIMENTOS:HABITOS,l.id)}</th>
        <td>{com?l.a+"/"+com:"—"}</td><td>{sem?l.b+"/"+sem:"—"}</td></tr>)}</tbody></table>;
  }
  return <div className="relatorio">
    <section className="perfil-resumo">
      <h3><IconPerfil/>Para a consulta</h3>
      <strong>{fmtDay(p.dias[0].key)} a {fmtDay(fim)}</strong>
      <ExportarPDF p={p} prev={prev} perfil={perfil}/>
      {perfil&&<div className="info">
        {perfil.name&&<span>{perfil.name}</span>}
        {perfil.sex&&<span>{perfil.sex==="M"?"Masculino":perfil.sex==="F"?"Feminino":"Outro"}</span>}
        {perfil.weight_kg&&<span>{decimal(perfil.weight_kg)} kg</span>}
        {perfil.height_cm&&<span>{perfil.height_cm} cm</span>}
        {perfil.height_cm&&perfil.weight_kg&&<span>IMC {decimal(bmi(perfil.weight_kg,perfil.height_cm))}</span>}
      </div>}
    </section>
    <section><h3><IconPulso/>Síntese do período</h3>
      <Indicadores p={p}/>
      <p>{p.preenchidos} de {p.dias.length} dias preenchidos · {p.sem.length} sem crise · {p.dias.length-p.preenchidos} sem registro</p>
    </section>
    <details className="bloco-rel"><summary><IconLivro/>Resumo clínico e evolução</summary>
    <section>
      <h3><IconLivro/>Por mês</h3>
      <table className="meses-resumo"><thead><tr><th>Mês</th><th>Crises</th><th>Dias com dor</th><th>Nota</th><th>Dias com remédio</th></tr></thead><tbody>
      {meses(p.dias).map(g=>{
        const r=resumo(g);
        return <tr key={g[0].key}><th scope="row">{g[0].key.slice(5,7)}/{g[0].key.slice(2,4)}</th>
          <td>{r.preenchidos?r.total:"—"}</td><td>{r.preenchidos?r.dor.length:"—"}</td>
          <td>{r.avgIntensity==null?"—":decimal(r.avgIntensity)}</td><td>{r.preenchidos||r.meds.length?r.daysWithMedication:"—"}</td></tr>;
      })}
      </tbody></table>
      <p className="muted small">Somente datas do período selecionado. A nota é a intensidade média de 0 a 10.</p>
    </section>
    <section><h3><IconLocal/>Características das crises</h3>
      <p>Duração média <b>{tempo(p.avgDurationMin)}</b> · {p.duracoes.length} com duração e {p.nIntensidadeExata} com nota numérica</p>
      <p>Leves {p.faixas.leve} · Moderadas {p.faixas.moderada} · Fortes {p.faixas.forte} · Sem nota {p.total-p.faixas.leve-p.faixas.moderada-p.faixas.forte}</p>
      <Distribuicoes list={p.list} compacto/>
    </section>
    <ResumoImpacto list={p.list} relatorio/>
    <section><h3><IconRemedio/>Medicamentos e alívio</h3><UsoResumo p={p}/><Medicamentos p={p} compacto/>
      {!!p.meds.length&&<p>O alívio médio usa as notas numéricas. As avaliações também incluem respostas por faixa.</p>}
    </section>
    {acompanhamento}</details>
    <details className="bloco-rel"><summary><IconPrato/>Alimentação e hábitos</summary><RotinaResumo p={p}/>
    <section><h3><IconPrato/>Rotina e alimentação</h3>
      <p>Sono médio <b>{p.avgSleep==null?"—":decimal(p.avgSleep)+" h"}</b> · Estresse médio <b>{nota(p.avgStress)}</b></p>
      <p>Dias com cada item marcado entre os dias com a lista preenchida. As marcações não confirmam causas.</p>
      {frequencias("habits")}{frequencias("foods")}
    </section>
    </details>
    <details className="bloco-rel"><summary><IconEditar/>Anotações das crises · {notas.length}</summary>
    <section><h3><IconEditar/>Anotações</h3>{notas.length?notas.map(c=><p key={c.id}><b>{fmtDay(c.day)}</b> · {c.notes}</p>):<p>Sem anotações no período.</p>}</section>
    </details>
    <section><h3><IconDownload/>Exportar dados</h3>
    {!p.total&&!checks.length&&<p>Sem registros iniciados ou check-ins para exportar.</p>}
    <p className="nota">Dados informados por você. Os padrões não confirmam causas. Os arquivos incluem informações pessoais de saúde.</p>
    {!!p.total&&<button className="secondary wide" onClick={()=>baixarCsv("enxaqueca-"+fim+".csv",crisesParaCsv(p.list,fmtTime))}><IconDownload/>Exportar crises (CSV)</button>}
    {!!checks.length&&<button className="secondary wide" onClick={()=>baixarCsv("checkins-"+fim+".csv",diasParaCsv(checks))}><IconDownload/>Exportar check-ins (CSV)</button>}
    </section>
  </div>;
}
