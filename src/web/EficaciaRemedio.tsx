import { IconRemedio } from "./Icons";
import { DIAS_REMEDIO_ALERTA } from "./stats";
import type { Efficacy } from "./stats";

const dec = (n: number) => n.toFixed(1).replace(".", ",");

/** `diasUlt30`: dias com remédio nos últimos 30 dias (o alerta usa sempre esta janela, não o período escolhido). */
export function EficaciaRemedio({ e, diasUlt30 }: { e: Efficacy; diasUlt30: number }) {
  return (
    <section className="card">
      <h3><IconRemedio/>Medicação</h3>
      {diasUlt30 >= DIAS_REMEDIO_ALERTA && <p className="aviso">Remédio em {diasUlt30} dos últimos 30 dias: fale com seu médico.</p>}
      {e.total === 0 ? <p className="muted">Nenhum remédio registrado no período.</p> : (
        <>
          <p className="muted">Em {e.total} {e.total === 1 ? "crise" : "crises"} com remédio:</p>
          <p>Ajudou ou nota 7 a 10: <strong>{e.sim}</strong> · Em parte ou nota 4 a 6: <strong>{e.parcial}</strong> · Não ajudou ou nota 0 a 3: <strong>{e.nao}</strong>{e.semResposta > 0 && <> · Sem resposta: <strong>{e.semResposta}</strong></>}</p>
          {e.media != null && <p className="muted">Alívio médio (só notas numéricas): <strong>{dec(e.media)}</strong> de 10</p>}
          {e.tempoMedio != null && <p className="muted">Tempo médio até o remédio: <strong>{Math.round(e.tempoMedio)} min</strong></p>}
          {e.cedo != null && e.tarde != null && <p className="muted">Alívio médio: <strong>{dec(e.cedo)}</strong> com remédio até 1 h do início, <strong>{dec(e.tarde)}</strong> depois disso.</p>}
        </>
      )}
    </section>
  );
}
