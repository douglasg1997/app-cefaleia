import { useEffect, useState } from "react";
import { addDays, api, Crisis, dayKey, fmtDuration, fmtTime, Profile } from "./api";
import { Instalar } from "./Instalar";
import { Cronometro } from "./Cronometro";
import { IconMais, IconSino, IconCheck, IconPerfil, IconCalendario, IconVoltarTempo } from "./Icons";
import { Arte, Pulso } from "./Arte";
import { diaCurto, emAndamento, FAIXA_ROTULO, faixaDe, maisRecente, saudacao, diasSemCrise } from "./logic";
import { Pergunta } from "./Pergunta";
import { gravarLocal, lerLocal } from "./store";
import { useTema } from "./theme";
import { useCrises } from "./useCrises";
import { WeekStrip } from "./WeekStrip";

type K = ReturnType<typeof useCrises>;
type Props = { folha: boolean; perfil: () => void; k: K; onSheet: (c: Crisis) => void; onAssistente: (c: Crisis, passo: number) => void; onHistorico: (dia: string) => void; setFlash: (s: string) => void };
const DICA = "dica_vista";

export function Inicio({ k, folha, perfil, onSheet, onAssistente, onHistorico, setFlash }: Props) {
  const [avisos, setAvisos] = useState(false);
  const tema = useTema();
  const [nome, setNome] = useState("");
  const [busy, setBusy] = useState(false);
  const [enc, setEnc] = useState(false);
  const [ask, setAsk] = useState<{ texto: string; onSim: () => void } | null>(null);
  const [salvo, setSalvo] = useState<Crisis | null>(null);
  const [dica, setDica] = useState(() => lerLocal(DICA) !== "1");
  useEffect(() => { api<Profile>("/profile").then((p) => setNome(p.name.split(" ")[0])).catch(() => {}); }, []);

  const agora = new Date();
  const andamento = folha ? null : emAndamento(k.list, agora);
  const ultima = maisRecente(k.list.filter((c) => c.at <= agora.toISOString()));
  const hoje = dayKey(k.today);

  async function registrar() {
    setAsk(null); setBusy(true); setSalvo(null);
    const c = await k.create(dayKey(new Date()));
    setBusy(false);
    if (c === null) return;
    if (dica) { gravarLocal(DICA, "1"); setDica(false); }
    if (c === "pendente") { setFlash("Sem conexão. Registro guardado; envio quando voltar."); return; }
    onSheet(c);
  }
  function registrarAgora() {
    const recente = k.list.find((c) => Date.now() - new Date(c.at).getTime() < 60000 && c.at <= new Date().toISOString());
    if (!recente) { registrar(); return; }
    setAsk({ texto: `Já registrou às ${fmtTime(recente.at)}. Registrar outra?`, onSim: registrar });
  }
  async function encerrar() {
    if (!andamento) return;
    setEnc(true);
    const n = await k.finish(andamento);
    setEnc(false);
    if (n) { setSalvo(n); window.scrollTo(0, 0); }
  }

  async function aliviar(nota: number) {
    if (!salvo) return;
    try { const r = await api<Crisis>(`/crises/${salvo.id}`, "PATCH", { med_relief_score: nota }); setSalvo({ ...salvo, ...r }); setFlash("Salvo"); k.load().catch(() => {}); }
    catch (e) { setFlash((e as Error).message); }
  }

  const n = diasSemCrise(k.list.filter(c => c.at <= agora.toISOString()), agora);
  const pulso = tema === "pulso", brisa = tema === "brisa";
  return (
    <div className={andamento ? "home ativa" : "home"}>
      <header className="marca-app">
        <span>{pulso ? <Pulso mini /> : brisa ? <Arte nome="folha" /> : <i />}{pulso ? "Pulso" : brisa ? "Brisa" : "Lume"}</span>
        {import.meta.env.MODE === "pages" && !andamento && <Instalar compacto/>}
        {pulso ? <button aria-label="Abrir perfil" onClick={perfil}><IconPerfil /></button> :
          <button aria-label="Avisos" aria-expanded={avisos} onClick={() => setAvisos(!avisos)}><IconSino /></button>}
      </header>
      {avisos && <aside className="card avisos" role="status">
        {k.err || (k.pend ? k.pend + " registro(s) aguardando envio." : andamento ? "Você tem uma crise em andamento." : "Nenhum aviso pendente.")}
        <button className="secondary" onClick={() => setAvisos(false)}>Fechar</button>
      </aside>}
      {andamento && pulso && <div className="ok"><IconCheck /></div>}
      {andamento ? <h1>{pulso ? "Registro salvo" : "Crise em andamento"}</h1> :
        pulso ? <>
          <h1>Hoje, {diaCurto(hoje)}</h1>
          <WeekStrip days={Array.from({ length: 7 }, (_, i) => addDays(k.today, i - k.today.getDay()))} today={hoje} sel="" list={k.list} onSelect={onHistorico} />
          <div className="sinal"><h2>Sem crise agora</h2><Pulso /></div>
        </> : brisa ? <div className="jardim"><h1>Como você<br/>está?</h1><Arte nome="mulher" /></div> :
        <>
          <h1>{saudacao(agora)}{nome && ", " + nome}</h1>
          <Arte nome="lua" />
          <div className="intervalo" aria-live="polite">{n == null ? "Nenhuma crise registrada" : n === 0 ? "Crise registrada hoje" : <><strong>{n} {n === 1 ? "dia" : "dias"}</strong>sem crise</>}</div>
        </>}
      {k.pend > 0 && <p className="aviso">Aguardando envio: {k.pend}. Envio quando a conexão voltar.</p>}
      {k.err && <p className="err" role="alert">{k.err}</p>}
      {ask && <Pergunta texto={ask.texto} sim="Registrar outra" nao="Cancelar" onSim={ask.onSim} onNao={() => setAsk(null)} />}


      {andamento ? (
        <Cronometro crisis={andamento} busy={enc} onEditar={(p) => onAssistente(andamento, p)} onEncerrar={encerrar} />
      ) : (
        <div className="entra">
          <button type="button" className="big" disabled={busy} onClick={registrarAgora}>
            {brisa ? <svg width="24" height="30" viewBox="0 0 24 30" fill="currentColor" aria-hidden="true"><path d="M18 0 2 17h9L6 30l16-18h-9Z"/></svg> : <IconMais />}{busy ? "Registrando..." : "Iniciar crise"}
          </button>
          {dica && <p className="muted dica">Um toque grava agora. Detalhe depois.</p>}
          <button type="button" className="link centro passado" onClick={() => onHistorico(dayKey(new Date(Date.now() - 86400000)))}>{pulso ? <><IconVoltarTempo />Registro anterior</> : brisa ? "Registrar depois" : "Registrar crise passada"}</button>
        </div>
      )}

      {salvo && !andamento && (
        <section className="card salvo entra" aria-label="Registro salvo">
          <h3>Registro salvo</h3>
          <p>{fmtTime(salvo.at)}{salvo.intensity != null && ` · Dor ${FAIXA_ROTULO[faixaDe(salvo.intensity)].toLowerCase()} ${salvo.intensity}/10`}{salvo.duration_min != null && ` · ${fmtDuration(salvo.duration_min)}`}</p>
          {salvo.medication && salvo.med_relief_score == null && <>
            <p className="alivio-pergunta">Quanto o remédio ajudou?</p>
            <div className="alivio-linha">
              {([["Não ajudou", 2], ["Em parte", 5], ["Ajudou", 9]] as const).map(([r, v]) => <button key={v} type="button" className="secondary" onClick={() => aliviar(v)}>{r}</button>)}
            </div>
          </>}
          {salvo.med_relief_score != null && <p className="muted">Alívio do remédio: {salvo.med_relief_score}/10</p>}
          <div className="atalhos">
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 2)}>Adicionar sintomas</button>
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 4)}>Adicionar medicação</button>
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 5)}>Adicionar gatilhos</button>
          </div>
        </section>
      )}

      {brisa && !andamento && ultima && (
        <button className="ultima" onClick={() => onHistorico(ultima.day)}>
          <IconCalendario /><span><b>Última crise</b><br/>{diaCurto(ultima.day)}{ultima.duration_min != null && " · " + fmtDuration(ultima.duration_min) + (ultima.duration_min >= 60 && ultima.duration_min % 60 ? "min" : "")}</span>
        </button>
      )}
    </div>
  );
}
