import { useEffect, useRef, useState } from "react";
import { api, Crisis, dayKey, fmtDay } from "./api";
import { HoraPicker } from "./HoraPicker";
import { IconCheck, IconDesfazer, IconEditar, IconMenu, IconOndas } from "./Icons";
import { FAIXA_ROTULO, FAIXA_VALOR, faixaDe, Faixa, horaLocal } from "./logic";

type Props = { crisis: Crisis; hoje: string; onClose: (c: Crisis | null, msg?: string) => void; onDetalhar: (c: Crisis) => void; onDesfazer: (c: Crisis) => void };
const FAIXAS: [Faixa, 1 | 2 | 3][] = [["leve", 1], ["moderada", 2], ["forte", 3]];
const FOCO = 'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Bottom sheet pos-registro: foco preso, Esc fecha, arrastar para baixo fecha. */
export function Sheet({ crisis, hoje, onClose, onDetalhar, onDesfazer }: Props) {
  const [c, setC] = useState(crisis);
  const [faixa, setFaixa] = useState<Faixa | null>(crisis.intensity == null ? null : faixaDe(crisis.intensity));
  const [menu, setMenu] = useState(false);
  const [hora, setHora] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [janela, setJanela] = useState(true);
  const [dy, setDy] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const y0 = useRef<number | null>(null);
  const [gravou, setGravou] = useState(false);
  const fechar = () => { if (!busy) onClose(c, gravou ? "Salvo" : undefined); };

  useEffect(() => { const t = setTimeout(() => setJanela(false), 10000); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>(FOCO)?.focus();
    return () => antes?.focus?.();
  }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); fechar(); return; }
      if (e.key !== "Tab" || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>(FOCO)];
      if (!f.length) return;
      const a = document.activeElement;
      if (e.shiftKey && (a === f[0] || !ref.current.contains(a))) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  });

  // Cada toque grava na hora: não há botão Salvar e fechar a folha não perde nada.
  async function gravar(body: Record<string, unknown>, desfazer: () => void) {
    setBusy(true); setMsg("");
    try { const n = await api<Crisis>(`/crises/${c.id}`, "PATCH", body); setC((x) => ({ ...x, ...n })); setGravou(true);
      if ("intensity" in body) onClose({ ...c, ...n }, "Intensidade salva"); }
    catch (e) { desfazer(); setMsg((e as Error).message); }
    setBusy(false);
  }
  function escolher(f: Faixa) {
    const anterior = faixa, novo = faixa === f ? null : f;
    setFaixa(novo);
    void gravar({ intensity: novo ? FAIXA_VALOR[novo] : null, intensity_approx: novo ? 1 : null }, () => setFaixa(anterior));
  }
  function trocarHora(iso: string) {
    const anterior = c;
    setC({ ...c, at: iso, day: dayKey(new Date(iso)) }); setHora(false);
    void gravar({ at: iso, day: dayKey(new Date(iso)) }, () => setC(anterior));
  }
  const detalhar = () => onDetalhar(c);
  const quando = `${c.day === hoje ? "Hoje" : fmtDay(c.day)}, ${horaLocal(c.at)}`;

  return (
    <div className="sheet-fundo" onClick={(e) => { if (e.target === e.currentTarget) fechar(); }}>
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-t" style={dy ? { transform: `translateY(${dy}px)`, transition: "none" } : undefined}>
        <div className="sheet-topo"
          onPointerDown={(e) => { y0.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (y0.current != null) setDy(Math.max(0, e.clientY - y0.current)); }}
          onPointerUp={() => { if (dy > 90) fechar(); setDy(0); y0.current = null; }}>
          <span className="alca" aria-hidden="true" />
        </div>
        <button type="button" className="sheet-x" aria-label="Mais opções" aria-expanded={menu} onClick={() => setMenu(!menu)}><IconMenu /></button>
        <h2 id="sheet-t"><span className="sheet-check" aria-hidden="true"><IconCheck /></span>Crise iniciada</h2>
        {hora
          ? <HoraPicker at={c.at} max={new Date()} onOk={trocarHora} onCancel={() => setHora(false)} />
          : <button type="button" className="link quando" disabled={busy} onClick={() => setHora(true)}>{quando} <IconEditar /></button>}
        <h3 id="sheet-p">Como está a dor?</h3>
        <div className="faixas" role="radiogroup" aria-labelledby="sheet-p">
          {FAIXAS.map(([f, n]) => (
            <button key={f} type="button" disabled={busy} role="radio" aria-checked={faixa === f} className={`faixa f-${f} ${faixa === f ? "on" : ""}`} onClick={() => escolher(f)}>
              <IconOndas n={n} /><span>{FAIXA_ROTULO[f]}</span>
            </button>
          ))}
        </div>
        {msg && <p className="err" role="alert">{msg}</p>}
        {gravou && !msg && <p className="salvo-ok" role="status"><IconCheck /> Salvo</p>}
        <button type="button" className="primary grande" disabled={busy} onClick={fechar}>Pronto</button>
        {janela && <button type="button" className="link" disabled={busy} onClick={() => onDesfazer(c)}>Desfazer registro</button>}
        {menu && <div className="card menu-acoes">
          <button type="button" className="secondary" disabled={busy} onClick={detalhar}>Detalhar tudo</button>
          {janela && <button type="button" className="secondary" disabled={busy} onClick={() => onDesfazer(c)}><IconDesfazer /> Desfazer</button>}
        </div>}
      </div>
    </div>
  );
}
