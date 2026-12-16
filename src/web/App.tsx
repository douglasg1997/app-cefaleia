import { useEffect, useState } from "react";
import { getToken, setToken } from "./api";
import { Auth } from "./Auth";
import { Crises } from "./Crises";
import { IconCrises, IconPerfil, IconResumo } from "./Icons";
import { ProfilePage } from "./ProfilePage";
import { Resumo } from "./Resumo";
import { useTeclado } from "./teclado";

type Tab = "crises" | "resumo" | "perfil";
const ABAS: [Tab, string, () => JSX.Element][] = [["crises", "Crises", IconCrises], ["resumo", "Resumo", IconResumo], ["perfil", "Perfil", IconPerfil]];

export function App() {
  const [authed, setAuthed] = useState(!!getToken());
  const [tab, setTab] = useState<Tab>("crises");
  useTeclado();
  useEffect(() => {
    const h = () => setAuthed(false);
    window.addEventListener("auth-expired", h);
    return () => window.removeEventListener("auth-expired", h);
  }, []);
  if (!authed) return <Auth onDone={() => { setTab("crises"); setAuthed(true); }} />;
  return (
    <>
      <main>
        {tab === "crises" && <Crises />}
        {tab === "resumo" && <Resumo onIrParaCrises={() => setTab("crises")} />}
        {tab === "perfil" && <ProfilePage onLogout={() => { setToken(null); setAuthed(false); }} />}
      </main>
      <nav aria-label="Principal">
        {ABAS.map(([id, rotulo, Icone]) => (
          <button key={id} type="button" className={tab === id ? "on" : ""} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
            <Icone /><span>{rotulo}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
