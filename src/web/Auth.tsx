import { Cabecalho } from "./Cabecalho";
import { useState } from "react";
import { api, setToken } from "./api";

export function Auth({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [ver, setVer] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await api<{ token: string }>(mode === "login" ? "/login" : "/register", "POST", f);
      setToken(r.token); onDone();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  return (
    <main className="interna acesso">
      <Cabecalho titulo={mode === "login" ? "Entrar" : "Criar conta"}/>
    <form className="card auth" onSubmit={submit}>
      <h3>Diário de enxaqueca</h3>
      {mode === "register" && (
        <label>Nome<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      )}
      <label>E-mail<input type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Senha<input type={ver ? "text" : "password"} required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      <label className="check"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /> Mostrar senha</label>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="primary" disabled={busy}>{busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}</button>
      <button type="button" className="link" onClick={() => { setErr(""); setMode(mode === "login" ? "register" : "login"); }}>
        {mode === "login" ? "Não tenho conta" : "Já tenho conta"}
      </button>
    </form></main>
  );
}
