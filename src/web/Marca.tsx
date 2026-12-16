import { intensidadeFaixa } from "./opcoes";

/** Marca de intensidade: cor da faixa + forma (leve = ponto, moderada = barra, forte = barra dupla). Sem valor = ponto neutro. */
export function Marca({ intensidade }: { intensidade: number | null }) {
  const f = intensidade == null ? null : intensidadeFaixa(intensidade);
  return (
    <svg className={`marca ${f ? "f-" + f : "f-nada"}`} width="20" height="16" viewBox="0 0 20 16" aria-hidden="true" fill="currentColor">
      {(f === null || f === "leve") && <circle cx="10" cy="8" r="4" />}
      {f === "moderada" && <rect x="2" y="5.5" width="16" height="5" rx="2.5" />}
      {f === "forte" && <><rect x="2" y="2.5" width="16" height="4.5" rx="2.25" /><rect x="2" y="9" width="16" height="4.5" rx="2.25" /></>}
    </svg>
  );
}
