import { novaNota } from "./linha";
import { ImpactoSalvo } from "./ImpactoRotina";
import { useEffect, useState } from "react";
import { addDays, api, Crisis, dayKey, fmtDuration, fmtTime, Profile } from "./api";
import { ALIVIO } from "./opcoes";
import { temRascunho } from "./rascunho";
import { CheckIn } from "./CheckIn";
import { lerUltimoRemedio, textoRemedio } from "./remedio";
import { useDias } from "./useDias";
import { Instalar } from "./Instalar";
import { lembreteBackup } from "./lembreteBackup";
import { Cronometro } from "./Cronometro";
import { IconMais, IconSino, IconCheck, IconPerfil, IconCalendario, IconVoltarTempo } from "./Icons";
import { Arte, Pulso } from "./Arte";
import { diaCurto, emAndamento, Faixa, FAIXA_ROTULO, FAIXA_VALOR, faixaDe, horaLocal, maisRecente, proximaLacuna, saudacao, diasSemCrise, teveDorNoDia, notaTexto } from "./logic";
import { Pergunta } from "./Pergunta";
import { gravarLocal, lerLocal } from "./store";
import { useTema } from "./theme";
import { useCrises } from "./useCrises";
import { WeekStrip } from "./WeekStrip";

type K = ReturnType<typeof useCrises>;
type Props = { desfazerInicio?: () => void; folha: boolean; perfil: () => void; k: K; onSheet: (c: Crisis) => void; onOntem: (dia: string) => void; onAssistente: (c: Crisis, passo: number, tomei?: boolean) => void; onHistorico: (dia: string) => void; setFlash: (s: string) => void };
const DICA = "dica_vista", DISPENSADAS = "completar_dispensadas";

export function Inicio({ desfazerInicio, k, folha, perfil, onSheet, onOntem, onAssistente, onHistorico, setFlash }: Props) {
  const [avisos, setAvisos] = useState(false);
  const tema = useTema();
  const [nome, setNome] = useState("");
  const [busy, setBusy] = useState(false);
  const [enc, setEnc] = useState(false);
  const [ask, setAsk] = useState<{ texto: string; onSim: () => void } | null>(null);

  const [salvo, setSalvo] = useState<Crisis | null>(null);
  const [dica, setDica] = useState(() => lerLocal(DICA) !== "1");
  const [dispensadas, setDispensadas] = useState<string[]>(() => { try { return JSON.parse(lerLocal(DISPENSADAS) ?? "[]"); } catch { return []; } });
  const { dias, ok: diasOk, salvar: salvarDia } = useDias(k.today);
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
  async function encerrar(fim?: Date) {
    if (!andamento) return;
    setEnc(true);
    const n = await k.finish(andamento, fim);
    setEnc(false);
    if (n) { setSalvo(n); window.scrollTo(0, 0); }
  }

  /** Grava campos em uma crise e recarrega. Devolve a crise atualizada, ou null se falhar (e avisa). */
  async function atualizar(c: Crisis, campos: Record<string, unknown>, msg?: string): Promise<Crisis | null> {
    try { const r = await api<Crisis>(`/crises/${c.id}`, "PATCH", campos); await k.load().catch(() => {}); if (msg) setFlash(msg); return { ...c, ...r }; }
    catch (e) { setFlash((e as Error).message); return null; }
  }
  async function aliviar(nota: keyof typeof ALIVIO) {
    if (!salvo) return;
    const r = await atualizar(salvo, { med_relief_kind: nota, med_relief_score: null }, "Salvo");
    if (r) setSalvo(r);
  }
  const ultimoRemedio = lerUltimoRemedio();
  async function tomeiAgora(c: Crisis) {
    if (!ultimoRemedio) { onAssistente(c, 4, true); return; }
    const { medication, med_dose, med_qty } = ultimoRemedio;
    await atualizar(c, { medication, med_dose, med_qty: med_qty ?? 1, med_at: new Date().toISOString() }, `Remédio registrado às ${horaLocal(new Date().toISOString())}`);
  }
  async function voltou() {
    if (!salvo) return;
    const r = await k.reopen(salvo); setSalvo(null);
    if (r) setFlash("Crise reaberta");
  }
  const lacuna = !andamento && !folha && !salvo ? proximaLacuna(k.list, agora, dispensadas) : null;
  function dispensar() {
    if (!lacuna) return;
    const novo = [...dispensadas, `${lacuna.crise.id}:${lacuna.tipo}`].slice(-40);
    setDispensadas(novo); gravarLocal(DISPENSADAS, JSON.stringify(novo));
  }
  const ontem = dayKey(addDays(k.today, -1));

  const backup = lembreteBackup(k.list.length);
  const n = diasSemCrise(k.list.filter(c => c.at <= agora.toISOString()), agora);
  const pulso = tema === "pulso", brisa = tema === "brisa";
  return (
    <div className={andamento ? "home ativa" : "home"}>
      <header className="marca-app">
        <span>{pulso ? <Pulso mini /> : brisa ? <Arte nome="folha" /> : <i />}{pulso ? "Pulso" : brisa ? "Brisa" : "Lume"}</span>
        {import.meta.env.MODE === "pages" && !andamento && <Instalar compacto/>}
        {andamento && desfazerInicio && <button className="link desfazer-inicio" onClick={desfazerInicio}>Desfazer registro</button>}
        {pulso ? <button aria-label="Abrir perfil" onClick={perfil}><IconPerfil /></button> :
          <button aria-label="Avisos" aria-expanded={avisos} onClick={() => setAvisos(!avisos)}><IconSino /></button>}
      </header>
      {avisos && <aside className="card avisos" role="status">
        {k.err || (k.pend ? k.pend + " registro(s) aguardando envio." : andamento ? "Você tem uma crise em andamento." : backup ?? "Nenhum aviso pendente.")}
        {backup && !k.err && !k.pend && !andamento && <button className="secondary" onClick={perfil}>Fazer backup</button>}
        <button className="secondary" onClick={() => setAvisos(false)}>Fechar</button>
      </aside>}
      {andamento && temRascunho(andamento) && <button className="link" onClick={() => onAssistente(andamento, 0)}>Retomar rascunho</button>}
      {salvo && !andamento ? null : andamento ? <h1>Crise em andamento</h1> :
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


      {salvo && !andamento && (
        <section className="card salvo entra" aria-label="Registro salvo">
          <h3><IconCheck/> Registro salvo</h3>
          <p>{fmtTime(salvo.at)}{salvo.intensity != null && ` · Dor ${salvo.intensity_approx ? notaTexto(salvo.intensity, true).toLowerCase() : FAIXA_ROTULO[faixaDe(salvo.intensity)].toLowerCase() + " " + salvo.intensity + "/10"}`}{salvo.duration_min != null && ` · ${fmtDuration(salvo.duration_min)}`}</p>
          <div className="duo">
            <button type="button" className="secondary" onClick={() => void voltou()}>A dor voltou</button>
            <button type="button" className="primary" onClick={() => {setSalvo(null);window.scrollTo(0,0)}}>Concluir</button>
          </div>
          {salvo.medication && !salvo.med_relief_kind && salvo.med_relief_score == null && <>
            <p className="alivio-pergunta">Quanto {salvo.medication} ajudou na primeira tomada?</p>
            <div className="alivio-linha">
              {(Object.keys(ALIVIO) as (keyof typeof ALIVIO)[]).map(v => <button key={v} type="button" className="secondary" onClick={() => aliviar(v)}>{ALIVIO[v]}</button>)}
            </div>
          </>}
          {salvo.med_relief_kind && <p className="muted">Alívio do remédio · {ALIVIO[salvo.med_relief_kind]}</p>}
          {salvo.med_relief_score != null && <p className="muted">Alívio do remédio: {salvo.med_relief_score}/10</p>}

          <ImpactoSalvo c={salvo} recarregar={k.load} salvo={setSalvo} erro={setFlash}/>
          <div className="atalhos">
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 2)}>{salvo.symptoms.length ? "Editar sintomas" : "Adicionar sintomas"}</button>
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 4)}>{salvo.medication ? "Editar medicação" : "Adicionar medicação"}</button>
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 5)}>{salvo.triggers_reviewed ? "Editar gatilhos" : "Adicionar gatilhos"}</button>
          </div>
        </section>
      )}

      {andamento ? (
        <Cronometro onNota={(n,f)=>atualizar(andamento,novaNota(andamento,n,f),"Dor registrada")} crisis={andamento} busy={enc} onEditar={(p) => onAssistente(andamento, p)} onEncerrar={encerrar} ultimoRemedio={ultimoRemedio ? textoRemedio(ultimoRemedio) : null} onTomei={() => void tomeiAgora(andamento)} onNova={registrarAgora} />
      ) : (
        <div className="entra">
          <button type="button" className={salvo ? "secondary wide nova-crise" : "big"} disabled={busy} onClick={registrarAgora}>
            {brisa ? <svg width="24" height="30" viewBox="0 0 24 30" fill="currentColor" aria-hidden="true"><path d="M18 0 2 17h9L6 30l16-18h-9Z"/></svg> : <IconMais />}{busy ? "Registrando..." : salvo ? "Iniciar outra crise" : "Iniciar crise"}
          </button>
          {dica && <p className="muted dica">Um toque grava agora. Detalhe depois.</p>}
          <button type="button" className="link centro passado" onClick={() => onOntem(dayKey(new Date(Date.now() - 86400000)))}>{pulso ? <><IconVoltarTempo />Registrar crise passada</> : "Registrar crise passada"}</button>
        </div>
      )}

      {lacuna && (
        <section className="card completar" aria-label="Completar registro">
          {lacuna.tipo === "alivio" && <>
            <p><strong>{lacuna.crise.medication || "O remédio"}, {diaCurto(lacuna.crise.day)} às {horaLocal(lacuna.crise.med_at ?? lacuna.crise.at)}: ajudou?</strong></p>
            <div className="alivio-linha">
              {(Object.keys(ALIVIO) as (keyof typeof ALIVIO)[]).map(v => <button key={v} type="button" className="secondary" onClick={() => void atualizar(lacuna.crise, { med_relief_kind: v, med_relief_score: null }, "Salvo")}>{ALIVIO[v]}</button>)}
            </div>
          </>}
          {lacuna.tipo === "duracao" && <>
            <p><strong>A crise de {diaCurto(lacuna.crise.day)}, {horaLocal(lacuna.crise.at)}, está sem duração.</strong></p>
            <button type="button" className="secondary wide" onClick={() => onAssistente(lacuna.crise, lacuna.passo)}>Informar duração</button>
          </>}
          {lacuna.tipo === "gatilhos" && <>
            <p><strong>Faltam sono, estresse e gatilhos da crise de {diaCurto(lacuna.crise.day)}, {horaLocal(lacuna.crise.at)}.</strong></p>
            <button type="button" className="secondary wide" onClick={() => onAssistente(lacuna.crise, lacuna.passo)}>Completar agora</button>
          </>}
          <button type="button" className="link centro" onClick={dispensar}>Agora não</button>
        </section>
      )}
      {!andamento && !folha && !salvo && diasOk && (
        <CheckIn soOntem={!!lacuna} dias={dias} hoje={hoje} ontem={ontem} salvar={salvarDia} setFlash={setFlash}
          criseHoje={k.list.some((c) => teveDorNoDia(c, hoje, agora))} criseOntem={k.list.some((c) => teveDorNoDia(c, ontem, agora))}
          onOntemSim={() => onOntem(ontem)} />
      )}
      {brisa && !andamento && ultima && (
        <button className="ultima" onClick={() => onHistorico(ultima.day)}>
          <IconCalendario /><span><b>Última crise</b><br/>{diaCurto(ultima.day)}{ultima.duration_min != null && " · " + fmtDuration(ultima.duration_min) + (ultima.duration_min >= 60 && ultima.duration_min % 60 ? "min" : "")}</span>
        </button>
      )}
    </div>
  );
}
