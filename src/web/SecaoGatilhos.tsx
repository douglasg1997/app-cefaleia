import { ChipsMulti } from "./Chips";
import { HABITOS } from "./opcoes";
import { Scale } from "./Scale";
import { Section, Titulo } from "./Section";
import { Stepper } from "./Stepper";
import type { Crisis } from "./api";

type Props = { c: Crisis; sex: string | null; set: <K extends keyof Crisis>(k: K, v: Crisis[K]) => void };

export function SecaoGatilhos({ c, sex, set }: Props) {
  const habitos = HABITOS.filter((h) => h.id !== "menstruacao" || sex === null || sex === "F" || c.habits.includes("menstruacao"));
  const n = c.habits.length + (c.sleep_hours != null ? 1 : 0) + (c.stress != null ? 1 : 0);
  return (
    <Section title="Possíveis gatilhos" count={n}>
      <Titulo t="Hábitos e ambiente" />
      <ChipsMulti options={habitos} value={c.habits} onChange={(v) => set("habits", v)} />
      <Titulo t="Sono" apoio="Horas dormidas na noite anterior" />
      <Stepper label="Horas de sono" value={c.sleep_hours} onChange={(v) => set("sleep_hours", v)} min={0} max={24} step={0.5} start={7} unit="h" />
      <Titulo t="Estresse" apoio="Nas 24 h antes, de 0 a 10" />
      <Scale label="Estresse" baixo="sem estresse" alto="muito estresse" value={c.stress} onChange={(v) => set("stress", v)} />
    </Section>
  );
}
