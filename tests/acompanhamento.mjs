import assert from "node:assert/strict";
import { createServer } from "vite";
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
  const load=name=>vite.ssrLoadModule("/src/web/"+name+".ts");
  const {diario,resumo}=await load("insights");
  const {novaCrise}=await load("api");
  const {novaNota,tomadas}=await load("linha");
  const {uso,compararRotina,antesDepois}=await load("medidas");
  const {validarDiario}=await load("backup");
  const at=(d,h)=>new Date(2026,11,d,h).toISOString();
  const primeiro={...novaCrise("2026-12-02",at(2,22)),id:3,intensity:4,medication:"A",med_at:at(2,23),med_relief_score:3,duration_min:240};
  assert.equal(tomadas(primeiro).length,1);
  const crise={...primeiro,tracking:{doses:[{medication:"B",med_dose:null,med_qty:1,med_at:at(3,1),med_relief_kind:null,med_relief_score:8,effects:"Outro"}]}};
  const alt={...crise,...novaNota(crise,8)};
  const atual=novaNota(alt,2);
  assert.equal(atual.intensity,8);assert.deepEqual(atual.tracking.pain.map(p=>p.value),[4,8,2]);assert.equal(atual.tracking.doses.length,1);
  const check=(day,water)=>({day,foods:[],habits:[],sleep_hours:null,stress:null,foods_other:null,nutrition:{water}});
  const dias=[check("2026-12-01",1500),check("2026-12-02",1000)];
  const todos=diario([crise],dias,new Date(2026,11,1),4,new Date(2026,11,5));
  const p=resumo(todos);
  assert.equal(p.daysWithMedication,2);assert.equal(p.total,1);
  assert.deepEqual(uso(p).map(x=>x[1]),["2","1","1","1h","3/10","8/10"]);
  assert.equal(uso(resumo(todos.slice(2)))[4][1],"—");
  assert.deepEqual(compararRotina(p)[0],["Água","1 L (1)","1,5 L (1)"]);
  const plan={name:"Teste",kind:"Outro",dose:"",frequency:"",start:"2026-12-02",end:""};
  assert.deepEqual(antesDepois(plan,resumo(todos.slice(1)),resumo(todos.slice(0,1))).linhas[1],["Dias com dor","0","1"]);
  const perfil={email:"",name:"",plans:[plan]};
  const entrada={perfil,dias,crises:[crise]};
  assert.deepEqual(validarDiario(entrada).crises[0].tracking,crise.tracking);
  for(const item of [{...crise,tracking:{doses:[{}]}},{...crise,nutrition:{water:-1}},{...crise,tracking:{pain:[{value:12}]}}])
    assert.throws(()=>validarDiario({...entrada,crises:[item]}));
  assert.throws(()=>validarDiario({...entrada,perfil:{...perfil,plans:[{...plan,end:"2026-11-02"}]}}));
  console.log("Tomadas, madrugada, notas, rotina, períodos e validação OK");
} finally {await vite.close()}
