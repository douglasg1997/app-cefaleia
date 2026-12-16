type Props = { value: number | null; onChange: (v: number | null) => void; min: number; max: number; step: number; start: number; unit: string; label: string };

// Sem valor: qualquer um dos dois botoes leva ao ponto de partida; depois anda `step` para cada lado.
export function Stepper({ value, onChange, min, max, step, start, unit, label }: Props) {
  const mover = (delta: number) => onChange(value == null ? start : Math.min(max, Math.max(min, Math.round((value + delta) * 10) / 10)));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label="Diminuir" onClick={() => mover(-step)}>−</button>
      <span>{value == null ? "—" : `${String(value).replace(".", ",")} ${unit}`}</span>
      <button type="button" aria-label="Aumentar" onClick={() => mover(step)}>+</button>
      <button type="button" className="link" disabled={value == null} onClick={() => onChange(null)}>Limpar</button>
    </div>
  );
}
