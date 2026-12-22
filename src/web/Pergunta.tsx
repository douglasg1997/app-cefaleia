import { useCallback } from "react";
type Props = { texto: string; sim: string; nao: string; onSim: () => void; onNao: () => void; perigo?: boolean };

/** Confirmacao dentro da pagina (no lugar de confirm()). */
export function Pergunta({ texto, sim, nao, onSim, onNao, perigo }: Props) {
  // Traz a pergunta para a tela inteira, acima da navegação.
  const mostrar = useCallback((el: HTMLDivElement | null) => el?.scrollIntoView({ block: "nearest" }), []);
  return (
    <div ref={mostrar} className="card pergunta" role="alertdialog" aria-label={texto}>
      <p><strong>{texto}</strong></p>
      <div className="duo">
        <button type="button" className={perigo ? "perigo" : "primary"} onClick={onSim}>{sim}</button>
        <button type="button" className="secondary" onClick={onNao}>{nao}</button>
      </div>
    </div>
  );
}
