import { SessaoApp } from "./sessao";
import { useContext } from "react";
import { simulacao } from "./store";
import { Planos } from "./RotinaDia";
import { planosValidos } from "../acompanhamento";
import { useEffect, useState } from "react";
import { api, bmi, bmiClass, Profile } from "./api";
import { IconPerfil, IconCheck } from "./Icons";
import { Instalar } from "./Instalar";
import { Pergunta } from "./Pergunta";
import { BackupPerfil } from "./BackupPerfil";
import { AtualizacaoPerfil } from "./AtualizacaoPerfil";
import { TemaSeletor } from "./TemaSeletor";

export function ProfilePage({ onLogout, restaurado }: { onLogout: () => void; restaurado:string|null }) {
  const sessao=useContext(SessaoApp);
  const [p, setP] = useState<Profile | null>(sessao.perfil??null);
  const [alterado,alterar]=useState(!!sessao.perfil);
  const [revisando,revisar]=useState(false);
  const [msg, setMsg] = useState("");
  const [sair, setSair] = useState(false);
  useEffect(()=>{
    if(!alterado||!p)return;
    sessao.perfil=p;
  },[alterado,p,sessao]);
  useEffect(() => { if(sessao.perfil)return; api<Profile>("/profile").then(setP).catch((e) => setMsg(e.message)); }, []);
  if (!p) return <p role="status">{msg || "Carregando..."}</p>;
  const v = p.weight_kg && p.height_cm ? bmi(p.weight_kg, p.height_cm) : null;
  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg("");
    if(!planosValidos(p?.plans??[])){setMsg("Confira o nome e as datas do tratamento.");return}
    try { await api("/profile", "PUT", p); delete sessao.perfil; alterar(false); setMsg("Salvo."); } catch (x) { setMsg((x as Error).message); }
  }
  const numVal = (s: string) => (s === "" ? null : Number(s));
  return (
    <>
      {restaurado&&<p className="flash" role="status">{restaurado}</p>}
      <div className="perfil-grid">
      <form className="card cadastro" onChange={()=>{alterar(true);setMsg("")}} onSubmit={save}>
        <div className="identidade"><span><IconPerfil/></span><div><h3>{p.name || "Meu perfil"}</h3><p className="muted">{p.email}</p></div></div>
        <label>Nome<input required={import.meta.env.MODE!=="pages"&&import.meta.env.MODE!=="previa"} value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} /></label>
        <label>Sexo<span className="hint">Usado para mostrar opções como menstruação.</span>
          <select value={p.sex ?? ""} onChange={(e) => setP({ ...p, sex: e.target.value || null })}>
            <option value="">Não informar</option><option value="F">Feminino</option><option value="M">Masculino</option><option value="O">Outro</option>
          </select>
        </label>
        <div className="pair">
          <label>Peso (kg)<input type="number" inputMode="decimal" step="0.1" min={10} max={400} value={p.weight_kg ?? ""} onChange={(e) => setP({ ...p, weight_kg: numVal(e.target.value) })} /></label>
          <label>Altura (cm)<input type="number" inputMode="decimal" step="0.1" min={50} max={260} value={p.height_cm ?? ""} onChange={(e) => setP({ ...p, height_cm: numVal(e.target.value) })} /></label>
        </div>
        <div className="imc">IMC: <strong>{v ? v.toFixed(1).replace(".", ",") : "—"}</strong>{v && <span> · {bmiClass(v)}</span>}</div>
        {alterado&&<p className="nota">Rascunho nesta sessão. Salve antes de fechar o aplicativo.</p>}
        <Planos value={p.plans??[]} mudar={plans=>{setP({...p,plans});alterar(true);setMsg("")}}/>
        {msg && <p className="muted" role="status">{msg}</p>}
        <button className="primary"><IconCheck/>Salvar perfil</button>
      </form>
      <div className="manutencao-perfil"><section className="card"><TemaSeletor /></section>
      {(import.meta.env.MODE==="pages"||import.meta.env.MODE==="previa")&&<>
        <BackupPerfil perfil={p} alterado={alterado} revisar={revisar}/>
        <AtualizacaoPerfil bloqueado={alterado||revisando}/>
      </>}
      <Instalar/>
      {import.meta.env.MODE==="pages"&&<p className="nota">O diário fica apenas neste navegador. Limpar os dados do site pode apagar seus registros.</p>}
      </div></div>
      <section className="card">
        <h3>Anatomia 3D da cabeça</h3>
        <p className="muted">Gire a cabeça e veja olhos, nervos, vasos, músculos, ossos e seios da face, com o que cada parte tem a ver com dor de cabeça.</p>
        <a className="secondary wide" href={import.meta.env.MODE === "previa" ? "../public/cabeca3d.html" : import.meta.env.BASE_URL + "cabeca3d.html"} style={{ display: "block", textAlign: "center", padding: "14px", minHeight: 48 }}>Abrir modelo 3D</a>
      </section>
      {import.meta.env.MODE === "previa" ? <section className="card"><p>{simulacao?"Simulação completa · 60 dias fictícios":"Simulação anterior"}. Os registros ficam só neste navegador.</p><button className="secondary" onClick={()=>{location.hash=simulacao?"anterior":"";location.reload()}}>{simulacao?"Abrir simulação anterior":"Voltar à simulação completa"}</button><button className="secondary" onClick={async () => { await api("/exemplos", "POST"); location.reload(); }}>Preencher dias vazios com exemplos</button></section> : import.meta.env.MODE === "pages" ? null : <div className="sair">
        {sair
          ? <Pergunta texto="Sair da conta?" sim="Sair" nao="Cancelar" perigo onSim={onLogout} onNao={() => setSair(false)} />
          : <button type="button" className="secondary wide" onClick={() => setSair(true)}>Sair</button>}
      </div>}
    </>
  );
}
