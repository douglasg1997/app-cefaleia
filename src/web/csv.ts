import { Crisis } from "./api";
import { ALIMENTOS, ALIVIOS, HABITOS, IRRADIACOES, LADOS, SINTOMAS, TIPOS_DOR, rotulo, rotulos } from "./opcoes";

const HEADER = ["Dia", "Hora", "Duração (min)", "Intensidade", "Lado", "Tipo de dor", "Irradiação", "Sintomas", "Remédio", "Alívio", "Sono (h)", "Estresse", "Hábitos", "Alimentos", "Outro alimento", "Observações"];

// Aspas duplas, e apostrofo antes de = + - @ para o Excel nao executar formula.
function cell(v: string | number | null | undefined): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s) && typeof v === "string") s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export function crisesParaCsv(list: Crisis[], hora: (iso: string) => string): string {
  const rows = [...list].sort((a, b) => a.at.localeCompare(b.at)).map((c) => [
    c.day, hora(c.at), c.duration_min, c.intensity, rotulo(LADOS, c.side), rotulo(TIPOS_DOR, c.pain_type),
    rotulos(IRRADIACOES, c.irradiation), rotulos(SINTOMAS, c.symptoms), c.medication, rotulo(ALIVIOS, c.med_relief),
    c.sleep_hours, c.stress, rotulos(HABITOS, c.habits), rotulos(ALIMENTOS, c.foods), c.foods_other, c.notes
  ]);
  return [HEADER, ...rows].map((r) => r.map(cell).join(";")).join("\r\n");
}

export function baixarCsv(nome: string, csv: string) {
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = nome;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
