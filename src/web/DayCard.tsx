import { IconMais } from "./Icons";
import { Crisis } from "./api";
import { CrisisRow } from "./CrisisRow";
import { emAndamento } from "./logic";

type Props = {
  continuacao?: boolean; retomar: boolean; day: string; today: string; list: Crisis[];
  onAdd: () => void; onEdit: (c: Crisis) => void; onRemove: (c: Crisis) => void; onFinish: (c: Crisis) => void;
};

export function DayCard({ continuacao, retomar, day, today, list, onAdd, onEdit, onRemove, onFinish }: Props) {
  const future = day > today;
  return (
    <section className="card dia-card" aria-live="polite">
      <h3>{day === today ? "Hoje" : new Date(day + "T12:00").toLocaleDateString("pt-BR", {weekday:"long"})}, {new Date(day + "T12:00").toLocaleDateString("pt-BR", {day:"numeric",month:"long"})}</h3>
      {!future && !continuacao && list.length === 0 && <p className="muted">Nenhuma crise registrada neste dia.</p>}
      {list.map((c) => (
        <CrisisRow key={c.id} c={c} hoje={day === today || emAndamento([c], new Date()) !== null} onEdit={() => onEdit(c)} onRemove={() => onRemove(c)} onFinish={() => onFinish(c)} />
      ))}
      <button type="button" className="primary" disabled={future} onClick={onAdd}><IconMais/>{retomar ? "Retomar registro" : "Registrar crise neste dia"}</button>
      {future && <p className="muted">Dia futuro: registro bloqueado.</p>}
    </section>
  );
}
