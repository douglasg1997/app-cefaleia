import { IconPulso, IconCalendario, IconRelogio, IconResumo, IconRemedio, IconLua, IconOndas, IconPrato } from "./Icons";
import { fmtDuration } from "./api";
import { faixaDe } from "./logic";
import { deltaLabel } from "./stats";
import type { Cards } from "./stats";

type Props = { c: Cards; comAlimentos: number; prevTotal: number; days: number };

const num = (v: number | null, casas = 1) => (v == null ? "—" : v.toFixed(casas).replace(".", ","));

const icones = [IconResumo, IconCalendario, IconPulso, IconRelogio, IconRemedio, IconLua, () => <IconOndas n={2}/>, IconPrato];

export function CardsResumo({ c, comAlimentos, prevTotal, days }: Props) {
  const itens: [string, string, string?][] = [
    ["Crises", String(c.total), deltaLabel(c.total, prevTotal, days)],
    ["Dias com crise", String(c.daysWithCrisis)],
    ["Intensidade média", num(c.avgIntensity), c.nIntensidadeExata < c.total ? `Leve ${c.faixas.leve} · Moderada ${c.faixas.moderada} · Forte ${c.faixas.forte}` : undefined],
    ["Duração média", c.avgDurationMin == null ? "—" : fmtDuration(Math.round(c.avgDurationMin))],
    ["Dias com remédio", String(c.daysWithMedication)],
    ["Sono médio", c.avgSleep == null ? "—" : `${num(c.avgSleep)} h`],
    ["Estresse médio", num(c.avgStress)],
    ["Com alimentos anotados", String(comAlimentos)]
  ];
  return (
    <div className="stat-grid">
      {itens.map(([l, v, extra], i) => {
        const Icone = icones[i];
        return (
        <div className="stat" key={l}><Icone/><strong style={l === "Intensidade média" && c.avgIntensity != null ? { color: `var(--${faixaDe(Math.round(c.avgIntensity))})` } : undefined}>{v}</strong><span>{l}</span>{extra && <span className="delta">{extra}</span>}</div>
      ); })}
    </div>
  );
}
