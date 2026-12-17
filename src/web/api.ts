import { apagarLocal, gravarLocal, lerLocal } from "./store";

import type { Plano,Linha,Nutricao } from "../acompanhamento";
export type Profile = { plans?:Plano[]; email: string; name: string; sex: string | null; weight_kg: number | null; height_cm: number | null };
export type Crisis = {
  tracking?:Linha; nutrition?:Nutricao;
  id: number; day: string; at: string;
  duration_min: number | null; intensity: number | null;
  impact: number | null; impact_areas: string[]; lost_min: number | null;
  side: string | null; sides: string[]; pain_type: string | null; pain_types: string[];
  pain_type_other: string | null; irradiation_other: string | null;
  irradiation: string[]; symptoms: string[];
  medication: string | null; med_dose: string | null; med_qty: number | null; med_at: string | null; med_relief_score: number | null;
  med_relief_kind: "nao" | "parcial" | "sim" | null;
  /** 1 = intensidade veio de uma faixa (Leve/Moderada/Forte), não da escala 0-10. */
  intensity_approx: number | null;
  /** 1 = a pessoa revisou hábitos e alimentos (inclusive "nenhum destes"). */
  triggers_reviewed: number | null;
  /** Só vale quando a hora é "sem hora": madrugada, manha, tarde ou noite. */
  period: string | null;
  sleep_hours: number | null; stress: number | null;
  habits: string[]; foods: string[]; foods_other: string | null;
  notes: string | null;
};
/** Check-in de um dia (com ou sem crise): base de comparação para os gatilhos. */
export type Dia = { nutrition?:Nutricao; day: string; sleep_hours: number | null; stress: number | null; habits: string[]; foods: string[]; foods_other: string | null };
export type CrisisInput = Partial<Omit<Crisis, "id">> & { day: string; at: string };

const KEY = "token";
export const getToken = () => lerLocal(KEY);
export const setToken = (t: string | null) => (t ? gravarLocal(KEY, t) : apagarLocal(KEY));

/** status 0 = sem rede; 401 = sessao expirada. Ambos permitem guardar o registro e reenviar depois. */
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
  get recuperavel() { return this.status === 0 || this.status === 401; }
}

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  if (import.meta.env.MODE === "pages" || import.meta.env.MODE === "previa") {
    const { consultar } = await import("./previa");
    return consultar(path, method, body) as T;
  }
  let res: Response;
  try {
    res = await fetch("/api" + path, {
      method,
      headers: { "Content-Type": "application/json", ...(getToken() ? { Authorization: "Bearer " + getToken() } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch { throw new ApiError("Sem conexão. Tente de novo.", 0); }
  const data: { error?: string } = await res.json().catch(() => ({}));
  if (res.status === 401 && getToken()) { setToken(null); window.dispatchEvent(new Event("auth-expired")); }
  if (!res.ok) throw new ApiError(data.error ?? "Erro inesperado.", res.status);
  return data as unknown as T;
}

export const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const bmi = (kg: number, cm: number) => kg / Math.pow(cm / 100, 2);
export function bmiClass(v: number) {
  if (v < 18.5) return "Abaixo do peso";
  if (v < 25) return "Peso normal";
  if (v < 30) return "Sobrepeso";
  if (v < 35) return "Obesidade grau I";
  if (v < 40) return "Obesidade grau II";
  return "Obesidade grau III";
}

// Convencao: registro em dia passado sem hora real grava 12:00:59.999 ("sem hora").
export const isNoTime = (d: Date) => d.getHours() === 12 && d.getMinutes() === 0 && d.getSeconds() === 59 && d.getMilliseconds() === 999;
export const fmtTime = (iso: string) => { const d = new Date(iso); return isNoTime(d) ? "sem hora" : `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const fmtDay = (k: string) => k.split("-").reverse().join("/");
export const noTimeAt = (day: string) => { const [y, m, d] = day.split("-").map(Number); return new Date(y, m - 1, d, 12, 0, 59, 999); };
export const fmtDuration = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? pad(min % 60) : ""}`);

export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
/** Minutos entre o inicio da crise e agora, dentro do limite do contrato (0 a 4320). */
export const minutosDesde = (iso: string, agora = new Date()) => Math.min(4320, Math.max(0, Math.round((agora.getTime() - new Date(iso).getTime()) / 60000)));

// Registro ainda sem persistência. O id zero é exclusivo da edição local.
export function novaCrise(day: string, at = (day === dayKey(new Date()) ? new Date() : noTimeAt(day)).toISOString()): Crisis {
  return {
    id: 0, day, at, impact: null, impact_areas: [], lost_min: null, duration_min: null, intensity: null,
    side: null, sides: [], pain_type: null, pain_types: [], pain_type_other: null, irradiation_other: null, irradiation: [], symptoms: [], medication: null,
    med_dose: null, med_qty: null, med_at: null, med_relief_score: null, med_relief_kind: null,
    intensity_approx: null, triggers_reviewed: null, period: null, sleep_hours: null, stress: null, habits: [], foods: [],
    foods_other: null, notes: null,
  };
}
