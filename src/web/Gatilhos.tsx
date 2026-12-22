import { IconeOpcao } from "./ilustracoes/IconeOpcao";
import { CardAnalise } from "./CardAnalise";
import { IconLua, IconPrato, IconPulso, IconAjustes } from "./Icons";
import { comparar, decimal, pct, sonoEstresse, type Periodo } from "./insights";
import { ALIMENTOS, HABITOS, rotulo } from "./opcoes";

function Linha({titulo,a,b}:{titulo:string;a:string;b:string}) {
  return <div className="ins-tres"><span>{titulo}</span><b>{a}</b><b>{b}</b></div>;
}
function Comparacao({titulo,a,b,com,sem,id}:{titulo:string;id?:string;a:number;b:number;com:number;sem:number}) {
  return <div className="analise-dupla">
    <b className="rotina-item">{id&&<span><IconeOpcao id={id}/></span>}{titulo}</b>
    {[[a,com],[b,sem]].map(([n,total],i)=><div key={i}>
      <span>{i?"Sem crise":"Com dor"}</span>
      <div className="meter" aria-hidden="true"><i style={{width:total?100*n/total+"%":"0"}}/></div>
      <span>{total?n+"/"+total:""} <b>{pct(n,total)}</b></span>
    </div>)}
  </div>;
}
function categoria(id:string) {
  if(["clima","cheiro","barulho","luz","tela"].includes(id)) return "Ambiente";
  if(["alcool","jejum","pouca_agua","excesso_cafe"].includes(id)) return "Alimentação";
  return "Corpo e rotina";
}
function Itens({p,campo,agua=false}:{p:Periodo;campo:"habits"|"foods";agua?:boolean}) {
  const {linhas:todas,com,sem}=comparar(p,campo);
  const linhas=todas.filter(l=>(l.id==="pouca_agua")===agua);
  const comida=campo==="foods";
  const nome=(id:string)=>rotulo(comida?ALIMENTOS:HABITOS,id);
  const grupos=[...new Set(linhas.map(l=>comida?"":categoria(l.id)))];
  const maior=[...linhas].sort((a,b)=>b.diferenca-a.diferenca)[0];
  return <div className="subgrupo">
    {linhas.length===0?<p className="muted">Nenhum item marcado neste período.</p>:<>
      {grupos.map(g=><div key={g} className="ins-grupo">
        {g&&!agua&&<b>{g}</b>}
        {linhas.filter(l=>comida||categoria(l.id)===g).map(l=><Comparacao key={l.id} id={l.id} titulo={nome(l.id)} a={l.a} b={l.b} com={com} sem={sem}/>)}
      </div>)}
      {linhas.some(l=>l.intensidade)&&<details>
        <summary>Intensidade nos dias com dor</summary>
        <p className="muted small">Média das notas diárias quando o item foi marcado ou ficou desmarcado. Pelo menos três dias por grupo.</p>
        <Linha titulo="Item" a="Marcado" b="Desmarcado"/>
        {linhas.map(({id,intensidade:v})=>v&&<Linha key={id} titulo={nome(id)} a={decimal(v.sim)+" ("+v.n+")"} b={decimal(v.nao)+" ("+v.m+")"}/>)}
      </details>}
      <p className="muted small">{com<5||sem<5?"Poucos dias com informações nos dois grupos.":maior.diferenca>0&&maior.a>=3?nome(maior.id)+" apareceu em "+pct(maior.a,com)+" dos dias com dor e em "+pct(maior.b,sem)+" dos dias sem crise com essa lista preenchida.":"Considere apenas os dias com esta lista preenchida."}</p>
    </>}
  </div>;
}

export function Gatilhos({p}:{p:Periodo}) {
  const medidas=(key:"sono"|"estresse")=>{
    const a=sonoEstresse(p.dor,key),b=sonoEstresse(p.sem,key);
    const sono=key==="sono";
    const titulo=sono?"Sono médio":"Estresse médio";
    return <div className="subgrupo"><h4>{titulo}</h4>
      <div className="sobre-par">
        {[a,b].map((d,i)=><div key={i}>
          <strong>{d.media==null?"—":<>{decimal(d.media)}<small>{sono?" h":"/10"}</small></>}</strong>
          {i?"Sem crise":"Com dor"} · {d.n} {d.n===1?"dia":"dias"}
        </div>)}
      </div>
      <Comparacao titulo={sono?"Menos de 6 h de sono":"Estresse de 7 a 10"} a={a.marcados} b={b.marcados} com={a.n} sem={b.n}/>
    </div>;
  };
  return <CardAnalise titulo="Rotina e possíveis gatilhos" icone={<IconAjustes/>}>
    <p className="aviso">Isto mostra o que você marcou, não o que causa a crise.</p>
    <div className="rotina-lista">
      <details open><summary><IconPulso/>Ambiente e hábitos</summary><Itens p={p} campo="habits"/></details>
      <details><summary><IconLua/>Sono e estresse</summary>
        <div className="graficos-duplos">{medidas("sono")}{medidas("estresse")}</div>
        <p className="muted small">Cada dia conta uma vez. O traço indica falta de dados.</p>
      </details>
      <details><summary><IconPrato/>Alimentação</summary>
        <p className="muted small">Alimentação anotada em {p.dias.filter(d=>d.foods.length).length} dias e em {p.list.filter(c=>c.foods.length).length} de {p.total} crises.</p>
        <Itens p={p} campo="foods"/>
      </details>
      <details><summary><IconeOpcao id="pouca_agua"/>Hidratação</summary>
        <p className="muted small">Frequência de “Pouca água” nos dias com hábitos informados.</p>
        <Itens p={p} campo="habits" agua/>
      </details>
    </div>
    <p className="muted small">Cada lista considera dias com itens marcados ou com “Nenhum hábito ou alimento fora do normal”. Álcool, vinho e cerveja podem se sobrepor.</p>
  </CardAnalise>;
}
