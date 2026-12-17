import { LinhaCrise } from "./LinhaCrise";
import { leituras } from "./linha";
import { useEffect, useState } from "react";
import { remedioTexto } from "./opcoes";
import { Crisis, dayKey } from "./api";
import { Pulso } from "./Arte";
import { useTema } from "./theme";
import { HoraPicker } from "./HoraPicker";
import { IconEditar, IconRemedio, IconCrises, IconAvancar, IconPulso, IconPausa, IconTermometro } from "./Icons";
import { fracaoArco, FAIXA_ROTULO, Faixa, faixaDe, horaLocal } from "./logic";

type Props = {
  crisis: Crisis; busy: boolean;
  onEditar: (passo: number) => void;
  /** Sem argumento = a dor passou agora. */
  onNota:(n:number)=>Promise<unknown>;
  onEncerrar: (fim?: Date) => void;
  onFaixa: (f: Faixa) => void;
  /** Texto do último remédio ("Dipirona 500 mg × 1"), se houver, para registrar em um toque. */
  ultimoRemedio: string | null;
  onTomei: () => void;
  onNova: () => void;
};
const R = 84, C = 2 * Math.PI * R;
const pad = (n: number) => String(n).padStart(2, "0");
const FAIXAS: Faixa[] = ["leve", "moderada", "forte"];
const ATRAS: [string, number][] = [["Há 30 min", 30], ["Há 1 h", 60], ["Há 2 h", 120]];

/** Cronometro circular da crise em andamento. So o numero muda (a cada segundo); o arco avanca junto, sem loop. */
export function Cronometro({ onNota,crisis, onEditar, onEncerrar, busy, onFaixa, ultimoRemedio, onTomei, onNova }: Props) {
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
  const encerrarEm = (d: Date) => {
    if (d.getTime() < Math.floor(inicio / 60000) * 60000) { setErro("A hora do fim não pode ser antes do início."); return; }
    setErro(""); setFim(false); setHora(false); onEncerrar(d);
  };
  return (
    <section className="cron entra" aria-label="Crise em andamento">
      {pulso ? <button className="comprovante" onClick={() => onEditar(0)}><Pulso mini registro/><span>{crisis.day === dayKey(new Date()) ? "Hoje," : "Ontem,"} {horaLocal(crisis.at)}<b>{crisis.intensity == null ? "Adicionar intensidade" : (notas.length>1?"Pico · ":"Dor ") + FAIXA_ROTULO[faixaDe(crisis.intensity)].toLowerCase()}</b>{crisis.intensity != null && <strong>{crisis.intensity}<small>/10</small></strong>}</span></button> : <div className="cron-anel" role="timer" aria-label={`Crise em andamento há ${Math.floor(min / 60)} horas e ${min % 60} minutos`}>
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          <circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" style={{ stroke: "var(--card-2)" }} />
          <circle cx="100" cy="100" r={R} fill="none" strokeWidth="10" strokeLinecap="round" transform="rotate(-90 100 100)"
            strokeDasharray={C} strokeDashoffset={C * (1 - fracaoArco(min))} style={{ stroke: "var(--accent)" }} />
        </svg>
        <div className="cron-txt"><strong>{pad(Math.floor(min / 60))}:{pad(min % 60)}</strong><span>Início às {horaLocal(crisis.at)}</span></div>
      </div>}
      {longa && (
        <div className="card cron-longa" role="group" aria-label="Crise aberta há muito tempo">
          <p><strong>Aberta há {Math.floor(min / 60)} h.</strong> Ainda está com dor?</p>
          <div className="duo">
            <button type="button" className="secondary" onClick={() => setAinda(true)}>Ainda estou</button>
            <button type="button" className="primary" disabled={busy} onClick={() => onEncerrar()}>A dor passou</button>
          </div>
        </div>
      )}
      <ul className="linhas">
        {!pulso && lin(notas.length>1?"Pico de dor":"Intensidade", crisis.intensity == null ? "Adicionar" : FAIXA_ROTULO[faixaDe(crisis.intensity)], 0)}
        {crisis.intensity == null && (
          <li className="linha-faixa" role="group" aria-label="Como está a dor?">
            {FAIXAS.map((f) => <button key={f} type="button" className={`secondary f-${f}`} onClick={() => onFaixa(f)}>{FAIXA_ROTULO[f]}</button>)}
          </li>
        )}
        {lin("Sintomas", sint ? `${sint} marcado${sint > 1 ? "s" : ""}` : "Adicionar", 2)}
        {lin("Medicação", crisis.tracking?.doses?.length?(1+crisis.tracking.doses.length)+" tomadas":med ? (crisis.med_at ? `${med} · ${horaLocal(crisis.med_at)}` : med) : "Adicionar", 4)}
        {!med && (
          <li><button type="button" className="linha-edit tomei" onClick={onTomei}>
            <IconRemedio/><span>Tomei remédio agora</span>{ultimoRemedio && <strong>{ultimoRemedio}</strong>}
          </button></li>
        )}
      </ul>
      <div className="v3 dor-agora">
        <label>Dor agora{notas.length>1&&" · última nota "+notas[notas.length-1].value+"/10"}<select disabled={gravando} value="" onChange={async e=>{
          const valor=e.target.value;if(!valor)return;
          gravar(true);try{await onNota(+valor)}finally{gravar(false)}
        }}><option value="">Registrar nova nota</option>{Array.from({length:11},(_,n)=><option key={n} value={n}>{n}/10</option>)}</select></label>
        {(notas.length>0||med)&&<details><summary>Evolução da crise{notas.length>1?" · pico "+crisis.intensity+"/10":""}</summary><LinhaCrise c={crisis}/></details>}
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
