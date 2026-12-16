import { IconOndas } from "./Icons";
import { plural } from "./api";
import { ALIMENTOS, HABITOS, Opcao, rotulo } from "./opcoes";
import type { TriggerResult, TriggerRow } from "./stats";

function Lista({ titulo, opcoes, rows }: { titulo: string; opcoes: Opcao[]; rows: TriggerRow[] }) {
  if (rows.length === 0) return null;
  return (
    <>
      <h4>{titulo}</h4>
      {rows.map((r) => (
        <div className={`dist trig ${r.few ? "pouco" : ""}`} key={r.kind + r.id}>
          <span className="l">{rotulo(opcoes, r.id)}</span>
          <span className="m meter" aria-hidden="true"><i style={{ width: `${r.pct}%` }} /></span>
          <span className="c muted">{r.count} ({Math.round(r.pct)}%){r.avgIntensity != null && ` · int. ${r.avgIntensity.toFixed(1).replace(".", ",")}`}{r.few && " · poucos dados"}</span>
        </div>
      ))}
    </>
  );
}

export function Gatilhos({ g }: { g: TriggerResult }) {
  return (
    <section className="card">
      <h3><IconOndas n={2}/>Possíveis gatilhos</h3>
      <p className="muted small">{g.detailed} de {plural(g.total, "crise", "crises")} com detalhes</p>
      {g.rows.length === 0 && <p className="muted">Nenhum hábito ou alimento marcado no período.</p>}
      <Lista titulo="Hábitos" opcoes={HABITOS} rows={g.rows.filter((r) => r.kind === "habit")} />
      <Lista titulo="Alimentos" opcoes={ALIMENTOS} rows={g.rows.filter((r) => r.kind === "food")} />
      <p className="aviso">Isto mostra o que você marcou, não o que causa a crise.</p>
    </section>
  );
}
