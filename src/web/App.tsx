import { simulacao } from "./store";
import { useEffect, useState } from "react";
import { Crisis, dayKey, novaCrise, getToken, setToken } from "./api";
import { Cabecalho } from "./Cabecalho";
import { Assistente } from "./Assistente";
import { Auth } from "./Auth";
import { Historico } from "./Historico";
import { Navegacao, Tab } from "./Navegacao";
import { IconResumo, IconCalendario } from "./Icons";
import { Inicio } from "./Inicio";
import { ProfilePage } from "./ProfilePage";
import { Resumo } from "./Resumo";
import { Sheet } from "./Sheet";
import { useTema } from "./theme";
import { useTeclado } from "./teclado";
import { useAtualizacao } from "./atualizacao";
import { avisoRestauracao } from "./BackupPerfil";
import { useCrises } from "./useCrises";

function Logado({ onSair }: { onSair: () => void }) {
  const k = useCrises();
  const [restaurado]=useState(avisoRestauracao);
  const {pronta}=useAtualizacao();
  const [tab, setTab] = useState<Tab>(restaurado?"perfil":simulacao?"resumo":"inicio");
  const [sel, setSel] = useState(dayKey(new Date()));
  const [sheet, setSheet] = useState<Crisis | null>(null);
  const [ass, setAss] = useState<{ c: Crisis; passo: number; rapido?: boolean; tomei?: boolean } | null>(null);
  const [desfazivel, setDesfazivel] = useState<Crisis | null>(null);
  useEffect(() => {
    if (!desfazivel) return;
    const t = setTimeout(() => setDesfazivel(null), 10000);
    return () => clearTimeout(t);
  }, [desfazivel]);
  const [flash, setFlash] = useState("");
  useTeclado();
  const tema = useTema();
  useEffect(() => { window.scrollTo(0, 0); }, [tab, ass]);
  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(""), 2000); return () => clearTimeout(t); }, [flash]);

  const irHistorico = (dia: string) => { setSel(dia); setTab("historico"); };
  async function desfazer(c: Crisis) { setSheet(null); if (await k.remove(c)) setFlash("Registro desfeito"); }
  async function fecharAss(mudou: boolean) {
    setAss(null);
    if (mudou) { setFlash("Salvo"); await k.load().catch(() => {}); }
  }

  if (ass) return <main><Assistente navegar={t => { setAss(null); setTab(t); }} desfazer={ass.rapido ? () => { setAss(null); void desfazer(ass.c); } : undefined} tomei={ass.tomei} crisis={ass.c} passoInicial={ass.passo} onClose={fecharAss} /></main>;
  return (
    <>
      <main className={tab === "inicio" ? undefined : "interna " + tab}>
        {tab !== "inicio" && <Cabecalho titulo={tab === "historico" ? (tema === "noite" ? "Histórico" : "Diário") : tab === "perfil" ? "Perfil" : tema === "brisa" ? "Insights" : "Resumo"}/>}
        {pronta&&tab==="inicio"&&!sheet&&<button className="aviso-versao" onClick={()=>setTab("perfil")}>Nova versão disponível · Ver no perfil</button>}
        {flash && <p className="flash" role="status">{flash}</p>}
        {tab === "inicio" && <Inicio desfazerInicio={desfazivel && k.list.some(c => c.id === desfazivel.id && c.duration_min == null)
          ? () => { setDesfazivel(null); void desfazer(desfazivel); } : undefined} k={k} folha={!!sheet} perfil={() => setTab("perfil")} onSheet={c => tema === "noite" ? (setDesfazivel(c), setSheet(c)) : setAss({ c, passo: tema === "pulso" ? 0 : 1, rapido: true })} onOntem={dia => { irHistorico(dia); setAss({ c: novaCrise(dia), passo: 0 }); }}
          onAssistente={(c, passo, tomei) => setAss({ c, passo, tomei })} onHistorico={irHistorico} setFlash={setFlash} />}
        {tema === "noite" && (tab === "historico" || tab === "resumo") && <div className="alternar">
          <button aria-pressed={tab === "historico"} onClick={() => setTab("historico")}><IconCalendario/>Histórico</button>
          <button aria-pressed={tab === "resumo"} onClick={() => setTab("resumo")}><IconResumo/>Resumo</button>
        </div>}
        {tab === "historico" && <Historico k={k} sel={sel} setSel={setSel} onEditar={c => setAss({ c, passo: 0 })} setFlash={setFlash} />}
        {tab === "resumo" && <Resumo />}
        {tab === "perfil" && <ProfilePage onLogout={onSair} restaurado={restaurado} />}
      </main>
      <Navegacao tab={tab} ir={setTab} />
      {sheet && (
        <Sheet crisis={sheet} hoje={dayKey(new Date())} onDesfazer={desfazer}
          onDetalhar={(c) => { setSheet(null); void k.load().catch(() => {}); setAss({ c, passo: 0 }); }}
          onClose={(c, msg) => { setSheet(null); if (msg && msg !== "Intensidade salva") setFlash(msg); k.load().catch(() => {}); }} />
      )}
    </>
  );
}

export function App() {
  const [authed, setAuthed] = useState(import.meta.env.MODE === "pages" || import.meta.env.MODE === "previa" || !!getToken());
  useEffect(() => {
    const h = () => setAuthed(false);
    window.addEventListener("auth-expired", h);
    return () => window.removeEventListener("auth-expired", h);
  }, []);
  if (!authed) return <Auth onDone={() => setAuthed(true)} />;
  return <Logado onSair={() => { setToken(null); setAuthed(false); }} />;
}
