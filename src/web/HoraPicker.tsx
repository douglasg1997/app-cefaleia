import { useState } from "react";
import { comHora } from "./logic";

type Props = { at: string; max?: Date; onOk: (iso: string) => void; onCancel: () => void };
const pad = (n: number) => String(n).padStart(2, "0");

/** Seletor de hora dentro da pagina: horas e minutos com + e −. */
export function HoraPicker({ at, max, onOk, onCancel }: Props) {
  const d = new Date(at);
  const base = d.getHours() === 12 && d.getMinutes() === 0 && d.getSeconds() === 59 ? new Date() : d;
  const [h, setH] = useState(base.getHours());
  const [m, setM] = useState(base.getMinutes());
  const novo = comHora(at, h, m);
  const futuro = max ? new Date(novo).getTime() > max.getTime() : false;
  const Col = ({ v, set, mod, rot }: { v: number; set: (n: number) => void; mod: number; rot: string }) => (
    <div className="hp-col" role="group" aria-label={rot}>
      <button type="button" aria-label={`Aumentar ${rot}`} onClick={() => set((v + (mod === 60 ? 5 : 1)) % mod)}>+</button>
      <strong>{pad(v)}</strong>
      <button type="button" aria-label={`Diminuir ${rot}`} onClick={() => set((v - (mod === 60 ? 5 : 1) + mod) % mod)}>−</button>
    </div>
  );
  return (
    <div className="hp" role="group" aria-label="Escolher hora">
      <div className="hp-rel"><Col v={h} set={setH} mod={24} rot="hora" /><span aria-hidden="true">:</span><Col v={m} set={setM} mod={60} rot="minutos" /></div>
      {futuro && <p className="err" role="alert">Essa hora ainda não chegou.</p>}
      <div className="duo"><button type="button" className="primary" disabled={futuro} onClick={() => onOk(novo)}>Usar esta hora</button><button type="button" className="secondary" onClick={onCancel}>Cancelar</button></div>
    </div>
  );
}
