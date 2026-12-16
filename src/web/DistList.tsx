import type { Opcao } from "./opcoes";
import { rotulo } from "./opcoes";

type Props = { title: string; options: Opcao[]; rows: { id: string; count: number; pct: number }[] };

export function DistList({ title, options, rows }: Props) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {rows.length === 0 && <p className="muted">Sem dados no período.</p>}
      {rows.map((r) => (
        <div className="dist" key={r.id}>
          <span className="l">{rotulo(options, r.id)}</span>
          <span className="m meter" aria-hidden="true"><i style={{ width: `${r.pct}%` }} /></span>
          <span className="c muted">{r.count} ({Math.round(r.pct)}%)</span>
        </div>
      ))}
    </section>
  );
}
