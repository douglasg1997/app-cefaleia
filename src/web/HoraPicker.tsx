import { useState } from "react";
import { Chip } from "./Chip";
import { chaveDia, comHora, semHora } from "./logic";
import { PERIODOS } from "./opcoes";

type Props = {
  at: string; max?: Date; onOk: (iso: string) => void; onCancel: () => void;
  /** Só para registros "sem hora": deixa informar o período do dia em vez da hora. */
  periodo?: string | null; onPeriodo?: (p: string | null) => void;
  /** Esconde "Começou há…" e "Dia anterior" (usado ao escolher a hora do fim ou do remédio). */
  simples?: boolean;
  diaAnterior?: boolean;
};
const pad = (n: number) => String(n).padStart(2, "0");
const ATRAS: [string, number][] = [["Agora", 0], ["Há 30 min", 30], ["Há 1 h", 60], ["Há 2 h", 120]];

/** Seletor de hora dentro da página: atalhos "há X", dia anterior, e entrada direta de horas e minutos. */
export function HoraPicker({ at, max, onOk, onCancel, periodo, onPeriodo, simples, diaAnterior }: Props) {
  const d = new Date(at);
  const sem = semHora(at);
  const base = sem ? new Date() : d;
  const [valor, setValor] = useState(() => pad(base.getHours()) + ":" + pad(base.getMinutes()));
  const [h, m] = valor.split(":").map(Number);
  const [data, setData] = useState(() => chaveDia(d));
  const hoje = d.toDateString() === new Date().toDateString();
  const vespera = new Date(d); vespera.setDate(vespera.getDate() - 1);
  const [ano, mes, numero] = (data || chaveDia(d)).split("-").map(Number);
  const dia = new Date(at);
  dia.setFullYear(ano, mes - 1, numero);
  const novo = valor ? comHora(dia.toISOString(), h, m) : at;
  const futuro = max ? new Date(novo).getTime() > max.getTime() : false;
  return (
    <div className="hp" role="group" aria-label="Escolher hora">
      {!simples && hoje && (
        <div className="hp-atalhos" role="group" aria-label="Começou há">
          {ATRAS.map(([r, min]) => <Chip key={r} on={false} onClick={() => onOk(new Date(Date.now() - min * 60000).toISOString())}>{r}</Chip>)}
        </div>
      )}
      {(!simples || diaAnterior) && (
        <div className="hp-dia" role="group" aria-label="Dia">
          <Chip on={data === chaveDia(d)} onClick={() => setData(chaveDia(d))}>{hoje ? "Hoje" : "Neste dia"}</Chip>
          <Chip on={data === chaveDia(vespera)} onClick={() => setData(chaveDia(vespera))}>{hoje ? "Ontem" : "Dia anterior"}</Chip>
        </div>
      )}
      {!simples && <label className="hora-direta">Data
        <input type="date" value={data} max={chaveDia(max ?? new Date())} onChange={e => setData(e.target.value)} required/>
      </label>}
      <label className="hora-direta">Horário
        <input type="time" value={valor} onChange={e => setValor(e.target.value)} required/>
      </label>
      {futuro && <p className="err" role="alert">Essa hora ainda não chegou.</p>}
      <div className="duo"><button type="button" className="primary" disabled={futuro || !valor || !data} onClick={() => onOk(novo)}>Usar esta hora</button><button type="button" className="secondary" onClick={onCancel}>Cancelar</button></div>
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
