import { linhaValida, planosValidos, nutricaoValida } from "../acompanhamento";
import { normalizarRegioes, REGIOES } from "../regioes";
import { Hono } from "hono";

type Env = { DB: D1Database; JWT_SECRET: string };
type Vars = { uid: number };

const app = new Hono<{ Bindings: Env; Variables: Vars }>();
const enc = new TextEncoder();

const b64 = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf instanceof Uint8Array ? buf : new Uint8Array(buf))))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function hashPassword(pw: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
  return b64(bits);
}

async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function signToken(uid: number, secret: string) {
  const payload = b64(enc.encode(JSON.stringify({ uid, exp: Date.now() + 1000 * 60 * 60 * 24 * 90 })));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64(sig)}`;
}

async function verifyToken(token: string, secret: string): Promise<number | null> {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), unb64(sig), enc.encode(payload));
  if (!ok) return null;
  const data: unknown = JSON.parse(new TextDecoder().decode(unb64(payload)));
  if (typeof data !== "object" || data === null) return null;
  const { uid, exp } = data as { uid?: unknown; exp?: unknown };
  if (typeof uid !== "number" || typeof exp !== "number") return null;
  return exp > Date.now() ? uid : null;
}

// Comparacao em tempo constante (tamanho diferente conta como diferenca).
function timingEqual(a: string, b: string) {
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

const DUMMY_SALT = new Uint8Array(16);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const isRealDay = (s: string) => {
  if (!DAY_RE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10) === s;
};
const dayMs = (s: string) => Date.parse(s + "T00:00:00Z");
const parseId = (v: string) => (/^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? Number(v) : null);

app.use("/api/*", async (c, next) => {
  if (typeof c.env.JWT_SECRET !== "string" || c.env.JWT_SECRET.length < 32)
    return c.json({ error: "Servidor mal configurado: JWT_SECRET ausente ou com menos de 32 caracteres." }, 500);
  await next();
});

const num = (v: unknown, min: number, max: number) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

app.post("/api/register", async (c) => {
  const b = await c.req.json().catch(() => null);
  const email = String(b?.email ?? "").trim().toLowerCase();
  const name = String(b?.name ?? "").trim();
  const password = String(b?.password ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 8)
    return c.json({ error: "Informe nome, e-mail válido e senha com 8+ caracteres." }, 400);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await hashPassword(password, salt);
  try {
    const r = await c.env.DB.prepare(
      "INSERT INTO users (email, name, pass_hash, pass_salt) VALUES (?, ?, ?, ?)")
      .bind(email, name, hash, b64(salt)).run();
    const uid = Number(r.meta.last_row_id);
    return c.json({ token: await signToken(uid, c.env.JWT_SECRET) });
  } catch (e) {
    if (String((e as Error)?.message ?? e).includes("UNIQUE"))
      return c.json({ error: "Este e-mail já está cadastrado." }, 409);
    throw e;
  }
});

app.post("/api/login", async (c) => {
  const b = await c.req.json().catch(() => null);
  const email = String(b?.email ?? "").trim().toLowerCase();
  const u = await c.env.DB.prepare("SELECT id, pass_hash, pass_salt FROM users WHERE email = ?")
    .bind(email).first<{ id: number; pass_hash: string; pass_salt: string }>();
  const hash = await hashPassword(String(b?.password ?? ""), u ? unb64(u.pass_salt) : DUMMY_SALT);
  if (!u || !timingEqual(hash, u.pass_hash)) return c.json({ error: "E-mail ou senha incorretos." }, 401);
  return c.json({ token: await signToken(u.id, c.env.JWT_SECRET) });
});

app.use("/api/*", async (c, next) => {
  const h = c.req.header("Authorization") ?? "";
  const uid = h.startsWith("Bearer ") ? await verifyToken(h.slice(7), c.env.JWT_SECRET).catch(() => null) : null;
  if (!uid) return c.json({ error: "Não autenticado." }, 401);
  c.set("uid", uid);
  await next();
});

app.get("/api/profile", async (c) => {
  const p = await c.env.DB.prepare("SELECT email, name, sex, weight_kg, height_cm, plans FROM users WHERE id = ?")
    .bind(c.get("uid")).first<Row>();
  return p ? c.json({...p,plans:JSON.parse(String(p.plans))}) : c.json({ error: "Usuário não encontrado." }, 404);
});

app.put("/api/profile", async (c) => {
  const b = await c.req.json().catch(() => null);
  const weight = num(b?.weight_kg, 10, 400);
  const height = num(b?.height_cm, 50, 260);
  const sex = b?.sex ? String(b.sex) : null;
  const name = String(b?.name ?? "").trim();
  if (b?.plans!==undefined&&!planosValidos(b.plans)) return c.json({error:"Tratamentos inválidos."},400);
  if (weight === undefined || height === undefined || !name || (sex && !["F", "M", "O"].includes(sex)))
    return c.json({ error: "Dados de perfil inválidos." }, 400);
  await c.env.DB.prepare("UPDATE users SET name = ?, sex = ?, weight_kg = ?, height_cm = ?, plans = COALESCE(?,plans) WHERE id = ?")
    .bind(name, sex, weight, height, b?.plans?JSON.stringify(b.plans):null, c.get("uid")).run();
  return c.json({ ok: true });
});

const ENUMS = {
  side: REGIOES,
  med_relief_kind: ["nao", "parcial", "sim"],
  pain_type: ["pulsatil", "pressao", "queimacao", "pontada", "outro"],
  period: ["madrugada", "manha", "tarde", "noite"],
} as const;
const LISTS = {
  impact_areas: ["trabalho","estudos","casa","exercicio","social","repouso","falta"],
  sides: REGIOES,
  pain_types: ["pulsatil", "pressao", "queimacao", "pontada", "outro"],
  irradiation: ["olho", "ouvido", "face", "mandibula", "dente", "pescoco", "ombro", "outro"],
  symptoms: ["nausea", "vomito", "fotofobia", "fonofobia", "osmofobia", "aura", "tontura",
    "desmaio", "sintomas_visuais", "sono_excessivo", "insonia", "tremores", "formigamento", "confusao",
    "perda_apetite", "desejos_alimentares", "agitacao", "congestao_nasal", "dor_face"],
  habits: ["sono_ruim", "jejum", "pouca_agua", "excesso_cafe", "alcool", "tela", "exercicio",
    "analgesicos", "menstruacao", "clima", "cheiro", "barulho", "luz"],
  foods: ["chocolate", "queijo", "cafe", "vinho", "cerveja", "embutidos", "glutamato", "ultraprocessados", "fast_food", "molhos_prontos", "adocante",
    "citricos", "fritura", "refrigerante", "leite", "trigo", "outro"],
} as const;
const INT_FIELDS: Record<string, [number, number]> = {
  impact: [0, 3], lost_min: [0, 4320], intensity: [0, 10], duration_min: [0, 4320], stress: [0, 10], med_relief_score: [0, 10], med_qty: [1, 20],
  intensity_approx: [0, 1], triggers_reviewed: [0, 1],
};
const TEXT_FIELDS: Record<string, number> = { pain_type_other: 200, irradiation_other: 200, medication: 200, med_dose: 40, foods_other: 200, notes: 1000 };
const LIST_KEYS = Object.keys(LISTS);
const SELECT = "id, day, at, tracking, nutrition, impact, impact_areas, lost_min, duration_min, intensity, side, sides, pain_type, pain_types, pain_type_other, irradiation, irradiation_other, symptoms, medication, " +
  "med_dose, med_qty, med_at, med_relief_kind, med_relief_score, intensity_approx, triggers_reviewed, period, sleep_hours, stress, habits, foods, foods_other, notes";

type Row = Record<string, unknown>;
type Parsed = { ok: true; cols: Record<string, string | number | null> } | { ok: false; error: string };

// Valida os campos presentes em b. Em PATCH so entram as chaves enviadas.
function parseCrise(b: Row, patch: boolean): Parsed {
  const cols: Record<string, string | number | null> = {};
  const has = (k: string) => k in b;
  for(const [key,valid] of Object.entries({tracking:linhaValida,nutrition:nutricaoValida})) {
    if(!has(key)) continue;
    if(!valid(b[key])) return {ok:false,error:"Dados de acompanhamento inválidos."};
    cols[key]=JSON.stringify(b[key]);
  }
  for (const [k, [min, max]] of Object.entries(INT_FIELDS)) {
    if (!has(k)) { if (!patch) cols[k] = null; continue; }
    const v = b[k];
    if (v === null || v === undefined || v === "") { cols[k] = null; continue; }
    const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
    if (!Number.isInteger(n) || n < min || n > max) return { ok: false, error: `Campo inválido: ${k}.` };
    cols[k] = n;
  }
  if (has("sleep_hours")) {
    const v = b.sleep_hours;
    if (v === null || v === undefined || v === "") cols.sleep_hours = null;
    else {
      const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
      if (!Number.isFinite(n) || n < 0 || n > 24) return { ok: false, error: "Campo inválido: sleep_hours." };
      cols.sleep_hours = n;
    }
  } else if (!patch) cols.sleep_hours = null;
  if (has("med_at")) {
    const v = b.med_at;
    if (v === null || v === undefined || v === "") cols.med_at = null;
    else {
      const ms = typeof v === "string" ? Date.parse(v) : NaN;
      if (isNaN(ms) || ms > Date.now() + 86400000) return { ok: false, error: "Campo inválido: med_at." };
      cols.med_at = new Date(ms).toISOString();
    }
  } else if (!patch) cols.med_at = null;
  for (const [k, allowed] of Object.entries(ENUMS) as [string, readonly string[]][]) {
    if (!has(k)) { if (!patch) cols[k] = null; continue; }
    const v = b[k];
    if (v === null || v === undefined || v === "") { cols[k] = null; continue; }
    if (typeof v !== "string" || !allowed.includes(v)) return { ok: false, error: `Campo inválido: ${k}.` };
    cols[k] = v;
  }
  for (const [k, max] of Object.entries(TEXT_FIELDS)) {
    if (!has(k)) { if (!patch) cols[k] = null; continue; }
    const v = b[k];
    if (v === null || v === undefined || v === "") { cols[k] = null; continue; }
    if (typeof v !== "string") return { ok: false, error: `Campo inválido: ${k}.` };
    cols[k] = v.slice(0, max);
  }
  for (const k of LIST_KEYS) {
    if (!has(k)) { if (!patch) cols[k] = "[]"; continue; }
    const v = b[k];
    if (v === null || v === undefined) { cols[k] = "[]"; continue; }
    const allowed: readonly string[] = LISTS[k as keyof typeof LISTS];
    if (!Array.isArray(v) || v.some((x) => typeof x !== "string" || !allowed.includes(x)))
      return { ok: false, error: `Campo inválido: ${k}.` };
    cols[k] = JSON.stringify([...new Set(v as string[])]);
  }
  if (has("impact") || has("impact_areas") || has("lost_min")) {
    if (!has("impact")) return {ok:false,error:"Informe o impacto da crise."};
    if (Number(cols.impact) < 2) {
      cols.impact_areas = "[]";
      cols.lost_min = null;
    }
  }
  if (has("sides") || has("side")) {
    const regioes = normalizarRegioes(has("sides") ? (b.sides as string[] | null) ?? [] : cols.side ? [String(cols.side)] : []);
    cols.sides = JSON.stringify(regioes);
    cols.side = regioes[0] ?? null;
  }
  if (has("pain_types") || has("pain_type")) {
    const tipos: string[] = has("pain_types") ? JSON.parse(String(cols.pain_types)) : cols.pain_type ? [String(cols.pain_type)] : [];
    cols.pain_types = JSON.stringify(tipos);
    cols.pain_type = tipos[0] ?? null;
    if (!tipos.includes("outro")) cols.pain_type_other = null;
  }
  if ("irradiation" in cols && !JSON.parse(String(cols.irradiation)).includes("outro")) cols.irradiation_other = null;
  if (cols.med_relief_kind != null && cols.med_relief_score != null)
    return { ok: false, error: "Escolha a resposta rápida ou a nota de alívio." };
  if (cols.med_relief_kind != null) cols.med_relief_score = null;
  if (cols.med_relief_score != null) cols.med_relief_kind = null;
  return { ok: true, cols };
}

function outCrise(r: Row, keys: string[] = LIST_KEYS): Row {
  const o: Row = { ...r };
  for(const key of ["nutrition","tracking"]) if(key in r) o[key]=JSON.parse(String(r[key]));
  for (const k of keys) {
    let a: unknown = [];
    try { a = JSON.parse(String(r[k] ?? "[]")); } catch { /* lista corrompida vira vazia */ }
    o[k] = Array.isArray(a) ? a : [];
  }
  return o;
}

function faixa(q: (k: string) => string | undefined): { from: string; to: string } | null {
  const today = new Date().toISOString().slice(0, 10);
  const to = q("to") ?? today;
  const from = q("from") ?? (isRealDay(to) ? new Date(dayMs(to) - 399 * 86400000).toISOString().slice(0, 10) : "");
  if (!isRealDay(from) || !isRealDay(to) || dayMs(from) > dayMs(to) || dayMs(to) - dayMs(from) > 400 * 86400000) return null;
  return { from, to };
}

app.get("/api/crises", async (c) => {
  const f = faixa((k) => c.req.query(k));
  if (!f) return c.json({ error: "Faixa de datas inválida (use AAAA-MM-DD, máximo de 400 dias)." }, 400);
  const { from, to } = f;
  const { results } = await c.env.DB.prepare(
    `SELECT ${SELECT} FROM crises WHERE user_id = ? AND day BETWEEN ? AND ? ORDER BY at DESC LIMIT 2000`)
    .bind(c.get("uid"), from, to).all<Row>();
  return c.json(results.map((r) => outCrise(r)));
});

app.post("/api/crises", async (c) => {
  const b = await c.req.json().catch(() => null);
  const day = String(b?.day ?? "");
  const atMs = Date.parse(String(b?.at ?? ""));
  if (typeof b !== "object" || b === null || Array.isArray(b) || !isRealDay(day) || isNaN(atMs))
    return c.json({ error: "Dados da crise inválidos." }, 400);
  if (atMs > Date.now() + 86400000)
    return c.json({ error: "Data/hora no futuro." }, 400);
  const p = parseCrise(b as Row, false);
  if (!p.ok) return c.json({ error: p.error }, 400);
  const at = new Date(atMs).toISOString();
  const cols = { user_id: c.get("uid"), day, at, ...p.cols };
  const keys = Object.keys(cols);
  const r = await c.env.DB.prepare(
    `INSERT INTO crises (${keys.join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`)
    .bind(...Object.values(cols)).run();
  const row = await c.env.DB.prepare(`SELECT ${SELECT} FROM crises WHERE id = ? AND user_id = ?`)
    .bind(r.meta.last_row_id, c.get("uid")).first<Row>();
  return c.json(row ? outCrise(row) : { id: r.meta.last_row_id });
});

app.patch("/api/crises/:id", async (c) => {
  const id = parseId(c.req.param("id"));
  if (id === null) return c.json({ error: "Id inválido." }, 400);
  const b = await c.req.json().catch(() => null);
  if (typeof b !== "object" || b === null || Array.isArray(b))
    return c.json({ error: "Nada para atualizar." }, 400);
  const body = b as Row;
  const cols: Record<string, string | number | null> = {};
  if ("day" in body || "at" in body) {
    const day = String(body.day ?? "");
    const atMs = Date.parse(String(body.at ?? ""));
    if (!isRealDay(day) || isNaN(atMs)) return c.json({ error: "Dados da crise inválidos." }, 400);
    if (atMs > Date.now() + 86400000) return c.json({ error: "Data/hora no futuro." }, 400);
    cols.day = day; cols.at = new Date(atMs).toISOString();
  }
  const p = parseCrise(body, true);
  if (!p.ok) return c.json({ error: p.error }, 400);
  Object.assign(cols, p.cols);
  const keys = Object.keys(cols);
  if (!keys.length) return c.json({ error: "Nada para atualizar." }, 400);
  const r = await c.env.DB.prepare(
    `UPDATE crises SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ? AND user_id = ?`)
    .bind(...Object.values(cols), id, c.get("uid")).run();
  if (r.meta.changes === 0) return c.json({ error: "Registro não encontrado." }, 404);
  const row = await c.env.DB.prepare(`SELECT ${SELECT} FROM crises WHERE id = ? AND user_id = ?`)
    .bind(id, c.get("uid")).first<Row>();
  return c.json(row ? outCrise(row) : { ok: true });
});

app.delete("/api/crises/:id", async (c) => {
  const id = parseId(c.req.param("id"));
  if (id === null) return c.json({ error: "Id inválido." }, 400);
  const r = await c.env.DB.prepare("DELETE FROM crises WHERE id = ? AND user_id = ?")
    .bind(id, c.get("uid")).run();
  if (r.meta.changes === 0) return c.json({ error: "Registro não encontrado." }, 404);
  return c.json({ ok: true });
});

const DIA_LISTAS = ["habits", "foods"];
const DIA_SELECT = "day, nutrition, sleep_hours, stress, habits, foods, foods_other";

app.get("/api/dias", async (c) => {
  const f = faixa((k) => c.req.query(k));
  if (!f) return c.json({ error: "Faixa de datas inválida (use AAAA-MM-DD, máximo de 400 dias)." }, 400);
  const { results } = await c.env.DB.prepare(
    `SELECT ${DIA_SELECT} FROM dias WHERE user_id = ? AND day BETWEEN ? AND ? ORDER BY day DESC LIMIT 500`)
    .bind(c.get("uid"), f.from, f.to).all<Row>();
  return c.json(results.map((r) => outCrise(r, DIA_LISTAS)));
});

app.put("/api/dias/:day", async (c) => {
  const day = c.req.param("day");
  if (!isRealDay(day)) return c.json({ error: "Dia inválido." }, 400);
  if (day > new Date(Date.now() + 86400000).toISOString().slice(0, 10)) return c.json({ error: "Dia no futuro." }, 400);
  const b = await c.req.json().catch(() => null);
  if (typeof b !== "object" || b === null || Array.isArray(b)) return c.json({ error: "Dados do dia inválidos." }, 400);
  const body = b as Row;
  if(body.nutrition!==undefined&&!nutricaoValida(body.nutrition)) return c.json({error:"Dados do dia inválidos."},400);
  const sleep = num(body.sleep_hours, 0, 24);
  const stress = num(body.stress, 0, 10);
  if (sleep === undefined) return c.json({ error: "Campo inválido: sleep_hours." }, 400);
  if (stress === undefined || (stress !== null && !Number.isInteger(stress))) return c.json({ error: "Campo inválido: stress." }, 400);
  const listas: Record<string, string> = {};
  for (const k of ["habits", "foods"] as const) {
    const v = body[k];
    if (v === null || v === undefined) { listas[k] = "[]"; continue; }
    const allowed: readonly string[] = LISTS[k];
    if (!Array.isArray(v) || v.some((x) => typeof x !== "string" || !allowed.includes(x)))
      return c.json({ error: `Campo inválido: ${k}.` }, 400);
    listas[k] = JSON.stringify([...new Set(v as string[])]);
  }
  let other: string | null = null;
  const fo = body.foods_other;
  if (fo !== null && fo !== undefined && fo !== "") {
    if (typeof fo !== "string") return c.json({ error: "Campo inválido: foods_other." }, 400);
    if (JSON.parse(listas.foods).includes("outro")) other = fo.slice(0, 200);
  }
  await c.env.DB.prepare(
    `INSERT INTO dias (user_id, day, sleep_hours, stress, habits, foods, foods_other,nutrition) VALUES (?, ?, ?, ?, ?, ?, ?,?)
     ON CONFLICT(user_id, day) DO UPDATE SET sleep_hours = excluded.sleep_hours, stress = excluded.stress,
       habits = excluded.habits, foods = excluded.foods, foods_other = excluded.foods_other, nutrition=excluded.nutrition`)
    .bind(c.get("uid"), day, sleep, stress, listas.habits, listas.foods, other,JSON.stringify(body.nutrition??{})).run();
  const row = await c.env.DB.prepare(`SELECT ${DIA_SELECT} FROM dias WHERE user_id = ? AND day = ?`)
    .bind(c.get("uid"), day).first<Row>();
  return c.json(row ? outCrise(row, DIA_LISTAS) : { day });
});

app.delete("/api/dias/:day", async (c) => {
  const day = c.req.param("day");
  if (!isRealDay(day)) return c.json({ error: "Dia inválido." }, 400);
  const r = await c.env.DB.prepare("DELETE FROM dias WHERE user_id = ? AND day = ?").bind(c.get("uid"), day).run();
  if (r.meta.changes === 0) return c.json({ error: "Registro não encontrado." }, 404);
  return c.json({ ok: true });
});

export default app;
