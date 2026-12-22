import { DIAS_REMEDIO_ALERTA, type Efficacy } from "./stats";
import { plural } from "./api";
import { nota, tempo } from "./formatarResumo";

export function MediasRemedio({e}:{e:Efficacy}) {
  return <>
    <div className="sobre-par">
      {e.media!=null&&<div><strong>{nota(e.media)}</strong>Alívio médio</div>}
      <div><strong>{tempo(e.tempoMedio)}</strong>Tempo até tomar</div>
    </div>
    {e.cedo!=null&&e.tarde!=null&&<div className="sobre-linhas">
      <div>Alívio até 1 h do início<b>{nota(e.cedo)}</b></div>
      <div>Alívio após 1 h<b>{nota(e.tarde)}</b></div>
    </div>}
  </>;
}

export function EficaciaRemedio({e,diasUlt30}:{e:Efficacy;diasUlt30:number}) {
  const faixas=[
    {nome:"Ajudou",n:e.sim,cor:"var(--sem-dor)"},
    {nome:"Em parte",n:e.parcial,cor:"var(--dor-leve)"},
    {nome:"Não ajudou",n:e.nao,cor:"var(--dor-forte)"},
    ...(e.semResposta?[{nome:"Sem resposta",n:e.semResposta,cor:"#c7c7d1"}]:[])
  ];
  return <div className="subgrupo"><h4>Alívio geral<small>{plural(e.total,"registro","registros")}</small></h4>
    {diasUlt30>=DIAS_REMEDIO_ALERTA&&<p className="aviso">Você registrou remédio em {diasUlt30} dos últimos 30 dias. Leve essa informação à consulta.</p>}
    {!e.total?<p className="muted">Nenhum remédio registrado no período.</p>:<>
      <div className="sobre-barra" aria-hidden="true">
        {faixas.filter(f=>f.n).map(f=><i key={f.nome} style={{flex:f.n,background:f.cor}}/>)}
      </div>
      <div className="sobre-faixas">
        {faixas.map(f=><div key={f.nome}><strong>{f.n}</strong><span><i style={{background:f.cor}}/>{f.nome}</span></div>)}
      </div>
      <MediasRemedio e={e}/>
    </>}
  </div>;
}
