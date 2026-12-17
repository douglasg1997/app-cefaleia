// node tests/insights.mjs
import assert from "node:assert/strict";
import { createServer } from "vite";

process.env.TZ = "America/Sao_Paulo";
const vite = await createServer({ configFile:false,server:{ middlewareMode:true,hmr:false,watch:null },optimizeDeps:{noDiscovery:true} });
try {
  const { entreDatas, dataLocal, diario, resumo, intervalo, gruposRemedio, comparar, combinacoes } =
    await vite.ssrLoadModule("/src/web/insights.ts");
  const { novaCrise } = await vite.ssrLoadModule("/src/web/api.ts");
  const hoje = new Date("2026-12-17T19:00:00");
  const a = "2026-12-13", b = "2026-12-14";
  const crise = {
    ...novaCrise(a,a+"T22:00:00-03:00"), duration_min:600, medication:"Dipirona",
    med_at:b+"T00:15:00-03:00", med_dose:"500 mg", med_relief_score:8,
    intensity:7, pain_types:["pressao","pulsatil"], habits:["tela"], sleep_hours:6
  };
  const check = {day:b,stress:8,sleep_hours:null,habits:[],foods:["cafe"]};
  const calcular = (cs,ds=[],ini=a,n=3)=>resumo(diario(cs,ds,dataLocal(ini),n,hoje));
  const p = calcular([crise],[check]);
  assert.deepEqual([p.total,p.dor.length,p.sem.length,p.preenchidos,p.minutos,p.fortes],[1,2,0,2,600,2]);
  assert.deepEqual(p.dias.map(d=>[d.min,d.meds.length]),[[120,0],[480,1],[0,0]]);
  const depois = calcular([crise],[],b,1);
  assert.deepEqual([depois.total,depois.dor.length,depois.minutos,depois.daysWithMedication],[0,1,480,1]);
  assert.equal(calcular([crise],[],a,1).minutos,120);
  assert.equal(calcular([{...crise,duration_min:120}],[check]).sem.length,1);
  const segunda = {...crise,at:a+"T23:00:00-03:00",duration_min:120,sleep_hours:8,
    med_dose:"500mg",medication:" dipirona ",med_relief_score:null,med_relief_kind:"sim",intensity:3,intensity_approx:1};
  const r = calcular([crise,segunda],[{...check,day:"2026-12-15"}]);
  assert.deepEqual([r.total,r.dor.length,r.minutos,r.avgIntensity,r.daysWithMedication,r.avgSleep],[2,2,600,7,1,7]);
  assert.equal(combinacoes(r.list)[0][1],2);
  assert.equal(comparar(r,"habits").linhas[0].a,1);
  assert.equal(comparar(r,"habits").sem,0);
  assert.equal(comparar(r,"foods").sem,1);
  const [g] = gruposRemedio(r.meds);
  assert.deepEqual([g.dias,g.total,g.media,g.notas,g.respostas.length],[1,2,8,1,1]);
  assert.equal(gruposRemedio([crise,{...segunda,med_dose:"1 g"}]).length,2);
  assert.equal(calcular([novaCrise(a)]).minutos,null);
  assert.equal(calcular([{...novaCrise(a),duration_min:850}]).dor.length,1);
  assert.equal(calcular([{...crise,duration_min:null}]).dor.length,1);
  assert.equal(calcular([{...crise,duration_min:null}],[],a,3).parcial,true);
  assert.equal(calcular([]).preenchidos,0);
  assert.equal(calcular([],[check]).sem.length,1);
  assert.deepEqual([0,1,2,3].map(i=>intervalo(hoje,i).dias),[30,90,183,365]);
  assert.equal(intervalo(dataLocal("2024-03-01"),3).dias,366);
  assert.equal(entreDatas(dataLocal(a),dataLocal(a)).dias,1);
  const personalizada=entreDatas(dataLocal(a),dataLocal(b));
  assert.equal(personalizada.dias,2);
  assert.equal(+personalizada.anterior,+dataLocal("2026-12-11"));
  assert.equal(entreDatas(dataLocal("2024-02-28"),dataLocal("2024-03-01")).dias,3);
  console.log("Insights OK");
} finally {
  await vite.close();
}
