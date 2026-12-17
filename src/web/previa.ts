import { simular } from "./simulacao";
import { preencherExemplos } from "./exemplos";
import { normalizarRegioes } from "../regioes";
import { novaCrise, dayKey, type Crisis, type Dia, type Profile } from "./api";
import { simulacao,gravarLocal, lerLocal, chaveDiario } from "./store";

// Pages usa os mesmos tipos do app, com armazenamento separado da demonstração.
const local = import.meta.env.MODE === "pages";
const dados: { exemplos60?: boolean; perfil: Profile; crises: Crisis[]; dias: Dia[] } = {
  perfil: { name: local ? "" : "Ana", email: local ? "Neste aparelho" : "Prévia local", sex: null, height_cm: null, weight_kg: null },
  crises: [], dias: []
};
function lerDados() {
  const salvo = lerLocal(chaveDiario);
  if (!salvo) return;
  Object.assign(dados, JSON.parse(salvo));
  dados.dias ??= [];
  for (const c of dados.crises) {
    c.impact ??= null; c.impact_areas ??= []; c.lost_min ??= null;
    c.sides ??= c.side ? [c.side] : [];
    c.pain_types ??= c.pain_type ? [c.pain_type] : [];
    c.pain_type_other ??= null;
    c.irradiation_other ??= null;
    c.med_dose ??= null; c.med_qty ??= null;
    c.med_at ??= null; c.intensity_approx ??= null; c.triggers_reviewed ??= null; c.period ??= null;
    const legado = c as Crisis & { med_relief?: Crisis["med_relief_kind"] };
    c.med_relief_score ??= null;
    c.med_relief_kind ??= c.med_relief_score == null ? legado.med_relief ?? null : null;
    delete legado.med_relief;
    c.foods = c.foods.map(f => f === "glutamato" ? "ultraprocessados" : f);
  }
}
let iniciou=false;
function iniciarPrevia() {
  if (iniciou) return;
  iniciou=true;
  try { lerDados(); } catch { return; }
  if (!dados.exemplos60) {
    if(simulacao&&!dados.crises.length&&!dados.dias.length) {
      const hoje=new Date();
      simular(dados,adicionar,hoje);
      gravarLocal(chaveDiario+".fim",dayKey(hoje));
    } else preencherExemplos(dados,adicionar);
    dados.exemplos60=true;
    gravarLocal(chaveDiario,JSON.stringify(dados));
  }
}

function adicionar(campos: Partial<Crisis>) {
  const agora = new Date();
  const c: Crisis = {
    ...novaCrise(dayKey(agora), agora.toISOString()),
    id: Math.max(Date.now(), ...dados.crises.map(item => item.id + 1)),
    ...campos
  };
  c.sides = normalizarRegioes(campos.sides ?? (c.side ? [c.side] : []));
  c.side = c.sides[0] ?? null;
  c.pain_types = [...new Set(campos.pain_types ?? (c.pain_type ? [c.pain_type] : []))];
  c.pain_type = c.pain_types[0] ?? null;
  dados.crises.unshift(c);
  return c;
}

export function consultar(path: string, method: string, body: unknown) {
  if (local) lerDados();
  else iniciarPrevia();
  const anterior = local && method !== "GET" ? structuredClone(dados) : null;
  const url = new URL(path, "https://previa.invalid");
  let resposta;
  if (url.pathname === "/profile") {
    if (method === "PUT") dados.perfil = body as Profile;
    resposta = dados.perfil;
  } else if (!local && url.pathname === "/exemplos") {
    preencherExemplos(dados,adicionar);
    resposta = { ok:true };
  } else if (url.pathname === "/dias" || url.pathname.startsWith("/dias/")) {
    const day = decodeURIComponent(url.pathname.slice(6));
    if (!day) {
      const de = url.searchParams.get("from") ?? "";
      const ate = url.searchParams.get("to") ?? "9999";
      resposta = dados.dias.filter(d => d.day >= de && d.day <= ate).sort((a, b) => b.day.localeCompare(a.day));
    } else if (method === "DELETE") {
      dados.dias = dados.dias.filter(d => d.day !== day);
      resposta = { ok: true };
    } else {
      const b = (body ?? {}) as Partial<Dia>;
      const novo: Dia = {
        day, nutrition:b.nutrition, sleep_hours: b.sleep_hours ?? null, stress: b.stress ?? null,
        habits: b.habits ?? [], foods: b.foods ?? [],
        foods_other: (b.foods ?? []).includes("outro") ? b.foods_other ?? null : null
      };
      const i = dados.dias.findIndex(d => d.day === day);
      if (i >= 0) dados.dias[i] = novo; else dados.dias.push(novo);
      resposta = novo;
    }
  } else if (method === "GET") {
    const de = url.searchParams.get("from") ?? "";
    const ate = url.searchParams.get("to") ?? "9999";
    resposta = dados.crises.filter(c => c.day >= de && c.day <= ate).sort((a,b) => b.at.localeCompare(a.at));
  } else if (method === "POST") resposta = adicionar(body as Partial<Crisis>);
  else {
    const id = Number(url.pathname.split("/").pop());
    if (method === "DELETE") dados.crises = dados.crises.filter(c => c.id !== id);
    else {
      const c = dados.crises.find(c => c.id === id);
      if (!c) throw new Error("Registro não encontrado.");
      const patch = body as Partial<Crisis>;
      Object.assign(c, patch);
      if (patch.med_relief_kind != null) c.med_relief_score = null;
      if (patch.med_relief_score != null) c.med_relief_kind = null;
      if (patch.sides || "side" in patch) {
        c.sides = normalizarRegioes(patch.sides ?? (c.side ? [c.side] : []));
        c.side = c.sides[0] ?? null;
      }
      if (patch.pain_types || "pain_type" in patch) {
        c.pain_types = [...new Set(patch.pain_types ?? (c.pain_type ? [c.pain_type] : []))];
        c.pain_type = c.pain_types[0] ?? null;
      }
      if (!c.pain_types.includes("outro")) c.pain_type_other = null;
      if (!c.irradiation.includes("outro")) c.irradiation_other = null;
      resposta = c;
    }
  }
  if (anterior) {
    try { localStorage.setItem("app-cefaleia." + chaveDiario, JSON.stringify(dados)); }
    catch {
      Object.assign(dados, anterior);
      throw new Error("Não foi possível salvar neste aparelho. Verifique o espaço e as permissões do navegador.");
    }
  } else if (method !== "GET") gravarLocal(chaveDiario, JSON.stringify(dados));
  return structuredClone(resposta);
}
