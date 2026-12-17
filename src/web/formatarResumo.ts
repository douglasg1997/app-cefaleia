import { fmtDay, fmtDuration, plural } from "./api";
import { decimal, curta, type Periodo } from "./insights";
export function faixa(p:Periodo) {
  const a=p.dias[0].key,b=p.dias[p.dias.length-1].key;
  const data=a.slice(0,4)===b.slice(0,4)&&b.slice(0,4)===String(new Date().getFullYear())?curta:fmtDay;
  return a===b?data(a):data(a)+" a "+data(b);
}
export const tempo = (min:number|null)=>min==null?"—":fmtDuration(Math.round(min));
export const nota = (n:number|null)=>n==null?"—":decimal(n)+"/10";
export const diasTexto = (n:number)=>plural(n,"dia","dias");
