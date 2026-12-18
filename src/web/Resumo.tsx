import { SessaoApp } from "./sessao";
import { useContext, useRef } from "react";
import { simulacao,lerLocal,chaveDiario } from "./store";
import { useEffect, useLayoutEffect, useState } from "react";
import { addDays, api, dayKey, fmtDay, type Crisis, type Dia, type Profile } from "./api";
import { IconResumo, IconLocal, IconRemedio, IconLivro, IconCalendario } from "./Icons";
import { dataLocal, diario, entreDatas, intervalo, opcoesPeriodo, resumo } from "./insights";
import { JanelaResumo } from "./JanelaResumo";
import { ResumoCorpo } from "./ResumoCorpo";

const abas = [
  ["Visão geral", IconResumo], ["Padrões", IconLocal],
  ["Remédios", IconRemedio], ["Relatório", IconLivro]
] as const;

type Datas = { de:string; ate:string };
type Filtro = number | Datas;
function janela(filtro:Filtro, agora:Date) {
  return typeof filtro==="number" ? intervalo(agora,filtro) : entreDatas(dataLocal(filtro.de),dataLocal(filtro.ate));
}

async function buscar(de: Date, fim: Date, sinal:AbortSignal) {
  const crises:Crisis[]=[], checks:Dia[]=[];
  // O servidor limita cada consulta a 400 dias. Intervalos consecutivos não se sobrepõem.
  for(let inicio=de;inicio<=fim;inicio=addDays(inicio,400)) {
    sinal.throwIfAborted();
    const ate=new Date(Math.min(+fim,+addDays(inicio,399)));
    const query="?from="+dayKey(inicio)+"&to="+dayKey(ate);
    const [cs,ds]=await Promise.all([api<Crisis[]>("/crises"+query),api<Dia[]>("/dias"+query)]);
    crises.push(...cs);
    checks.push(...ds);
  }
  return {crises,checks};
}

async function carregar(filtro:Filtro,sinal:AbortSignal) {
  const agora = new Date();
  const {ate, anterior, dias} = janela(filtro,agora);
  // Incluir crises anteriores que continuam na janela. O aviso de uso recente é sempre relativo a hoje.
  const de=addDays(anterior,-4);
  const {crises,checks}=await buscar(de,ate,sinal);
  const todos=diario(crises,checks,anterior,2*dias,agora);
  const recente=intervalo(agora,0);
  let ultimos=todos.slice(-30);
  if(+ate!==+recente.ate || todos.length<30) {
    const recentes=await buscar(addDays(recente.inicio,-4),recente.ate,sinal);
    ultimos=diario(recentes.crises,[],recente.inicio,30,agora);
  }
  return {p:resumo(todos.slice(dias)),prev:resumo(todos.slice(0,dias)),diasUlt30:ultimos.filter(d=>d.meds.length).length};
}

function EscolherDatas({filtro,aplicar,fechar}:{filtro:Filtro;aplicar:(d:Datas)=>void;fechar:()=>void}) {
  const hoje=new Date();
  const {inicio,ate:fim}=janela(filtro,hoje);
  const [de,setDe]=useState(dayKey(inicio));
  const [ate,setAte]=useState(dayKey(fim));
  const erro=!de||!ate?"Preencha as duas datas.":de>ate?"O início deve ser anterior ou igual ao fim.":
    ate>dayKey(hoje)?"Escolha datas até hoje.":de.length!==10||ate.length!==10?"Confira o ano das datas.":"";
  const n=erro?0:entreDatas(dataLocal(de),dataLocal(ate)).dias;
  return <JanelaResumo titulo="Escolher período" fechar={fechar}>
    <form className="ins-datas" noValidate onSubmit={e=>{e.preventDefault();if(!erro) aplicar({de,ate})}}>
      <label>Início<input type="date" required max={dayKey(hoje)} value={de} onChange={e=>setDe(e.target.value)}/></label>
      <label>Fim<input type="date" required max={dayKey(hoje)} value={ate} onChange={e=>setAte(e.target.value)}/></label>
      <p aria-live="polite" className={erro?"err":"muted"}>{erro||(n===1?"1 dia · comparação com o dia anterior.":n+" dias · comparação com os "+n+" dias anteriores.")}</p>
      <button className="primary wide" disabled={!!erro}>Aplicar período</button>
    </form>
  </JanelaResumo>;
}

function periodoSimulado():Datas {
  const ate=lerLocal(chaveDiario+".fim")??dayKey(new Date());
  return {de:dayKey(addDays(dataLocal(ate),-59)),ate};
}
export function Resumo() {
  const sessao=useContext(SessaoApp);
  const voltar=useRef(sessao.resumo?.y ?? 0);
  const [perfil, setPerfil] = useState<Profile | null>(null);
  const [periodo, setPeriodo] = useState<Filtro>(()=>sessao.resumo?.periodo ?? (simulacao?periodoSimulado():0));
  const [editando,editar]=useState(false);
  const [aba, mudar] = useState(sessao.resumo?.aba ?? 0);
  const [dados, setDados] = useState<Awaited<ReturnType<typeof carregar>>|null>(null);
  const [err, setErr] = useState("");
  const [tentativa, repetir] = useState(0);
  useEffect(() => { api<Profile>("/profile").then(setPerfil).catch(() => {}); }, []);
  useLayoutEffect(() => {
    const controller=new AbortController();
    setDados(null); setErr("");
    carregar(periodo,controller.signal)
      .then(r=>{if(!controller.signal.aborted) setDados(r)})
      .catch(e=>{if(!controller.signal.aborted) setErr(e.message)});
    return () => controller.abort();
  }, [periodo,tentativa]);

  useLayoutEffect(()=>{
    sessao.resumo={periodo,aba,y:voltar.current};
    if(!dados)return;
    if(voltar.current) window.scrollTo(0,voltar.current);
    voltar.current=0;
    const guardar=()=>{if(sessao.resumo)sessao.resumo.y=window.scrollY};
    window.addEventListener("scroll",guardar);
    return ()=>window.removeEventListener("scroll",guardar);
  },[sessao,periodo,aba,dados]);
  return <div className="ins">
    {simulacao&&<button className="secondary wide" style={{marginBottom:10,minHeight:48}} onClick={()=>setPeriodo(periodoSimulado())}><IconCalendario/>Simulação · 60 dias</button>}
    <div className="periodos" role="group" aria-label="Período">
      {opcoesPeriodo.map((nome,i)=><button key={nome} aria-pressed={periodo===i} onClick={()=>setPeriodo(i)}>{nome}</button>)}
    </div>
    <button className="ins-personalizar" aria-haspopup="dialog" onClick={()=>editar(true)}>
      <IconCalendario/>{typeof periodo==="number"?"Personalizar período":fmtDay(periodo.de)+" a "+fmtDay(periodo.ate)}
    </button>
    {editando&&<EscolherDatas filtro={periodo} fechar={()=>editar(false)} aplicar={d=>{editar(false);setPeriodo(d)}}/>}
    <div className="ins-abas" role="group" aria-label="Seções do resumo">
      {abas.map(([nome,Icon],i)=><button key={nome} aria-pressed={aba===i} onClick={()=>mudar(i)}><Icon/>{nome}</button>)}
    </div>
    {err ? <p role="alert">{err} <button className="secondary" onClick={()=>repetir(tentativa+1)}>Tentar novamente</button></p> :
      dados ? <ResumoCorpo {...dados} aba={aba} perfil={perfil}/> : <p role="status">Carregando…</p>}
  </div>;
}
