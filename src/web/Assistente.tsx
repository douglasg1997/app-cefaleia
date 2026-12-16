import { ReactNode, useEffect, useRef, useState } from "react";
import { api, Crisis, dayKey, fmtDay, fmtDuration, Profile } from "./api";
import { Chip } from "./Chip";
import { ChipsMulti, ChipsSingle } from "./Chips";
import { HoraPicker } from "./HoraPicker";
import { IconEditar, IconFechar, IconCheck } from "./Icons";
import { IconeSintoma } from "./ilustracoes/IconesSintomas";
import { Rosto } from "./ilustracoes/Rosto";
import { FAIXA_ROTULO, faixaDe, horaLocal, semHora } from "./logic";
import { ALIMENTOS, ALIVIOS, HABITOS, IRRADIACOES, LADOS, rotulo, rotulos, SINTOMAS, TIPOS_DOR } from "./opcoes";
import { Pergunta } from "./Pergunta";
import { Scale } from "./Scale";
import { Titulo } from "./Section";
import { Stepper } from "./Stepper";

type Props = { crisis: Crisis; passoInicial?: number; onClose: (changed: boolean) => void };
const TITULOS = ["Intensidade", "Onde dói?", "O que você sente?", "Duração e remédio", "Gatilhos e hábitos", "Alimentos", "Observações"];
const DURACOES: [number, string][] = [[15, "15 min"], [30, "30 min"], [60, "1 h"], [120, "2 h"], [180, "3 h"], [360, "6 h"], [720, "12 h"], [1440, "1 dia"]];
const text = (s: string) => s.trim() || null;
type SetFn = <K extends keyof Crisis>(k: K, v: Crisis[K]) => void;

function Intensidade({ c, set }: { c: Crisis; set: SetFn }) {
  const v = c.intensity;
  const f = v == null ? null : faixaDe(v);
  const mover = (d: number) => set("intensity", v == null ? 5 : Math.min(10, Math.max(0, v + d)));
  return (
    <>
      <div className="inten-grande" aria-live="polite">
        <strong>{v == null ? "—" : v}<small>/10</small></strong>
        {f ? <span className={`pilula f-${f}`}>{FAIXA_ROTULO[f]}</span> : <span className="pilula">Toque numa barra</span>}
      </div>
      <div className="barras-linha">
        <button type="button" className="redondo" aria-label="Diminuir intensidade" onClick={() => mover(-1)}>−</button>
        <div className="barras" role="group" aria-label="Intensidade de 0 a 10">
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10;
            const cor = t < 0.5 ? `color-mix(in srgb, var(--moderada) ${t * 200}%, var(--leve))` : `color-mix(in srgb, var(--forte) ${(t - 0.5) * 200}%, var(--moderada))`;
            return (
              <button key={i} type="button" className={`barra ${v === i ? "atual" : ""} ${v != null && i <= v ? "cheia" : ""}`} aria-pressed={v === i} aria-label={`Intensidade ${i}`} onClick={() => set("intensity", v === i ? null : i)}>
                <span style={{ height: `${22 + i * 7.8}%`, background: cor }} />
              </button>
            );
          })}
        </div>
        <button type="button" className="redondo" aria-label="Aumentar intensidade" onClick={() => mover(1)}>+</button>
      </div>
      <div className="scale-labels" aria-hidden="true"><span>0 = sem dor</span><span>10 = pior dor</span></div>
      <Titulo t="Tipo de dor" />
      <ChipsSingle options={TIPOS_DOR} value={c.pain_type} onChange={(x) => set("pain_type", x)} />
    </>
  );
}

function Onde({ c, set }: { c: Crisis; set: SetFn }) {
  return (
    <>
      <Rosto lado={c.side} />
      <div role="radiogroup" aria-label="Onde dói" className="radios">
        {LADOS.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={c.side === o.id} className={`radio ${c.side === o.id ? "on" : ""}`} onClick={() => set("side", c.side === o.id ? null : o.id)}>
            <span className="bola" aria-hidden="true" />{o.label}
          </button>
        ))}
      </div>
      <Titulo t="Irradiou para?" />
      <ChipsMulti options={IRRADIACOES} value={c.irradiation} onChange={(x) => set("irradiation", x)} />
    </>
  );
}

function Sente({ c, set }: { c: Crisis; set: SetFn }) {
  const alt = (id: string) => set("symptoms", c.symptoms.includes(id) ? c.symptoms.filter((x) => x !== id) : [...c.symptoms, id]);
  return (
    <div className="grade-sint">
      {SINTOMAS.map((o) => {
        const on = c.symptoms.includes(o.id);
        return (
          <button key={o.id} type="button" className={`sint ${on ? "on" : ""}`} aria-pressed={on} onClick={() => alt(o.id)}>
            {on && <span className="sint-check" aria-hidden="true"><IconCheck /></span>}
            <IconeSintoma id={o.id} /><span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Duracao({ c, set }: { c: Crisis; set: SetFn }) {
  return (
    <>
      <Titulo t="Quanto tempo durou" />
      <div className="chips">
        {DURACOES.map(([m, l]) => <Chip key={m} on={c.duration_min === m} onClick={() => set("duration_min", m)}>{l}</Chip>)}
        <Chip on={c.duration_min == null} onClick={() => set("duration_min", null)}>Ainda em andamento</Chip>
      </div>
      <label>Ou em minutos<span className="hint">Até 4320. Vazio = em andamento ou não sei.</span>
        <input type="number" inputMode="numeric" min={0} max={4320} value={c.duration_min ?? ""} onChange={(e) => set("duration_min", e.target.value === "" ? null : Math.min(4320, Math.max(0, Math.round(Number(e.target.value)))))} />
      </label>
      <label>Qual remédio tomou<input maxLength={200} value={c.medication ?? ""} onChange={(e) => set("medication", e.target.value)} /></label>
      <Titulo t="Melhorou?" />
      <ChipsSingle options={ALIVIOS} value={c.med_relief} onChange={(x) => set("med_relief", x)} />
    </>
  );
}

function Gatilhos({ c, sex, set }: { c: Crisis; sex: string | null; set: SetFn }) {
  const habitos = HABITOS.filter((h) => h.id !== "menstruacao" || sex === null || sex === "F" || c.habits.includes("menstruacao"));
  return (
    <>
      <Titulo t="Hábitos e ambiente" />
      <ChipsMulti options={habitos} value={c.habits} onChange={(x) => set("habits", x)} />
      <Titulo t="Sono" apoio="Horas dormidas na noite anterior" />
      <Stepper label="Horas de sono" value={c.sleep_hours} onChange={(x) => set("sleep_hours", x)} min={0} max={24} step={0.5} start={7} unit="h" />
      <Titulo t="Estresse" apoio="Nas 24 h antes, de 0 a 10" />
      <Scale label="Estresse" baixo="sem estresse" alto="muito estresse" value={c.stress} onChange={(x) => set("stress", x)} />
    </>
  );
}

function Alimentos({ c, set }: { c: Crisis; set: SetFn }) {
  return (
    <>
      <p className="hint solto">Últimas 24 h</p>
      <ChipsMulti options={ALIMENTOS} value={c.foods} onChange={(x) => set("foods", x)} />
      {c.foods.includes("outro") && <label>Qual outro alimento<input maxLength={200} value={c.foods_other ?? ""} onChange={(e) => set("foods_other", e.target.value)} /></label>}
    </>
  );
}

function Revisao({ c }: { c: Crisis }) {
  const l: [string, string][] = [
    ["Intensidade", c.intensity == null ? "" : `${c.intensity}/10 · ${FAIXA_ROTULO[faixaDe(c.intensity)]}`],
    ["Tipo de dor", rotulo(TIPOS_DOR, c.pain_type)], ["Onde dói", rotulo(LADOS, c.side)], ["Irradiou para", rotulos(IRRADIACOES, c.irradiation)],
    ["Sintomas", rotulos(SINTOMAS, c.symptoms)], ["Duração", c.duration_min == null ? "Em andamento ou não sei" : fmtDuration(c.duration_min)],
    ["Remédio", [c.medication?.trim(), c.med_relief ? `melhorou: ${rotulo(ALIVIOS, c.med_relief).toLowerCase()}` : ""].filter(Boolean).join(" · ")],
    ["Hábitos", rotulos(HABITOS, c.habits)], ["Sono", c.sleep_hours == null ? "" : `${String(c.sleep_hours).replace(".", ",")} h`], ["Estresse", c.stress == null ? "" : `${c.stress}/10`],
    ["Alimentos", rotulos(ALIMENTOS, c.foods)]
  ].filter(([, v]) => v) as [string, string][];
  return (
    <section className="revisao" aria-label="Revisão">
      <h3>Revisão</h3>
      {l.length === 0 ? <p className="muted">Nada marcado ainda.</p> : <dl>{l.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </section>
  );
}

export function Assistente({ crisis, passoInicial = 0, onClose }: Props) {
  const [c, setC] = useState<Crisis>(crisis);
  const [passo, setPasso] = useState(passoInicial);
  const inicial = useRef(JSON.stringify(crisis));
  const [sex, setSex] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [descartar, setDescartar] = useState(false);
  const [hora, setHora] = useState(false);
  const topo = useRef<HTMLHeadingElement>(null);
  useEffect(() => { api<Profile>("/profile").then((p) => setSex(p.sex)).catch(() => {}); }, []);
  useEffect(() => { topo.current?.focus(); window.scrollTo({ top: 0 }); }, [passo]);
  const set: SetFn = (k, v) => setC((x) => ({ ...x, [k]: v }));
  const alterado = JSON.stringify(c) !== inicial.current;
  const ultimo = passo === TITULOS.length - 1;

  async function salvar() {
    setBusy(true); setMsg("");
    const body: Record<string, unknown> = {
      duration_min: c.duration_min, intensity: c.intensity, side: c.side, pain_type: c.pain_type,
      irradiation: c.irradiation, symptoms: c.symptoms, medication: text(c.medication ?? ""), med_relief: c.med_relief,
      sleep_hours: c.sleep_hours, stress: c.stress, habits: c.habits, foods: c.foods,
      foods_other: c.foods.includes("outro") ? text(c.foods_other ?? "") : null, notes: text(c.notes ?? "")
    };
    if (c.at !== crisis.at) { body.at = c.at; body.day = dayKey(new Date(c.at)); }
    try { await api(`/crises/${c.id}`, "PATCH", body); onClose(true); }
    catch (e) { setMsg((e as Error).message); setBusy(false); }
  }
  const sair = () => (alterado ? setDescartar(true) : onClose(false));
  const corpo: ReactNode[] = [
    <Intensidade c={c} set={set} />, <Onde c={c} set={set} />, <Sente c={c} set={set} />, <Duracao c={c} set={set} />,
    <Gatilhos c={c} sex={sex} set={set} />, <Alimentos c={c} set={set} />,
    <>
      <label>Anotações<textarea rows={4} maxLength={1000} value={c.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></label>
      <Revisao c={c} />
    </>
  ];

  return (
    <div className="assistente">
      <div className="ass-topo">
        <button type="button" className="mini" aria-label="Fechar sem salvar" onClick={sair}><IconFechar /></button>
        <div className="ass-quando">
          {hora ? null : <button type="button" className="link" onClick={() => setHora(true)}>{fmtDay(c.day)} · {semHora(c.at) ? "sem hora" : horaLocal(c.at)} <IconEditar /></button>}
        </div>
        <button type="button" className="link" disabled={busy} onClick={salvar}>Salvar</button>
      </div>
      {hora && <HoraPicker at={c.at} max={new Date()} onOk={(iso) => { set("at", iso); setHora(false); }} onCancel={() => setHora(false)} />}
      <div className="segs" role="group" aria-label="Passos">
        {TITULOS.map((t, i) => <button key={t} type="button" className={`seg ${i < passo ? "feito" : ""} ${i === passo ? "atual" : ""}`} aria-label={`Passo ${i + 1} de ${TITULOS.length}: ${t}`} aria-current={i === passo ? "step" : undefined} onClick={() => setPasso(i)}><span /></button>)}
      </div>
      {descartar && <Pergunta texto="Descartar alterações?" sim="Descartar" nao="Continuar editando" perigo onSim={() => onClose(false)} onNao={() => setDescartar(false)} />}
      <h2 ref={topo} tabIndex={-1} className="ass-titulo">{TITULOS[passo]}<span className="hint">Passo {passo + 1} de {TITULOS.length}</span></h2>
      <div className="ass-corpo card" key={passo}>{corpo[passo]}</div>
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="ass-rodape">
        <button type="button" className="secondary" disabled={passo === 0} onClick={() => setPasso(passo - 1)}>Voltar</button>
        {!ultimo && <button type="button" className="link" onClick={() => setPasso(passo + 1)}>Pular</button>}
        {ultimo
          ? <button type="button" className="primary" disabled={busy} onClick={salvar}>{busy ? "Salvando..." : "Salvar registro"}</button>
          : <button type="button" className="primary" onClick={() => setPasso(passo + 1)}>Continuar</button>}
      </div>
    </div>
  );
}
