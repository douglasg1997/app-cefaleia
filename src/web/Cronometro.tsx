import { useEffect, useState } from "react";
import { Crisis } from "./api";
import { IconEditar } from "./Icons";
import { fracaoArco, FAIXA_ROTULO, faixaDe, horaLocal } from "./logic";

type Props = { crisis: Crisis; onEditar: (passo: number) => void; onEncerrar: () => void; busy: boolean };
const R = 84, C = 2 * Math.PI * R;
const pad = (n: number) => String(n).padStart(2, "0");

/** Cronometro circular da crise em andamento. So o numero muda (a cada segundo); o arco avanca junto, sem loop. */
export function Cronometro({ crisis, onEditar, onEncerrar, busy }: Props) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const seg = Math.max(0, Math.floor((agora - new Date(crisis.at).getTime()) / 1000));
  const min = Math.floor(seg / 60);
  const lin = (rot: string, val: string, passo: number) => (
    <li><button type="button" className="linha-edit" onClick={() => onEditar(passo)}><span className="muted">{rot}</span><strong>{val}</strong><IconEditar /></button></li>
  );
  const sint = crisis.symptoms.length, med = crisis.medication?.trim();
  return (
    <section className="cron entra" aria-label="Crise em andamento">
      <div className="cron-anel" role="timer" aria-label={`Crise em andamento há ${Math.floor(min / 60)} horas e ${min % 60} minutos`}>
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          <circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" style={{ stroke: "var(--card-2)" }} />
          <circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 100 100)"
            strokeDasharray={C} strokeDashoffset={C * (1 - fracaoArco(min))} style={{ stroke: "var(--accent)" }} />
        </svg>
        <div className="cron-txt"><strong>{pad(Math.floor(min / 60))}:{pad(min % 60)}<small>:{pad(seg % 60)}</small></strong><span>Início às {horaLocal(crisis.at)}</span></div>
      </div>
      <ul className="linhas">
        {lin("Intensidade", crisis.intensity == null ? "Adicionar" : `${FAIXA_ROTULO[faixaDe(crisis.intensity)]} · ${crisis.intensity}/10`, 0)}
        {lin("Sintomas", sint ? `${sint} marcado${sint > 1 ? "s" : ""}` : "Adicionar", 2)}
        {lin("Medicação", med || "Adicionar", 3)}
      </ul>
      <button type="button" className="primary grande" disabled={busy} onClick={onEncerrar}>{busy ? "Encerrando..." : "Encerrar crise"}</button>
    </section>
  );
}
