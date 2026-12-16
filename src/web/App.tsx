import { useEffect, useState } from "react";
import { api, getToken, setToken } from "./api";
import { Crises } from "./Crises";
import { ProfilePage } from "./ProfilePage";

function Auth({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setBusy(true);
    try {
      const r = await api<{ token: string }>(mode === "login" ? "/login" : "/register", "POST", f);
      setToken(r.token); onDone();
    } catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  }
  return (
    <form className="card auth" onSubmit={submit}>
      <h1>Diário de Enxaqueca</h1>
      {mode === "register" && (
        <label>Nome<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
      )}
      <label>E-mail<input type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>Senha<input type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {err && <p className="err">{err}</p>}
      <button className="primary" disabled={busy}>{mode === "login" ? "Entrar" : "Criar conta"}</button>
      <button type="button" className="link" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Não tenho conta" : "Já tenho conta"}
      </button>
    </form>
  );
}

export function App() {
  const [authed, setAuthed] = useState(!!getToken());
  const [tab, setTab] = useState<"crises" | "perfil">("crises");
  useEffect(() => {
    const h = () => setAuthed(false);
    window.addEventListener("auth-expired", h);
    return () => window.removeEventListener("auth-expired", h);
  }, []);
  if (!authed) return <Auth onDone={() => setAuthed(true)} />;
  return (
    <>
      <main>{tab === "crises" ? <Crises /> : <ProfilePage onLogout={() => { setToken(null); setAuthed(false); }} />}</main>
      <nav>
        <button className={tab === "crises" ? "on" : ""} onClick={() => setTab("crises")}>Crises</button>
        <button className={tab === "perfil" ? "on" : ""} onClick={() => setTab("perfil")}>Perfil</button>
      </nav>
    </>
  );
}
