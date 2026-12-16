import { useEffect, useState } from "react";
import { Crisis, dayKey, getToken, setToken } from "./api";
import { Assistente } from "./Assistente";
import { Auth } from "./Auth";
import { Historico } from "./Historico";
import { IconCasa, IconPerfil, IconRelogio, IconResumo } from "./Icons";
import { Inicio } from "./Inicio";
import { ProfilePage } from "./ProfilePage";
import { Resumo } from "./Resumo";
import { Sheet } from "./Sheet";
import { useTeclado } from "./teclado";
import { useCrises } from "./useCrises";

type Tab = "inicio" | "historico" | "resumo" | "perfil";
const ABAS: [Tab, string, () => JSX.Element][] = [["inicio", "Início", IconCasa], ["historico", "Histórico", IconRelogio], ["resumo", "Resumo", IconResumo], ["perfil", "Perfil", IconPerfil]];

function Logado({ onSair }: { onSair: () => void }) {
  const k = useCrises();
  const [tab, setTab] = useState<Tab>("inicio");
  const [sel, setSel] = useState(dayKey(new Date()));
  const [sheet, setSheet] = useState<Crisis | null>(null);
  const [ass, setAss] = useState<{ c: Crisis; passo: number } | null>(null);
  const [flash, setFlash] = useState("");
  useTeclado();
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(""), 2000); return () => clearTimeout(t); }, [flash]);

  const irHistorico = (dia: string) => { setSel(dia); setTab("historico"); };
  async function desfazer(c: Crisis) { setSheet(null); if (await k.remove(c)) setFlash("Registro desfeito"); }
  async function fecharAss(mudou: boolean) { setAss(null); if (mudou) { setFlash("Salvo"); await k.load().catch(() => {}); } }

  if (ass) return <main><Assistente crisis={ass.c} passoInicial={ass.passo} onClose={fecharAss} /></main>;
  return (
    <>
      <main>
        {flash && <p className="flash" role="status">{flash}</p>}
        {tab === "inicio" && <Inicio k={k} onSheet={setSheet} onAssistente={(c, passo) => setAss({ c, passo })} onHistorico={irHistorico} setFlash={setFlash} />}
        {tab === "historico" && <Historico k={k} sel={sel} setSel={setSel} onEditar={(c) => setAss({ c, passo: 0 })} setFlash={setFlash} />}
        {tab === "resumo" && <Resumo onIrParaInicio={() => setTab("inicio")} />}
        {tab === "perfil" && <ProfilePage onLogout={onSair} />}
      </main>
      <nav aria-label="Principal">
        {ABAS.map(([id, rotulo, Icone]) => (
          <button key={id} type="button" className={tab === id ? "on" : ""} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
            <Icone /><span>{rotulo}</span>
          </button>
        ))}
      </nav>
      {sheet && (
        <Sheet crisis={sheet} hoje={dayKey(new Date())} onDesfazer={desfazer}
          onDetalhar={(c) => { setSheet(null); setAss({ c, passo: 0 }); }}
          onClose={(c, msg) => { setSheet(null); if (msg) setFlash(msg); k.load().catch(() => {}); void c; }} />
      )}
    </>
  );
}

export function App() {
  const [authed, setAuthed] = useState(!!getToken());
  useEffect(() => {
    const h = () => setAuthed(false);
    window.addEventListener("auth-expired", h);
    return () => window.removeEventListener("auth-expired", h);
  }, []);
  if (!authed) return <Auth onDone={() => setAuthed(true)} />;
  return <Logado onSair={() => { setToken(null); setAuthed(false); }} />;
}
