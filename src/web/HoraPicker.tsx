import { useState } from "react";
import { Chip } from "./Chip";
import { comHora, semHora } from "./logic";
import { PERIODOS } from "./opcoes";

type Props = {
  at: string; max?: Date; onOk: (iso: string) => void; onCancel: () => void;
  /** Só para registros "sem hora": deixa informar o período do dia em vez da hora. */
  periodo?: string | null; onPeriodo?: (p: string | null) => void;
  /** Esconde "Começou há…" e "Dia anterior" (usado ao escolher a hora do fim ou do remédio). */
  simples?: boolean;
};
const pad = (n: number) => String(n).padStart(2, "0");
const Col = ({ v, rot, mais, menos }: { v: number; rot: string; mais: () => void; menos: () => void }) => (
  <div className="hp-col" role="group" aria-label={rot}>
    <button type="button" aria-label={`Aumentar ${rot}`} onClick={mais}>+</button>
    <strong>{pad(v)}</strong>
    <button type="button" aria-label={`Diminuir ${rot}`} onClick={menos}>−</button>
  </div>
);
const ATRAS: [string, number][] = [["Agora", 0], ["Há 30 min", 30], ["Há 1 h", 60], ["Há 2 h", 120]];

/** Seletor de hora dentro da página: atalhos "há X", dia anterior, e horas/minutos com + e −. */
export function HoraPicker({ at, max, onOk, onCancel, periodo, onPeriodo, simples }: Props) {
  const d = new Date(at);
  const sem = semHora(at);
  const base = sem ? new Date() : d;
  const [h, setH] = useState(base.getHours());
  const [m, setM] = useState(base.getMinutes());
  const [anterior, setAnterior] = useState(false);
  const hoje = d.toDateString() === new Date().toDateString();
  const dia = new Date(at);
  if (anterior) dia.setDate(dia.getDate() - 1);
  const novo = comHora(dia.toISOString(), h, m);
  const futuro = max ? new Date(novo).getTime() > max.getTime() : false;
  // Os minutos andam de 5 em 5 e passam para a hora seguinte ou anterior, sem cruzar a meia-noite.
  const mexerMin = (delta: number) => {
    const total = h * 60 + m + delta;
    if (total < 0 || total >= 1440) return;
    setH(Math.floor(total / 60)); setM(total % 60);
  };
  return (
    <div className="hp" role="group" aria-label="Escolher hora">
      {!simples && hoje && (
        <div className="hp-atalhos" role="group" aria-label="Começou há">
          {ATRAS.map(([r, min]) => <Chip key={r} on={false} onClick={() => onOk(new Date(Date.now() - min * 60000).toISOString())}>{r}</Chip>)}
        </div>
      )}
      {!simples && (
        <div className="hp-dia" role="group" aria-label="Dia">
          <Chip on={!anterior} onClick={() => setAnterior(false)}>{hoje ? "Hoje" : "Neste dia"}</Chip>
          <Chip on={anterior} onClick={() => setAnterior(true)}>{hoje ? "Ontem" : "Dia anterior"}</Chip>
        </div>
      )}
      <div className="hp-rel">
        <Col v={h} rot="hora" mais={() => setH((h + 1) % 24)} menos={() => setH((h + 23) % 24)} />
        <span aria-hidden="true">:</span>
        <Col v={m} rot="minutos" mais={() => mexerMin(5)} menos={() => mexerMin(-5)} />
      </div>
      {futuro && <p className="err" role="alert">Essa hora ainda não chegou.</p>}
      <div className="duo"><button type="button" className="primary" disabled={futuro} onClick={() => onOk(novo)}>Usar esta hora</button><button type="button" className="secondary" onClick={onCancel}>Cancelar</button></div>
      {sem && onPeriodo && (
        <div className="hp-periodo" role="group" aria-label="Ou informe só o período">
          <p className="hint solto">Não lembra a hora? Informe só o período:</p>
          <div className="chips">
            {PERIODOS.map((p) => <Chip key={p.id} on={periodo === p.id} onClick={() => onPeriodo(periodo === p.id ? null : p.id)}>{p.label}</Chip>)}
          </div>
        </div>
      )}
    </div>
  );
}
