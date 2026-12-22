/** A esquerda da pessoa fica à direita na vista frontal. */
export function Rosto({ lados, pesos }: { lados: string[]; pesos?: Record<string,number> }) {
  const nuca = lados.length === 1 && lados[0] === "nuca";
  const pontos: Record<string, number[][]> = {
    esquerdo: [[181,78]], direito: [[99,78]], ambos: [[99,78],[181,78]],
    frontal: [[140,66]], topo: [[140,25]], nuca: [[140,173]]
  };
  return <svg className="rosto" viewBox="0 0 280 222" role="img" aria-label={nuca ? "Nuca em destaque" : "Vista frontal da cabeça"}>
    <defs>
      <radialGradient id="foco-dor">
        <stop stopColor="var(--accent)" stopOpacity=".85"/>
        <stop offset=".45" stopColor="var(--accent)" stopOpacity=".52"/>
        <stop offset="1" stopColor="var(--accent)" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g fill="none" stroke="var(--muted)" strokeWidth="2.4" strokeLinecap="round">
      <path d="M54 212Q101 202 103 184L106 156M226 212Q179 202 177 184L174 156"/>
      <path fill="var(--card)" d="M79 104C61 21 114 12 140 12S219 21 201 104C197 134 165 178 140 178S83 134 79 104Z"/>
      <path d="M78 95C61 84 68 128 86 128M202 95C219 84 212 128 194 128"/>
      {nuca ? <path d="M79 91Q93 164 140 154Q187 164 201 91M140 178V199"/> : <>
        <path d="M79 104C84 35 130 57 140 28C150 57 196 35 201 104"/>
        <path d="M91 88Q107 75 126 88Q135 96 132 117M152 89Q170 74 189 88M96 105Q108 112 122 105M158 105Q172 112 184 105M133 124Q140 127 147 124M125 141Q140 138 155 141M132 147Q140 150 148 147"/>
      </>}
    </g>
    {lados.flatMap(lado => (pontos[lado] ?? []).map(([x,y]) => ({x,y,lado}))).map(({x,y,lado}) => <g opacity={pesos?.[lado]} key={x + "-" + y} className="regiao">
      <circle cx={x} cy={y} r={pesos?31:42} fill="url(#foco-dor)"/>
      {(pesos?[9,16]:[12,22,31]).map(r => <circle key={r} cx={x} cy={y} r={r} fill="none" stroke="var(--accent)" strokeOpacity=".52"/>)}
    </g>)}
    {!nuca && <g fill="var(--muted)" fontSize="26" fontWeight="700" textAnchor="middle"><text x="30" y="114">D</text><text x="250" y="114">E</text></g>}
  </svg>;
}
