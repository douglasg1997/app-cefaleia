export type Dose = {
  medication:string; med_dose:string|null; med_qty:number|null; med_at:string|null;
  med_relief_kind:"sim"|"nao"|"parcial"|null; med_relief_score:number|null; effects:string;
};
export type Leitura={at:string;value:number;approx:boolean};
export type Linha={ doses?:Dose[]; effects?:string; pain?:Leitura[] };
export type Plano={kind:string;name:string;dose:string;frequency:string;start:string;end:string};
export type Nutricao={
  water?:number; gap?:string; caffeine?:number; drinks?:string[];
  times?:Record<string,string>; adherence?:string;
};
export const intervalos=["Até 3 h","Mais de 3 até 5 h","Mais de 5 até 8 h","Mais de 8 h","Não sei"];
export const bebidas=["Café","Energético","Chá","Refrigerante","Outra"];
export const adesao=["Sim","Parcialmente","Não"];
export const tratamentos=["Medicamento preventivo","Suplementação","Fisioterapia","Nutrição","Procedimento","Mudança de hábitos","Outro"];
export const turnos=["Manhã","Tarde","Noite"];

const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const str=(x:unknown,n=200):x is string=>typeof x==="string"&&x.length<=n;
const num=(x:unknown,min:number,max:number)=>typeof x==="number"&&Number.isInteger(x)&&x>=min&&x<=max;
const data=(x:unknown):x is string=>str(x)&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const iso=(x:unknown)=>str(x)&&/^\d{4}-\d\d-\d\dT/.test(x)&&Number.isFinite(Date.parse(x));
const opcao=(v:unknown,lista:string[])=>str(v)&&lista.includes(v);
export function planosValidos(v:unknown):v is Plano[] {
  return Array.isArray(v)&&v.every(p=>obj(p)&&opcao(p.kind,tratamentos)&&str(p.name)&&!!p.name.trim()&&str(p.dose)&&str(p.frequency)&&data(p.start)&&(p.end===""||data(p.end)&&p.end>=p.start));
}
export function nutricaoValida(v:unknown):v is Nutricao {
  return obj(v)&&(v.water===undefined||num(v.water,0,20000))&&(v.gap===undefined||opcao(v.gap,intervalos))
    &&(v.caffeine===undefined||num(v.caffeine,0,4))&&(v.adherence===undefined||opcao(v.adherence,adesao))
    &&(v.drinks===undefined||Array.isArray(v.drinks)&&v.drinks.every(d=>opcao(d,bebidas)))
    &&(v.times===undefined||obj(v.times)&&Object.entries(v.times).every(([k,t])=>/^[a-z0-9_]{1,60}$/.test(k)&&!(k in Object.prototype)&&str(t)&&(turnos.includes(t)||/^([01]\d|2[0-3]):[0-5]\d$/.test(t))));
}
export function linhaValida(v:unknown):v is Linha {
  return obj(v)&&(v.effects===undefined||str(v.effects,500))
    &&(v.pain===undefined||Array.isArray(v.pain)&&v.pain.every(p=>obj(p)&&iso(p.at)&&num(p.value,0,10)&&typeof p.approx==="boolean"))
    &&(v.doses===undefined||Array.isArray(v.doses)&&v.doses.every(d=>obj(d)&&str(d.medication)&&!!d.medication.trim()&&str(d.effects,500)
      &&(d.med_at===null||iso(d.med_at))&&(d.med_qty===null||num(d.med_qty,1,20))&&(d.med_dose===null||str(d.med_dose,40))
      &&(d.med_relief_score===null||num(d.med_relief_score,0,10))&&(d.med_relief_kind===null||d.med_relief_score===null&&opcao(d.med_relief_kind,["sim","parcial","nao"]))));
}
