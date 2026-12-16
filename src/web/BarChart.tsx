import type { Bucket } from "./stats";

type Props = { title: string; data: Bucket[]; note?: string; maxRotulos?: number };

const W = 300, H = 150, PAD_T = 20, PAD_B = 26;

export function BarChart({ title, data, note, maxRotulos = 6 }: Props) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const slot = W / data.length;
  const bw = Math.min(28, slot * 0.7);
  const skip = Math.max(1, Math.ceil(data.length / maxRotulos)); // no maximo `maxRotulos` rotulos no eixo
  const summary = data.map((d) => `${d.label}: ${d.value}`).join("; ");
  return (
    <figure className="chart">
      <figcaption>{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. ${summary}`}>
        <line x1="0" x2={W} y1={H - PAD_B} y2={H - PAD_B} className="axis" />
        {data.map((d, i) => {
          const h = (d.value / max) * (H - PAD_T - PAD_B);
          const x = i * slot + (slot - bw) / 2;
          return (
            <g key={i}>
              <rect x={x} y={H - PAD_B - h} width={bw} height={h} rx={Math.min(bw/2,7)} className="bar" />
              {d.value > 0 && slot >= 18 && <text x={x + bw / 2} y={H - PAD_B - h - 5} textAnchor="middle" className="val">{d.value}</text>}
              {i % skip === 0 && <text x={Math.min(W - 18, Math.max(18, x + bw / 2))} y={H - 8} textAnchor="middle" className="lbl">{d.label}</text>}
            </g>
          );
        })}
      </svg>
      {note && <p className="muted small">{note}</p>}
    </figure>
  );
}
