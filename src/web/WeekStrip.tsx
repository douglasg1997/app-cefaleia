import { useEffect, useRef } from "react";
import { addDays, Crisis, dayKey, plural } from "./api";
import { Marca } from "./Marca";

const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

type Props = { days: Date[]; today: string; sel: string; list: Crisis[]; onSelect: (k: string) => void };

export function WeekStrip({ days, today, sel, list, onSelect }: Props) {
  const hoje = useRef<HTMLButtonElement>(null);
  // Ao montar, centraliza "hoje" so na faixa (inline), sem rolar a pagina.
  useEffect(() => { hoje.current?.scrollIntoView({ inline: "center", block: "nearest" }); }, []);
  return (
    <div className="days">
      {days.map((d) => {
        const k = dayKey(d);
        const doDia = list.filter((c) => c.day === k);
        const n = doDia.length;
        const max = doDia.reduce<number | null>((m, c) => (c.intensity == null ? m : Math.max(m ?? 0, c.intensity)), null);
        return (
          <button key={k} ref={k === today ? hoje : undefined} type="button"
            className={`day ${k === sel ? "sel" : ""} ${k === today ? "today" : ""}`}
            aria-pressed={k === sel} aria-current={k === today ? "date" : undefined}
            aria-label={`${WD[d.getDay()]} ${d.getDate()}, ${n === 0 ? "sem crises" : plural(n, "crise", "crises")}`}
            onClick={() => onSelect(k)}>
            <span>{WD[d.getDay()]}</span><strong>{d.getDate()}</strong>
            <em>{n ? <><Marca intensidade={max} />{n > 1 && n}</> : "·"}</em>
          </button>
        );
      })}
    </div>
  );
}

export const weekDays = (today: Date, extra: number) => {
  const start = addDays(today, -3 - extra);
  return Array.from({ length: 7 + extra }, (_, i) => addDays(start, i));
};
