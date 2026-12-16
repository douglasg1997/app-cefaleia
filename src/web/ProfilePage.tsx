import { useEffect, useState } from "react";
import { api, bmi, bmiClass, Profile } from "./api";

export function ProfilePage({ onLogout }: { onLogout: () => void }) {
  const [p, setP] = useState<Profile | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { api<Profile>("/profile").then(setP).catch((e) => setMsg(e.message)); }, []);
  if (!p) return <p>{msg || "Carregando..."}</p>;
  const v = p.weight_kg && p.height_cm ? bmi(p.weight_kg, p.height_cm) : null;
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    try { await api("/profile", "PUT", p); setMsg("Salvo."); } catch (x) { setMsg((x as Error).message); }
  }
  const numVal = (s: string) => (s === "" ? null : Number(s));
  return (
    <form className="card" onSubmit={save}>
      <h2>Perfil</h2>
      <p className="muted">{p.email}</p>
      <label>Nome<input required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
      <label>Sexo
        <select value={p.sex ?? ""} onChange={(e) => setP({ ...p, sex: e.target.value || null })}>
          <option value="">Não informar</option><option value="F">Feminino</option><option value="M">Masculino</option><option value="O">Outro</option>
        </select>
      </label>
      <label>Peso (kg)<input type="number" inputMode="decimal" step="0.1" value={p.weight_kg ?? ""} onChange={(e) => setP({ ...p, weight_kg: numVal(e.target.value) })} /></label>
      <label>Altura (cm)<input type="number" inputMode="decimal" step="0.1" value={p.height_cm ?? ""} onChange={(e) => setP({ ...p, height_cm: numVal(e.target.value) })} /></label>
      <div className="imc">
        IMC: <strong>{v ? v.toFixed(1) : "—"}</strong>{v && <span> · {bmiClass(v)}</span>}
      </div>
      {msg && <p className="muted">{msg}</p>}
      <button className="primary">Salvar</button>
      <button type="button" className="link" onClick={onLogout}>Sair</button>
    </form>
  );
}
