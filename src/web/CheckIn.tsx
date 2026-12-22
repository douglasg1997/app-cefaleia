import { Adesao,Nutrientes,Horarios,limparHorarios } from "./RotinaDia";
import { SessaoApp } from "./sessao";
import { useContext, useEffect, useState } from "react";
import { useDias } from "./useDias";
import { Pergunta } from "./Pergunta";
import { Chip } from "./Chip";
import { ChipsMulti } from "./Chips";
import { Dia, fmtDay } from "./api";
import { IconCheck } from "./Icons";
import { ALIMENTOS, HABITOS } from "./opcoes";
import { Scale } from "./Scale";
import { Titulo } from "./Section";

type Salvar = (day: string, body?: Partial<Omit<Dia, "day">>) => Promise<boolean>;
type Props = {
  dias: Dia[]; hoje: string; ontem: string;
  criseHoje: boolean; criseOntem: boolean;
  salvar: Salvar; onOntemSim: () => void; setFlash: (s: string) => void;
  /** Há outro cartão pedindo atenção: mostra só a pergunta sobre ontem. */
  soOntem?: boolean;
};
const SONO = [4, 5, 6, 7, 8, 9];


function Detalhes({ dia, hoje, onSalvo, salvar }: { dia: Dia; hoje: string; onSalvo: () => void; salvar: Salvar }) {
  const {dias}=useContext(SessaoApp);
  const inicial=dias.get(dia.day)??dia;
  const [n,setN]=useState(inicial.nutrition??{});
  const [sono, setSono] = useState<number | null>(inicial.sleep_hours);
  const [estresse, setEstresse] = useState<number | null>(inicial.stress);
  const [habitos, setHabitos] = useState<string[]>(inicial.habits);
  const [alimentos, setAlimentos] = useState<string[]>(inicial.foods);
  useEffect(()=>{
    const r={...dia,nutrition:n,sleep_hours:sono,stress:estresse,habits:habitos,foods:alimentos};
    if(JSON.stringify(r)!==JSON.stringify({...dia,nutrition:dia.nutrition??{}}))dias.set(dia.day,r);
    else dias.delete(dia.day);
  },[dia,dias,n,sono,estresse,habitos,alimentos]);
  const [erro, setErro] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="checkin-form">
      <Titulo t={`Check-in de ${dia.day === hoje ? "hoje" : fmtDay(dia.day)}`} />
      <Adesao day={dia.day} value={n.adherence} mudar={adherence=>setN({...n,adherence})}/>
      <Titulo t="Sono" apoio="Horas dormidas na noite anterior" />
      <div className="chips">{SONO.map((h) => <Chip key={h} on={sono === h} onClick={() => setSono(sono === h ? null : h)}>{h === 9 ? "9 h ou mais" : `${h} h`}</Chip>)}</div>
      <Titulo t="Estresse" apoio="Nas 24 h do dia, de 0 a 10" />
      <Scale label="Estresse do dia" baixo="sem estresse" alto="muito estresse" value={estresse} onChange={setEstresse} />
      <details><summary>Hábitos e alimentos do dia (opcional)</summary>
        <ChipsMulti icones options={HABITOS} value={habitos} onChange={setHabitos} />
        <ChipsMulti icones options={ALIMENTOS.filter((a) => a.id !== "outro")} value={alimentos} onChange={setAlimentos} />
      </details>
      <Nutrientes n={n} foods={alimentos} mudar={setN}/>
      <Horarios n={n} foods={alimentos} mudar={setN}/>
      {erro && <p className="err" role="alert">Não foi possível salvar. Tente de novo.</p>}
      <button type="button" className="primary" disabled={busy} onClick={async () => {
        setBusy(true);
        const ok = await salvar(dia.day, { nutrition:limparHorarios(n,alimentos),sleep_hours: sono, stress: estresse, habits: habitos, foods: alimentos, foods_other: dia.foods_other });
        setBusy(false); setErro(!ok); if (ok) {dias.delete(dia.day);onSalvo();}
      }}>{busy ? "Salvando..." : "Salvar check-in"}</button>
    </div>
  );
}

/** Check-in diário: "dia sem crise" em um toque, com sono e estresse opcionais. É a base de comparação dos gatilhos. */
export function CheckIn({ dias, hoje, ontem, criseHoje, criseOntem, salvar, onOntemSim, setFlash, soOntem }: Props) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [marcouOntem, setMarcouOntem] = useState(false);
  const diaHoje = dias.find((d) => d.day === hoje), diaOntem = dias.find((d) => d.day === ontem);
  const perguntarOntem = !criseOntem && !diaOntem;
  const marcar = async (day: string, msg: string) => { if (await salvar(day)) { setFlash(msg); return true; } setFlash("Não foi possível salvar o check-in."); return false; };
  const detalhe = aberto ? (aberto === ontem ? diaOntem : diaHoje??vazio(hoje)) : undefined;
  if (soOntem && !perguntarOntem) return null;
  return (
    <details className="card checkin" open={!!detalhe || perguntarOntem || marcouOntem}>
      <summary>Check-in diário</summary>
      {perguntarOntem && (
        <div className="checkin-linha">
          <p><strong>Ontem teve crise?</strong><span className="muted"> {fmtDay(ontem)}</span></p>
          <div className="duo">
            <button type="button" className="secondary" onClick={onOntemSim}>Sim</button>
            <button type="button" className="secondary" onClick={async () => { if (await marcar(ontem, "Ontem: sem crise")) setMarcouOntem(true); }}>Não</button>
          </div>
        </div>
      )}
      {marcouOntem && diaOntem && aberto !== ontem && <p className="checkin-ok"><IconCheck /> Ontem: sem crise, salvo.<button type="button" className="link" onClick={() => setAberto(ontem)}>Adicionar sono e estresse (opcional)</button></p>}
      {!soOntem && criseHoje&&aberto!==hoje&&<button type="button" className="secondary wide" onClick={()=>setAberto(hoje)}>{diaHoje?"Editar check-in":"Registrar rotina de hoje"}</button>}
      {!soOntem && !criseHoje && (diaHoje
        ? <p className="checkin-ok"><IconCheck /> Hoje: sem crise{aberto !== hoje && <button type="button" className="link" onClick={() => setAberto(hoje)}>Registrar rotina e tratamento</button>}</p>
        : <button type="button" className="secondary wide" onClick={() => void marcar(hoje, "Hoje: sem crise")}>Hoje foi sem crise</button>)}
      {detalhe && <Detalhes key={detalhe.day} dia={detalhe} hoje={hoje} salvar={salvar} onSalvo={() => { setAberto(null); setFlash("Check-in salvo"); }} />}
    </details>
  );
}

const vazio=(day:string):Dia=>({day,foods:[],habits:[],foods_other:null,stress:null,sleep_hours:null});
export function CheckInHistorico({ day, hoje, temCrise, setFlash }: {
  day: string; hoje: string; temCrise: boolean; setFlash: (msg: string) => void;
}) {
  const { dias, ok, salvar, remover } = useDias(new Date(), day);
  const sessao=useContext(SessaoApp);
  const [editar, setEditar] = useState(sessao.dias.has(day));
  const [confirmar, setConfirmar] = useState(false);
  const existe=dias.find(d=>d.day===day);
  const dia = existe??vazio(day);
  if (!ok || day>hoje) return null;
  return <section className="card checkin historico-dia">
    <strong>{temCrise ? "Check-in do dia" : existe?"Dia sem crise":"Confirmar dia sem crise"}</strong>
    <button type="button" className="secondary" onClick={()=>{if(editar)sessao.dias.delete(day);setEditar(!editar)}}>{editar ? "Cancelar edição" : existe?"Editar check-in":"Fazer check-in"}</button>
    {editar && <Detalhes key={day} dia={dia} hoje={hoje} salvar={salvar} onSalvo={() => { setEditar(false); setFlash("Check-in salvo"); }}/>}
    {existe&&<button type="button" className="link" onClick={()=>setConfirmar(true)}>Desfazer check-in</button>}
    {confirmar && <Pergunta texto="Apagar o check-in e os detalhes deste dia?" sim="Apagar check-in" nao="Cancelar" perigo
      onNao={() => setConfirmar(false)} onSim={async () => {
        setConfirmar(false);
        const removido=await remover(day);
        if(removido){sessao.dias.delete(day);setEditar(false)}
        setFlash(removido ? "Check-in removido" : "Não foi possível remover o check-in.");
      }}/>}
  </section>;
}
