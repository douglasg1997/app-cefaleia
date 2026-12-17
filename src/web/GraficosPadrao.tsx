import { BarChart } from "./BarChart";
import { CardAnalise } from "./CardAnalise";
import { IconRelogio } from "./Icons";
import { plural, type Crisis } from "./api";
import { perHourBand, perWeekday, type Bucket } from "./stats";

function Pico({dados}:{dados:Bucket[]}) {
  const n=Math.max(...dados.map(d=>d.value));
  const nomes=dados.filter(d=>d.value===n).map(d=>d.label);
  if(n<2) return null;
  return <div className="analise-pico"><b>{nomes.join(" · ")}</b>{plural(n,"início","inícios")}{nomes.length>1?" em cada":""}</div>;
}

export function GraficosPadrao({list}:{list:Crisis[]}) {
  const hora=perHourBand(list);
  const semana=perWeekday(list);
  const sem=hora.noTime+hora.porPeriodo;
  return <CardAnalise titulo="Quando começa?" icone={<IconRelogio/>}>
    <div className="graficos-duplos"><div className="subgrupo"><h4>Dia da semana</h4>
      <Pico dados={semana}/>
      <BarChart title="Crises por dia da semana" data={semana} maxRotulos={7}/>
    </div><div className="subgrupo"><h4>Horário de início</h4>
      <Pico dados={hora.buckets}/>
      <BarChart title="Crises por faixa de hora" data={hora.buckets} maxRotulos={8}/>
      <p className="muted small">Faixas de 3 horas a partir da hora indicada.{sem>0&&" Fora do gráfico · "+plural(sem,"registro sem hora","registros sem hora")+(hora.porPeriodo?" ("+hora.porPeriodo+" com período informado)":"")+"."}</p>
    </div></div>
  </CardAnalise>;
}
