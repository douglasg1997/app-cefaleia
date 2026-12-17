// node tests/backup.mjs
import assert from "node:assert/strict";
import { createServer } from "vite";
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}});
try {
  const {lerBackup,combinar}=await vite.ssrLoadModule("/src/web/backup.ts");
  const day="2026-12-10";
  const check={day,habits:["tela"],foods:["cafe"],foods_other:null,stress:7,sleep_hours:6.5};
  const crise={...check,id:1,at:day+"T12:00:00Z",intensity:8,side:"esquerdo",pain_type:"pressao",symptoms:["aura"],irradiation:[],notes:"Texto"};
  const perfil={email:"Neste aparelho",name:"Ana",sex:null,height_cm:null,weight_kg:null};
  const base={formato:"app-cefaleia",versao:1,criado:new Date().toISOString(),demonstracao:false,
    diario:{perfil,dias:[check],crises:[crise]},preferencias:{tema:"noite",animacoes:false,ultimoRemedio:null}};
  const ler=obj=>lerBackup(JSON.stringify(obj),false);
  const {diario}=ler(base);
  assert.deepEqual(diario.crises[0].sides,["esquerdo"]);
  assert.deepEqual(diario.crises[0].pain_types,["pressao"]);
  assert.deepEqual(combinar(diario,diario),{crises:[],dias:[],repetidos:2,conflitos:0});
  const {contarImpacto}=await vite.ssrLoadModule("/src/web/impacto.ts");
  const {crisesParaCsv}=await vite.ssrLoadModule("/src/web/csv.ts");
  const comImpacto=campos=>ler({...base,diario:{...base.diario,crises:[{...crise,...campos}]}}).diario.crises[0];
  const alta=comImpacto({impact:3,impact_areas:["trabalho","repouso","falta"],lost_min:90});
  const media=comImpacto({impact:2,impact_areas:["trabalho"],lost_min:45});
  assert.equal(diario.crises[0].impact,null);
  assert.equal(contarImpacto([crise]).respostas,0);
  assert.equal(contarImpacto([media]).faltas,0);
  assert.equal(contarImpacto([comImpacto({impact:0})]).minutos,null);
  assert.equal(contarImpacto([comImpacto({impact:2,lost_min:0})]).minutos,0);
  assert.deepEqual(contarImpacto([alta,media,crise,{...alta,id:3}]),{dias:1,faltas:1,repouso:2,tempos:3,minutos:225,respostas:3});
  assert.match(crisesParaCsv([alta],()=>""),/Alto.*Faltei ao trabalho.*90/);
  for(const erro of [{impact:4},{impact:1,lost_min:5},{impact:2,lost_min:4321},{impact:2,impact_areas:["inexistente"]}]) assert.throws(()=>comImpacto(erro));
  const outro={...crise,id:2};
  assert.equal(combinar(diario,{perfil,dias:[],crises:[outro]}).repetidos,1);
  const nova={...outro,notes:"Segundo registro"};
  const resultado=combinar(diario,{perfil,crises:[{...crise,notes:"Alterado"},nova],dias:[{...check,stress:1}]});
  assert.equal(resultado.conflitos,2);
  assert.deepEqual(resultado.crises,[nova]);
  assert.equal(diario.crises[0].notes,"Texto");
  assert.equal(diario.dias[0].stress,7);
  assert.throws(()=>lerBackup("dia;hora",false));
  for(const erro of [{versao:3},{formato:"outro"},{demonstracao:true},{preferencias:{}},{diario:null}]) {
    assert.throws(()=>ler({...base,...erro}));
  }
  for(const erro of [{day:"2025-02-29"},{id:0},{intensity:11},{notes:{}},{foods:["__proto__"]},{symptoms:null}]) {
    assert.throws(()=>ler({...base,diario:{...base.diario,crises:[{...crise,...erro}]}}));
  }
  assert.throws(()=>ler({...base,diario:{...base.diario,crises:[crise,crise]}}));
  assert.throws(()=>ler({...base,diario:{...base.diario,dias:[check,check]}}));
  console.log("Backup, compatibilidade, validação e conflitos OK");
} finally {await vite.close()}
