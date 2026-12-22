import { textoNutricao } from "./medidas";
import { eventos } from "./linha";
import { Crisis, Dia } from "./api";
import { IMPACTO, AREAS, ALIVIO, ALIMENTOS, HABITOS, irradiacao, LADOS, PERIODOS, SINTOMAS, tipoDor, rotulo, rotulos } from "./opcoes";

const HEADER = ["Dia", "Hora", "Duração (min)", "Intensidade", "Regiões da dor", "Tipo de dor", "Irradiação", "Sintomas", "Remédio", "Dose", "Comprimidos", "Alívio do remédio (0-10)", "Sono (h)", "Estresse", "Hábitos", "Alimentos", "Outro alimento", "Observações", "Hora do remédio", "Intensidade aproximada", "Período (sem hora)", "Revisou gatilhos", "Alívio (resposta rápida)", "Impacto na rotina", "Atividades afetadas", "Tempo perdido (min)", "Evolução e tomadas", "Nutrição"];

// Aspas duplas, e apostrofo antes de = + - @ para o Excel nao executar formula.
function cell(v: string | number | null | undefined): string {
  let s = v == null ? "" : typeof v === "number" ? String(v).replace(".", ",") : v;
  if (/^[=+\-@\t\r]/.test(s) && typeof v === "string") s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export function crisesParaCsv(list: Crisis[], hora: (iso: string) => string): string {
  const rows = [...list].sort((a, b) => a.at.localeCompare(b.at)).map((c) => [
    c.day, hora(c.at), c.duration_min, c.intensity, rotulos(LADOS, c.sides), tipoDor(c),
    irradiacao(c), rotulos(SINTOMAS, c.symptoms), c.medication, c.med_dose, c.med_qty, c.med_relief_score,
    c.sleep_hours, c.stress, rotulos(HABITOS, c.habits), rotulos(ALIMENTOS, c.foods), c.foods_other, c.notes,
    c.med_at ? hora(c.med_at) : "", c.intensity_approx === 1 ? "Sim" : "",
    rotulo(PERIODOS, c.period), c.triggers_reviewed === 1 ? "Sim" : "", c.med_relief_kind ? ALIVIO[c.med_relief_kind] : "",
    c.impact==null?"":IMPACTO[c.impact], rotulos(AREAS,c.impact_areas??[]), c.lost_min, eventos(c).map(e=>e.hora+" "+e.label).join(" / "), textoNutricao(c.nutrition)
  ]);
  return [HEADER, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}

const HEADER_DIAS = ["Dia", "Sono (h)", "Estresse", "Hábitos", "Alimentos", "Outro alimento", "Nutrição e tratamento"];

export function diasParaCsv(dias: Dia[]): string {
  const rows = [...dias].sort((a, b) => a.day.localeCompare(b.day)).map((d) => [
    d.day, d.sleep_hours, d.stress, rotulos(HABITOS, d.habits), rotulos(ALIMENTOS, d.foods), d.foods_other, textoNutricao(d.nutrition)
  ]);
  return [HEADER_DIAS, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}

export function baixarCsv(nome: string, csv: string) {
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
