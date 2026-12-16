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
  const data = JSON.parse(new TextDecoder().decode(unb64(payload)));
  return data.exp > Date.now() ? data.uid : null;
}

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
  } catch {
    return c.json({ error: "Este e-mail já está cadastrado." }, 409);
  }
});

app.post("/api/login", async (c) => {
  const b = await c.req.json().catch(() => null);
  const email = String(b?.email ?? "").trim().toLowerCase();
  const u = await c.env.DB.prepare("SELECT id, pass_hash, pass_salt FROM users WHERE email = ?")
    .bind(email).first<{ id: number; pass_hash: string; pass_salt: string }>();
  const hash = u ? await hashPassword(String(b?.password ?? ""), unb64(u.pass_salt)) : null;
  if (!u || hash !== u.pass_hash) return c.json({ error: "E-mail ou senha incorretos." }, 401);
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
  const p = await c.env.DB.prepare("SELECT email, name, sex, weight_kg, height_cm FROM users WHERE id = ?")
    .bind(c.get("uid")).first();
  return p ? c.json(p) : c.json({ error: "Usuário não encontrado." }, 404);
});

app.put("/api/profile", async (c) => {
  const b = await c.req.json().catch(() => null);
  const weight = num(b?.weight_kg, 10, 400);
  const height = num(b?.height_cm, 50, 260);
  const sex = b?.sex ? String(b.sex) : null;
  const name = String(b?.name ?? "").trim();
  if (weight === undefined || height === undefined || !name || (sex && !["F", "M", "O"].includes(sex)))
    return c.json({ error: "Dados de perfil inválidos." }, 400);
  await c.env.DB.prepare("UPDATE users SET name = ?, sex = ?, weight_kg = ?, height_cm = ? WHERE id = ?")
    .bind(name, sex, weight, height, c.get("uid")).run();
  return c.json({ ok: true });
});

app.get("/api/crises", async (c) => {
  const from = c.req.query("from") ?? "0000-01-01";
  const to = c.req.query("to") ?? "9999-12-31";
  const { results } = await c.env.DB.prepare(
    "SELECT id, day, at, intensity, notes FROM crises WHERE user_id = ? AND day BETWEEN ? AND ? ORDER BY at DESC")
    .bind(c.get("uid"), from, to).all();
  return c.json(results);
});

app.post("/api/crises", async (c) => {
  const b = await c.req.json().catch(() => null);
  const day = String(b?.day ?? "");
  const at = String(b?.at ?? "");
  const intensity = num(b?.intensity, 0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || isNaN(Date.parse(at)) || intensity === undefined)
    return c.json({ error: "Dados da crise inválidos." }, 400);
  const notes = b?.notes ? String(b.notes).slice(0, 1000) : null;
  const r = await c.env.DB.prepare(
    "INSERT INTO crises (user_id, day, at, intensity, notes) VALUES (?, ?, ?, ?, ?)")
    .bind(c.get("uid"), day, at, intensity, notes).run();
  return c.json({ id: r.meta.last_row_id, day, at, intensity, notes });
});

app.patch("/api/crises/:id", async (c) => {
  const b = await c.req.json().catch(() => null);
  const intensity = num(b?.intensity, 0, 10);
  if (intensity === undefined) return c.json({ error: "Intensidade inválida." }, 400);
  const notes = b?.notes ? String(b.notes).slice(0, 1000) : null;
  await c.env.DB.prepare("UPDATE crises SET intensity = ?, notes = ? WHERE id = ? AND user_id = ?")
    .bind(intensity, notes, c.req.param("id"), c.get("uid")).run();
  return c.json({ ok: true });
});

app.delete("/api/crises/:id", async (c) => {
  await c.env.DB.prepare("DELETE FROM crises WHERE id = ? AND user_id = ?")
    .bind(c.req.param("id"), c.get("uid")).run();
  return c.json({ ok: true });
});

export default app;
