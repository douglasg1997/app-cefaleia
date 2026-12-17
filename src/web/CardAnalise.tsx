import type { ReactNode } from "react";
import "./analise.css";

type Props = {icone:ReactNode; titulo:string; extra?:string; children:ReactNode};

export function CardAnalise({icone,titulo,extra,children}:Props) {
  return <article>
    <h4><span>{icone}</span>{titulo}{extra&&<small>{extra}</small>}</h4>
    {children}
  </article>;
}

export function Frequencia({nome,n,total}:{nome:string;n:number;total:number}) {
  const percentual=total?100*n/total:0;
  return <div className="dist">
    <span className="l">{nome}</span>
    <span className="m meter" aria-hidden="true"><i style={{width:percentual+"%"}}/></span>
    <span className="c">{n} de {total} <b>{Math.round(percentual)}%</b></span>
  </div>;
}
