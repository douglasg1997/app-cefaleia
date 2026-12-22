import assert from "node:assert/strict";
import { createServer } from "vite";
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
  const load=name=>vite.ssrLoadModule("/src/web/"+name+".ts");
  const {mesclar}=await load("mesclar");
  const {novaCrise}=await load("api");
  const at=(h,m=0)=>new Date(2026,11,22,h,m).toISOString();
  const nota=(h,value)=>({at:at(h),value,approx:false});
  const dose=(h,medication,score=null)=>({medication,med_dose:null,med_qty:1,med_at:at(h),med_relief_kind:null,med_relief_score:score,effects:""});
  const valores=c=>c.tracking.pain.map(p=>p.value);

  // Nota registrada depois do rascunho não pode sumir.
  const base={...novaCrise("2026-12-22",at(8)),id:1,intensity:7,intensity_approx:0,tracking:{pain:[nota(8,5),nota(9,7)]}};
  const rasc={...base,intensity:7,tracking:{pain:[nota(8,5),nota(9,6)]}};
  const atual={...base,intensity:9,tracking:{pain:[nota(8,5),nota(9,7),nota(10,9)]}};
  const a=mesclar(atual,{base,c:rasc});
  assert.deepEqual(valores(a),[5,6,9]);assert.equal(a.intensity,9);

  // Rascunho com "Desfazer última nota": remove só aquela nota.
  const d=mesclar(atual,{base,c:{...base,intensity:5,tracking:{pain:[nota(8,5)]}}});
  assert.deepEqual(valores(d),[5,9]);assert.equal(d.intensity,9);

  // Crise sem lista de notas: o rascunho muda a nota, depois chega outra.
  const simples={...novaCrise("2026-12-22",at(8)),id:2,intensity:5,intensity_approx:0};
  const s=mesclar({...simples,intensity:9,tracking:{pain:[nota(8,5),nota(10,9)]}},{base:simples,c:{...simples,intensity:6}});
  assert.deepEqual(valores(s),[6,9]);assert.equal(s.intensity,9);

  // Tomada registrada depois do rascunho fica, junto com a avaliada no rascunho.
  const b2={...base,tracking:{doses:[dose(9,"A")]}};
  const t=mesclar({...b2,tracking:{doses:[dose(9,"A"),dose(11,"C")]}},{base:b2,c:{...b2,tracking:{doses:[dose(9,"A",8),dose(10,"B")]}}});
  assert.deepEqual(t.tracking.doses.map(x=>[x.medication,x.med_relief_score]),[["A",8],["B",null],["C",null]]);

  // Registro novo retomado mantém a hora em que começou.
  const antes=novaCrise("2026-12-22",at(8)), depois=novaCrise("2026-12-22",at(14,5));
  assert.equal(mesclar(depois,{base:antes,c:{...antes,notes:"x"}}).at,at(8));

  console.log("Rascunho: notas, tomadas e hora de início OK");
}finally{await vite.close();}
