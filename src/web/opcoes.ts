import type { Crisis } from "./api";

export type Opcao = { id: string; label: string };

const o = (pares: [string, string][]): Opcao[] => pares.map(([id, label]) => ({ id, label }));

export const LADOS = o([["esquerdo", "Esquerda"], ["direito", "Direita"], ["ambos", "Ambos os lados"], ["frontal", "Frontal (testa)"], ["topo", "Topo da cabeça"], ["nuca", "Nuca"]]);
export const TIPOS_DOR = o([["pulsatil", "Latejante"], ["pressao", "Pressão / aperto"], ["queimacao", "Queimação"], ["pontada", "Pontada"], ["outro", "Outro"]]);
export const IRRADIACOES = o([["olho", "Olho"], ["ouvido", "Ouvido"], ["face", "Face"], ["mandibula", "Mandíbula"], ["dente", "Dente"], ["pescoco", "Pescoço"], ["ombro", "Ombro"], ["outro", "Outro"]]);
export const SINTOMAS = o([["nausea", "Náusea"], ["vomito", "Vômito"], ["fotofobia", "Luz incomoda"], ["fonofobia", "Som incomoda"], ["osmofobia", "Cheiro incomoda"], ["aura", "Aura"], ["tontura", "Tontura"]]);
export const ALIVIOS = o([["sim", "Sim"], ["parcial", "Em parte"], ["nao", "Não"]]);
export const HABITOS = o([["sono_ruim", "Dormiu mal"], ["jejum", "Ficou sem comer"], ["pouca_agua", "Pouca água"], ["excesso_cafe", "Muito café"], ["alcool", "Álcool"], ["tela", "Muita tela"], ["exercicio", "Exercício"], ["menstruacao", "Menstruação"], ["clima", "Mudança de clima"], ["cheiro", "Cheiro forte"], ["barulho", "Barulho"], ["luz", "Luz forte"]]);
export const ALIMENTOS = o([["chocolate", "Chocolate"], ["queijo", "Queijo"], ["cafe", "Café"], ["vinho", "Vinho"], ["cerveja", "Cerveja"], ["embutidos", "Embutidos"], ["glutamato", "Glutamato"], ["adocante", "Adoçante"], ["citricos", "Cítricos"], ["fritura", "Fritura"], ["refrigerante", "Refrigerante"], ["leite", "Leite"], ["trigo", "Trigo"], ["outro", "Outro"]]);

export const rotulo = (lista: Opcao[], id: string | null | undefined): string => lista.find((x) => x.id === id)?.label ?? id ?? "";
export const rotulos = (lista: Opcao[], ids: string[]): string => ids.map((i) => rotulo(lista, i)).join(", ");

export const tipoDor = (c: Crisis) => c.pain_type === "outro" && c.pain_type_other?.trim()
  ? c.pain_type_other.trim() : rotulo(TIPOS_DOR, c.pain_type);
export const irradiacao = (c: Crisis) => c.irradiation.map(id =>
  id === "outro" && c.irradiation_other?.trim() ? c.irradiation_other.trim() : rotulo(IRRADIACOES, id)
).join(", ");

export const intensidadeFaixa = (n: number): "leve" | "moderada" | "forte" => (n <= 3 ? "leve" : n <= 6 ? "moderada" : "forte");
