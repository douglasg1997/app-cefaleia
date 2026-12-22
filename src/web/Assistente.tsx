import { Nutrientes,Horarios,limparHorarios } from "./RotinaDia";
import { OutrasDoses, HistoricoDor } from "./LinhaCrise";
import { pico } from "./linha";
import { linhaValida } from "../acompanhamento";
import { PerguntaImpacto } from "./ImpactoRotina";
import { textoImpacto } from "./impacto";
import { alternarRegiao } from "../regioes";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { api, Crisis, dayKey, fmtDay, fmtDuration, Profile } from "./api";
import { Chip } from "./Chip";
import { ChipsMulti, ChipsSingle } from "./Chips";
import { HoraPicker } from "./HoraPicker";
import { Navegacao, Tab } from "./Navegacao";
import { IconRelogio, IconPulso, IconLocal, IconCrises, IconRemedio, IconOndas, IconPrato, IconMenu, IconDesfazer, IconSeta, IconAvancar, IconEditar, IconFechar, IconCheck } from "./Icons";
import { IconeSintoma } from "./ilustracoes/IconesSintomas";
import { Arte } from "./Arte";
import { gravarUltimoRemedio, lerUltimoRemedio, textoRemedio, UltimoRemedio } from "./remedio";
import { guardarRascunho, limparRascunho, lerRascunho } from "./rascunho";
import { mesclar } from "./mesclar";
import { gravarLocal, lerLocal } from "./store";
import { useTema } from "./theme";
import { Rosto } from "./ilustracoes/Rosto";
import { emAndamento, FAIXA_ROTULO, faixaDe, horaLocal, semHora, horaAposInicio, notaTexto } from "./logic";
import { ALIVIO, type Opcao, tipoDor, irradiacao, remedioTexto, ALIMENTOS, DOSES, HABITOS, IRRADIACOES, LADOS, REMEDIOS, rotulos, SINTOMAS, SINTOMAS_EXTRAS, SINTOMAS_PRINCIPAIS, TIPOS_DOR } from "./opcoes";
import { Pergunta } from "./Pergunta";
import { Scale } from "./Scale";
import { Titulo } from "./Section";
import { Stepper } from "./Stepper";

type Props = { tomei?: boolean; navegar: (t: Tab) => void; desfazer?: () => void; crisis: Crisis; passoInicial?: number; onClose: (changed: boolean) => void };
// Ordem fixa dos passos. Os atalhos (Cronômetro, Início) usam estes índices; a Duração some quando a crise está em andamento.
type Passo = "intensidade" | "onde" | "sente" | "duracao" | "medicacao" | "gatilhos" | "obs";
const CANON: Passo[] = ["intensidade", "onde", "sente", "duracao", "medicacao", "gatilhos", "obs"];
const TITULOS: Record<Passo, string> = { intensidade: "Intensidade da dor", onde: "Onde dói?", sente: "O que você sente?", duracao: "Duração da crise", medicacao: "Medicação", gatilhos: "Gatilhos e hábitos", obs: "Observações" };
const ICONES: Record<Passo, () => ReactNode> = { intensidade: IconPulso, onde: IconLocal, sente: IconCrises, duracao: IconRelogio, medicacao: IconRemedio, gatilhos: () => <IconOndas n={2}/>, obs: IconEditar };
const MAIS_VISTO = "mais_sintomas_visto";
const DURACOES: [number, string][] = [[15, "15 min"], [30, "30 min"], [60, "1 h"], [120, "2 h"], [180, "3 h"], [360, "6 h"], [720, "12 h"], [1440, "1 dia"]];
const text = (s: string) => s.trim() || null;
/** Campos enviados ao salvar (normalizados). Só os que mudam em relação à crise original vão para a API. */
const carga = (c: Crisis): Record<string, unknown> => ({
  tracking:c.tracking??{},nutrition:limparHorarios(c.nutrition,c.foods)??{},
  impact:c.impact??null, impact_areas:c.impact_areas??[], lost_min:c.lost_min??null,
  duration_min: c.duration_min, intensity: c.intensity, intensity_approx: c.intensity_approx, sides: c.sides, pain_types: c.pain_types, pain_type: c.pain_types[0] ?? null,
  pain_type_other: c.pain_types.includes("outro") ? text(c.pain_type_other ?? "") : null,
  irradiation_other: c.irradiation.includes("outro") ? text(c.irradiation_other ?? "") : null,
  irradiation: c.irradiation, symptoms: c.symptoms, medication: text(c.medication ?? ""), med_dose: text(c.med_dose ?? ""), med_qty: c.med_qty,
  med_at: c.medication?.trim() ? c.med_at : null, med_relief_score: c.med_relief_score, med_relief_kind: c.med_relief_kind,
  sleep_hours: c.sleep_hours, stress: c.stress, habits: c.habits, foods: c.foods, triggers_reviewed: c.triggers_reviewed,
  foods_other: c.foods.includes("outro") ? text(c.foods_other ?? "") : null, notes: text(c.notes ?? ""),
  period: semHora(c.at) ? c.period : null
});
type SetFn = <K extends keyof Crisis>(k: K, v: Crisis[K]) => void;

function Intensidade({ c, set }: { c: Crisis; set: SetFn }) {
  const leituras = c.tracking?.pain ?? [];
  // O índice permanece fixo mesmo se outra leitura passar a ser o pico.
  const [indice, escolher] = useState(() => Math.max(0, leituras.findIndex(p => p.value === c.intensity && p.approx === !!c.intensity_approx)));
  const atual = Math.min(indice, leituras.length - 1);
  const v = leituras[atual]?.value ?? c.intensity;
  const f = v == null ? null : faixaDe(v);
  // Faixa marcada sem número (Leve, Moderada ou Forte): não mostrar uma nota que a pessoa não escolheu.
  const semNota = v != null && !!(leituras[atual]?.approx ?? c.intensity_approx);
  const nv = semNota ? null : v;
  // Nota digitada na escala: deixa de ser "aproximada" (vinda de uma faixa).
  const nota = (n: number | null) => {
    if(c.tracking?.pain?.length){
      const pain=[...c.tracking.pain];
      const i=atual;
      if(n==null){if(pain.length>1)return; pain.length=0}
      else if(i>=0){pain[i]={...pain[i],value:n,approx:false}}
      set("tracking",{...c.tracking,pain});
      const max=pico(pain);set("intensity",max.intensity);set("intensity_approx",max.intensity_approx);return;
    }
    set("intensity", n); set("intensity_approx", n == null ? null : 0); };
  const gesto = useRef<{ x: number; arrastou: boolean } | null>(null);
  const mover = (d: number) => nota(v == null ? 5 : Math.min(10, Math.max(0, v + d)));
  return (
    <>
      {leituras.length>1 && <label>Medição a editar
        <select value={atual} onChange={e=>escolher(+e.target.value)}>
          {leituras.map((p,i)=><option key={i} value={i}>{i+1} · {fmtDay(dayKey(new Date(p.at)))} · {horaLocal(p.at)} · {notaTexto(p.value, p.approx)}</option>)}
        </select>
        <span className="hint">Pico da crise · {c.intensity == null ? "—" : notaTexto(c.intensity, c.intensity_approx)}</span>
      </label>}
      <div className="inten-grande" aria-live="polite">
        <strong>{nv == null ? "—" : nv}<small>/10</small></strong>
        {f ? <span className={`pilula f-${f}`}>{FAIXA_ROTULO[f]}</span> : <span className="pilula">Toque ou deslize</span>}
      </div>
      <div className="barras-linha">
        <button type="button" className="redondo" aria-label="Diminuir intensidade" onClick={() => mover(-1)}>−</button>
        <div className="barras" role="group" aria-label="Intensidade de 0 a 10"
          onPointerDown={e => { gesto.current = { x: e.clientX, arrastou: false }; }}
          onPointerMove={e => {
            const g = gesto.current;
            if (!g || !e.buttons || (!g.arrastou && Math.abs(e.clientX - g.x) < 6)) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            g.arrastou = true;
            const rect = e.currentTarget.getBoundingClientRect();
            const i = Math.max(0, Math.min(10, Math.floor(11 * (e.clientX - rect.left) / rect.width)));
            if (nv !== i) nota(i);
          }}
          onPointerUp={() => { gesto.current = null; }}
          onPointerCancel={() => { gesto.current = null; }}>
          {Array.from({ length: 11 }, (_, i) => {
            const t = i / 10;
            const cor = t < 0.5 ? `color-mix(in srgb, var(--moderada) ${t * 200}%, var(--leve))` : `color-mix(in srgb, var(--forte) ${(t - 0.5) * 200}%, var(--moderada))`;
            return (
              <button key={i} type="button" className={`barra ${nv === i ? "atual" : ""} ${nv != null && i <= nv ? "cheia" : ""}`} aria-pressed={nv === i} aria-label={`Intensidade ${i}`} onClick={() => nota(nv === i ? null : i)}>
                <span style={{ height: `${14 + i * 8.6}%`, background: cor }} />
              </button>
            );
          })}
        </div>
        <output aria-hidden="true">{nv ?? "–"}<small>/10</small></output>
        <button type="button" className="redondo" aria-label="Aumentar intensidade" onClick={() => mover(1)}>+</button>
      </div>
      <div className="scale-labels" aria-hidden="true"><span>0 = sem dor</span><span>10 = pior dor</span></div>
      <p className="hint solto">Marque a pior dor.{emAndamento([c], new Date()) && " Para registrar como está agora, use os botões de dor na tela da crise."}</p>
      <section className="tipos-dor" aria-labelledby="tipos-titulo">
        <h3 id="tipos-titulo">Tipos de dor
          <span role="status">{c.pain_types.length === 1 ? "1 marcado" : `${c.pain_types.length} marcados`}</span>
        </h3>
        <p className="hint solto">Marque todos os tipos que você sente.</p>
        <ChipsMulti icones options={TIPOS_DOR} value={c.pain_types} onChange={x => set("pain_types", x)} />
        {c.pain_types.includes("outro") && <label>Outro tipo de dor<input maxLength={200} placeholder="Descreva como é a dor" value={c.pain_type_other ?? ""} onChange={e => set("pain_type_other", e.target.value)}/></label>}
      </section>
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
      <details open={!rapido && c.irradiation.length > 0}><summary>A dor foi para…</summary>
      <ChipsMulti options={IRRADIACOES} value={c.irradiation} onChange={(x) => set("irradiation", x)} />
      {c.irradiation.includes("outro") && <label>Outro local de irradiação<input maxLength={200} placeholder="Para onde a dor se espalhou?" value={c.irradiation_other ?? ""} onChange={e => set("irradiation_other", e.target.value)}/></label>}
      </details>
    </>
  );
}

function Sente({ c, set }: { c: Crisis; set: SetFn }) {
  const brisa = useTema() === "brisa";
  // No Brisa a grade tem 6 cartões; Cheiro incomoda vai para "Mais sintomas".
  const principais = brisa ? SINTOMAS_PRINCIPAIS.filter(o => o.id !== "osmofobia") : SINTOMAS_PRINCIPAIS;
  const mais = useMemo(() => [...(brisa ? SINTOMAS_PRINCIPAIS.filter(o => o.id === "osmofobia") : []), ...SINTOMAS_EXTRAS], [brisa]);
  const [primeira] = useState(() => lerLocal(MAIS_VISTO) !== "1");
  useEffect(() => { gravarLocal(MAIS_VISTO, "1"); }, []);
  const alt = (id: string) => set("symptoms", c.symptoms.includes(id) ? c.symptoms.filter((x) => x !== id) : [...c.symptoms, id]);
  return (
    <>
    <div className="grade-sint">
      {principais.map((o) => {
        const on = c.symptoms.includes(o.id);
        return (
          <button key={o.id} type="button" className={`sint ${on ? "on" : ""}`} aria-pressed={on} onClick={() => alt(o.id)}>
            {on && <span className="sint-check" aria-hidden="true"><IconCheck /></span>}
            {brisa && o.id !== "vomito" ? <Arte nome={o.id}/> : <IconeSintoma id={o.id} />}<span>{o.label}</span>
          </button>
        );
      })}
    </div>
    <details className="mais-sintomas" open={primeira || c.symptoms.some(s => mais.some(x => x.id === s))}><summary>Mais sintomas</summary>
      <ChipsMulti options={mais} value={c.symptoms} onChange={(x) => set("symptoms", x)} />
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
      <details open={c.duration_min != null && !DURACOES.some(([m]) => m === c.duration_min)}><summary>Outra duração, em minutos</summary>
        <label>Minutos
          <input type="number" inputMode="numeric" min={0} max={4320} placeholder="Ex.: 90" value={c.duration_min ?? ""}
            onChange={e => set("duration_min", e.target.value === "" ? null : Math.min(4320, Math.max(0, Math.round(Number(e.target.value)))))} />
        </label>
      </details>
      <p className="hint solto" aria-live="polite">{c.duration_min == null
        ? ativa ? "Você pode encerrar a crise na tela inicial quando a dor passar." : "Se lembrar depois, você pode editar o registro."
        : "Duração registrada: " + fmtDuration(c.duration_min) + (c.duration_min >= 60 && c.duration_min % 60 ? " min" : "") + "."}</p>
    </>
  );
}

function EscolhaOutro({ rotulo, opcoes, valor, onChange, max, placeholder }: { rotulo: string; opcoes: string[]; valor: string | null; onChange: (v: string | null) => void; max: number; placeholder: string }) {
  const comum = valor != null && opcoes.includes(valor);
  const [outro, setOutro] = useState(false);
  const mostrarOutro = outro || (!!valor?.trim() && !comum);
  const lista: Opcao[] = [...opcoes.map(x => ({ id: x, label: x })), { id: "outro", label: "Outro" }];
  const atual = mostrarOutro ? "outro" : comum ? valor : null;
  return (
    <>
      <ChipsSingle options={lista} value={atual} onChange={(x) => {
        if (x === "outro") { setOutro(true); if (comum) onChange(null); }
        else { setOutro(false); onChange(x); }
      }} />
      {mostrarOutro && <label>{rotulo}<input maxLength={max} placeholder={placeholder} value={valor ?? ""} onChange={e => onChange(e.target.value || null)} /></label>}
    </>
  );
}

const HORAS_REMEDIO: [string, number][] = [["Agora", 0], ["Há 1 h", 60], ["Há 2 h", 120]];
const DEPOIS: [string, number][] = [["1 h depois do início", 60], ["2 h depois do início", 120]];
function Medicacao({ c, set }: { c: Crisis; set: SetFn }) {
  const ultimo = useMemo(() => lerUltimoRemedio(), []);
  const repetir = (u: UltimoRemedio) => { set("medication", u.medication); set("med_dose", u.med_dose); set("med_qty", u.med_qty ?? 1); };
  const tomou = !!c.medication?.trim();
  // "Agora" só faz sentido numa crise de agora; em crise antiga a hora é contada a partir do início.
  const [editarHora, setEditarHora] = useState(false);
  const [erroHora, setErroHora] = useState("");
  const horaBase = useMemo(() => new Date().toISOString(), [editarHora]);
  const recente = !semHora(c.at) && Date.now() - new Date(c.at).getTime() < 24 * 3600000;
  return (
    <>
      {ultimo && !tomou && <Chip on={false} onClick={() => repetir(ultimo)}>Repetir: {textoRemedio(ultimo)}</Chip>}
      <Titulo t={c.tracking?.doses?.length?"Primeira tomada":"Qual remédio você tomou?"} />
      <EscolhaOutro rotulo="Nome do remédio" opcoes={REMEDIOS} valor={c.medication} onChange={(v) => { set("medication", v); if (v && c.med_qty == null) set("med_qty", 1); }} max={200} placeholder="Nome do remédio" />
      <Titulo t="Dose" apoio="Por comprimido (ou outra medida)" />
      <EscolhaOutro rotulo="Outra dose" opcoes={DOSES} valor={c.med_dose} onChange={(v) => set("med_dose", v)} max={40} placeholder="Ex.: 600 mg ou 20 gotas" />
      <Titulo t="Quantos comprimidos?" />
      <Stepper label="Quantidade de comprimidos" value={c.med_qty} onChange={(x) => set("med_qty", x)} min={1} max={20} step={1} start={1} unit="comprimido(s)" />
      {tomou && <>
        <Titulo t="A que horas?" apoio={c.med_at ? `Remédio às ${horaLocal(c.med_at)}${dayKey(new Date(c.med_at)) !== c.day ? " de " + fmtDay(dayKey(new Date(c.med_at))) : ""}` : "Ajuda a ver se tomar cedo faz diferença"} />
        <div className="chips">
          {recente
            ? HORAS_REMEDIO.filter(([, min]) => Date.now() - min * 60000 >= Date.parse(c.at)).map(([r, min]) =>
              <Chip key={r} on={false} onClick={() => set("med_at", new Date(Date.now() - min * 60000).toISOString())}>{r}</Chip>)
            : !semHora(c.at) && DEPOIS.map(([r, min]) => <Chip key={r} on={false} onClick={() => set("med_at", new Date(Date.parse(c.at) + min * 60000).toISOString())}>{r}</Chip>)}
          {!semHora(c.at) && <Chip on={c.med_at === c.at} onClick={() => set("med_at", c.at)}>No início da crise</Chip>}
          <Chip on={editarHora} onClick={() => { setEditarHora(!editarHora); setErroHora(""); }}>Outra hora</Chip>
          {c.med_at && <Chip on={false} onClick={() => set("med_at", null)}>Limpar</Chip>}
        </div>
        {editarHora && <HoraPicker simples diaAnterior={recente && c.day !== dayKey(new Date())} at={recente ? horaBase : c.med_at ?? c.at} max={new Date()}
          onCancel={() => { setEditarHora(false); setErroHora(""); }}
          onOk={escolhida => {
            // Crise antiga: um horário antes do início é da madrugada seguinte.
            const virou = !recente && !semHora(c.at) ? horaAposInicio(c.at, escolhida) : escolhida;
            const iso = Date.parse(virou) <= Date.now() ? virou : escolhida;
            if (!semHora(c.at) && Date.parse(iso) < Date.parse(c.at) - 59999) {
              setErroHora("Esse horário é anterior ao início da crise."); return;
            }
            set("med_at", iso); setEditarHora(false); setErroHora("");
          }}/>}
        {erroHora && <p className="err" role="alert">{erroHora}</p>}
      </>}
      <details open={c.med_relief_score != null || !!c.med_relief_kind}><summary>Quanto o remédio ajudou? (pode responder depois)</summary>
        <div className="chips">
          {(Object.keys(ALIVIO) as (keyof typeof ALIVIO)[]).map(k => <Chip key={k} on={c.med_relief_kind === k}
            onClick={() => { set("med_relief_kind", c.med_relief_kind === k ? null : k); set("med_relief_score", null); }}>{ALIVIO[k]}</Chip>)}
        </div>
        <p className="hint solto">Ou dê uma nota de 0 a 10.</p>
        <Scale label="Alívio do remédio" baixo="não ajudou" alto="aliviou tudo" value={c.med_relief_score} onChange={(x) => { set("med_relief_score", x); set("med_relief_kind", null); }} />
      </details>
      <p className="hint solto">Se não tomou remédio, pode pular esta etapa.</p>
    </>
  );
}

const SONO_PRESETS = [4, 5, 6, 7, 8, 9];
function Gatilhos({ c, sex, set }: { c: Crisis; sex: string | null; set: SetFn }) {
  const habitos = HABITOS.filter((h) => h.id !== "menstruacao" || sex === null || sex === "F" || c.habits.includes("menstruacao"));
  const nenhum = c.triggers_reviewed === 1 && c.habits.length === 0 && c.foods.length === 0;
  return (
    <>
      <div className="chips">
        <Chip on={nenhum} onClick={() => { if (nenhum) set("triggers_reviewed", null); else { set("habits", []); set("foods", []); set("foods_other", null); set("triggers_reviewed", 1); } }}>Nenhum hábito ou alimento fora do normal</Chip>
      </div>
      <Titulo t="Sono" apoio="Horas dormidas na noite anterior" />
      <div className="chips">
        {SONO_PRESETS.map(h => <Chip key={h} on={c.sleep_hours === h} onClick={() => set("sleep_hours", c.sleep_hours === h ? null : h)}>{h === 9 ? "9 h ou mais" : `${h} h`}</Chip>)}
      </div>
      <Stepper label="Ajuste fino das horas de sono" value={c.sleep_hours} onChange={(x) => set("sleep_hours", x)} min={0} max={24} step={0.5} start={7} unit="h" />
      <Titulo t="Estresse" apoio="Nas 24 h antes, de 0 a 10" />
      <Scale label="Estresse" baixo="sem estresse" alto="muito estresse" value={c.stress} onChange={(x) => set("stress", x)} />
      <Titulo t="Hábitos e ambiente" />
      <ChipsMulti icones options={habitos} value={c.habits} onChange={(x) => { set("habits", x); set("triggers_reviewed", 1); }} />
      <Titulo t="Alimentos e bebidas" apoio="Nas 24 horas antes da crise" />
      <ChipsMulti icones options={ALIMENTOS} value={c.foods} onChange={(x) => {
        // Vinho e cerveja são álcool: marca os dois para o Resumo não ficar com o hábito faltando.
        const novos = x.filter((f) => !c.foods.includes(f));
        if ((novos.includes("vinho") || novos.includes("cerveja")) && !c.habits.includes("alcool")) set("habits", [...c.habits, "alcool"]);
        set("foods", x); set("triggers_reviewed", 1);
      }} />
      {c.foods.includes("outro") && <label>Qual outro alimento<input maxLength={200} value={c.foods_other ?? ""} onChange={(e) => set("foods_other", e.target.value)} /></label>}
    </>
  );
}

function Revisao({ c }: { c: Crisis }) {
  const l: [string, string][] = [
    ["Intensidade", c.intensity == null ? "" : `${c.intensity}/10 · ${FAIXA_ROTULO[faixaDe(c.intensity)]}`],
    ["Tipos de dor", tipoDor(c)], ["Onde dói", rotulos(LADOS, c.sides)], ["A dor foi para", irradiacao(c)],
    ["Sintomas", rotulos(SINTOMAS, c.symptoms)], ["Duração", c.duration_min == null ? (emAndamento([c], new Date()) ? "Em andamento" : "Não informada") : fmtDuration(c.duration_min)],
    ["Impacto na rotina",textoImpacto(c)],
    ["Outras tomadas",c.tracking?.doses?.map(d=>[d.medication,d.med_dose,d.med_at&&horaLocal(d.med_at)].filter(Boolean).join(" · ")).join(", ")??""],
    ["Remédio", [remedioTexto(c), c.med_at && horaLocal(c.med_at), c.med_relief_kind && ALIVIO[c.med_relief_kind], c.med_relief_score == null ? "" : `alívio ${c.med_relief_score}/10`].filter(Boolean).join(" · ")],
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

export function Assistente({ tomei, navegar, desfazer, crisis, passoInicial = 0, onClose }: Props) {
  const [restaurado, setRestaurado] = useState<Crisis | null>(() => {
    const r = lerRascunho(crisis); if (!r) return null;
    const m = mesclar(crisis, r); return JSON.stringify(m) !== JSON.stringify(crisis) ? m : null;
  });
  const [c, setC] = useState<Crisis>(() => {
    const inicial = restaurado ?? crisis;
    return tomei && !inicial.med_at ? { ...inicial, med_at: new Date().toISOString() } : inicial;
  });
  // A Duração some enquanto a crise está em andamento. Recalcula se a hora ou a duração mudarem durante a edição.
  const semDuracao = emAndamento([c], new Date()) !== null;
  const PASSOS = useMemo(() => CANON.filter(p => !(p === "duracao" && semDuracao)), [semDuracao]);
  const [passo, setPasso] = useState(() => {
    const ini = emAndamento([crisis], new Date()) !== null ? CANON.filter(p => p !== "duracao") : CANON;
    return passoInicial < 3 ? passoInicial : Math.min(Math.max(ini.indexOf(CANON[passoInicial]), 0) || passoInicial, ini.length - 1);
  });
  // Se a lista de passos mudar, continua no mesmo passo (pela chave, não pelo número).
  const chave = useRef<Passo>(PASSOS[passo]);
  useEffect(() => { chave.current = PASSOS[passo] ?? chave.current; }, [passo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const i = PASSOS.indexOf(chave.current); if (i >= 0 && i !== passo) setPasso(i); }, [PASSOS]); // eslint-disable-line react-hooks/exhaustive-deps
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
  const Icone = ICONES[PASSOS[passo]];
  const ultimo = rapido ? passo !== 1 : passo === PASSOS.length - 1;
  // Rascunho: se o app fechar no meio da edição, ela volta ao reabrir este registro (até 12 h).
  useEffect(() => {
    if (JSON.stringify(c) !== inicial.current) guardarRascunho(crisis, c);
    else limparRascunho(crisis);
  }, [c]);

  async function salvar() {
    setBusy(true); setMsg("");
    const extras=c.tracking?.doses??[];
    const erroMed=(msg:string)=>{setBusy(false);setMsg(msg);setPasso(PASSOS.indexOf("medicacao"));window.scrollTo(0,0)};
    if(extras.length&&!c.medication?.trim()) return erroMed("Informe o primeiro medicamento ou remova as outras tomadas.");
    if(!linhaValida(c.tracking??{}))return erroMed("Preencha o nome e confira as quantidades das tomadas (1 a 20).");
    let anterior=semHora(c.at)?Date.parse(c.day+"T00:00:00"):Math.floor(Date.parse(c.at)/60000)*60000;
    for(const hora of [c.medication?c.med_at:null,...extras.map(d=>d.med_at)]) {
      if(!hora)continue;
      const ms=Math.floor(Date.parse(hora)/60000)*60000;
      if(ms<anterior||ms>Date.now())return erroMed("Confira os horários. Registre as tomadas em ordem, do início da crise até agora.");
      anterior=ms;
    }
    const novo = carga(c), orig = carga(crisis);
    if(!c.medication?.trim()&&c.tracking?.effects) novo.tracking={...c.tracking,effects:""};
    const body: Record<string, unknown> = {};
    for (const k of Object.keys(novo)) if (JSON.stringify(novo[k]) !== JSON.stringify(orig[k])) body[k] = novo[k];
    if ("lost_min" in body || "impact_areas" in body) body.impact=novo.impact;
    if (c.at !== crisis.at) { body.at = c.at; body.day = dayKey(new Date(c.at)); }
    if (c.id && Object.keys(body).length === 0) { limparRascunho(crisis); onClose(false); return; }
    try {
      if (c.id) await api(`/crises/${c.id}`, "PATCH", body);
      else await api("/crises", "POST", { ...novo, day: c.day, at: c.at });
      if (c.medication?.trim()) gravarUltimoRemedio({ medication: c.medication.trim(), med_dose: text(c.med_dose ?? ""), med_qty: c.med_qty });
      limparRascunho(crisis);
      onClose(true);
    }
    catch (e) { setMsg((e as Error).message); setBusy(false); }
  }
  const sair = (t?: Tab) => {
    setMenu(false);
    if (!alterado) { if (t) navegar(t); else onClose(false); return; }
    setDestino(t ?? null);
    setDescartar(true);
    window.scrollTo(0,0);
  };
  const corpo: Record<Passo, ReactNode> = {
    intensidade: <><Intensidade c={c} set={set}/><HistoricoDor c={c} mudar={patch=>setC(x=>({...x,...patch}))}/></>, onde: <Onde c={c} set={set} rapido={rapido} />, sente: <Sente c={c} set={set} />, duracao: <><Duracao c={c} set={set} /><PerguntaImpacto c={c} mudar={dados=>setC(x=>({...x,...dados}))}/></>,
    medicacao: <>{crisis.medication ? <details className="v3"><summary>1ª tomada · {c.medication || "Editar"}</summary><Medicacao c={c} set={set}/></details> : <Medicacao c={c} set={set}/>}<OutrasDoses c={c} set={v=>set("tracking",v)}/></>, gatilhos: <><Gatilhos c={c} sex={sex} set={set}/><Nutrientes n={c.nutrition??{}} foods={c.foods} mudar={v=>set("nutrition",v)}/><Horarios n={c.nutrition??{}} foods={c.foods} mudar={v=>set("nutrition",v)}/></>,
    obs: (
      <>
        <label>Anotações<textarea rows={4} maxLength={1000} value={c.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></label>
        <Revisao c={c} />
      </>
    )
  };

  return (
    <div className={rapido ? "assistente rapido" : "assistente"} data-passo={passo} data-etapa={rapido ? undefined : PASSOS[passo]}>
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
        <span aria-hidden="true" />
      </div>}
      {hora && <HoraPicker at={c.at} max={new Date()} periodo={c.period} onPeriodo={(p) => set("period", p)}
        onOk={(iso) => { set("at", iso); set("day", dayKey(new Date(iso))); set("period", null); setHora(false); }} onCancel={() => setHora(false)} />}
      {!rapido && <div className="segs" role="group" aria-label="Passos">
        {PASSOS.map((p, i) => <button key={p} type="button" className={`seg ${i < passo ? "feito" : ""} ${i === passo ? "atual" : ""}`} aria-label={`Passo ${i + 1} de ${PASSOS.length}: ${TITULOS[p]}`} aria-current={i === passo ? "step" : undefined} onClick={() => setPasso(i)}><span /></button>)}
      </div>}
      {descartar && <Pergunta texto="Sair sem salvar as edições?" sim="Sair sem salvar" nao="Continuar editando" perigo onSim={() => { limparRascunho(crisis); if (destino) navegar(destino); else onClose(false); }} onNao={() => setDescartar(false)} />}
      {!rapido && <div className="passo-atual"><Icone/>Detalhes da crise · {passo + 1} de {PASSOS.length}</div>}
      {!c.id && !alterado && <p className="hint solto">Você pode salvar só a data e completar depois.</p>}
      {restaurado && <p className="hint solto rascunho" role="status">Continuando de onde você parou. <button type="button" className="link" onClick={() => { setC(crisis); setRestaurado(null); limparRascunho(crisis); }}>Descartar rascunho</button></p>}
      {msg && <p className="err" role="alert">{msg}</p>}
      <h2 ref={topo} tabIndex={-1} className="ass-titulo">{TITULOS[PASSOS[passo]]}</h2>
      <div className="ass-corpo card" key={passo}>{corpo[PASSOS[passo]]}</div>
      {rapido && tema === "brisa" && <Navegacao tab="inicio" ir={sair}/>}
      <div className="ass-rodape">
        {!rapido && <button type="button" className="secondary" disabled={passo === 0} onClick={() => setPasso(passo - 1)} aria-label="Voltar"><IconAvancar/></button>}
        {!ultimo && (rapido && c.sides.length === 0
          ? <button type="button" className="link" onClick={() => setPasso(passo + 1)}>Pular</button>
          : <button type="button" className="link salvar-fixo" disabled={busy} onClick={salvar}>{busy ? "Salvando..." : "Salvar"}</button>)}
        {ultimo
          ? <button type="button" className="primary" disabled={busy} onClick={salvar}>{busy ? "Salvando..." : rapido && passo === 0 ? "Salvar" : "Salvar registro"}</button>
          : <button type="button" className="primary" onClick={() => setPasso(passo + 1)}>Continuar</button>}
      </div>
    </div>
  );
}
