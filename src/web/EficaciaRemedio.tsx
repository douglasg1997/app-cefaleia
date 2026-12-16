import { IconRemedio } from "./Icons";
import { DIAS_REMEDIO_ALERTA } from "./stats";
import type { Efficacy } from "./stats";

export function EficaciaRemedio({ e, diasComRemedio }: { e: Efficacy; diasComRemedio: number }) {
  return (
    <section className="card">
      <h3><IconRemedio/>Medicação</h3>
      {diasComRemedio >= DIAS_REMEDIO_ALERTA && <p className="aviso">Remédio em {DIAS_REMEDIO_ALERTA} ou mais dias no período: fale com seu médico.</p>}
      {e.total === 0 ? <p className="muted">Nenhum remédio registrado no período.</p> : (
        <>
          <p className="muted">Em {e.total} {e.total === 1 ? "crise" : "crises"} com remédio:</p>
          <p>Aliviou (7 a 10): <strong>{e.sim}</strong> · Em parte (4 a 6): <strong>{e.parcial}</strong> · Pouco ou nada (0 a 3): <strong>{e.nao}</strong>{e.semResposta > 0 && <> · Sem resposta: <strong>{e.semResposta}</strong></>}</p>
          {e.media != null && <p className="muted">Alívio médio: <strong>{e.media.toFixed(1).replace(".", ",")}</strong> de 10</p>}
        </>
      )}
    </section>
  );
}
