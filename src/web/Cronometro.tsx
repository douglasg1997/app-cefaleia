import { LinhaCrise } from "./LinhaCrise";
import { leituras } from "./linha";
import { useEffect, useState } from "react";
import { remedioTexto } from "./opcoes";
import { Crisis, dayKey } from "./api";
import { useTema } from "./theme";
import { HoraPicker } from "./HoraPicker";
import { IconEditar, IconRemedio, IconCrises, IconAvancar, IconPulso, IconPausa, IconTermometro } from "./Icons";
import { FAIXA_ROTULO, FAIXA_VALOR, Faixa, horaLocal, notaTexto } from "./logic";

type Props = {
  crisis: Crisis; busy: boolean;
  onEditar: (passo: number) => void;
  /** Sem argumento = a dor passou agora. */
  onNota:(n:number,faixa?:boolean)=>Promise<unknown>;
  onEncerrar: (fim?: Date) => void;
  /** Texto do último remédio ("Dipirona 500 mg × 1"), se houver, para registrar em um toque. */
  ultimoRemedio: string | null;
  onTomei: () => void;
  onNova: () => void;
};
const pad = (n: number) => String(n).padStart(2, "0");
const FAIXAS: Faixa[] = ["leve", "moderada", "forte"];
const ATRAS: [string, number][] = [["Há 30 min", 30], ["Há 1 h", 60], ["Há 2 h", 120]];

export function Cronometro({ onNota,crisis, onEditar, onEncerrar, busy, ultimoRemedio, onTomei, onNova }: Props) {
  const [gravando,gravar]=useState(false);
  const notas=leituras(crisis);
  const pulso = useTema() === "pulso";
  const [agora, setAgora] = useState(() => Date.now());
  const [fim, setFim] = useState(false);
  const [hora, setHora] = useState(false);
  const [erro, setErro] = useState("");
  const [ainda, setAinda] = useState(false);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const inicio = new Date(crisis.at).getTime();
  const seg = Math.max(0, Math.floor((agora - inicio) / 1000));
  const min = Math.floor(seg / 60);
  const longa = min >= 8 * 60 && !ainda;
  const lin = (rot: string, val: string, passo: number) => (
    <li><button type="button" className="linha-edit" onClick={() => onEditar(passo)}>
      {passo === 4 ? <IconRemedio/> : pulso ? <IconTermometro/> : passo === 2 ? <IconCrises/> : <IconPulso/>}
      {pulso ? <><span>{val === "Adicionar" ? "Adicionar " + rot.toLowerCase() : rot + " · " + val}</span><IconAvancar/></> :
        <><span>{rot}</span><strong>{val}</strong><IconEditar/></>}
    </button></li>
  );
  const sint = crisis.symptoms.length, med = remedioTexto(crisis);
  const anotar = async (valor: number, faixa = false) => {
    gravar(true); try { await onNota(valor, faixa); } finally { gravar(false); }
  };
  const encerrarEm = (d: Date) => {
    if (d.getTime() < Math.floor(inicio / 60000) * 60000) { setErro("A hora do fim não pode ser antes do início."); return; }
    setErro(""); setFim(false); setHora(false); onEncerrar(d);
  };
  return (
    <section className="cron entra" aria-label="Crise em andamento">
      <div className="tempo-ativo" role="timer">
        <strong>{pad(Math.floor(min / 60))}:{pad(min % 60)}</strong> · Início às {horaLocal(crisis.at)}
      </div>
      <button className="editar-notas" onClick={()=>onEditar(0)}>
        <span>Agora <b>{notas.length ? notaTexto(notas[notas.length-1].value, notas[notas.length-1].approx) : "Adicionar"}</b></span>
        <span>Pior <b>{crisis.intensity==null?"—":notaTexto(crisis.intensity, crisis.intensity_approx)}</b></span>
        <IconEditar/>
      </button>
      {longa && (
        <div className="card cron-longa" role="group" aria-label="Crise aberta há muito tempo">
          <p><strong>Aberta há {Math.floor(min / 60)} h.</strong> Ainda está com dor?</p>
          <div className="duo">
            <button type="button" className="secondary" onClick={() => setAinda(true)}>Ainda estou</button>
            <button type="button" className="primary" disabled={busy} onClick={() => onEncerrar()}>A dor passou</button>
          </div>
        </div>
      )}
      <div className="v3 dor-agora" role="group" aria-label="Como está a dor agora?">
        <span>Como está a dor agora?</span>
        <div className="linha-faixa">
          {FAIXAS.map((f) => <button key={f} type="button" disabled={gravando} className={`secondary f-${f}`} onClick={() => void anotar(FAIXA_VALOR[f], true)}>{FAIXA_ROTULO[f]}</button>)}
        </div>
        <details><summary>Número exato de 0 a 10</summary>
          <select aria-label="Número exato da dor" disabled={gravando} value="" onChange={e => { if (e.target.value) void anotar(+e.target.value); }}>
            <option value="">Escolher</option>{Array.from({length:11},(_,n)=><option key={n} value={n}>{n}{n===0?" · sem dor":n===10?" · pior dor":""}</option>)}
          </select>
        </details>
      </div>
      <ul className="linhas">
        {lin("Sintomas", sint ? `${sint} marcado${sint > 1 ? "s" : ""}` : "Adicionar", 2)}
        {med ? <>
          {lin("Medicação", crisis.tracking?.doses?.length?(1+crisis.tracking.doses.length)+" tomadas":crisis.med_at ? `${med} · ${horaLocal(crisis.med_at)}` : med, 4)}
          <li><button className="secondary wide nova-tomada" onClick={()=>onEditar(4)}><IconRemedio/>Registrar outra tomada</button></li>
        </> : <>
          <li><button type="button" className="linha-edit tomei" onClick={onTomei}>
            <IconRemedio/><span>Tomei remédio</span>{ultimoRemedio && <strong>{ultimoRemedio}</strong>}
          </button></li>
          {ultimoRemedio && <li><button type="button" className="link centro" onClick={()=>onEditar(4)}>Foi outro remédio</button></li>}
        </>}
      </ul>
      <div className="v3">
        {(notas.length>0||med)&&<details><summary>Evolução da crise{notas.length>1&&crisis.intensity!=null?" · pior "+notaTexto(crisis.intensity, crisis.intensity_approx):""}</summary><LinhaCrise c={crisis}/></details>}
      </div>
      <div className="fim-acoes">
      {!fim && <button type="button" className="primary grande" disabled={busy} onClick={() => onEncerrar()}>{!pulso && <IconPausa/>}{busy ? "Encerrando..." : "A dor passou"}</button>}
      <button type="button" className="link centro" aria-expanded={fim} onClick={() => {
        if (!fim) requestAnimationFrame(() => document.querySelector(".cron-fim")?.scrollIntoView({ block: "center" }));
        setFim(!fim); setHora(false); setErro(""); }}>{fim ? "Cancelar ajuste de horário" : "Passou antes? Informar a hora"}</button>
      </div>
      {fim && (
        <div className="card cron-fim" role="group" aria-label="Quando a dor passou">
          {!hora ? (
            <>
              <div className="chips">
                {ATRAS.map(([r, m]) => <button key={r} type="button" className="chip" disabled={busy || agora - m * 60000 < inicio} onClick={() => encerrarEm(new Date(Date.now() - m * 60000))}>{r}</button>)}
                <button type="button" className="chip" onClick={() => { setHora(true); requestAnimationFrame(() => document.querySelector(".cron-fim")?.scrollIntoView({block:"center"})); }}>Outra hora</button>
              </div>
              {erro && <p className="err" role="alert">{erro}</p>}
            </>
          ) : (
            <>
              <HoraPicker simples diaAnterior={crisis.day !== dayKey(new Date())} at={new Date().toISOString()} max={new Date()} onOk={(iso) => encerrarEm(new Date(iso))} onCancel={() => setHora(false)} />
              {erro && <p className="err" role="alert">{erro}</p>}
            </>
          )}
        </div>
      )}
      {min >= 120 && <button type="button" className="link centro" onClick={onNova}>Registrar outra crise</button>}
    </section>
  );
}
