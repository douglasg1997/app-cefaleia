import { BarChart } from "./BarChart";
import type { Crisis } from "./api";
import { perHourBand, perWeek, perWeekday } from "./stats";

export function GraficosPadrao({ list, days, now }: { list: Crisis[]; days: number; now: Date }) {
  const hora = perHourBand(list);
  return (
    <section className="card graficos">
      <BarChart title="Crises por semana" data={perWeek(list, days, now)} note="Cada barra é uma semana; o rótulo é o primeiro dia." />
      <BarChart title="Crises por dia da semana" data={perWeekday(list)} maxRotulos={7} />
      <BarChart title="Crises por faixa de hora" data={hora.buckets} note={hora.noTime || hora.porPeriodo ? `${hora.noTime + hora.porPeriodo} registro(s) sem hora não entram neste gráfico${hora.porPeriodo ? ` (${hora.porPeriodo} com período informado)` : ""}.` : "Faixas de 3 horas a partir da hora indicada."} />
    </section>
  );
}
