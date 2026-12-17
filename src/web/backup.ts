import { linhaValida, planosValidos, nutricaoValida } from "../acompanhamento";
import { AREAS } from "./opcoes";
import { novaCrise, type Profile, type Crisis, type Dia } from "./api";
import { normalizarRegioes } from "../regioes";
import type { Tema } from "./theme";
import type { UltimoRemedio } from "./remedio";

export type Diario = {perfil:Profile; crises:Crisis[]; dias:Dia[]};
export type Preferencias = {tema:Tema; animacoes:boolean; ultimoRemedio:UltimoRemedio|null};
export type Backup = {
  formato:"app-cefaleia"; versao:1|2; criado:string; demonstracao:boolean;
  diario:Diario; preferencias:Preferencias;
};

function exigir(ok:unknown): asserts ok {
  if(!ok) throw new Error("Arquivo incompleto ou inválido. Escolha um backup JSON do Diário de Enxaqueca.");
}
function objeto(v:unknown): asserts v is Record<string,unknown> {
  exigir(v && typeof v==="object" && !Array.isArray(v));
}
function texto(v:unknown) {
  exigir(typeof v==="string");
  return v;
}
const opcional=(v:unknown)=>v==null?null:texto(v);
function numero(v:unknown,min:number,max:number,inteiro=true) {
  if(v==null) return null;
  exigir(typeof v==="number" && v>=min && v<=max && (!inteiro||Number.isInteger(v)));
  return v;
}
function data(v:unknown) {
  const s=texto(v);
  exigir(/^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s);
  return s;
}
function instante(v:unknown) {
  const s=texto(v);
  exigir(/^\d{4}-\d\d-\d\dT/.test(s)&&Number.isFinite(Date.parse(s)));
  return s;
}
function lista(v:unknown) {
  exigir(Array.isArray(v));
  const ids=v.map(texto);
  exigir(ids.every(id=>id.length>0 && !(id in Object.prototype)));
  return [...new Set(ids)];
}
function dia(v:unknown):Dia {
  objeto(v);
  exigir(v.nutrition===undefined||nutricaoValida(v.nutrition));
  return {nutrition:v.nutrition,day:data(v.day),sleep_hours:numero(v.sleep_hours,0,24,false),stress:numero(v.stress,0,10),
    habits:lista(v.habits),foods:lista(v.foods),foods_other:opcional(v.foods_other)};
}
function crise(v:unknown):Crisis {
  objeto(v);
  const rotina=dia(v);
  exigir(v.tracking===undefined||linhaValida(v.tracking));
  const impact=numero(v.impact,0,3), lost_min=numero(v.lost_min,0,4320);
  const impact_areas=lista(v.impact_areas??[]);
  exigir(impact_areas.every(id=>AREAS.some(a=>a.id===id)));
  exigir((impact??0)>=2 || (!impact_areas.length && lost_min==null));
  const id=numero(v.id,1,Number.MAX_SAFE_INTEGER-1);
  exigir(id);
  const sides=normalizarRegioes(lista(v.sides??(v.side?[v.side]:[])));
  const tipos=lista(v.pain_types??(v.pain_type?[v.pain_type]:[]));
  const alivio=v.med_relief_kind??v.med_relief??null;
  exigir(alivio===null||alivio==="sim"||alivio==="parcial"||alivio==="nao");
  return {
    ...novaCrise(rotina.day,instante(v.at)),...rotina,tracking:v.tracking,id,impact,impact_areas,lost_min,
    sides,side:sides[0]??null,pain_types:tipos,pain_type:tipos[0]??null,
    pain_type_other:opcional(v.pain_type_other),irradiation_other:opcional(v.irradiation_other),
    irradiation:lista(v.irradiation),symptoms:lista(v.symptoms),period:opcional(v.period),
    intensity:numero(v.intensity,0,10),intensity_approx:numero(v.intensity_approx,0,1),
    duration_min:numero(v.duration_min,0,4320),triggers_reviewed:numero(v.triggers_reviewed,0,1),
    medication:opcional(v.medication),med_dose:opcional(v.med_dose),med_qty:numero(v.med_qty,1,20),
    med_at:v.med_at==null?null:instante(v.med_at),med_relief_score:numero(v.med_relief_score,0,10),
    med_relief_kind:alivio,notes:opcional(v.notes)
  };
}

export function validarDiario(v:unknown):Diario {
  objeto(v);
  const p=v.perfil;
  objeto(p);
  exigir(p.sex==null||["M","F","O"].includes(texto(p.sex)));
  exigir(p.plans===undefined||planosValidos(p.plans));
  const perfil={plans:p.plans,name:texto(p.name),email:texto(p.email),sex:opcional(p.sex),
    height_cm:numero(p.height_cm,50,260,false),weight_kg:numero(p.weight_kg,10,400,false)};
  exigir(Array.isArray(v.crises)&&Array.isArray(v.dias));
  const crises=v.crises.map(crise),dias=v.dias.map(dia);
  exigir(new Set(crises.map(c=>c.id)).size===crises.length);
  exigir(new Set(dias.map(d=>d.day)).size===dias.length);
  return {perfil,crises,dias};
}

export function lerBackup(json:string,demo:boolean):Backup {
  let v:unknown;
  try { v=JSON.parse(json.replace(/^\uFEFF/,"")); }
  catch { throw new Error("Não foi possível ler o JSON. Use o arquivo de backup, não a planilha CSV."); }
  objeto(v);
  exigir(v.formato==="app-cefaleia" && typeof v.demonstracao==="boolean");
  if(v.versao!==1&&v.versao!==2) throw new Error("Versão de backup incompatível. Verifique se o app está atualizado.");
  if(v.demonstracao!==demo) throw new Error("A demonstração e o diário pessoal usam backups separados.");
  const pref=v.preferencias;
  objeto(pref);
  const {tema,animacoes,ultimoRemedio:r}=pref;
  exigir((tema==="brisa"||tema==="noite"||tema==="pulso")&&typeof animacoes==="boolean");
  let ultimoRemedio=null;
  if(r!==null) {
    objeto(r);
    ultimoRemedio={medication:texto(r.medication),med_dose:opcional(r.med_dose),med_qty:numero(r.med_qty,1,20)};
  }
  return {formato:"app-cefaleia",versao:v.versao,criado:instante(v.criado),demonstracao:demo,
    diario:validarDiario(v.diario),preferencias:{tema,animacoes,ultimoRemedio}};
}

// IDs são preservados nas transferências. Para registros recriados com outro ID,
// comparar o conteúdo inteiro, pois duas crises sem hora podem ter o mesmo início.
function assinatura(c:Crisis) {
  return JSON.stringify({...crise(c),id:0});
}
export function combinar(atual:Diario, entrada:Diario) {
  const existentes=new Map(atual.crises.map(c=>[c.id,assinatura(c)]));
  const conteudos=new Set(existentes.values());
  const datas=new Map(atual.dias.map(d=>[d.day,JSON.stringify(dia(d))]));
  let conflitos=0, repetidos=0;
  const crises=entrada.crises.filter(c=>{
    const marca=assinatura(c);
    if(conteudos.has(marca)){repetidos++;return false;}
    if(existentes.has(c.id)){conflitos++;return false;}
    return true;
  });
  const dias=entrada.dias.filter(d=>{
    if(!datas.has(d.day)) return true;
    if(datas.get(d.day)===JSON.stringify(dia(d))) repetidos++; else conflitos++;
    return false;
  });
  return {crises,dias,repetidos,conflitos};
}
