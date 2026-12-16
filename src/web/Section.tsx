import { ReactNode } from "react";

type Props = { title: string; open?: boolean; count?: number; children: ReactNode };

// "+"/"–" a direita vem do CSS (details[open]). `count` = itens marcados na secao.
export function Section({ title, open, count = 0, children }: Props) {
  return (
    <details className="card section" open={open}>
      <summary><span>{title}{count > 0 && <span className="cont"> · {count}</span>}</span></summary>
      <div className="section-body">{children}</div>
    </details>
  );
}

/** Titulo curto + texto de apoio (em vez de rotulos longos). */
export const Titulo = ({ t, apoio }: { t: string; apoio?: string }) => (
  <h4>{t}{apoio && <span className="hint">{apoio}</span>}</h4>
);
