// Funcoes puras do Resumo. Sem dependencias de runtime (testavel direto no node).
import type { Crisis } from "./api";
import { aliviouFaixa } from "./opcoes";

const pad = (n: number) => String(n).padStart(2, "0");
export const weekdayOf = (k: string) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
const isNoTime = (d: Date) => d.getHours() === 12 && d.getMinutes() === 0 && d.getSeconds() === 59 && d.getMilliseconds() === 999;
export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export const POUCOS_DADOS = 5;      // menos crises que isso: evitar conclusoes
export const DIAS_REMEDIO_ALERTA = 10;

export type Faixas = { leve: number; moderada: number; forte: number };
const exatas = (list: Crisis[]) => list.filter((c) => c.intensity != null && c.intensity_approx !== 1);
function contarFaixas(list: Crisis[]): Faixas {
  const f: Faixas = { leve: 0, moderada: 0, forte: 0 };
  for (const c of list) if (c.intensity != null) f[c.intensity <= 3 ? "leve" : c.intensity <= 6 ? "moderada" : "forte"]++;
  return f;
}

export function cards(list: Crisis[]) {
  return {
    total: list.length,
    // Média só das notas 0-10 digitadas. Faixas (Leve/Moderada/Forte) entram na contagem por faixa, não na média.
    avgIntensity: mean(exatas(list).map((c) => c.intensity as number)),
    nIntensidadeExata: exatas(list).length,
    faixas: contarFaixas(list),
    avgDurationMin: mean(list.filter((c) => c.duration_min != null).map((c) => c.duration_min as number)),
  };
}

export type Bucket = { label: string; value: number };

const WD = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export function perWeekday(list: Crisis[]): Bucket[] {
  const counts = Array<number>(7).fill(0);
  for (const c of list) counts[weekdayOf(c.day)]++;
  return counts.map((value, i) => ({ label: WD[i], value }));
}

/** Faixas de 3h. Registros "sem hora" ficam fora e sao contados em `noTime`. */
export function perHourBand(list: Crisis[]): { buckets: Bucket[]; noTime: number; porPeriodo: number } {
  const counts = Array<number>(8).fill(0);
  let noTime = 0, porPeriodo = 0;
  for (const c of list) {
    const d = new Date(c.at);
    if (isNoTime(d)) { if (c.period) porPeriodo++; else noTime++; continue; }
    counts[Math.floor(d.getHours() / 3)]++;
  }
  return { buckets: counts.map((value, i) => ({ label: `${pad(i * 3)}h`, value })), noTime, porPeriodo };
}

/** Contagem de cada id (campo lista ou campo unico) entre as crises, ordenada. */
export function distribution(list: Crisis[], field: "sides" | "pain_types" | "irradiation" | "symptoms"): { id: string; count: number; pct: number }[] {
  const counts = new Map<string, number>();
  for (const c of list) {
    const v = c[field];
    for (const id of new Set(Array.isArray(v) ? v : v ? [v] : [])) {
      const outro = field === "pain_types" ? c.pain_type_other : field === "irradiation" ? c.irradiation_other : null;
      const chave = id === "outro" && outro?.trim() ? "Outro · " + outro.trim() : id;
      counts.set(chave, (counts.get(chave) ?? 0) + 1);
    }
  }
  return [...counts].map(([id, count]) => ({ id, count, pct: list.length ? (count / list.length) * 100 : 0 })).sort((a, b) => b.count - a.count);
}

/** Crise com algo marcado na parte de gatilhos (habitos, alimentos, sono, estresse ou "nenhum destes"). */
export const hasTriggerInfo = (c: Crisis) => c.habits.length > 0 || c.foods.length > 0 || c.sleep_hours != null || c.stress != null || c.triggers_reviewed === 1;

export type Efficacy = {
  sim: number; parcial: number; nao: number; semResposta: number; total: number; media: number | null;
  /** Minutos médios entre o início da crise e a hora do remédio (só quando a hora do remédio foi registrada). */
  tempoMedio: number | null;
  /** Alívio médio quando o remédio veio até 1 h do início, e depois disso. Só com 3 ou mais crises em cada grupo. */
  cedo: number | null; tarde: number | null;
};
/** Entre as crises com remedio informado. */
export function efficacy(list: Crisis[]): Efficacy {
  const r: Efficacy = { sim: 0, parcial: 0, nao: 0, semResposta: 0, total: 0, media: null, tempoMedio: null, cedo: null, tarde: null };
  const notas: number[] = [], tempos: number[] = [], cedo: number[] = [], tarde: number[] = [];
  for (const c of list) {
    const n = c.med_relief_score;
    if (!c.medication?.trim() && n == null && !c.med_relief_kind) continue;
    r.total++;
    // Só vale com hora real de início e remédio após o início (até 24 h depois).
    const min = c.med_at && !isNoTime(new Date(c.at)) ? Math.round((new Date(c.med_at).getTime() - new Date(c.at).getTime()) / 60000) : null;
    if (min != null && min >= 0 && min <= 1440) { tempos.push(min); if (n != null) (min <= 60 ? cedo : tarde).push(n); }
    if (n == null) {
      if (c.med_relief_kind) r[c.med_relief_kind]++;
      else r.semResposta++;
      continue;
    }
    notas.push(n);
    r[aliviouFaixa(n)]++;
  }
  r.media = mean(notas);
  r.tempoMedio = mean(tempos);
  r.cedo = cedo.length >= 3 && tarde.length >= 3 ? mean(cedo) : null;
  r.tarde = cedo.length >= 3 && tarde.length >= 3 ? mean(tarde) : null;
  return r;
}
