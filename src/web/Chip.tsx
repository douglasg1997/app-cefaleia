import { ReactNode } from "react";

type Props = { on: boolean; onClick: () => void; children: ReactNode; className?: string };

/** Chip: selecionado ganha fundo ambar e "✓" antes do texto (nao depende so da cor). */
export function Chip({ on, onClick, children, className = "" }: Props) {
  return (
    <button type="button" className={`chip ${on ? "on" : ""} ${className}`} aria-pressed={on} onClick={onClick}>
      {on && <span aria-hidden="true">✓ </span>}{children}
    </button>
  );
}
