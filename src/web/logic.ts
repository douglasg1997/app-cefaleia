// Funcoes puras do Inicio (testaveis direto no node). Sem dependencias de runtime.
import type { Crisis } from "./api";

const pad = (n: number) => String(n).padStart(2, "0");
export const chaveDia = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const numDia = (k: string) => { const [y, m, d] = k.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** Registro de dia passado sem hora real grava 12:00:59.999 local. */
export const semHora = (iso: string) => { const d = new Date(iso); return d.getHours() === 12 && d.getMinutes() === 0 && d.getSeconds() === 59 && d.getMilliseconds() === 999; };

export function saudacao(d: Date): string {
  const h = d.getHours();
  return h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
}

export const maisRecente = (list: Crisis[]): Crisis | null =>
  list.reduce<Crisis | null>((m, c) => (m === null || c.at > m.at ? c : m), null);

/** Dias inteiros desde o dia da ultima crise (hoje = 0). null = nunca registrou. */
export function diasSemCrise(list: Crisis[], now: Date): number | null {
  const hoje = numDia(chaveDia(now));
  let melhor: number | null = null;
  for (const c of list) {
    const n = hoje - numDia(c.day);
    if (n >= 0 && (melhor === null || n < melhor)) melhor = n;
  }
  return melhor;
}

export function textoSemCrise(list: Crisis[], now: Date): string {
  const n = diasSemCrise(list, now);
  if (n === null) return "Nenhuma crise registrada";
  if (n === 0) return "Crise registrada hoje";
  return `${n} ${n === 1 ? "dia" : "dias"} sem crise`;
}

export const JANELA_ANDAMENTO_MIN = 24 * 60;

/** Crise em andamento: sem duracao, hora real, iniciada nas ultimas 24 h (e nao no futuro). */
export function emAndamento(list: Crisis[], now: Date): Crisis | null {
  const ms = now.getTime();
  return maisRecente(list.filter((c) => {
    const t = new Date(c.at).getTime();
    return c.duration_min == null && !semHora(c.at) && t <= ms && ms - t <= JANELA_ANDAMENTO_MIN * 60000;
  }));
}

export const minutosEntre = (iso: string, now: Date) => Math.min(4320, Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60000)));
export const hhmm = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
/** Fracao do arco do cronometro: volta completa = 24 h. */
export const fracaoArco = (min: number) => Math.min(1, Math.max(0, min / JANELA_ANDAMENTO_MIN));
export const horaLocal = (iso: string) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const diaCurto = (k: string) => { const [, m, d] = k.split("-").map(Number); return `${d} ${MESES[m - 1]}`; };

export type Faixa = "leve" | "moderada" | "forte";
export const faixaDe = (n: number): Faixa => (n <= 3 ? "leve" : n <= 6 ? "moderada" : "forte");
export const FAIXA_VALOR: Record<Faixa, number> = { leve: 2, moderada: 5, forte: 8 };
export const FAIXA_ROTULO: Record<Faixa, string> = { leve: "Leve", moderada: "Moderada", forte: "Forte" };

/** Troca a hora/minuto de um instante, mantendo o dia local. Nunca no futuro: o chamador valida. */
export function comHora(iso: string, h: number, m: number): string {
  const d = new Date(iso);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}
