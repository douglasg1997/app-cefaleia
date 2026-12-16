import { IconOndas } from "./Icons";
import { plural } from "./api";
import { ALIMENTOS, HABITOS, Opcao, rotulo } from "./opcoes";
import { MIN_DIAS_BASE, type TriggerResult, type TriggerRow } from "./stats";

function Lista({ titulo, opcoes, rows }: { titulo: string; opcoes: Opcao[]; rows: TriggerRow[] }) {
  if (rows.length === 0) return null;
  return (
    <>
      <h4>{titulo}</h4>
      {rows.map((r) => (
        <div className={`dist trig ${r.few ? "pouco" : ""}`} key={r.kind + r.id}>
          <span className="l">{rotulo(opcoes, r.id)}</span>
          <span className="m meter" aria-hidden="true"><i style={{ width: `${r.pct}%` }} /></span>
          <span className="c muted">{r.count} ({Math.round(r.pct)}%){r.avgIntensity != null && ` · int. ${r.avgIntensity.toFixed(1).replace(".", ",")}`}{r.avgIntensity != null && r.avgSem != null && ` (sem: ${r.avgSem.toFixed(1).replace(".", ",")})`}{r.pctSemCrise != null && ` · dias sem crise: ${Math.round(r.pctSemCrise)}% de ${r.nBaseLista}`}{r.few && " · poucos dados"}</span>
        </div>
      ))}
    </>
  );
}

export function Gatilhos({ g }: { g: TriggerResult }) {
  return (
    <section className="card">
      <h3><IconOndas n={2}/>Possíveis gatilhos</h3>
      <p className="muted small">{g.detailed} de {plural(g.total, "crise", "crises")} com detalhes{g.diasBase > 0 && ` · ${plural(g.diasBase, "dia", "dias")} sem crise com check-in`}</p>
      {g.diasBase < MIN_DIAS_BASE && <p className="muted small">Para comparar com os dias sem crise, faça o check-in de pelo menos {MIN_DIAS_BASE} dias.</p>}
      {g.rows.length === 0 && <p className="muted">Nenhum hábito ou alimento marcado no período.</p>}
      <Lista titulo="Hábitos" opcoes={HABITOS} rows={g.rows.filter((r) => r.kind === "habit")} />
      <Lista titulo="Alimentos" opcoes={ALIMENTOS} rows={g.rows.filter((r) => r.kind === "food")} />
      <p className="aviso">Isto mostra o que você marcou, não o que causa a crise.</p>
      <p className="muted small">Desejo por comida, agitação e sono excessivo podem ser sinais do começo da crise, e não causa. Álcool, vinho e cerveja se sobrepõem.</p>
    </section>
  );
}
