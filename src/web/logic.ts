// Funcoes puras do Inicio (testaveis direto no node). Sem dependencias de runtime.
import type { Crisis } from "./api";
import { hasTriggerInfo } from "./stats";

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

/** Último dia com dor: o do fim da crise, quando há hora e duração. Crise em andamento vai até hoje. */
export function ultimoDiaDor(c: Crisis, now: Date): string {
  const ini = new Date(c.at).getTime(), agora = now.getTime();
  if (semHora(c.at)) return c.day;
  const fim = c.duration_min != null ? Math.min(agora, ini + c.duration_min * 60000 - 1)
    : agora - ini <= JANELA_ANDAMENTO_MIN * 60000 ? agora : ini;
  const dia = chaveDia(new Date(fim));
  return dia > c.day ? dia : c.day;
}
export const teveDorNoDia = (c: Crisis, dia: string, now: Date) => c.day <= dia && dia <= ultimoDiaDor(c, now);

/** Hora escolhida numa crise antiga: se for antes do início, é do dia seguinte. */
export function horaAposInicio(inicio: string, escolhida: string): string {
  const h = new Date(escolhida), t = new Date(inicio);
  t.setHours(h.getHours(), h.getMinutes(), 0, 0);
  if (t.getTime() < Date.parse(inicio) - 59999) t.setDate(t.getDate() + 1);
  return t.toISOString();
}

/** Dias inteiros desde o último dia com dor (hoje = 0). null = nunca registrou. */
export function diasSemCrise(list: Crisis[], now: Date): number | null {
  const hoje = numDia(chaveDia(now));
  let melhor: number | null = null;
  for (const c of list) {
    if (numDia(c.day) > hoje) continue;
    const n = Math.max(0, hoje - numDia(ultimoDiaDor(c, now)));
    if (melhor === null || n < melhor) melhor = n;
  }
  return melhor;
}

export function textoSemCrise(list: Crisis[], now: Date): string {
  const n = diasSemCrise(list, now);
  if (n === null) return "Nenhuma crise registrada";
  if (n === 0) return "Crise registrada hoje";
  return `${n} ${n === 1 ? "dia" : "dias"} sem crise`;
}

// Uma enxaqueca pode durar até 72 h. Depois de 8 h o app pergunta se a dor continua.
export const JANELA_ANDAMENTO_MIN = 72 * 60;

/** Crise em andamento: sem duracao, hora real, iniciada nas ultimas 72 h (e nao no futuro). */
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
export const fracaoArco = (min: number) => Math.min(1, Math.max(0, min / (24 * 60)));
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

export type Lacuna = { crise: Crisis; tipo: "alivio" | "duracao" | "gatilhos"; passo: number };
const H = 3600000;
/**
 * Próxima pendência para completar (a mais recente de cada tipo, na ordem: alívio, duração, gatilhos).
 * Passos do assistente: 3 = duração, 4 = medicação, 5 = gatilhos. `dispensadas` guarda "id:tipo".
 */
export function proximaLacuna(list: Crisis[], now: Date, dispensadas: string[] = []): Lacuna | null {
  const ms = now.getTime();
  const recentes = list.filter((c) => !semHora(c.at) && new Date(c.at).getTime() <= ms && ms - new Date(c.at).getTime() < 7 * 24 * H)
    .sort((a, b) => b.at.localeCompare(a.at));
  const livre = (c: Crisis, tipo: Lacuna["tipo"]) => !dispensadas.includes(`${c.id}:${tipo}`);
  const alivio = recentes.find((c) => c.medication?.trim() && c.med_relief_score == null && !c.med_relief_kind && livre(c, "alivio")
    && ms - new Date(c.med_at ?? c.at).getTime() >= 2 * H && ms - new Date(c.med_at ?? c.at).getTime() < 3 * 24 * H);
  if (alivio) return { crise: alivio, tipo: "alivio", passo: 4 };
  const duracao = recentes.find((c) => c.duration_min == null && ms - new Date(c.at).getTime() > JANELA_ANDAMENTO_MIN * 60000 && livre(c, "duracao"));
  if (duracao) return { crise: duracao, tipo: "duracao", passo: 3 };
  const gat = recentes.find((c) => !hasTriggerInfo(c) && ms - new Date(c.at).getTime() > 3 * H && ms - new Date(c.at).getTime() < 3 * 24 * H && livre(c, "gatilhos"));
  return gat ? { crise: gat, tipo: "gatilhos", passo: 5 } : null;
}

/** Faixa marcada em um toque aparece pelo nome; só a nota escolhida aparece de 0 a 10. */
export const notaTexto = (v: number, faixa: boolean | number | null | undefined) => faixa ? FAIXA_ROTULO[faixaDe(v)] : v + "/10";
