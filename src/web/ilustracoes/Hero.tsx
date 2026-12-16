import { Tema } from "../theme";

const fill = (v: string, o = 1) => ({ fill: `var(${v})`, fillOpacity: o });

/** Lua crescente + colinas (Noite). Sem animacao. */
function Lua() {
  const estrelas: [number, number, number][] = [[40, 24, 1.6], [120, 14, 1.2], [180, 40, 1.8], [250, 18, 1.4], [330, 30, 1.6], [370, 12, 1.2], [90, 58, 1.2], [300, 62, 1.2]];
  return (
    <svg className="hero" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="g-ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--card-2)" }} /><stop offset="1" style={{ stopColor: "var(--bg)" }} /></linearGradient>
        <linearGradient id="g-col" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0.55 }} /><stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0.12 }} /></linearGradient>
      </defs>
      <rect width="400" height="150" fill="url(#g-ceu)" />
      {estrelas.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} style={fill("--fg", 0.7)} />)}
      <g className="lua"><circle cx="305" cy="52" r="26" style={fill("--accent")} /><circle cx="316" cy="44" r="23" style={fill("--card-2")} /></g>
      <path d="M0 110c60-30 120-20 190 0s140 20 210-10v50H0z" fill="url(#g-col)" />
      <path d="M0 128c70-24 130-8 200 6s130 4 200-14v30H0z" style={fill("--accent", 0.3)} />
      <path d="M0 142c80-14 150 0 230 4s110-4 170-8v12H0z" style={fill("--accent", 0.5)} />
    </svg>
  );
}

/** Onda de pulso em barras (Pulso). */
function Pulso() {
  const alturas = [10, 18, 12, 30, 46, 22, 58, 80, 40, 24, 62, 90, 48, 28, 70, 38, 16, 52, 34, 20, 44, 26, 14, 30, 12];
  return (
    <svg className="hero" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="150" style={fill("--card")} />
      {alturas.map((h, i) => <rect key={i} x={14 + i * 15} y={75 - h / 2} width="7" height={h} rx="3.5" style={fill("--accent", 0.35 + (h / 90) * 0.65)} />)}
    </svg>
  );
}

/** Folhas e sol (Brisa). */
function Folhas() {
  const folha = (x: number, y: number, rot: number, s: number, o: number) => (
    <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M0 0c20-30 50-30 70 0-20 30-50 30-70 0z" style={fill("--accent", o)} />
  );
  return (
    <svg className="hero" viewBox="0 0 400 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="400" height="150" style={fill("--card-2", 0.6)} />
      <circle cx="320" cy="48" r="26" style={fill("--moderada")} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x="318" y="8" width="4" height="10" rx="2" transform={`rotate(${i * 45} 320 48)`} style={fill("--moderada", 0.7)} />)}
      {folha(10, 120, -35, 1.1, 0.9)}{folha(60, 140, -10, 0.9, 0.6)}{folha(140, 128, -50, 0.8, 0.45)}
      {folha(380, 130, 215, 1.1, 0.9)}{folha(300, 144, 190, 0.9, 0.6)}{folha(230, 134, 230, 0.8, 0.45)}
    </svg>
  );
}

export function Hero({ tema }: { tema: Tema }) {
  return tema === "pulso" ? <Pulso /> : tema === "brisa" ? <Folhas /> : <Lua />;
}
