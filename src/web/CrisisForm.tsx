import { useEffect, useRef, useState } from "react";
import { api, Crisis, fmtDay, fmtTime, Profile } from "./api";
import { ChipsMulti, ChipsSingle } from "./Chips";
import { ALIMENTOS, ALIVIOS, SINTOMAS } from "./opcoes";
import { Pergunta } from "./Pergunta";
import { SecaoDor } from "./SecaoDor";
import { SecaoGatilhos } from "./SecaoGatilhos";
import { Section, Titulo } from "./Section";

type Props = { crisis: Crisis; onClose: (changed: boolean) => void };
const text = (s: string) => s.trim() || null;

export function CrisisForm({ crisis, onClose }: Props) {
  const [c, setC] = useState<Crisis>(crisis);
  const inicial = useRef(JSON.stringify(crisis));
  const [sex, setSex] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [descartar, setDescartar] = useState(false);
  useEffect(() => { api<Profile>("/profile").then((p) => setSex(p.sex)).catch(() => {}); }, []);
  const set = <K extends keyof Crisis>(k: K, v: Crisis[K]) => setC((x) => ({ ...x, [k]: v }));
  const alterado = JSON.stringify(c) !== inicial.current;

  async function save() {
    setBusy(true); setMsg("");
    const body = {
      duration_min: c.duration_min, intensity: c.intensity, side: c.side, pain_type: c.pain_type,
      irradiation: c.irradiation, symptoms: c.symptoms, medication: text(c.medication ?? ""), med_relief: c.med_relief,
      sleep_hours: c.sleep_hours, stress: c.stress, habits: c.habits, foods: c.foods,
      foods_other: c.foods.includes("outro") ? text(c.foods_other ?? "") : null, notes: text(c.notes ?? "")
    };
    try { await api(`/crises/${c.id}`, "PATCH", body); onClose(true); }
    catch (e) { setMsg((e as Error).message); setBusy(false); }
  }

  return (
    <div className="form-crise">
      <div className="topbar">
        <button type="button" className="link" onClick={() => (alterado ? setDescartar(true) : onClose(false))}>← Voltar</button>
        <h2>Detalhes da crise</h2>
        <p className="muted">{fmtDay(c.day)} · {fmtTime(c.at)}</p>
      </div>
      {descartar && <Pergunta texto="Descartar alterações?" sim="Descartar" nao="Continuar editando" perigo onSim={() => onClose(false)} onNao={() => setDescartar(false)} />}

      <SecaoDor c={c} set={set} />
      <Section title="Sintomas" count={c.symptoms.length}>
        <ChipsMulti options={SINTOMAS} value={c.symptoms} onChange={(v) => set("symptoms", v)} />
      </Section>
      <Section title="Remédio" count={(c.medication?.trim() ? 1 : 0) + (c.med_relief ? 1 : 0)}>
        <label>Qual remédio tomou
          <input maxLength={200} value={c.medication ?? ""} onChange={(e) => set("medication", e.target.value)} />
        </label>
        <Titulo t="Aliviou?" />
        <ChipsSingle options={ALIVIOS} value={c.med_relief} onChange={(v) => set("med_relief", v)} />
      </Section>
      <SecaoGatilhos c={c} sex={sex} set={set} />
      <Section title="Alimentos" count={c.foods.length}>
        <p className="hint solto">Últimas 24 h</p>
        <ChipsMulti options={ALIMENTOS} value={c.foods} onChange={(v) => set("foods", v)} />
        {c.foods.includes("outro") && (
          <label>Qual outro alimento
            <input maxLength={200} value={c.foods_other ?? ""} onChange={(e) => set("foods_other", e.target.value)} />
          </label>
        )}
      </Section>
      <Section title="Observações" count={c.notes?.trim() ? 1 : 0}>
        <label>Anotações
          <textarea rows={4} maxLength={1000} value={c.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
        </label>
      </Section>

      {msg && <p className="err" role="alert">{msg}</p>}
      <div className="save-bar">
        <button type="button" className="primary save" disabled={busy} onClick={save}>{busy ? "Salvando..." : "Salvar"}</button>
      </div>
    </div>
  );
}
