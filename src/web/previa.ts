import { normalizarRegioes } from "../regioes";
import { addDays, dayKey, type Crisis, type Dia, type Profile } from "./api";
import { gravarLocal, lerLocal } from "./store";

// Pages usa os mesmos tipos do app, com armazenamento separado da demonstração.
const local = import.meta.env.MODE === "pages";
const chave = local ? "diario.v1" : "cefaleia.previa.v4";
const dados: { perfil: Profile; crises: Crisis[]; dias: Dia[] } = {
  perfil: { name: local ? "" : "Ana", email: local ? "Neste aparelho" : "Prévia local", sex: null, height_cm: null, weight_kg: null },
  crises: [], dias: []
};
function lerDados() {
  const salvo = lerLocal(chave);
  if (!salvo) return;
  Object.assign(dados, JSON.parse(salvo));
  dados.dias ??= [];
  for (const c of dados.crises) {
    c.sides ??= c.side ? [c.side] : [];
    c.pain_types ??= c.pain_type ? [c.pain_type] : [];
    c.pain_type_other ??= null;
    c.irradiation_other ??= null;
    c.med_dose ??= null; c.med_qty ??= null;
    c.med_at ??= null; c.intensity_approx ??= null; c.triggers_reviewed ??= null; c.period ??= null;
    const antigo = (c as unknown as { med_relief?: string | null }).med_relief;
    c.med_relief_score ??= antigo === "sim" ? 10 : antigo === "parcial" ? 5 : antigo === "nao" ? 0 : null;
    delete (c as unknown as { med_relief?: unknown }).med_relief;
    c.foods = c.foods.map(f => f === "glutamato" ? "ultraprocessados" : f);
  }
}
if (!local) { try { lerDados(); } catch { /* Prévia em memória. */ } }

function adicionar(campos: Partial<Crisis>) {
  const agora = new Date();
  const c: Crisis = {
    id: Math.max(Date.now(), ...dados.crises.map(item => item.id + 1)),
    day: dayKey(agora), at: agora.toISOString(), duration_min: null, intensity: null,
    side: null, sides: [], pain_type: null, pain_types: [], pain_type_other: null, irradiation_other: null, irradiation: [], symptoms: [], medication: null,
    med_dose: null, med_qty: null, med_at: null, med_relief_score: null,
    intensity_approx: null, triggers_reviewed: null, period: null, sleep_hours: null, stress: null, habits: [], foods: [],
    foods_other: null, notes: null, ...campos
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
  const anterior = local && method !== "GET" ? structuredClone(dados) : null;
  const url = new URL(path, "https://previa.invalid");
  let resposta;
  if (url.pathname === "/profile") {
    if (method === "PUT") dados.perfil = body as Profile;
    resposta = dados.perfil;
  } else if (url.pathname === "/exemplos") {
    for (const dias of [24, 15, 9, 5]) {
      const data = addDays(new Date(), -dias);
      const day = dayKey(data);
      if (!dados.crises.some(c => c.day === day)) adicionar({
        day, at: data.toISOString(), duration_min: dias * 7 + 100, intensity: 3 + dias % 6,
        side: dias % 2 ? "esquerdo" : "frontal", symptoms: ["nausea","aura"],
        foods: dias === 9 ? ["queijo"] : ["cafe"], habits: ["sono_ruim"], sleep_hours: 6
      });
    }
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
        day, sleep_hours: b.sleep_hours ?? null, stress: b.stress ?? null,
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
    try { localStorage.setItem("app-cefaleia." + chave, JSON.stringify(dados)); }
    catch {
      Object.assign(dados, anterior);
      throw new Error("Não foi possível salvar neste aparelho. Verifique o espaço e as permissões do navegador.");
    }
  } else if (method !== "GET") gravarLocal(chave, JSON.stringify(dados));
  return structuredClone(resposta);
}
