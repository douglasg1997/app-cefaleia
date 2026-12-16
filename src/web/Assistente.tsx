import { alternarRegiao } from "../regioes";
import { ReactNode, useEffect, useRef, useState } from "react";
import { api, Crisis, dayKey, fmtDay, fmtDuration, Profile } from "./api";
import { Chip } from "./Chip";
import { ChipsMulti, ChipsSingle } from "./Chips";
import { HoraPicker } from "./HoraPicker";
import { Navegacao, Tab } from "./Navegacao";
import { IconRelogio, IconPulso, IconLocal, IconCrises, IconRemedio, IconOndas, IconPrato, IconMenu, IconDesfazer, IconSeta, IconAvancar, IconEditar, IconFechar, IconCheck } from "./Icons";
import { IconeSintoma } from "./ilustracoes/IconesSintomas";
import { Arte } from "./Arte";
import { useTema } from "./theme";
import { Rosto } from "./ilustracoes/Rosto";
import { emAndamento, FAIXA_ROTULO, faixaDe, horaLocal, semHora } from "./logic";
import { type Opcao, tipoDor, irradiacao, remedioTexto, ALIMENTOS, DOSES, HABITOS, IRRADIACOES, LADOS, REMEDIOS, rotulos, SINTOMAS, SINTOMAS_EXTRAS, SINTOMAS_PRINCIPAIS, TIPOS_DOR } from "./opcoes";
import { Pergunta } from "./Pergunta";
import { Scale } from "./Scale";
import { Titulo } from "./Section";
import { Stepper } from "./Stepper";

type Props = { navegar: (t: Tab) => void; desfazer?: () => void; crisis: Crisis; passoInicial?: number; onClose: (changed: boolean) => void };
const TITULOS = ["Intensidade da dor", "Onde dói?", "O que você sente?", "Duração da crise", "Medicação", "Gatilhos e hábitos", "Alimentos", "Observações"];
const ICONES = [IconPulso, IconLocal, IconCrises, IconRelogio, IconRemedio, () => <IconOndas n={2}/>, IconPrato, IconEditar];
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
                <span style={{ height: `${14 + i * 8.6}%`, background: cor }} />
              </button>
            );
          })}
        </div>
        <output aria-hidden="true">{v ?? "–"}<small>/10</small></output>
        <button type="button" className="redondo" aria-label="Aumentar intensidade" onClick={() => mover(1)}>+</button>
      </div>
      <div className="scale-labels" aria-hidden="true"><span>0 = sem dor</span><span>10 = pior dor</span></div>
      <details open={c.pain_type === "outro"}><summary>Tipo de dor</summary>
      <ChipsSingle options={TIPOS_DOR} value={c.pain_type} onChange={(x) => set("pain_type", x)} />
      {c.pain_type === "outro" && <label>Outro tipo de dor<input maxLength={200} placeholder="Descreva como é a dor" value={c.pain_type_other ?? ""} onChange={e => set("pain_type_other", e.target.value)}/></label>}
      </details>
    </>
  );
}

function Onde({ c, set, rapido }: { c: Crisis; set: SetFn; rapido: boolean }) {
  const brisa = useTema() === "brisa";
  const simples = c.sides.length === 1 ? c.sides[0] : "";
  const pontos = c.sides.flatMap(id => id === "ambos" ? ["esquerdo","direito"] : [id]);
  return (
    <>
      {brisa ? <div className={"mapa " + simples} aria-hidden="true">
        <Arte nome="rosto" /><Arte nome="rosto" />
        {pontos.map(id => <i key={id} className={id}/>)}
      </div> : <Rosto lados={c.sides} />}
      <p className="hint solto escolha">Você pode marcar mais de uma região.</p>
      <div role="group" aria-label="Onde dói" className="radios regioes">
        {LADOS.map(o => {
          const on = c.sides.includes(o.id);
          return <button key={o.id} type="button" aria-pressed={on} className={on ? "radio on" : "radio"}
            onClick={() => set("sides", alternarRegiao(c.sides, o.id))}>
            <span className="marca-regiao" aria-hidden="true">{on && <IconCheck/>}</span>{o.label}
          </button>;
        })}
      </div>
      <details open={!rapido && c.irradiation.length > 0}><summary>Irradiou para?</summary>
      <ChipsMulti options={IRRADIACOES} value={c.irradiation} onChange={(x) => set("irradiation", x)} />
      {c.irradiation.includes("outro") && <label>Outro local de irradiação<input maxLength={200} placeholder="Para onde a dor se espalhou?" value={c.irradiation_other ?? ""} onChange={e => set("irradiation_other", e.target.value)}/></label>}
      </details>
    </>
  );
}

function Sente({ c, set }: { c: Crisis; set: SetFn }) {
  const brisa = useTema() === "brisa";
  const [mais, setMais] = useState(false);
  const extras = ["vomito","osmofobia"];
  const aberto = !brisa || mais || c.symptoms.some(s => extras.includes(s));
  const alt = (id: string) => set("symptoms", c.symptoms.includes(id) ? c.symptoms.filter((x) => x !== id) : [...c.symptoms, id]);
  return (
    <>
    <div className="grade-sint">
      {SINTOMAS_PRINCIPAIS.filter(o => aberto || !extras.includes(o.id)).map((o) => {
        const on = c.symptoms.includes(o.id);
        return (
          <button key={o.id} type="button" className={`sint ${on ? "on" : ""}`} aria-pressed={on} onClick={() => alt(o.id)}>
            {on && <span className="sint-check" aria-hidden="true"><IconCheck /></span>}
            {brisa && !extras.includes(o.id) ? <Arte nome={o.id}/> : <IconeSintoma id={o.id} />}<span>{o.label}</span>
          </button>
        );
      })}
      {!aberto && <button className="sint outros" onClick={() => setMais(true)}><Arte nome="outro"/>Outro</button>}
    </div>
    <details className="mais-sintomas" open={c.symptoms.some(s => SINTOMAS_EXTRAS.some(x => x.id === s))}><summary>Mais sintomas</summary>
      <ChipsMulti options={SINTOMAS_EXTRAS} value={c.symptoms} onChange={(x) => set("symptoms", x)} />
    </details>
    </>
  );
}

function Duracao({ c, set }: { c: Crisis; set: SetFn }) {
  const ativa = emAndamento([{ ...c, duration_min: null }], new Date()) !== null;
  return (
    <>
      <Titulo t="Quanto tempo a dor durou?" />
      <div className="chips tempos">
        {DURACOES.map(([m, l]) => <Chip key={m} on={c.duration_min === m} onClick={() => set("duration_min", m)}>{l}</Chip>)}
        <Chip on={c.duration_min == null} onClick={() => set("duration_min", null)}>{ativa ? "Ainda estou com dor" : "Não sei a duração"}</Chip>
      </div>
      <label>Outra duração, em minutos
        <input type="number" inputMode="numeric" min={0} max={4320} placeholder="Ex.: 90" value={c.duration_min ?? ""}
          onChange={e => set("duration_min", e.target.value === "" ? null : Math.min(4320, Math.max(0, Math.round(Number(e.target.value)))))} />
      </label>
      <p className="hint solto" aria-live="polite">{c.duration_min == null
        ? ativa ? "Você pode encerrar a crise na tela inicial quando a dor passar." : "Se lembrar depois, você pode editar o registro."
        : "Duração registrada: " + fmtDuration(c.duration_min) + (c.duration_min >= 60 && c.duration_min % 60 ? " min" : "") + "."}</p>
    </>
  );
}

function EscolhaOutro({ rotulo, opcoes, valor, onChange, max, placeholder }: { rotulo: string; opcoes: string[]; valor: string | null; onChange: (v: string | null) => void; max: number; placeholder: string }) {
  const comum = valor != null && opcoes.includes(valor);
  const [outro, setOutro] = useState(!!valor?.trim() && !comum);
  const lista: Opcao[] = [...opcoes.map(x => ({ id: x, label: x })), { id: "outro", label: "Outro" }];
  const atual = outro ? "outro" : comum ? valor : null;
  return (
    <>
      <ChipsSingle options={lista} value={atual} onChange={(x) => {
        if (x === "outro") { setOutro(true); if (comum) onChange(null); }
        else { setOutro(false); onChange(x); }
      }} />
      {outro && <label>{rotulo}<input maxLength={max} placeholder={placeholder} value={valor ?? ""} onChange={e => onChange(e.target.value || null)} /></label>}
    </>
  );
}

function Medicacao({ c, set }: { c: Crisis; set: SetFn }) {
  return (
    <>
      <Titulo t="Qual remédio você tomou?" />
      <EscolhaOutro rotulo="Nome do remédio" opcoes={REMEDIOS} valor={c.medication} onChange={(v) => set("medication", v)} max={200} placeholder="Nome do remédio" />
      <Titulo t="Dose" apoio="Quanto tem cada comprimido" />
      <EscolhaOutro rotulo="Outra dose" opcoes={DOSES} valor={c.med_dose} onChange={(v) => set("med_dose", v)} max={40} placeholder="Ex.: 100 mg ou 20 gotas" />
      <Titulo t="Quantos comprimidos?" />
      <Stepper label="Quantidade de comprimidos" value={c.med_qty} onChange={(x) => set("med_qty", x)} min={1} max={20} step={1} start={1} unit="×" />
      <Titulo t="Quanto o remédio ajudou?" apoio="0 = não ajudou · 5 a 6 = em parte · 10 = aliviou tudo" />
      <Scale label="Alívio do remédio" baixo="não ajudou" alto="aliviou tudo" value={c.med_relief_score} onChange={(x) => set("med_relief_score", x)} />
      <p className="hint solto">Se não tomou remédio, pode pular esta etapa.</p>
    </>
  );
}

function Gatilhos({ c, sex, set }: { c: Crisis; sex: string | null; set: SetFn }) {
  const habitos = HABITOS.filter((h) => h.id !== "menstruacao" || sex === null || sex === "F" || c.habits.includes("menstruacao"));
  return (
    <>
      <Titulo t="Hábitos e ambiente" apoio="Alimentos e bebidas ficam na próxima etapa" />
      <ChipsMulti icones options={habitos} value={c.habits} onChange={(x) => set("habits", x)} />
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
      <p className="hint solto">O que você consumiu nas 24 horas antes da crise?</p>
      <ChipsMulti icones options={ALIMENTOS} value={c.foods} onChange={(x) => set("foods", x)} />
      {c.foods.includes("outro") && <label>Qual outro alimento<input maxLength={200} value={c.foods_other ?? ""} onChange={(e) => set("foods_other", e.target.value)} /></label>}
    </>
  );
}

function Revisao({ c }: { c: Crisis }) {
  const l: [string, string][] = [
    ["Intensidade", c.intensity == null ? "" : `${c.intensity}/10 · ${FAIXA_ROTULO[faixaDe(c.intensity)]}`],
    ["Tipo de dor", tipoDor(c)], ["Onde dói", rotulos(LADOS, c.sides)], ["Irradiou para", irradiacao(c)],
    ["Sintomas", rotulos(SINTOMAS, c.symptoms)], ["Duração", c.duration_min == null ? (emAndamento([c], new Date()) ? "Em andamento" : "Não informada") : fmtDuration(c.duration_min)],
    ["Remédio", [remedioTexto(c), c.med_relief_score == null ? "" : `alívio ${c.med_relief_score}/10`].filter(Boolean).join(" · ")],
    ["Hábitos", rotulos(HABITOS, c.habits)], ["Sono", c.sleep_hours == null ? "" : `${String(c.sleep_hours).replace(".", ",")} h`], ["Estresse", c.stress == null ? "" : `${c.stress}/10`],
    ["Alimentos", [rotulos(ALIMENTOS, c.foods), c.foods.includes("outro") && c.foods_other].filter(Boolean).join(" · ")]
  ].filter(([, v]) => v) as [string, string][];
  return (
    <section className="revisao" aria-label="Revisão">
      <h3>Revisão</h3>
      {l.length === 0 ? <p className="muted">Nada marcado ainda.</p> : <dl>{l.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    </section>
  );
}

export function Assistente({ navegar, desfazer, crisis, passoInicial = 0, onClose }: Props) {
  const [c, setC] = useState<Crisis>(crisis);
  const [passo, setPasso] = useState(passoInicial);
  const tema = useTema();
  const [destino, setDestino] = useState<Tab | null>(null);
  const [menu, setMenu] = useState(false);
  const [rapido, setRapido] = useState(!!desfazer);
  const [janela, setJanela] = useState(!!desfazer);
  useEffect(() => { const t = setTimeout(() => setJanela(false), 10000); return () => clearTimeout(t); }, []);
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
  const Icone = ICONES[passo];
  const ultimo = rapido ? passo !== 1 : passo === TITULOS.length - 1;

  async function salvar() {
    setBusy(true); setMsg("");
    const body: Record<string, unknown> = {
      duration_min: c.duration_min, intensity: c.intensity, sides: c.sides, pain_type: c.pain_type,
      pain_type_other: c.pain_type === "outro" ? text(c.pain_type_other ?? "") : null,
      irradiation_other: c.irradiation.includes("outro") ? text(c.irradiation_other ?? "") : null,
      irradiation: c.irradiation, symptoms: c.symptoms, medication: text(c.medication ?? ""), med_dose: text(c.med_dose ?? ""), med_qty: c.med_qty, med_relief_score: c.med_relief_score,
      sleep_hours: c.sleep_hours, stress: c.stress, habits: c.habits, foods: c.foods,
      foods_other: c.foods.includes("outro") ? text(c.foods_other ?? "") : null, notes: text(c.notes ?? "")
    };
    if (c.at !== crisis.at) { body.at = c.at; body.day = dayKey(new Date(c.at)); }
    try { await api(`/crises/${c.id}`, "PATCH", body); onClose(true); }
    catch (e) { setMsg((e as Error).message); setBusy(false); }
  }
  const sair = (t?: Tab) => {
    setMenu(false);
    if (!alterado) { if (t) navegar(t); else onClose(false); return; }
    setDestino(t ?? null);
    setDescartar(true);
    window.scrollTo(0,0);
  };
  const corpo: ReactNode[] = [
    <Intensidade c={c} set={set} />, <Onde c={c} set={set} rapido={rapido} />, <Sente c={c} set={set} />, <Duracao c={c} set={set} />,
    <Medicacao c={c} set={set} />, <Gatilhos c={c} sex={sex} set={set} />, <Alimentos c={c} set={set} />,
    <>
      <label>Anotações<textarea rows={4} maxLength={1000} value={c.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></label>
      <Revisao c={c} />
    </>
  ];

  return (
    <div className={rapido ? "assistente rapido" : "assistente"} data-passo={passo}>
      {rapido ? <div className="ass-topo">
        <button className="mini" aria-label="Voltar" onClick={passo === 2 ? () => setPasso(1) : () => sair()}>{tema === "pulso" ? <IconSeta/> : <IconAvancar/>}</button>
        {tema === "brisa" && <div className="progresso" aria-label={passo + " de 3"}><i/><i className={passo === 2 ? "feito" : ""}/><i/></div>}
        <button className="mini opcoes" aria-expanded={menu} aria-label="Mais opções" onClick={() => setMenu(!menu)}><IconMenu/></button>
        {menu && <div className="card menu-acoes">
          <button className="secondary" onClick={() => { setMenu(false); setRapido(false); window.scrollTo(0,0); }}><IconEditar/>Detalhar tudo</button>
          {janela && <button className="secondary" onClick={desfazer}><IconDesfazer/>Desfazer</button>}
        </div>}
      </div> : <div className="ass-topo">
        <button type="button" className="mini" aria-label="Fechar sem salvar" onClick={() => sair()}><IconFechar /></button>
        <div className="ass-quando">
          {hora ? null : <button type="button" className="link" onClick={() => setHora(true)}>{fmtDay(c.day)} · {semHora(c.at) ? "sem hora" : horaLocal(c.at)} <IconEditar /></button>}
        </div>
        <button type="button" className="link" disabled={busy} onClick={salvar}>Salvar</button>
      </div>}
      {hora && <HoraPicker at={c.at} max={new Date()} onOk={(iso) => { set("at", iso); setHora(false); }} onCancel={() => setHora(false)} />}
      {!rapido && <div className="segs" role="group" aria-label="Passos">
        {TITULOS.map((t, i) => <button key={t} type="button" className={`seg ${i < passo ? "feito" : ""} ${i === passo ? "atual" : ""}`} aria-label={`Passo ${i + 1} de ${TITULOS.length}: ${t}`} aria-current={i === passo ? "step" : undefined} onClick={() => setPasso(i)}><span /></button>)}
      </div>}
      {descartar && <Pergunta texto="Descartar alterações?" sim="Descartar" nao="Continuar editando" perigo onSim={() => destino ? navegar(destino) : onClose(false)} onNao={() => setDescartar(false)} />}
      {!rapido && <div className="passo-atual"><Icone/>Detalhes da crise · {passo + 1} de {TITULOS.length}</div>}
      <h2 ref={topo} tabIndex={-1} className="ass-titulo">{TITULOS[passo]}</h2>
      <div className="ass-corpo card" key={passo}>{corpo[passo]}</div>
      {rapido && tema === "brisa" && <Navegacao tab="inicio" ir={sair}/>}
      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="ass-rodape">
        {!rapido && <button type="button" className="secondary" disabled={passo === 0} onClick={() => setPasso(passo - 1)} aria-label="Voltar"><IconAvancar/></button>}
        {!ultimo && <button type="button" className="link" onClick={() => setPasso(passo + 1)}>Pular</button>}
        {ultimo
          ? <button type="button" className="primary" disabled={busy} onClick={salvar}>{busy ? "Salvando..." : rapido && passo === 0 ? "Salvar" : "Salvar registro"}</button>
          : <button type="button" className="primary" onClick={() => setPasso(passo + 1)}>Continuar</button>}
      </div>
    </div>
  );
}
