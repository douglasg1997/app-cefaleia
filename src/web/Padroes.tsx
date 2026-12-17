import { IconLocal, IconPulso } from "./Icons";
import { CardAnalise, Frequencia } from "./CardAnalise";
import { plural } from "./api";
import { Rosto } from "./ilustracoes/Rosto";
import { combinacoes, pct, type Periodo } from "./insights";
import { Distribuicoes } from "./Distribuicoes";
import { GraficosPadrao } from "./GraficosPadrao";
import { Gatilhos } from "./Gatilhos";
import { LADOS, rotulo } from "./opcoes";

export function Padroes({p}:{p:Periodo}) {
  const {list}=p;
  const pares=combinacoes(list);
  const contagem: Record<string,number>={};
  for(const c of list) for(const lado of new Set(c.sides.flatMap(s=>s==="ambos"?["esquerdo","direito"]:[s]))) {
    contagem[lado]=(contagem[lado]??0)+1;
  }
  const ids=Object.keys(contagem).sort((a,b)=>contagem[b]-contagem[a]);
  const pesos=Object.fromEntries(ids.map(id=>[id,.25+.75*contagem[id]/contagem[ids[0]]]));
  return <div className="sobre grupos-padroes">
    <CardAnalise icone={<IconLocal/>} titulo="Onde dói?" extra={plural(list.length,"crise","crises")}>
      {!ids.length?<p className="muted">Sem regiões registradas no período.</p>:<>
        <div className="ins-mapa">
          <Rosto lados={ids} pesos={pesos}/>
          <div>{ids.map(id=><div key={id}><span>{rotulo(LADOS,id)}</span><b>{pct(contagem[id],p.total)}</b></div>)}</div>
        </div>
        <p className="muted small">Quanto mais marcada a área, mais vezes ela apareceu. “Ambos os lados” conta para cada lado no mapa.</p>
      </>}
      {!!ids.length&&<details><summary>Ver marcações originais</summary><Distribuicoes list={list} camposVisiveis={["sides"]}/></details>}
      <Distribuicoes list={list} camposVisiveis={["irradiation"]}/>
    </CardAnalise>
    <CardAnalise icone={<IconPulso/>} titulo="Como é a dor?">
      <Distribuicoes list={list} camposVisiveis={["pain_types","symptoms"]}/>
      <div className="subgrupo"><h4>Aparecem juntos</h4>
      {!pares.length&&<p className="muted">Ainda não há combinações repetidas.</p>}
      {pares.map(([nome,n])=><Frequencia key={nome} nome={nome} n={n} total={list.length}/>)}
      </div>
      <p className="muted small">Uma crise pode ter várias marcações. Os percentuais usam todas as crises iniciadas no período.</p>
    </CardAnalise>
    <GraficosPadrao list={list}/>
    <Gatilhos p={p}/>
  </div>;
}
