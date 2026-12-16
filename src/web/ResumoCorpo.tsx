import { IconDownload } from "./Icons";
import { Crisis, dayKey, fmtTime } from "./api";
import { CardsResumo } from "./CardsResumo";
import { baixarCsv, crisesParaCsv } from "./csv";
import { Distribuicoes } from "./Distribuicoes";
import { EficaciaRemedio } from "./EficaciaRemedio";
import { Gatilhos } from "./Gatilhos";
import { GraficosPadrao } from "./GraficosPadrao";
import { cards, efficacy, POUCOS_DADOS, triggerRanking } from "./stats";

type Props = { list: Crisis[]; prevTotal: number; days: number; now: Date; onIrParaInicio: () => void };

export function ResumoCorpo({ list, prevTotal, days, now, onIrParaInicio }: Props) {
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
        <Gatilhos g={triggerRanking(list)} />
        <EficaciaRemedio e={efficacy(list)} diasComRemedio={c.daysWithMedication} />
      </div>
      <Distribuicoes list={list} />
      <button type="button" className="secondary wide" onClick={() => baixarCsv(`enxaqueca-${dayKey(now)}.csv`, crisesParaCsv(list, fmtTime))}><IconDownload/>Exportar CSV</button>
    </>
  );
}
