import { Crisis, fmtDay } from "./api";
import { CrisisRow } from "./CrisisRow";

type Props = {
  day: string; today: string; list: Crisis[];
  onAdd: () => void; onEdit: (c: Crisis) => void; onRemove: (c: Crisis) => void; onFinish: (c: Crisis) => void;
};

export function DayCard({ day, today, list, onAdd, onEdit, onRemove, onFinish }: Props) {
  const future = day > today;
  return (
    <section className="card">
      <h3>{fmtDay(day)}</h3>
      {list.length === 0 && <p className="muted">Nenhuma crise registrada neste dia.</p>}
      {list.map((c) => (
        <CrisisRow key={c.id} c={c} hoje={day === today} onEdit={() => onEdit(c)} onRemove={() => onRemove(c)} onFinish={() => onFinish(c)} />
      ))}
      <button type="button" className="secondary" disabled={future} onClick={onAdd}>Adicionar crise neste dia</button>
      {future && <p className="muted">Dia futuro: registro bloqueado.</p>}
    </section>
  );
}
