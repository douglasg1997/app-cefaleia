import assert from "node:assert/strict";
import { createServer } from "vite";
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
  const load=name=>vite.ssrLoadModule("/src/web/"+name+".ts");
  const {diasSemCrise,teveDorNoDia,horaAposInicio}=await load("logic");
  const {novaCrise}=await load("api");
  const at=(d,h,m=0)=>new Date(2026,11,d,h,m).toISOString();
  const crise=(d,h,duration_min)=>({...novaCrise("2026-12-"+d,at(d,h)),duration_min});
  const agora=new Date(2026,11,22,14);

  // Crise que terminou hoje não conta como "1 dia sem crise".
  assert.equal(diasSemCrise([crise(21,23,720)],agora),0);
  assert.equal(teveDorNoDia(crise(21,23,720),"2026-12-22",agora),true);
  // Terminou exatamente à meia-noite: o dia seguinte não teve dor.
  assert.equal(diasSemCrise([crise(21,22,120)],agora),1);
  assert.equal(diasSemCrise([crise(19,10,60)],agora),3);

  // Remédio depois da meia-noite em crise antiga.
  assert.equal(horaAposInicio(at(18,23),at(18,1)),at(19,1));
  assert.equal(horaAposInicio(at(18,23),at(18,23,30)),at(18,23,30));

  console.log("Datas: fim da crise e madrugada OK");
}finally{await vite.close();}
