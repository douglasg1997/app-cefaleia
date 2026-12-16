import { Chip } from "./Chip";
import { intensidadeFaixa } from "./opcoes";

type Props = {
  value: number | null; onChange: (v: number | null) => void; label: string;
  baixo?: string; alto?: string; cores?: boolean;
};

// Escala 0-10 em grade de 6 colunas (6 + 5). Toque no valor marcado limpa.
// `cores`: borda inferior de 4px na cor da faixa de intensidade (so para dor).
export function Scale({ value, onChange, label, baixo = "sem dor", alto = "pior dor", cores = false }: Props) {
  return (
    <div>
      <div className="scale" role="group" aria-label={label}>
        {Array.from({ length: 11 }, (_, n) => (
          <Chip key={n} on={value === n} className={cores ? "f-" + intensidadeFaixa(n) : ""} onClick={() => onChange(value === n ? null : n)}>{n}</Chip>
        ))}
      </div>
      <div className="scale-labels" aria-hidden="true"><span>0 = {baixo}</span><span>10 = {alto}</span></div>
    </div>
  );
}
