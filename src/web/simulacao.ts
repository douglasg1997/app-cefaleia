import { addDays, dayKey, type Crisis, type Dia, type Profile } from "./api";
import { intervalos, type Dose, type Nutricao } from "../acompanhamento";

// Cenário inteiramente fictício. O dia zero é a data de abertura da simulação.
export function simular(dados:{perfil:Profile;crises:Crisis[];dias:Dia[]},adicionar:(c:Partial<Crisis>)=>Crisis,hoje=new Date()){
  const dia=(i:number)=>dayKey(addDays(hoje,-i));
  const inicio=[59,56,52,49,46,43,39,36,33,31,26,21,16,12,8,4,2];
  const notas=[8,6,7,4,8,9,5,6,7,4,5,6,8,3,4,7,5];
  const duracoes=[270,130,190,65,240,600,110,180,195,60,100,145,210,40,65,540,90];
  dados.perfil={name:"Ana · Simulação",email:"Prévia local",height_cm:165,weight_kg:63,sex:"F",plans:[
    {kind:"Medicamento preventivo",name:"Preventivo A (fictício)",dose:"1 unidade",frequency:"Diária",start:dia(29),end:""},
    {kind:"Fisioterapia",name:"Sessões de fisioterapia",dose:"",frequency:"Semanal",start:dia(44),end:dia(10)},
    {kind:"Nutrição",name:"Acompanhamento alimentar",dose:"",frequency:"Quinzenal",start:dia(19),end:""}
  ]};
  for(let i=59;i>=0;i--){
    const day=dia(i),j=inicio.indexOf(i),pico=notas[j],forte=pico>=7;
    const comDor=j>=0||[42,3].includes(i);
    const cafeina=forte?2+i%3:i%4;
    const drinks=cafeina===0?[]:cafeina===1?[i%3?"Chá":"Café"]:["Café",["Chá","Energético","Refrigerante"][i%3]];
    const foods=[["queijo","leite"],["chocolate","trigo"],["citricos"],["fritura","molhos_prontos"],["outro"],["embutidos","queijo"],["chocolate","leite"]][i%7].slice();
    if(drinks.includes("Café"))foods.push("cafe");
    if(drinks.includes("Refrigerante"))foods.push("refrigerante");
    const alcool=[5,12,24,35,39,46,52].includes(i);
    if(alcool)foods.push(i%2?"vinho":"cerveja");
    const habits=forte?["sono_ruim","tela","jejum","pouca_agua"]: [["exercicio"],["clima"],["luz","tela"],["cheiro"],["barulho"],["tela"],["pouca_agua"]][i%7].slice();
    if(alcool)habits.push("alcool");
    if(cafeina>=4)habits.push("excesso_cafe");
    if(i===33||i===4)habits.push("menstruacao");
    const nutrition:Nutricao={
      water:(comDor?750:1500)+(i%4)*250,caffeine:cafeina,drinks,
      gap:intervalos[i%17===0?4:forte?2+i%2:i%3],
      times:Object.fromEntries(foods.map((id,k)=>[id,id==="cafe"?"07:40":id==="vinho"||id==="cerveja"?"Noite":["Manhã","12:30","Tarde","Noite","16:15"][(i+k)%5]])),
      adherence:i>44?undefined:i%11===0?"Não":i%5===0?"Parcialmente":"Sim"
    };
    const rotina={sleep_hours:forte?5.5+i%2:6.5+i%5/2,stress:forte?7+i%3:2+i%5,habits,foods,foods_other:foods.includes("outro")?"Iogurte com aveia":null};
    dados.dias.push({day,nutrition,...rotina});
    if(j<0)continue;
    const data=addDays(hoje,-i),duracao=duracoes[j],virou=duracao>=500;
    data.setHours(virou?22:[8,10,14,17,12,9,16][j%7],j%2?30:15,0,0);
    const hora=(min:number)=>new Date(+data+min*60000).toISOString();
    const medicado=forte||pico>=5||j===14;
    const segunda=forte||j===7;
    const nome=j%3===0?"Medicamento B":"Medicamento A";
    const doses:Dose[]=[];
    if(segunda)doses.push({medication:j%2?nome:"Medicamento C",med_dose:j%2?"500 mg":"200 mg",med_qty:1,med_at:hora(virou?180:110),
      med_relief_kind:j===7?"parcial":null,med_relief_score:j===7?null:6+j%4,effects:j===5?"Sonolência":""});
    const impact=forte?3:pico>=5?2:j%2?1:0;
    const areas=forte?["repouso",...(j%2?["trabalho","falta"]:["casa","social"])]:impact===2?[["estudos","social"],["exercicio","casa"],["trabalho"]][j%3]:[];
    const approx=j===3||j===9;
    adicionar({day,at:hora(0),duration_min:duracao,intensity:pico,intensity_approx:Number(approx),
      ...rotina,nutrition:{...nutrition,adherence:undefined},triggers_reviewed:1,
      sides:[["direito"],["frontal","direito"],["esquerdo"],["ambos"],["frontal","esquerdo"],["nuca"]][j%6],
      pain_types:j===3?["outro"]:forte?["pulsatil","pressao"]:j%2?["pressao"]:["pontada"],
      pain_type_other:j===3?"Sensação de peso":null,
      irradiation:forte?["olho","pescoco"]:j===7?["outro"]:[],irradiation_other:j===7?"Têmpora":null,
      symptoms:forte?["nausea","fotofobia","fonofobia",...(j%2?["aura"]:[])]:j%2?["tontura"]:["fotofobia"],
      impact,impact_areas:areas,lost_min:impact>=2?Math.min(duracao,forte?120+j%3*30:45):null,
      medication:medicado?nome:null,med_dose:medicado?"500 mg":null,med_qty:medicado?1:null,
      med_at:medicado?hora(15+j%4*10):null,
      med_relief_kind:!medicado?null:j===5?"nao":j===7?"parcial":j===10?"sim":null,
      med_relief_score:!medicado||[5,7,10].includes(j)?null:segunda?3+j%3:7+j%3,
      tracking:{doses,effects:j===4?"Boca seca":"",pain:[
        {at:hora(0),value:pico-2,approx:false},{at:hora(10),value:pico,approx},
        {at:hora(Math.floor(duracao*.65)),value:Math.max(1,pico-3),approx:false},
        {at:hora(duracao-5),value:1,approx:false}
      ]},
      notes:virou?"A dor continuou durante a madrugada.":forte?"Interrompi minhas atividades e descansei em um quarto escuro.":j%3?"Consegui retomar a rotina.":null
    });
  }
}
