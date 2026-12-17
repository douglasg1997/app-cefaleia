import { PDFDocument,StandardFonts,rgb } from "pdf-lib";
import { plural,fmtDay, type Profile } from "./api";
import { gruposRemedio,comparar,decimal,resumo,type Periodo } from "./insights";
import { contarImpacto } from "./impacto";
import { tempo,nota } from "./formatarResumo";
import { ALIMENTOS,HABITOS,LADOS,SINTOMAS,rotulo,rotulos,tipoDor } from "./opcoes";
import { eventos } from "./linha";
import { antesDepois,compararRotina,uso,textoNutricao } from "./medidas";

export async function gerarPDF(p:Periodo,prev:Periodo,perfil:Profile|null,identificar:boolean,notas:boolean) {
  const doc=await PDFDocument.create();
  const regular=await doc.embedFont(StandardFonts.Helvetica), bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const ink=rgb(.1,.15,.2),green=rgb(.07,.34,.29),grey=rgb(.32,.38,.43),light=rgb(.91,.95,.94);
  const periodo=fmtDay(p.dias[0].key)+" a "+fmtDay(p.dias[p.dias.length-1].key);
  const chars=new Set(regular.getCharacterSet());
  const limpar=(s:string)=>Array.from(s.normalize("NFC")).map(c=>chars.has(c.codePointAt(0)!)?c:" ").join("");
  let pagina=doc.addPage([595,842]),y=0;
  function cabecalho(){
    pagina.drawRectangle({x:0,y:768,width:595,height:74,color:green});
    pagina.drawText("Diário de enxaqueca",{x:36,y:805,font:bold,size:18,color:rgb(.99,.99,.97)});
    pagina.drawText(periodo,{x:36,y:784,font:regular,size:11,color:light});
    pagina.drawText("RELATÓRIO DE CONSULTA",{x:417,y:804,font:bold,size:10,color:light});
    y=744;
  }
  cabecalho();
  function espaco(n:number){if(y-n<44){pagina=doc.addPage([595,842]);cabecalho()}}
  function titulo(s:string){
    espaco(74);y-=9;
    pagina.drawRectangle({x:36,y:y-6,width:523,height:23,color:light});
    pagina.drawText(limpar(s),{x:44,y,font:bold,size:12,color:green});y-=24;
  }
  function linha(s:string,destaque=false){
    const font=destaque?bold:regular;
    let atual="";
    function desenhar(){espaco(15);pagina.drawText(atual,{x:40,y,font,size:10,color:destaque?green:ink});y-=14;atual=""}
    for(const palavra of limpar(s).split(/\s+/)){
      if(atual&&font.widthOfTextAtSize(atual+" "+palavra,10)>512)desenhar();
      if(atual)atual+=" ";
      for(const letra of palavra){if(font.widthOfTextAtSize(atual+letra,10)>512)desenhar();atual+=letra}
    }
    if(atual)desenhar();
    y-=3;
  }
  function tabela(rows:string[][]){
    rows.forEach((row,i)=>{
      espaco(19);
      if(i%2===1)pagina.drawRectangle({x:36,y:y-5,width:523,height:17,color:rgb(.97,.98,.97)});
      row.forEach((s,j)=>pagina.drawText(limpar(s),{x:40+(j?200+(j-1)*320/(row.length-1):0),y,font:i?regular:bold,size:9,color:i?ink:green}));
      y-=17;
    });
  }
  if(identificar&&perfil)linha([perfil.name,perfil.sex,perfil.height_cm&&perfil.height_cm+" cm",perfil.weight_kg&&decimal(perfil.weight_kg)+" kg"].filter(Boolean).join("   /   "),true);
  linha("Dados informados no diário. As associações observadas não comprovam causas nem efeitos de tratamentos. O traço indica informação insuficiente.");
  titulo("Visão geral");
  linha(p.preenchidos+" de "+p.dias.length+" dias preenchidos   /   "+p.sem.length+" sem crise   /   "+(p.dias.length-p.preenchidos)+" sem registro");
  linha(plural(p.dor.length,"dia","dias")+" com dor   /   "+plural(p.total,"crise iniciada","crises iniciadas")+"   /   "+plural(p.daysWithMedication,"dia","dias")+" com medicação",true);
  linha("Intensidade média "+nota(p.avgIntensity)+" ("+plural(p.nIntensidadeExata,"nota","notas")+")   /   Duração média "+tempo(p.avgDurationMin)+" ("+plural(p.duracoes.length,"duração","durações")+")");
  linha("Leves "+p.faixas.leve+"   /   Moderadas "+p.faixas.moderada+"   /   Fortes "+p.faixas.forte+"   /   Dias com dor incluem continuações.");
  const r=contarImpacto(p.list);
  linha(r.respostas?"Impacto em "+r.respostas+" respostas   /   "+r.dias+" dias afetados   /   "+tempo(r.minutos)+" perdidos   /   "+r.repouso+" crises com repouso   /   "+r.faltas+" dias de falta ao trabalho":"Sem respostas sobre impacto.");
  const meses=[...new Set(p.dias.map(d=>d.key.slice(0,7)))];
  tabela([["Mês / ano","Preenchidos","Dias com dor","Crises","Dias com remédio"],...meses.map(m=>{
    const x=resumo(p.dias.filter(d=>d.key.startsWith(m)));
    return [m.slice(5)+"/"+m.slice(0,4),x.preenchidos+"/"+x.dias.length,...[x.dor.length,x.total,x.daysWithMedication].map(v=>x.preenchidos||v?String(v):"—")];
  })]);
  titulo("Medicação de crise");
  tabela([["Indicador","Valor"],...uso(p)]);
  linha("Alívio por tomada com nota numérica, na ordem informada. A data da crise é usada quando não há horário da tomada.");
  for(const g of gruposRemedio(p.meds)) {
    espaco(42);
    linha([g.nome,g.dose].filter(Boolean).join(" · "),true);
    linha([plural(g.dias,"dia","dias"),plural(g.total,"tomada","tomadas"),"Alívio médio "+nota(g.media),"Avaliações "+(g.total-g.semResposta)+"/"+g.total].join("   /   "));
  }
  titulo("Nutrição e rotina");
  tabela([["Indicador","Com dor","Sem crise"],...compararRotina(p)]);
  linha("Médias com número de dias entre parênteses. Quatro ou mais porções contam como quatro. Frações indicam dias marcados sobre dias com resposta.");
  linha("Estresse médio "+nota(p.avgStress));
  for(const campo of ["foods","habits"] as const){
    const {linhas,com,sem}=comparar(p,campo);
    if(linhas.length){
      titulo(campo==="foods"?"Alimentos":"Ambiente e hábitos");
      linha("Dias com o item sobre dias com a lista preenchida, com dor e sem crise, respectivamente.");
      for(const l of linhas)linha(rotulo(campo==="foods"?ALIMENTOS:HABITOS,l.id)+"    ·    Com dor "+(com?l.a+"/"+com:"—")+"    ·    Sem crise "+(sem?l.b+"/"+sem:"—"));
    }
  }
  const plans=(perfil?.plans??[]).filter(t=>t.start<=p.dias[p.dias.length-1].key&&(!t.end||t.end>=p.dias[0].key));
  if(plans.length){
    titulo("Tratamento contínuo");
    const a=p.dias.flatMap(d=>d.check?.nutrition?.adherence??[]);
    linha("Adesão ao conjunto dos tratamentos   /   "+["Sim","Parcialmente","Não"].map(k=>k+" "+a.filter(v=>v===k).length).join("   /   "));
    for(const t of plans){
      espaco(65);linha([t.kind,t.name,t.dose,t.frequency,fmtDay(t.start),t.end&&fmtDay(t.end)].filter(Boolean).join(" · "),true);
      const dados=antesDepois(t,p,prev);
      if(dados){linha(dados.periodos);tabela([["Indicador","Antes","Depois"],...dados.linhas])}
    }
  }
  const detalhes=p.dias.filter(d=>textoNutricao(d.check?.nutrition));
  if(detalhes.length){
    titulo("Check-ins de nutrição e tratamento");
    for(const d of detalhes)linha(fmtDay(d.key)+"   /   "+textoNutricao(d.check?.nutrition));
  }
  if(p.list.length)titulo("Crises iniciadas no período");
  for(const c of p.list){
    espaco(78);
    linha([fmtDay(c.day),tempo(c.duration_min),tipoDor(c),rotulos(LADOS,c.sides),rotulos(SINTOMAS,c.symptoms)].filter(Boolean).join("   /   "),true);
    for(const e of eventos(c))linha(e.hora+"    "+e.label);
    if(textoNutricao(c.nutrition))linha(textoNutricao(c.nutrition));
    if(notas&&c.notes)linha(c.notes);
  }
  doc.getPages().forEach((page,i)=>page.drawText("Dados pessoais de saúde    /    "+new Date().toLocaleDateString("pt-BR")+"                                                    Página "+(i+1)+" de "+doc.getPageCount(),{x:36,y:24,size:9,font:regular,color:grey}));
  return doc.save();
}
