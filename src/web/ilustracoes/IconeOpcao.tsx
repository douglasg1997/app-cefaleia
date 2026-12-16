// Traços no mesmo sistema de 24 px dos ícones de navegação.
const cafe = "M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M7 6V3m4 3V3m4 3V3";
const vinho = "M6 3h12l1 6a7 7 0 0 1-14 0ZM6 8h12M12 16v5m-5 0h10";
const sol = "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5";
const formas: Record<string,string> = {
  pulsatil: "M2 12h4l3-9 5 18 3-9h5",
  pressao: "M2 12h7m-3-3 3 3-3 3m16-3h-7m3-3-3 3 3 3M12 5v14",
  queimacao: "M12 22a8 8 0 0 1-8-8c0-3 1-5 3-7 0 2 1 3 2 4 3-3 4-6 3-9 5 3 8 8 8 12a8 8 0 0 1-8 8ZM9 19c0-2 2-3 3-6 1 3 3 4 3 6a3 3 0 0 1-6 0Z",
  pontada: "M14 2 4 14h7l-1 8 10-12h-7Z",
  sono_ruim: "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM14 3h6l-6 7h6",
  jejum: "M3 4v5q0 4 3 4t3-4V4M6 4v17M19 21V4q-5 4-5 11h5",
  pouca_agua: "M12 2S5 11 5 15a7 7 0 0 0 14 0c0-4-7-13-7-13ZM9 15q0 2 2 3",
  excesso_cafe: cafe, alcool: vinho,
  tela: "M4 3h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V5q0-2 2-2ZM12 17v4m-5 0h10",
  exercicio: "M2 10v4m3-8v12m3-10v8m0-4h8m0-4v8m3-10v12m3-8v4",
  analgesicos: "M10.5 20.5 3.5 13.5a4.95 4.95 0 0 1 7-7l7 7a4.95 4.95 0 0 1-7 7ZM8.5 8.5l7 7",
  ultraprocessados: "M5 4h14l1 4H4ZM4 8v12h16V8M9 12h6M9 16h4",
  fast_food: "M4 11a8 6 0 0 1 16 0ZM3 14h18M5 17h14M6 17v1a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1",
  molhos_prontos: "M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3ZM8 13h8M8 17h8",
  menstruacao: "M9 5V2m6 3V2M4 8h16M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM12 11s-2.5 3-2.5 5a2.5 2.5 0 0 0 5 0c0-2-2.5-5-2.5-5Z",
  clima: "M6 19a4 4 0 0 1 0-8 6 6 0 0 1 12 0 4 4 0 0 1 0 8ZM16 5a4 4 0 1 1 4 5",
  cheiro: "M3 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-2-5M5 16h9a3 3 0 1 1-3 3",
  barulho: "M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14",
  luz: sol,
  chocolate: "M4 3h16v18H4ZM4 9h16M4 15h16M12 3v18",
  queijo: "M2 11 14 4q7 1 8 7v9H2v-3a2 2 0 0 0 0-4ZM2 11h20M9 15h.1m7 2h.1M14 8h.1",
  cafe, vinho,
  cerveja: "M4 7v14h13V7M17 9h2q3 0 3 3v2q0 3-5 3M8 10v7m5-7v7M5 7a2 2 0 1 1 2-3q3-5 6 0a2.5 2.5 0 1 1 3 3Z",
  embutidos: "M4 13Q5 5 14 4c8-1 8 7 2 7q-5 0-6 5c-2 6-9 4-6-3ZM4 18l-2 3h5ZM19 5l3-3v5Z",
  glutamato: "M8 3h8l1 5H7ZM7 8 4 21h16L17 8M10 6h.1m4 0h.1M9 15h.1m4-2h.1m1 5h.1",
  adocante: "M3 7 12 2l9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10",
  citricos: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM5 12h14m-7-7v14M7 7l10 10M7 17 17 7",
  fritura: "M5 10V5h3v6m0-1V2h4v10m0-2V5h4v6m0-1V3h3v7M3 9q9 6 18 0l-3 12H6Z",
  refrigerante: "M5 4h14M6 4l1 17h10l1-17M7 9h10M7 16h10M12 12.5h.1",
  leite: "M8 3h8v4l3 5v9H5v-9l3-5ZM8 7h8M5 12h14M14 12v9",
  trigo: "M12 22V7M12 8Q6 5 12 2q6 3 0 6ZM12 14Q5 14 5 7q7 1 7 7Zm0 0q7 0 7-7-7 1-7 7ZM12 20q-7 0-7-6 6 0 7 6Zm0 0q7 0 7-6-6 0-7 6Z",
  outro: "M12 5v14M5 12h14"
};

export function IconeOpcao({ id }: { id: string }) {
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={formas[id] ?? formas.outro}/>
  </svg>;
}
