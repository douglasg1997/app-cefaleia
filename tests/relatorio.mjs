import assert from "node:assert/strict";
import {createServer} from "vite";
import {PDFDocument} from "pdf-lib";
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
  const load=f=>vite.ssrLoadModule("/src/web/"+f+".ts");
  const {gerarPDF}=await load("relatorioPDF");
  const {simular}=await load("simulacao");
  const {diario,resumo}=await load("insights");
  const {novaCrise,addDays}=await load("api");
  const hoje=new Date(2026,11,17,14);
  const base={crises:[],dias:[]};
  simular(base,c=>base.crises.push({...novaCrise(c.day),...c,id:base.crises.length+1}),hoje);
  const op={notas:[],perfil:false,crises:false,rotina:false,meds:false};
  for(const n of [1,7,29,30,60,90,365]){
    const dias=diario(base.crises,base.dias,addDays(hoje,1-n*2),n*2,hoje);
    const p=resumo(dias.slice(n)),prev=resumo(dias.slice(0,n));
    for(const formato of ["completa","medico","nutricional"]){
      const doc=await PDFDocument.load(await gerarPDF(p,prev,base.perfil,{...op,formato}));
      assert.equal(doc.getPageCount(),formato==="completa"?2:1);
      for(const page of doc.getPages())assert.deepEqual(page.getSize(),{width:595,height:842});
    }
    if(n===60){
      assert.equal(p.preenchidos,60);
      assert.equal(p.total,17);
      for(const anexo of ["crises","rotina","meds"]){
        const doc=await PDFDocument.load(await gerarPDF(p,prev,base.perfil,{...op,formato:"medico",[anexo]:true}));
        assert(doc.getPageCount()>1);
      }
      p.list[0].notes="á".repeat(1000);
      const doc=await PDFDocument.load(await gerarPDF(p,prev,null,{...op,formato:"completa",notas:[p.list[0].id]}));
      assert.equal(doc.getPageCount(),3);
    }
  }
  console.log("PDF A4, 7 períodos, anexos individuais e notas extensas OK");
}finally{await vite.close()}
