// Funcoes puras do Resumo. Sem dependencias de runtime (testavel direto no node).
import type { Crisis } from "./api";
import { aliviouFaixa } from "./opcoes";

const pad = (n: number) => String(n).padStart(2, "0");
export const dayKeyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNum = (k: string) => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
export const weekdayOf = (k: string) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
const isNoTime = (d: Date) => d.getHours() === 12 && d.getMinutes() === 0 && d.getSeconds() === 59 && d.getMilliseconds() === 999;
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** Crises dos ultimos `days` dias (hoje incluso). */
export function inPeriod(list: Crisis[], days: number, now: Date): Crisis[] {
  const today = dayNum(dayKeyOf(now));
  return list.filter((c) => { const n = today - dayNum(c.day); return n >= 0 && n < days; });
}

/** Crises dos `days` dias anteriores ao periodo atual (para comparar). */
export function inPrevPeriod(list: Crisis[], days: number, now: Date): Crisis[] {
  const today = dayNum(dayKeyOf(now));
  return list.filter((c) => { const n = today - dayNum(c.day); return n >= days && n < days * 2; });
}

/** "+2 vs. 30 dias antes". */
export function deltaLabel(atual: number, anterior: number, days: number): string {
  const d = atual - anterior;
  if (d === 0) return `igual a ${days} dias antes`;
  return `${d > 0 ? "+" : "-"}${Math.abs(d)} vs. ${days} dias antes`;
}

export const POUCOS_DADOS = 5;      // menos crises que isso: evitar conclusoes
export const MIN_LINHA = 3;         // gatilho com menos crises que isso e esmaecido
export const DIAS_REMEDIO_ALERTA = 10;

export type Cards = { total: number; daysWithCrisis: number; avgIntensity: number | null; avgDurationMin: number | null; daysWithMedication: number; avgSleep: number | null; avgStress: number | null };
export function cards(list: Crisis[]): Cards {
  const med = (c: Crisis) => !!c.medication?.trim();
  return {
    total: list.length,
    daysWithCrisis: new Set(list.map((c) => c.day)).size,
    avgIntensity: mean(list.filter((c) => c.intensity != null).map((c) => c.intensity as number)),
    avgDurationMin: mean(list.filter((c) => c.duration_min != null).map((c) => c.duration_min as number)),
    daysWithMedication: new Set(list.filter(med).map((c) => c.day)).size,
    avgSleep: mean(list.filter((c) => c.sleep_hours != null).map((c) => c.sleep_hours as number)),
    avgStress: mean(list.filter((c) => c.stress != null).map((c) => c.stress as number))
  };
}

export type Bucket = { label: string; value: number };

/** Uma barra por semana (blocos de 7 dias terminando hoje), da mais antiga para a atual. */
export function perWeek(list: Crisis[], days: number, now: Date): Bucket[] {
  const today = dayNum(dayKeyOf(now));
  const weeks = Math.ceil(days / 7);
  const counts = Array<number>(weeks).fill(0);
  for (const c of list) {
    const n = today - dayNum(c.day);
    if (n < 0 || n >= weeks * 7) continue;
    counts[weeks - 1 - Math.floor(n / 7)]++;
  }
  return counts.map((value, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (weeks - 1 - i) * 7 - 6);
    return { label: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`, value };
  });
}

const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export function perWeekday(list: Crisis[]): Bucket[] {
  const counts = Array<number>(7).fill(0);
  for (const c of list) counts[weekdayOf(c.day)]++;
  return counts.map((value, i) => ({ label: WD[i], value }));
}

/** Faixas de 3h. Registros "sem hora" ficam fora e sao contados em `noTime`. */
export function perHourBand(list: Crisis[]): { buckets: Bucket[]; noTime: number } {
  const counts = Array<number>(8).fill(0);
  let noTime = 0;
  for (const c of list) {
    const d = new Date(c.at);
    if (isNoTime(d)) { noTime++; continue; }
    counts[Math.floor(d.getHours() / 3)]++;
  }
  return { buckets: counts.map((value, i) => ({ label: `${pad(i * 3)}h`, value })), noTime };
}

/** Contagem de cada id (campo lista ou campo unico) entre as crises, ordenada. */
export function distribution(list: Crisis[], field: "sides" | "pain_type" | "irradiation" | "symptoms"): { id: string; count: number; pct: number }[] {
  const counts = new Map<string, number>();
  for (const c of list) {
    const v = c[field];
    for (const id of new Set(Array.isArray(v) ? v : v ? [v] : [])) {
      const outro = field === "pain_type" ? c.pain_type_other : field === "irradiation" ? c.irradiation_other : null;
      const chave = id === "outro" && outro?.trim() ? "Outro · " + outro.trim() : id;
      counts.set(chave, (counts.get(chave) ?? 0) + 1);
    }
  }
  return [...counts].map(([id, count]) => ({ id, count, pct: list.length ? (count / list.length) * 100 : 0 })).sort((a, b) => b.count - a.count);
}

export type TriggerRow = { id: string; kind: "habit" | "food"; count: number; pct: number; avgIntensity: number | null; few: boolean };
export type TriggerResult = { rows: TriggerRow[]; detailed: number; total: number };

/** Crise com algo marcado na parte de gatilhos (habitos, alimentos, sono ou estresse). */
export const hasTriggerInfo = (c: Crisis) => c.habits.length > 0 || c.foods.length > 0 || c.sleep_hours != null || c.stress != null;

/** Ranking sobre as crises detalhadas (denominador = so elas). Linhas com n < MIN_LINHA ficam com few = true. */
export function triggerRanking(list: Crisis[]): TriggerResult {
  const det = list.filter(hasTriggerInfo);
  const acc = new Map<string, { kind: "habit" | "food"; id: string; n: number; ints: number[] }>();
  const add = (kind: "habit" | "food", id: string, c: Crisis) => {
    const k = kind + ":" + id;
    const e = acc.get(k) ?? { kind, id, n: 0, ints: [] };
    e.n++; if (c.intensity != null) e.ints.push(c.intensity);
    acc.set(k, e);
  };
  for (const c of det) {
    for (const id of new Set(c.habits)) add("habit", id, c);
    for (const id of new Set(c.foods)) add("food", id, c);
  }
  const rows = [...acc.values()]
    .map((e) => ({ id: e.id, kind: e.kind, count: e.n, pct: det.length ? (e.n / det.length) * 100 : 0, avgIntensity: mean(e.ints), few: e.n < MIN_LINHA }))
    .sort((a, b) => b.count - a.count);
  return { rows, detailed: det.length, total: list.length };
}

export type Efficacy = { sim: number; parcial: number; nao: number; semResposta: number; total: number; media: number | null };
/** Entre as crises com remedio informado. */
export function efficacy(list: Crisis[]): Efficacy {
  const r: Efficacy = { sim: 0, parcial: 0, nao: 0, semResposta: 0, total: 0, media: null };
  const notas: number[] = [];
  for (const c of list) {
    const n = c.med_relief_score;
    if (!c.medication?.trim() && n == null) continue;
    r.total++;
    if (n == null) { r.semResposta++; continue; }
    notas.push(n);
    r[aliviouFaixa(n)]++;
  }
  r.media = mean(notas);
  return r;
}
