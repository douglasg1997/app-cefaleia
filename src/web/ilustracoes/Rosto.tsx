/** Rosto de frente (ou de costas para "nuca") com a regiao da dor preenchida. D/E sao o lado da pessoa. */
export function Rosto({ lado }: { lado: string | null }) {
  const nuca = lado === "nuca";
  const regs: Record<string, [number, number, number, number][]> = {
    esquerdo: [[100, 0, 100, 220]], direito: [[0, 0, 100, 220]], ambos: [[0, 0, 200, 220]],
    frontal: [[0, 38, 200, 42]], topo: [[0, 0, 200, 38]]
  };
  const r = lado ? regs[lado] ?? [] : [];
  return (
    <svg className="rosto" viewBox="0 0 200 240" role="img" aria-label={nuca ? "Cabeça vista de trás, nuca destacada" : lado ? `Rosto de frente, região: ${lado}` : "Rosto de frente"} focusable="false">
      <defs><clipPath id="cabeca"><ellipse cx="100" cy="100" rx="62" ry="80" /></clipPath></defs>
      <g fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: "var(--fg)" }}>
        <path d="M80 176v34h40v-34" style={{ fill: nuca ? "var(--accent)" : "var(--card-2)", fillOpacity: nuca ? 0.55 : 1, transition: "fill-opacity .3s" }} />
        <ellipse cx="100" cy="100" rx="62" ry="80" style={{ fill: "var(--card-2)" }} />
        {!nuca && <>
          <g clipPath="url(#cabeca)" stroke="none">
            {r.map(([x, y, w, h], i) => <rect key={`${lado}${i}`} className="regiao" x={x} y={y} width={w} height={h} style={{ fill: "var(--accent)", fillOpacity: 0.6 }} />)}
          </g>
          <ellipse cx="100" cy="100" rx="62" ry="80" />
          <path d="M38 96c-10 0-10 30 0 30M162 96c10 0 10 30 0 30" />
          <path d="M68 92q10-8 20 0M112 92q10-8 20 0M100 100v22l-7 4M84 146q16 10 32 0" />
        </>}
        {nuca && <path d="M50 90c10-40 90-40 100 0M100 22v30M62 130c20 14 56 14 76 0" />}
      </g>
      <text x="14" y="228" style={{ fill: "var(--muted)" }} fontSize="14" fontWeight="700">{nuca ? "" : "D"}</text>
      <text x="178" y="228" style={{ fill: "var(--muted)" }} fontSize="14" fontWeight="700">{nuca ? "" : "E"}</text>
    </svg>
  );
}
