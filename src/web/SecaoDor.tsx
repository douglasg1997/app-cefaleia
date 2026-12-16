import { Chip } from "./Chip";
import { ChipsMulti, ChipsSingle } from "./Chips";
import { IRRADIACOES, LADOS, TIPOS_DOR } from "./opcoes";
import { Scale } from "./Scale";
import { Section, Titulo } from "./Section";
import type { Crisis } from "./api";

const DURACOES: [number, string][] = [[15, "15 min"], [30, "30 min"], [60, "1 h"], [120, "2 h"], [180, "3 h"], [240, "4 h"], [360, "6 h"], [480, "8 h"], [720, "12 h"], [1440, "1 dia"]];

type Props = { c: Crisis; set: <K extends keyof Crisis>(k: K, v: Crisis[K]) => void };

export function SecaoDor({ c, set }: Props) {
  const n = (c.intensity != null ? 1 : 0) + (c.side ? 1 : 0) + (c.pain_type ? 1 : 0) + c.irradiation.length + (c.duration_min != null ? 1 : 0);
  return (
    <Section title="Dor" open count={n}>
      <Titulo t="Intensidade" apoio="0 a 10" />
      <Scale label="Intensidade" value={c.intensity} cores onChange={(v) => set("intensity", v)} />
      <Titulo t="Onde dói" />
      <ChipsSingle options={LADOS} value={c.side} onChange={(v) => set("side", v)} />
      <Titulo t="Como é a dor" />
      <ChipsSingle options={TIPOS_DOR} value={c.pain_type} onChange={(v) => set("pain_type", v)} />
      <Titulo t="Para onde vai a dor" />
      <ChipsMulti options={IRRADIACOES} value={c.irradiation} onChange={(v) => set("irradiation", v)} />
      <Titulo t="Quanto tempo durou" />
      <div className="chips">
        {DURACOES.map(([m, l]) => <Chip key={m} on={c.duration_min === m} onClick={() => set("duration_min", c.duration_min === m ? null : m)}>{l}</Chip>)}
      </div>
      <label>Ou em minutos<span className="hint">Até 4320. Vazio = em andamento ou não sei.</span>
        <input type="number" inputMode="numeric" min={0} max={4320} value={c.duration_min ?? ""} onChange={(e) => set("duration_min", e.target.value === "" ? null : Math.min(4320, Math.max(0, Math.round(Number(e.target.value)))))} />
      </label>
    </Section>
  );
}
