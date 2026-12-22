import { tomadas, type Tomada } from "./linha";
import { addDays, dayKey, fmtDay, isNoTime, type Crisis, type Dia } from "./api";
import { efficacy, mean, cards } from "./stats";
import { rotulo, LADOS, TIPOS_DOR, SINTOMAS, IRRADIACOES } from "./opcoes";

export const dataLocal = (key: string) => new Date(key + "T00:00:00");
export const curta = (key: string) => fmtDay(key).slice(0, 5);
export const decimal = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
export const pct = (n: number, total: number) => total ? Math.round(100*n/total) + "%" : "—";
export const diaRemedio = (c: Crisis) => c.med_at ? dayKey(new Date(c.med_at)) : c.day;
export const opcoesPeriodo = ["30 dias", "90 dias", "6 meses", "1 ano"];
export function intervalo(fim: Date, periodo: number) {
  const ate = dataLocal(dayKey(fim));
  const inicio = addDays(ate, 1);
  if (periodo < 2) inicio.setDate(inicio.getDate() - (periodo === 0 ? 30 : 90));
  else {
    const n = inicio.getDate();
    inicio.setDate(1);
    inicio.setMonth(inicio.getMonth() - (periodo === 2 ? 6 : 12));
    inicio.setDate(Math.min(n, new Date(inicio.getFullYear(), inicio.getMonth()+1, 0).getDate()));
  }
  return entreDatas(inicio,ate);
}

export function entreDatas(inicio:Date, ate:Date) {
  const dias = Math.round((+addDays(ate,1) - +inicio)/86400000);
  return { inicio, ate, dias, anterior: addDays(inicio,-dias) };
}

type Trecho = [number, number];
function minutos(trechos: Trecho[]) {
  let fim = 0, total = 0;
  for (const [a,b] of trechos.sort((a,b) => a[0]-b[0])) {
    total += Math.max(0,b-Math.max(a,fim));
    fim = Math.max(fim,b);
  }
  return total/60000;
}

export function continua(c: Crisis, key: string, agora: Date) {
  if (c.day >= key || isNoTime(new Date(c.at))) return false;
  const inicio = Date.parse(c.at);
  const fim = c.duration_min != null ? inicio + c.duration_min * 60000 :
    +agora-inicio <= 86400000 ? +agora : inicio;
  return fim > +dataLocal(key) && inicio < +addDays(dataLocal(key),1) && key <= dayKey(agora);
}

function media(xs: (number | null | undefined)[]) {
  return mean(xs.filter((v): v is number => v != null));
}
function dia(key: string, check?: Dia) {
  return { key, check, inicios: [] as Crisis[], dor: [] as Crisis[], meds: [] as Tomada[],
    trechos: [] as Trecho[], min: 0, semHoraMin: 0, intensidade: null as number | null,
    sono: null as number | null, estresse: null as number | null,
    habits: [] as string[], foods: [] as string[], revisado: false };
}
export type DiaResumo = ReturnType<typeof dia>;
export function diario(crises: Crisis[], checks: Dia[], inicio: Date, n: number, agora: Date) {
  const porDia = new Map(checks.map(d => [d.day, d]));
  const dias = Array.from({length:n}, (_,i) => {
    const k = dayKey(addDays(inicio,i));
    return dia(k,porDia.get(k));
  });
  const mapa = new Map(dias.map(d => [d.key,d]));
  for (const c of crises) {
    const d = mapa.get(c.day);
    for(const dose of tomadas(c)) mapa.get(diaRemedio(dose))?.meds.push(dose);
    d?.inicios.push(c);
    d?.dor.push(c);
    const ini = new Date(c.at);
    // Sem hora real, atribuir a duração ao registro sem inventar uma virada de dia.
    if (isNoTime(ini)) {
      if (d) d.semHoraMin += c.duration_min ?? 0;
      continue;
    }
    const fim = c.duration_min == null ? +ini : Math.min(+agora,+ini + c.duration_min*60000);
    // Dias civis locais, intervalo fechado no início e aberto no fim.
    const limite = c.duration_min == null && +agora - +ini <= 86400000 ? +agora : fim;
    for (let data = dataLocal(c.day); +data < limite; data = addDays(data,1)) {
      const item = mapa.get(dayKey(data));
      if (!item) continue;
      if (continua(c,item.key,agora)) item.dor.push(c);
      const a = Math.max(+ini,+data), b = Math.min(fim,+addDays(data,1));
      if (b > a) item.trechos.push([a,b]);
    }
  }
  for (const d of dias) {
    d.min = minutos(d.trechos) + d.semHoraMin;
    const intensidades = d.dor.flatMap(c => c.intensity == null ? [] : [c.intensity]);
    if (intensidades.length) d.intensidade = Math.max(...intensidades);
    const registros = [...d.inicios, ...(d.check ? [d.check] : [])];
    d.sono = d.check?.sleep_hours ?? media(d.inicios.map(c => c.sleep_hours));
    d.estresse = d.check?.stress ?? media(d.inicios.map(c => c.stress));
    for (const k of ["habits","foods"] as const) d[k] = [...new Set(registros.flatMap(r => r[k].map(id=>k==="foods"&&id==="outro"&&r.foods_other?.trim()?"Outro · "+r.foods_other.trim():id)))];
    d.revisado = d.inicios.some(c => c.triggers_reviewed === 1 && !c.habits.length && !c.foods.length);
  }
  return dias;
}

export function resumo(dias: DiaResumo[]) {
  const list = dias.flatMap(d => d.inicios).sort((a, b) => a.at.localeCompare(b.at));
  const dor = dias.filter(d => d.dor.length);
  const sem = dias.filter(d => !d.dor.length && d.check);
  const meds = dias.flatMap(d => d.meds);
  const preenchidos = dor.length + sem.length;
  const duracoes = list.filter(c => c.duration_min != null);
  const minutos = dor.some(d => d.dor.some(c => c.duration_min != null)) ?
    Math.round(dor.reduce((n,d) => n+d.min,0)) : null;
  return { dias, list, dor, sem, meds, preenchidos, minutos, duracoes,
    ...cards(list), daysWithCrisis: dor.length, daysWithMedication: dias.filter(d => d.meds.length).length,
    avgSleep: media(dias.map(d => d.sono)), avgStress: media(dias.map(d => d.estresse)),
    fortes: dor.filter(d => (d.intensidade ?? 0) >= 7).length,
    parcial: dor.some(d => d.dor.some(c => c.duration_min == null)) };
}
export type Periodo = ReturnType<typeof resumo>;
export function gruposRemedio(meds: Crisis[]) {
  const grupos = new Map<string,Crisis[]>();
  const normal = (s: string) => s.trim().toLocaleLowerCase("pt-BR").replace(/\s+/g," ");
  for (const c of meds) {
    const k = JSON.stringify([normal(c.medication ?? ""),normal(c.med_dose ?? "").replace(/\s/g,"")]);
    const lista = grupos.get(k) ?? [];
    lista.push(c); grupos.set(k,lista);
  }
  return [...grupos].map(([key,lista]) => ({
    registros: lista, key, nome: lista[0].medication?.trim() || "Nome não informado", dose: lista[0].med_dose?.trim(),
    dias: new Set(lista.map(diaRemedio)).size, notas: lista.filter(c=>c.med_relief_score!=null).length,
    quantidades: lista.filter(c=>c.med_qty!=null).length, qtd: lista.reduce((n,c)=>n+(c.med_qty??0),0),
    respostas: lista.filter(c=>c.med_relief_score==null && c.med_relief_kind).map(c=>c.med_relief_kind),
    ...efficacy(lista)
  })).sort((a,b) => b.dias-a.dias);
}

export function comparar(p: Periodo, campo: "habits"|"foods") {
  const respondeu = (d: DiaResumo) => d[campo].length > 0 || d.revisado;
  const com = p.dor.filter(respondeu), sem = p.sem.filter(respondeu);
  const ids = new Set([...com,...sem].flatMap(d=>d[campo]));
  const linhas = [...ids].map(id => {
    const marcado = (d: DiaResumo) => d[campo].includes(id);
    const a = com.filter(marcado).length, b = sem.filter(marcado).length;
    const notas = (selecionado:boolean) => com.filter(d=>marcado(d)===selecionado).flatMap(d=>{
      const valor=media(d.inicios.filter(c=>c.intensity_approx!==1).map(c=>c.intensity));
      return valor==null?[]:[valor];
    });
    const sim=notas(true), nao=notas(false);
    const intensidade=sim.length>=3&&nao.length>=3?{sim:mean(sim)!,nao:mean(nao)!,n:sim.length,m:nao.length}:null;
    return { id, a, b, intensidade, diferenca: com.length && sem.length ? a/com.length-b/sem.length : 0 };
  }).sort((a,b)=>b.a-a.a || b.b-a.b);
  return {com:com.length,sem:sem.length,linhas};
}
export function sonoEstresse(dias: DiaResumo[], key: "sono"|"estresse") {
  const vals = dias.map(d=>d[key]).filter((n): n is number=>n!=null);
  return {n:vals.length,media:mean(vals),marcados:vals.filter(n=>key==="sono"?n<6:n>=7).length};
}

export function combinacoes(list: Crisis[]) {
  const pares = new Map<string,number>();
  for (const c of list) {
    const itens = [
      ...c.sides.map(id=>rotulo(LADOS,id)), ...c.pain_types.filter(id=>id!=="outro").map(id=>rotulo(TIPOS_DOR,id)),
      ...c.symptoms.map(id=>rotulo(SINTOMAS,id)), ...c.irradiation.filter(id=>id!=="outro").map(id=>"Dor até "+rotulo(IRRADIACOES,id))
    ].sort();
    itens.forEach((a,i)=>itens.slice(i+1).forEach(b=>{
      const nome=a+" + "+b;
      pares.set(nome,(pares.get(nome)??0)+1);
    }));
  }
  return [...pares].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]).slice(0,4);
}
