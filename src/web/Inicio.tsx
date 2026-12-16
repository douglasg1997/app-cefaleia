import { useEffect, useState } from "react";
import { api, Crisis, dayKey, fmtDuration, fmtTime, Profile } from "./api";
import { Cronometro } from "./Cronometro";
import { IconMais } from "./Icons";
import { Hero } from "./ilustracoes/Hero";
import { diaCurto, emAndamento, FAIXA_ROTULO, faixaDe, maisRecente, saudacao, textoSemCrise } from "./logic";
import { Pergunta } from "./Pergunta";
import { gravarLocal, lerLocal } from "./store";
import { useTema } from "./theme";
import { useCrises } from "./useCrises";
import { WeekStrip } from "./WeekStrip";

type K = ReturnType<typeof useCrises>;
type Props = { k: K; onSheet: (c: Crisis) => void; onAssistente: (c: Crisis, passo: number) => void; onHistorico: (dia: string) => void; setFlash: (s: string) => void };
const DICA = "dica_vista";

export function Inicio({ k, onSheet, onAssistente, onHistorico, setFlash }: Props) {
  const tema = useTema();
  const [nome, setNome] = useState("");
  const [busy, setBusy] = useState(false);
  const [enc, setEnc] = useState(false);
  const [ask, setAsk] = useState<{ texto: string; onSim: () => void } | null>(null);
  const [salvo, setSalvo] = useState<Crisis | null>(null);
  const [dica, setDica] = useState(() => lerLocal(DICA) !== "1");
  useEffect(() => { api<Profile>("/profile").then((p) => setNome(p.name.split(" ")[0])).catch(() => {}); }, []);

  const agora = new Date();
  const andamento = emAndamento(k.list, agora);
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
    if (n) setSalvo(n);
  }

  return (
    <>
      <header className={`topo-inicio ${andamento ? "em-crise" : ""}`}>
        <Hero tema={tema} />
        <h1>{saudacao(agora)}{nome && `, ${nome}`}</h1>
      </header>
      {k.pend > 0 && <p className="aviso">Aguardando envio: {k.pend}. Envio quando a conexão voltar.</p>}
      {k.err && <p className="err" role="alert">{k.err}</p>}
      {ask && <Pergunta texto={ask.texto} sim="Registrar outra" nao="Cancelar" onSim={ask.onSim} onNao={() => setAsk(null)} />}

      <p className="sem-crise" aria-live="polite">{textoSemCrise(k.list.filter((c) => c.at <= agora.toISOString()), agora)}</p>

      {andamento ? (
        <Cronometro crisis={andamento} busy={enc} onEditar={(p) => onAssistente(andamento, p)} onEncerrar={encerrar} />
      ) : (
        <div className="entra">
          <button type="button" className="big" disabled={busy} onClick={registrarAgora}>
            <IconMais />{busy ? "Registrando..." : "Registrar enxaqueca agora"}
          </button>
          {dica && <p className="muted dica">Um toque grava agora. Detalhe depois.</p>}
          <button type="button" className="link centro" onClick={() => onHistorico(dayKey(new Date(Date.now() - 86400000)))}>Registrar crise passada</button>
        </div>
      )}

      {salvo && !andamento && (
        <section className="card salvo entra" aria-label="Registro salvo">
          <h3>Registro salvo</h3>
          <p>{fmtTime(salvo.at)}{salvo.intensity != null && ` · Dor ${FAIXA_ROTULO[faixaDe(salvo.intensity)].toLowerCase()} ${salvo.intensity}/10`}{salvo.duration_min != null && ` · ${fmtDuration(salvo.duration_min)}`}</p>
          <div className="atalhos">
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 2)}>Adicionar sintomas</button>
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 3)}>Adicionar medicação</button>
            <button type="button" className="secondary" onClick={() => onAssistente(salvo, 4)}>Adicionar gatilhos</button>
          </div>
        </section>
      )}

      <WeekStrip days={k.days.slice(k.days.length - 7)} today={hoje} sel="" list={k.list} onSelect={onHistorico} />

      {ultima && (
        <button type="button" className="card ultima" onClick={() => onHistorico(ultima.day)}>
          <span className="muted">Última crise</span>
          <strong>{diaCurto(ultima.day)}{ultima.duration_min != null && ` · ${fmtDuration(ultima.duration_min)}`}</strong>
        </button>
      )}
    </>
  );
}
