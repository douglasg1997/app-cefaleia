import { useEffect, useState } from "react";
import { api, bmi, bmiClass, Profile } from "./api";
import { Pergunta } from "./Pergunta";
import { TemaSeletor } from "./TemaSeletor";

export function ProfilePage({ onLogout }: { onLogout: () => void }) {
  const [p, setP] = useState<Profile | null>(null);
  const [msg, setMsg] = useState("");
  const [sair, setSair] = useState(false);
  useEffect(() => { api<Profile>("/profile").then(setP).catch((e) => setMsg(e.message)); }, []);
  if (!p) return <p role="status">{msg || "Carregando..."}</p>;
  const v = p.weight_kg && p.height_cm ? bmi(p.weight_kg, p.height_cm) : null;
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    try { await api("/profile", "PUT", p); setMsg("Salvo."); } catch (x) { setMsg((x as Error).message); }
  }
  const numVal = (s: string) => (s === "" ? null : Number(s));
  return (
    <>
      <form className="card" onSubmit={save}>
        <h2>Perfil</h2>
        <p className="muted">{p.email}</p>
        <label>Nome<input required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
        <label>Sexo (usado para mostrar opções como menstruação)
          <select value={p.sex ?? ""} onChange={(e) => setP({ ...p, sex: e.target.value || null })}>
            <option value="">Não informar</option><option value="F">Feminino</option><option value="M">Masculino</option><option value="O">Outro</option>
          </select>
        </label>
        <div className="pair">
          <label>Peso (kg)<input type="number" inputMode="decimal" step="0.1" min={10} max={400} value={p.weight_kg ?? ""} onChange={(e) => setP({ ...p, weight_kg: numVal(e.target.value) })} /></label>
          <label>Altura (cm)<input type="number" inputMode="decimal" step="0.1" min={50} max={260} value={p.height_cm ?? ""} onChange={(e) => setP({ ...p, height_cm: numVal(e.target.value) })} /></label>
        </div>
        <div className="imc">IMC: <strong>{v ? v.toFixed(1) : "—"}</strong>{v && <span> · {bmiClass(v)}</span>}</div>
        {msg && <p className="muted" role="status">{msg}</p>}
        <button className="primary">Salvar</button>
      </form>
      <section className="card"><TemaSeletor /></section>
      <div className="sair">
        {sair
          ? <Pergunta texto="Sair da conta?" sim="Sair" nao="Cancelar" perigo onSim={onLogout} onNao={() => setSair(false)} />
          : <button type="button" className="secondary wide" onClick={() => setSair(true)}>Sair</button>}
      </div>
    </>
  );
}
