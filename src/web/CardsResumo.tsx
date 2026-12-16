import { fmtDuration } from "./api";
import { faixaDe } from "./logic";
import { deltaLabel } from "./stats";
import type { Cards } from "./stats";

type Props = { c: Cards; prevTotal: number; days: number };

const num = (v: number | null, casas = 1) => (v == null ? "—" : v.toFixed(casas).replace(".", ","));

export function CardsResumo({ c, prevTotal, days }: Props) {
  const itens: [string, string, string?][] = [
    ["Crises", String(c.total), deltaLabel(c.total, prevTotal, days)],
    ["Dias com crise", String(c.daysWithCrisis)],
    ["Intensidade média", num(c.avgIntensity)],
    ["Duração média", c.avgDurationMin == null ? "—" : fmtDuration(Math.round(c.avgDurationMin))],
    ["Dias com remédio", String(c.daysWithMedication)],
    ["Sono médio nas crises", c.avgSleep == null ? "—" : `${num(c.avgSleep)} h`],
    ["Estresse médio nas crises", num(c.avgStress)]
  ];
  return (
    <div className="stat-grid">
      {itens.map(([l, v, extra]) => (
        <div className="stat" key={l}><strong style={l === "Intensidade média" && c.avgIntensity != null ? { color: `var(--${faixaDe(Math.round(c.avgIntensity))})` } : undefined}>{v}</strong><span>{l}</span>{extra && <span className="delta">{extra}</span>}</div>
      ))}
    </div>
  );
}
