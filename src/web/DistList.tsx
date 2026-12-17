import type { ReactNode } from "react";
import type { Opcao } from "./opcoes";
import { rotulo } from "./opcoes";
import { CardAnalise, Frequencia } from "./CardAnalise";

type Props = { title:string; icon:ReactNode; total:number; options:Opcao[]; rows:{id:string;count:number}[] };

export function DistList({title,icon,total,options,rows}:Props) {
  return <CardAnalise titulo={title} icone={icon}>
    {rows.length===0&&<p className="muted">Sem dados no período.</p>}
    {rows.map(r=><Frequencia key={r.id} nome={rotulo(options,r.id)} n={r.count} total={total}/>)}
  </CardAnalise>;
}
