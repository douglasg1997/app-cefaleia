import { PDFDocument,StandardFonts,rgb,type PDFPage } from "pdf-lib";
import { dayKey,fmtDay,fmtTime,type Profile,type Crisis } from "./api";
import { gruposRemedio,comparar,decimal,resumo,curta,dataLocal,type Periodo,type DiaResumo } from "./insights";
import { contarImpacto,textoImpacto } from "./impacto";
import { tempo,nota } from "./formatarResumo";
import { ALIMENTOS,HABITOS,LADOS,SINTOMAS,TIPOS_DOR,IRRADIACOES,ALIVIO,rotulo,rotulos,tipoDor,irradiacao } from "./opcoes";
import { leituras } from "./linha";
import { compararRotina,textoNutricao } from "./medidas";

export type OpcoesPDF={
  formato:"completa"|"medico"|"nutricional"|"diario";perfil:boolean;
  crises:boolean;meds:boolean;rotina:boolean;notas:number[];
};
const cor=(hex:string)=>rgb(...[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number]);
const verde=cor("10544F"),ink=cor("173539"),cinza=cor("496368"),branco=cor("FAFDFB"),
  claro=cor("E6F3EF"),linha=cor("D6E5E2"),teal=cor("228878"),laranja=cor("DD7848"),fundo=cor("F2F7F6");
const escala=["E6EAEF","A5DDBB","FFE380","FFB875","F17771","CFC5E9"].map(cor);
const nomes=["Sem registro","Sem crise","Leve","Moderada","Forte","Dor sem nota"];
const estado=(d:DiaResumo)=>!d.dor.length?d.check?1:0:d.intensidade==null?5:d.intensidade<=3?2:d.intensidade<=6?3:4;
const perc=(n:number,d:number)=>d?Math.round(n/d*100)+"%":"—";
const juntar=(...a:unknown[])=>a.filter(Boolean).join("  ·  ");
const simbolos=[
 "M2 6H18V18H2Z M6 3V8 M14 3V8 M2 10H18",
 "M1 11H5L8 3L12 17L15 9H19",
 "M2 17V12 M7 17V9 M12 17V6 M17 17V2",
 "M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10 M10 5V10L14 12",
 "M2 4V17 M2 14H18V17 M2 10H16Q18 10 18 14 M5 6H8V10H5Z",
 "M2 6H18V17H2Z M7 6V3H13V6 M2 10H18 M10 10V13"
];

export async function gerarPDF(p:Periodo,prev:Periodo,perfil:Profile|null,op:OpcoesPDF){
  const doc=await PDFDocument.create();
  const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
  const chars=new Set(regular.getCharacterSet());
  const limpar=(s:string)=>Array.from(s.normalize("NFC")).map(c=>chars.has(c.codePointAt(0)!)?c:" ").join("").replace(/\s+/g," ").trim();
  const dias=p.dias,n=dias.length,de=dias[0].key,ate=dias[n-1].key;
  const plans=(perfil?.plans??[]).filter(t=>t.start<=ate&&(!t.end||t.end>=de)).sort((a,b)=>a.start.localeCompare(b.start));
  const meds=gruposRemedio(p.meds);
  const notas=p.list.filter(c=>op.notas.includes(c.id)&&c.notes?.trim());
  const periodo=fmtDay(de)+"  a  "+fmtDay(ate);
  const inline=notas.length<=1&&notas.every(c=>regular.widthOfTextAtSize(limpar("Nota · "+curta(c.day)+" · "+c.notes!),8.5)<=530);
  let pag:PDFPage;
  function box(x:number,y:number,w:number,h:number,color=claro){
    if(w>0&&h>0)pag.drawRectangle({x,y:842-y-h,width:w,height:h,color});
  }
  function dot(x:number,y:number,r:number,color=teal){pag.drawCircle({x,y:842-y,size:r,color})}
  function txt(s:string,x:number,y:number,size=10,strong=false,color=ink,max=535,align:"l"|"c"|"r"="l"){
    const font=strong?bold:regular;
    let t=limpar(s);
    const width=()=>font.widthOfTextAtSize(t,size);
    if(width()>max){
      let a=0,b=t.length;
      while(a<b){const m=Math.ceil((a+b)/2);if(font.widthOfTextAtSize(t.slice(0,m)+"…",size)<=max)a=m;else b=m-1}
      t=t.slice(0,a)+"…";
    }
    pag.drawText(t,{x:x-(align==="r"?width():align==="c"?width()/2:0),y:842-y,font,size,color});
  }
  function heading(t:string,y:number,aux=""){
    box(30,y-10,3,12,teal);txt(t,40,y,12,true,verde);
    txt(aux,565,y,8.7,false,cinza,310,"r");
  }
  function page(titulo:string){
    pag=doc.addPage([595,842]);
    box(0,0,595,80,verde);
    txt("DIÁRIO DE ENXAQUECA"+(import.meta.env.MODE==="previa"?"    /    SIMULAÇÃO":""),30,21,9,true,cor("BCE5D9"));
    txt(titulo,30,47,21,true,branco,348);
    txt(periodo,565,23,11,true,branco,208,"r");
    txt(p.preenchidos+" de "+n+" dias preenchidos",565,44,10,false,branco,180,"r");
    const identidade=op.perfil&&perfil?juntar(perfil.name,perfil.sex,perfil.height_cm&&perfil.height_cm+" cm",perfil.weight_kg&&decimal(perfil.weight_kg)+" kg"):"";
    txt(identidade||"Registro pessoal de saúde",30,66,9,false,branco,340);
    txt(p.sem.length+" sem crise   /   "+(n-p.preenchidos)+" sem registro",565,66,9,false,branco,184,"r");
  }
  function cards(rows:string[][],y:number){
    const w=543/rows.length-8;
    rows.forEach(([v,k,ico],i)=>{
      const x=30+i*(w+8);box(x,y,w,54,claro);
      pag.drawSvgPath(simbolos[+ico],{x:x+w-26,y:842-y-8,scale:.86,borderWidth:1.35,borderColor:teal});
      txt(v,x+10,y+24,18,true,verde,w-36);txt(k,x+10,y+42,9.4,false,ink,w-15);
    });
  }
  function table(rows:string[][],widths:number[],y:number,h=18){
    rows.forEach((row,i)=>{
      box(30,y+i*h,535,h,i===0?claro:i%2?branco:fundo);
      let x=30;
      row.forEach((v,j)=>{
        const delta=i>0&&rows[0][j]==="Variação"&&v.endsWith("%");
        txt(v,x+7,y+(i+.68)*h,9.2,!i||!j||delta,delta?(v.startsWith("+")?cor("984222"):verde):i?ink:verde,widths[j]-12);
        x+=widths[j];
      });
    });
  }
  function calendario(){
    heading("Intensidade diária",171,"Maior nota de cada dia, incluindo continuações");
    const meses=[...new Set(dias.map(d=>d.key.slice(0,7)))];
    if(meses.length<=3){
      const w=540/meses.length;
      meses.forEach((m,i)=>{
        const data=dataLocal(m+"-01"),x=28+w*(i+.5),dx=Math.min(26,w/7.6);
        txt(data.toLocaleDateString("pt-BR",{month:"long",year:"numeric"}).toUpperCase(),x,189,9.2,true,verde,168,"c");
        "DSTQQSS".split("").forEach((l,j)=>txt(l,x+(j-3)*dx,202,8,true,cinza,18,"c"));
        for(const d of dias.filter(d=>d.key.startsWith(m))){
          const dia=+d.key.slice(-2),pos=data.getDay()+dia-1;
          const cx=x+(pos%7-3)*dx,y=206+14*Math.floor(pos/7);
          box(cx-dx/2+1,y,dx-2,12,escala[estado(d)]);
          txt(String(dia),cx,y+9,8.5,!!d.dor.length,ink,18,"c");
        }
      });
    }else{
      const blocos=Math.ceil(n/7),w=480/blocos;
      "DSTQQSS".split("").forEach((_,i)=>txt("Dia "+(i+1),30,202+i*13,8,false,cinza));
      dias.forEach((d,i)=>box(75+Math.floor(i/7)*w,193+i%7*13,Math.max(.2,w-.9),11,escala[estado(d)]));
      txt("Blocos consecutivos de 7 dias a partir de "+fmtDay(de),30,187,9,false,cinza);
    }
    nomes.forEach((t,i)=>{const x=32+89*i;dot(x+4,301,4.4,escala[i]);txt(t,x+13,304,8.4,false,ink)});
  }
  function evolucao(){
    const k=Math.floor(n/2);
    const a=k?resumo(dias.slice(0,k)):prev,b=k?resumo(dias.slice(-k)):p;
    const data=(r:Periodo)=>curta(r.dias[0].key)+(r.dias.length>1?" a "+curta(r.dias[r.dias.length-1].key):"");
    heading("Evolução",328,k&&n%2?"Metades iguais, sem o dia central":"Comparação de períodos iguais");
    const linhas=[["Indicador",data(a),data(b),"Variação"]];
    function row(label:string,x:number|null,z:number|null,f:(v:number)=>string){
      const delta=!x||z==null?null:Math.round((z-x)*100/x);
      linhas.push([label,x==null?"—":f(x),z==null?"—":f(z),delta==null?"—":(delta>0?"+":"")+delta+"%"]);
    }
    row("Dias com dor",a.preenchidos?a.dor.length:null,b.preenchidos?b.dor.length:null,String);
    row("Intensidade média",a.avgIntensity,b.avgIntensity,nota);
    row("Duração média",a.avgDurationMin,b.avgDurationMin,tempo);
    row("Dias com medicamento",a.preenchidos||a.meds.length?a.daysWithMedication:null,b.preenchidos||b.meds.length?b.daysWithMedication:null,String);
    table(linhas,[180,128,128,99],337,17);
    txt("Dias preenchidos por período   "+a.preenchidos+"/"+a.dias.length+" e "+b.preenchidos+"/"+b.dias.length+"    ·    Médias do relatório com "+p.nIntensidadeExata+" notas numéricas e "+p.duracoes.length+" durações.",30,435,8.7,false,cinza);
  }
  function caracteristicas(){
    heading("Características das crises",458,"Até três itens por grupo · contagem por crise");
    function grupo(nome:string,x:number,y:number,campo:(c:Crisis)=>string[]){
      const freq=new Map<string,number>();
      for(const c of p.list)for(const t of new Set(campo(c)))freq.set(t,(freq.get(t)??0)+1);
      txt(nome,x,y,10,true,verde);
      if(!freq.size)txt("Sem marcações",x,y+15,9,false,cinza);
      [...freq].sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(([s,count],i)=>{
        const ty=y+14+i*13;
        txt(s,x,ty,9,false,ink,135);box(x+139,ty-6,83,5,linha);box(x+139,ty-6,83*count/p.total,5,teal);
        txt(String(count),x+246,ty,9,true,verde,24,"r");
      });
    }
    grupo("Localização",31,476,c=>c.sides.map(id=>rotulo(LADOS,id)));
    grupo("Tipo de dor",310,476,c=>c.pain_types.map(id=>rotulo(TIPOS_DOR,id)));
    grupo("Sintomas",31,535,c=>c.symptoms.map(id=>rotulo(SINTOMAS,id)));
    grupo("Irradiação",310,535,c=>c.irradiation.map(id=>rotulo(IRRADIACOES,id)));
  }
  function medico(){
    page("Acompanhamento médico");
    cards([[String(p.dor.length),"Dias com dor","0"],[String(p.total),"Crises iniciadas","1"],[nota(p.avgIntensity),"Intensidade média","2"],[tempo(p.avgDurationMin),"Duração média","3"]],94);
    calendario();evolucao();caracteristicas();
    heading("Medicamentos de crise",600,p.meds.length+" tomadas em "+p.daysWithMedication+" dias");
    const linhas=meds.slice(0,4).map(g=>[juntar(g.nome,g.dose),String(g.dias),String(g.total),nota(g.media),
      [...new Set(g.registros.map(d=>d.tracking?.effects).filter(Boolean))].join(", ")||"—"]);
    table([["Medicamento e dose","Dias","Tomadas","Alívio médio","Efeitos informados"],...linhas],[171,44,62,78,180],609,17);
    if(!meds.length)txt("Nenhuma tomada registrada.",36,643,10,false,cinza);
    txt((meds.length>4?"4 de "+meds.length+" grupos. ":"")+"Alívio por tomada com nota numérica. Consulte a linha do tempo para detalhes e textos completos.",30,708,8.7,false,cinza);
    const r=contarImpacto(p.list);
    heading("Impacto na rotina",731,r.respostas+" de "+p.total+" crises avaliadas   ·   "+r.dias+" dias afetados");
    cards([[r.respostas?String(r.repouso):"—","Crises com repouso","4"],[r.respostas?String(r.faltas):"—","Dias de falta ao trabalho","5"],[tempo(r.minutos),"Tempo perdido","3"]],740);
  }
  function nutricional(){
    page("Nutrição e tratamento");
    heading("Rotina nos dias com e sem dor",104,"Médias e frequência de marcações");
    const valores=compararRotina(p).map(([k,...a],i)=>[k,...a.map(v=>{
      if(i<3||!v.includes("/"))return v;
      const [x,y]=v.split("/").map(Number);
      return perc(x,y)+"  ("+v+")";
    })]);
    table([["Indicador","Com dor","Sem crise"],...valores],[215,160,160],114,18);
    txt("Entre parênteses, dias informados ou dias marcados sobre os informados. Quatro ou mais porções contam como quatro.",30,235,8.7,false,cinza);
    heading("Alimentos e hábitos",260);
    dot(410,257,4,laranja);txt("Com dor",420,260,9,true,ink);
    dot(491,257,4,teal);txt("Sem crise",501,260,9,true,ink);
    (["foods","habits"] as const).forEach((campo,j)=>{
      const {linhas,com,sem}=comparar(p,campo);
      const x=30+j*277;
      box(x,272,258,185,fundo);
      txt(j?"Ambiente e hábitos":"Alimentos",x+10,288,10,true,verde);
      txt(com+" / "+sem+" dias",x+247,288,9,false,cinza,110,"r");
      const itens=linhas.filter(l=>com>=5&&sem>=5&&l.a+l.b>=3).sort((a,b)=>Math.abs(b.diferenca)-Math.abs(a.diferenca)).slice(0,5);
      if(!itens.length)txt("Poucos dados para comparar.",x+10,312,9,false,cinza);
      itens.forEach((l,i)=>{
        const y=304+i*31;
        txt(rotulo(j?HABITOS:ALIMENTOS,l.id),x+10,y,9.2,true,ink,240);
        [l.a/com,l.b/sem].forEach((v,k)=>{
          const yy=y+5+k*8;
          box(x+10,yy,196,5,linha);box(x+10,yy,196*v,5,k?teal:laranja);
          txt(perc(v,1),x+247,yy+5,8.5,true,ink,38,"r");
        });
      });
    });
    txt("Maiores diferenças absolutas entre proporções. Mínimo de 5 dias por grupo e 3 marcações do item no total.",30,470,8.7,false,cinza);
    txt("As marcações do dia não indicam necessariamente consumo antes da dor. As associações não comprovam causas.",30,483,8.7,false,cinza);
    heading("Tratamento contínuo",508,plans.length>3?"3 de "+plans.length+" tratamentos · lista completa no diário":"");
    const respostas=dias.flatMap(d=>d.check?.nutrition?.adherence??[]);
    const cont=(s:string)=>respostas.filter(v=>v===s).length;
    txt(respostas.length?"Adesão conjunta em "+respostas.length+" dias respondidos    /    Sim "+cont("Sim")+"    ·    Parcial "+cont("Parcialmente")+"    ·    Não "+cont("Não"):"Sem respostas sobre adesão no período.",30,526,9.5,false,ink);
    const visiveis=plans.slice(0,3);
    table([["Tratamento","Dosagem","Frequência","Início","Fim"],...visiveis.map((t,i)=>[(i+1)+". "+t.name,t.dose||"—",t.frequency||"—",fmtDay(t.start),t.end?fmtDay(t.end):"Em curso"])],[191,91,105,74,74],537,18);
    if(!plans.length)txt("Nenhum tratamento informado.",37,576,10,false,cinza);
    const passo=Math.ceil(n/30);
    heading("Crises iniciadas ao longo do período",634,passo===1?"Crises por dia":"Blocos de até "+passo+" dias");
    const serie=Array.from({length:Math.ceil(n/passo)},(_,i)=>dias.slice(i*passo,(i+1)*passo));
    const contagens=serie.map(g=>g.reduce((s,d)=>s+d.inicios.length,0));
    const max=Math.max(1,...contagens);
    const px=(i:number)=>40+i*518/n;
    box(40,716,518,1,linha);
    serie.forEach((g,i)=>{
      const w=518*g.length/n,valor=contagens[i],h=valor*49/max;
      const x=px(i*passo);
      if(valor){
        box(x+w*.13,716-h,w*.74,h,teal);
        txt(String(valor),x+w/2,712-h,8.4,true,verde,w,"c");
      }else if(!g.some(d=>d.check||d.dor.length))box(x+1,711,w-2,5,linha);
    });
    const marcadores=[verde,laranja,cor("7365A7")];
    visiveis.forEach((t,i)=>{
      const a=Math.max(0,dias.findIndex(d=>d.key===t.start));
      const b=t.end&&t.end<=ate?dias.findIndex(d=>d.key===t.end)+1:n;
      const y=743+i*12;
      txt(String(i+1),30,y+3,8,true,marcadores[i]);
      box(px(a),y-1,px(b)-px(a),2,marcadores[i]);
      for(const k of [a,b]){
        if(k===a?t.start<de:!t.end||t.end>ate)continue;
        dot(px(k),y,3,marcadores[i]);
        for(const [ini,fim] of [[y,735],[718,648]])pag.drawLine({start:{x:px(k),y:842-ini},end:{x:px(k),y:842-fim},color:marcadores[i],thickness:.8,dashArray:[3,2]});
      }
    });
    [0,...(n>2?[Math.floor(n/2)]:[]),...(n>1?[n-1]:[])].forEach(i=>txt(curta(dias[i].key),i===0?40:i===n-1?558:px(i),730,8,false,cinza,48,i===0?"l":i===n-1?"r":"c"));
    txt("Barras cinzas indicam blocos sem registros. As linhas numeradas seguem os tratamentos da tabela.",30,785,8.7,false,cinza);
    txt("Os pontos marcam início e fim. Mudanças no número de crises não comprovam efeito do tratamento.",30,798,8.7,false,cinza);
  }
  let titulo="",y=0;
  function nova(t:string){
    titulo=t;page(t);y=104;
  }
  function espaco(h:number){
    if(y+h>806)nova(titulo);
  }
  function bloco(s:string){
    espaco(52);box(30,y-10,535,18,claro);txt(s,37,y+3,10,true,verde,518);y+=19;
  }
  function texto(s:string){
    const palavras=limpar(s).split(" ");
    let atual="";
    function flush(){
      if(!atual)return;
      espaco(14);txt(atual,36,y,9.6,false,ink,523);y+=11.7;atual="";
    }
    for(let palavra of palavras){
      if(regular.widthOfTextAtSize(atual+" "+palavra,9.6)>521)flush();
      while(regular.widthOfTextAtSize(palavra,9.6)>521){
        let i=1;while(regular.widthOfTextAtSize(palavra.slice(0,i+1),9.6)<=521)i++;
        atual=palavra.slice(0,i);flush();palavra=palavra.slice(i);
      }
      atual+=atual?" "+palavra:palavra;
    }
    flush();y+=2;
  }
  const diario=op.formato==="diario";
  if(op.formato==="completa"||op.formato==="medico")medico();
  if(op.formato==="completa"||op.formato==="nutricional")nutricional();
  if(diario||op.crises){
    nova("Histórico das crises");
    if(!p.total)texto("Nenhuma crise iniciada no período.");
    for(const c of p.list){
      espaco(72);
      bloco(juntar(fmtDay(c.day),fmtTime(c.at),"Duração "+tempo(c.duration_min),"Pico "+(c.intensity_approx?"aprox. ":"")+nota(c.intensity)));
      texto(juntar(rotulos(LADOS,c.sides),tipoDor(c),c.irradiation.length&&"Irradiação para "+irradiacao(c),rotulos(SINTOMAS,c.symptoms)));
      if(c.impact!=null)texto("Impacto · "+textoImpacto(c));
      if(leituras(c).length)texto("Evolução · "+leituras(c).map(l=>(dayKey(new Date(l.at))===c.day?"":curta(dayKey(new Date(l.at)))+" ")+fmtTime(l.at)+"  "+(l.approx?"~":"")+l.value+"/10").join("     /     "));
      y+=2;
    }
  }
  if(diario||op.meds){
    nova("Linha do tempo das medicações");
    if(plans.length){
      bloco("Tratamentos contínuos");
      for(const t of plans)texto(juntar(t.name,t.kind,t.dose,t.frequency,fmtDay(t.start)+(t.end?" a "+fmtDay(t.end):" em diante")));
    }
    if(!p.meds.length)texto("Nenhuma tomada registrada no período.");
    if(p.meds.length){espaco(45);bloco("Tomadas por data e horário");}
    for(const d of dias.filter(d=>d.meds.length)){
      espaco(36);
      box(30,y-10,535,15,fundo);txt(fmtDay(d.key),36,y,9,true,verde);y+=15;
      for(const m of [...d.meds].sort((a,b)=>Date.parse(a.med_at??a.at)-Date.parse(b.med_at??b.at))){
        if(y>776){nova(titulo);bloco(fmtDay(d.key)+" · continuação")}
        texto(juntar(m.med_at?fmtTime(m.med_at):"Sem hora",(m.ordem??1)+"ª tomada",m.medication,m.med_dose,m.med_qty&&"Qtd. "+m.med_qty,"Alívio "+(m.med_relief_kind?ALIVIO[m.med_relief_kind]:nota(m.med_relief_score)),m.tracking?.effects&&"Efeitos · "+m.tracking.effects,"Crise de "+curta(m.day)+" "+fmtTime(m.at)));
      }
      y+=4;
    }
  }
  if(diario||op.rotina){
    nova("Diário alimentar");
    for(const d of dias){
      const itens=[...(d.check?[d.check]:[]),...d.inicios];
      const linhas=new Set(itens.map(v=>juntar(v.foods.filter(k=>!v.nutrition?.times?.[k]).map(k=>rotulo(ALIMENTOS,k)).join(", "),v.foods_other,textoNutricao({...v.nutrition,adherence:undefined}),rotulos(HABITOS,v.habits))));
      espaco(47);
      bloco(juntar(fmtDay(d.key),nomes[estado(d)],d.sono!=null&&"Sono "+tempo(d.sono*60),d.estresse!=null&&"Estresse "+nota(d.estresse),d.check?.nutrition?.adherence&&"Tratamento · "+d.check.nutrition.adherence));
      for(const l of linhas)if(l)texto(l);
      y+=2;
    }
  }
  if(notas.length){
    if(op.crises||op.meds||op.rotina||diario||!inline){
      if(!titulo||y>704)nova("Anotações selecionadas");else {titulo="Anotações selecionadas";y+=14;heading(titulo,y);y+=22;}
      for(const c of notas){bloco(fmtDay(c.day)+"   ·   "+fmtTime(c.at));texto(c.notes!)}
    }else{
      notas.forEach((c,i)=>txt("Nota · "+curta(c.day)+" · "+c.notes!,30,810+i*10,8.5,false,ink,535));
    }
  }
  const pages=doc.getPages();
  pages.forEach((pg,i)=>{
    pag=pg;box(30,822,535,1,linha);
    txt("Dados de saúde   /   Gerado em "+fmtDay(dayKey(new Date()))+"   /   O traço indica dado indisponível",30,835,8,false,cinza,460);
    txt((i+1)+"   /   "+pages.length,565,835,9,true,verde,65,"r");
  });
  return doc.save();
}
