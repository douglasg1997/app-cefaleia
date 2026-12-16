// Janelas sobre as pranchas originais (1536 × 1024). Só a arte é decorativa.
const recortes: Record<string, number[]> = {
  lua: [28, 191, 475, 341], folha: [55, 74, 44, 40],
  mulher: [21, 210, 484, 417], rosto: [568, 190, 390, 304],
  nausea: [1064, 229, 174, 132], fotofobia: [1303, 227, 172, 132],
  fonofobia: [1071, 433, 171, 122], aura: [1300, 435, 164, 125],
  tontura: [1067, 629, 174, 112], outro: [1308, 635, 171, 111]
};

export function Arte({nome}: {nome: string}) {
  const [x,y,w,h] = recortes[nome];
  return <span aria-hidden="true" className={"arte arte-" + nome} style={{
    aspectRatio: w + "/" + h,
    backgroundSize: 153600/w + "% auto",
    backgroundPosition: 100*x/(1536-w) + "% " + 100*y/(1024-h) + "%"
  }}/>;
}

export function Pulso({mini=false, registro=false}: {mini?:boolean; registro?:boolean}) {
  const alturas = registro ? [10,22,38,52,38,22,10] : mini ? [14,28,42,26,14] : [8,11,17,22,30,39,32,50,67,88,67,50,33,39,25,20,15,10,8];
  return <svg aria-hidden="true" viewBox={registro ? "0 0 84 56" : mini ? "0 0 60 48" : "0 0 380 90"} fill="currentColor">
    {alturas.map((h,i) => <rect key={i} x={i*(mini?12:20)+3} y={((registro?56:mini?48:90)-h)/2} width={mini?6:10} height={h} rx="5"/>)}
  </svg>;
}
