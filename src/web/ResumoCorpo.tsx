import { IconDownload } from "./Icons";
import { Crisis, Dia, dayKey, fmtTime } from "./api";
import { CardsResumo } from "./CardsResumo";
import { baixarCsv, crisesParaCsv, diasParaCsv } from "./csv";
import { Distribuicoes } from "./Distribuicoes";
import { EficaciaRemedio } from "./EficaciaRemedio";
import { Gatilhos } from "./Gatilhos";
import { GraficosPadrao } from "./GraficosPadrao";
import { cards, diasComRemedio30, efficacy, POUCOS_DADOS, triggerRanking } from "./stats";

type Props = { list: Crisis[]; dias: Dia[]; prevTotal: number; days: number; now: Date; onIrParaInicio: () => void };

export function ResumoCorpo({ list, dias, prevTotal, days, now, onIrParaInicio }: Props) {
  if (list.length === 0) {
    return (
      <section className="card vazio">
        <p>Nenhuma crise neste período.</p>
        <button type="button" className="primary" onClick={onIrParaInicio}>Ir para o Início</button>
      </section>
    );
  }
  const c = cards(list);
  return (
    <>
      {list.length < POUCOS_DADOS && <p className="aviso">Poucos dados: evite concluir.</p>}
      <CardsResumo c={c} comAlimentos={list.filter(item => item.foods.length > 0).length} prevTotal={prevTotal} days={days} />
      <GraficosPadrao list={list} days={days} now={now} />
      <div className="cols">
        <Gatilhos g={triggerRanking(list, dias)} />
        <EficaciaRemedio e={efficacy(list)} diasUlt30={diasComRemedio30(list, now)} />
      </div>
      <Distribuicoes list={list} />
      <button type="button" className="secondary wide" onClick={() => baixarCsv(`enxaqueca-${dayKey(now)}.csv`, crisesParaCsv(list, fmtTime))}><IconDownload/>Exportar CSV</button>
      {dias.length > 0 && <button type="button" className="secondary wide" onClick={() => baixarCsv(`checkins-${dayKey(now)}.csv`, diasParaCsv(dias))}><IconDownload/>Exportar check-ins (CSV)</button>}
    </>
  );
}
