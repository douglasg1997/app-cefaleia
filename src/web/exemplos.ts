import { addDays, dayKey, type Crisis, type Dia } from "./api";

// Dois blocos de 30 dias para comparar na prévia. Nunca substituir um dia já preenchido.
export function preencherExemplos(dados:{crises:Crisis[];dias:Dia[]}, adicionar:(c:Partial<Crisis>)=>Crisis) {
  const hoje=new Date();
  const ocupados=new Set(dados.dias.map(d=>d.day));
  for(const c of dados.crises) {
    ocupados.add(c.day);
    if(c.med_at) ocupados.add(dayKey(new Date(c.med_at)));
    const fim=Date.parse(c.at)+(c.duration_min??0)*60000;
    for(let n=1;n<=3;n++) {
      const dia=addDays(new Date(c.day+"T00:00:00"),n);
      if(+dia<fim) ocupados.add(dayKey(dia));
    }
  }
  const inicios=[2,4,8,12,16,21,26,31,33,36,39,43,46,50,54,59];
  const intensidades=[5,8,4,3,7,5,4,6,8,7,4,9,5,3,6,8];
  for(let i=59;i>=0;i--) {
    const data=addDays(hoje,-i);
    const day=dayKey(data);
    if(ocupados.has(day)) continue;
    const j=inicios.indexOf(i);
    if(j<0) {
      dados.dias.push({
        day,nutrition:{water:1500+i%4*250,caffeine:i%3,gap:"Mais de 3 até 5 h"},sleep_hours:[7,8,6.5,7.5,8.5,6,7][i%7],stress:2+i%5,
        habits:[["tela"],["exercicio"],["clima"],["tela","pouca_agua"],[],["sono_ruim"]][i%6],
        foods:[["cafe","leite"],["queijo"],["chocolate","cafe"],["citricos"],["cafe"]][i%5],
        foods_other:null
      });
      continue;
    }
    const virou=(j===1||j===11)&&!ocupados.has(dayKey(addDays(data,1)));
    data.setHours(virou?22:[14,8,17,10,15,9,19][j%7],j%2?30:15,0,0);
    const forte=intensidades[j]>=7;
    const medicado=forte||j%3!==0;
    const outro=j%4===2;
    const nota=j===1?"Acordei ainda com dor.":j===2?"A dor começou depois do almoço.":
      j===4?"Precisei interromper o trabalho e descansar.":j===9?"Fiquei em um quarto escuro.":null;
    adicionar({
      day,at:data.toISOString(),duration_min:virou?600:[90,135,60,45,210,120,105][j%7],
      nutrition:{water:750+j%4*250,caffeine:j%4,gap:j%2?"Mais de 5 até 8 h":"Até 3 h",times:{cafe:"Manhã"}},
      tracking:virou&&medicado?{pain:[{at:data.toISOString(),value:intensidades[j],approx:false},{at:new Date(+data+18000000).toISOString(),value:3,approx:false}],
        doses:[{medication:"Exemplo B",med_dose:null,med_qty:1,med_relief_kind:"parcial",med_at:new Date(+data+14400000).toISOString(),med_relief_score:null,effects:""}]}:{},
      impact:forte?3:j%2?2:j%4===0?1:0,
      impact_areas:forte?["trabalho","falta","repouso"]:j%2?["casa","social"]:[],
      lost_min:forte?60:j%2?30:null,
      intensity:intensidades[j],intensity_approx:j===2?1:null,
      sides:[["direito"],["frontal","direito"],["esquerdo"],["ambos"],["frontal","esquerdo"],["nuca"]][j%6],
      pain_types:forte?["pulsatil","pressao"]:j%2?["pressao"]:["pulsatil"],
      irradiation:forte?["olho"]:j%6===5?["pescoco"]:[],
      symptoms:forte?["nausea","fotofobia","fonofobia",...(j%2?["aura"]:[])]:j%2?["tontura"]:["fotofobia"],
      medication:medicado?(outro?"Ibuprofeno":"Dipirona"):null,
      med_dose:medicado?(outro?"400 mg":j%2?"500 mg":"1 g"):null,med_qty:medicado?1:null,
      med_at:medicado?new Date(+data+(virou?120:j%2?25:45)*60000).toISOString():null,
      med_relief_score:medicado&&j!==2?[7,6,8,5,9][j%5]:null,med_relief_kind:j===2?"parcial":null,
      sleep_hours:forte?5.5:6+j%3,stress:forte?8:4+j%4,
      habits:forte?["sono_ruim","jejum","tela"]:j%2?["clima"]:["pouca_agua","tela"],
      foods:j%2?["chocolate","cafe"]:["queijo","cafe"],triggers_reviewed:1,notes:nota
    });
  }
}
