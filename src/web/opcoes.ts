import type { Crisis } from "./api";

export type Opcao = { id: string; label: string };

const o = (pares: [string, string][]): Opcao[] => pares.map(([id, label]) => ({ id, label }));

export const IMPACTO = ["Nenhum impacto", "Leve", "Moderado", "Alto"];
export const AREAS = o([["trabalho","Trabalho"],["estudos","Estudos"],["casa","Tarefas de casa"],["exercicio","Atividade física"],["social","Vida social"],["repouso","Fiquei deitado"],["falta","Faltei ao trabalho"]]);

export const LADOS = o([["esquerdo", "Esquerda"], ["direito", "Direita"], ["ambos", "Ambos os lados"], ["frontal", "Frontal (testa)"], ["topo", "Topo da cabeça"], ["nuca", "Nuca"]]);
export const TIPOS_DOR = o([["pulsatil", "Latejante"], ["pressao", "Pressão / aperto"], ["queimacao", "Queimação"], ["pontada", "Pontada"], ["outro", "Outro"]]);
export const IRRADIACOES = o([["olho", "Olho"], ["ouvido", "Ouvido"], ["face", "Face"], ["mandibula", "Mandíbula"], ["dente", "Dente"], ["pescoco", "Pescoço"], ["ombro", "Ombro"], ["outro", "Outro"]]);
export const SINTOMAS_PRINCIPAIS = o([["nausea", "Náusea"], ["vomito", "Vômito"], ["fotofobia", "Luz incomoda"], ["fonofobia", "Som incomoda"], ["osmofobia", "Cheiro incomoda"], ["aura", "Aura"], ["tontura", "Tontura"]]);
export const SINTOMAS_EXTRAS = o([["desmaio", "Desmaio"], ["sintomas_visuais", "Sintomas visuais (vertigem, visão embaçada, pontos brilhantes)"], ["sono_excessivo", "Sono excessivo"], ["insonia", "Insônia"], ["tremores", "Tremores"], ["formigamento", "Formigamento no rosto ou corpo"], ["confusao", "Confusão mental"], ["perda_apetite", "Perda de apetite"], ["desejos_alimentares", "Desejos alimentares"], ["agitacao", "Agitação"], ["congestao_nasal", "Congestão nasal"], ["dor_face", "Dor na face"]]);
export const SINTOMAS = [...SINTOMAS_PRINCIPAIS, ...SINTOMAS_EXTRAS];
export const PERIODOS = o([["madrugada", "Madrugada"], ["manha", "Manhã"], ["tarde", "Tarde"], ["noite", "Noite"]]);
export const REMEDIOS = ["Dipirona", "Ibuprofeno", "Paracetamol"];
export const DOSES = ["500 mg", "750 mg", "1 g"];
export const HABITOS = o([["sono_ruim", "Dormiu mal"], ["jejum", "Ficou sem comer"], ["pouca_agua", "Pouca água"], ["excesso_cafe", "Excesso de cafeína"], ["alcool", "Álcool"], ["tela", "Excesso de telas"], ["exercicio", "Exercício físico intenso"], ["analgesicos", "Uso excessivo de analgésicos"], ["menstruacao", "Menstruação"], ["clima", "Mudança de clima"], ["cheiro", "Cheiro forte"], ["barulho", "Barulho"], ["luz", "Luz forte"]]);
export const ALIMENTOS = o([["chocolate", "Chocolate"], ["queijo", "Queijo"], ["cafe", "Café"], ["vinho", "Vinho"], ["cerveja", "Cerveja"], ["embutidos", "Embutidos"], ["ultraprocessados", "Ultraprocessados (industrializados)"], ["fast_food", "Fast food"], ["molhos_prontos", "Molhos prontos"], ["adocante", "Adoçante"], ["citricos", "Cítricos"], ["fritura", "Fritura"], ["refrigerante", "Refrigerante"], ["leite", "Laticínios (leite, iogurte)"], ["trigo", "Trigo"], ["outro", "Outro"]]);

const LEGADO: Record<string, string> = { glutamato: "Glutamato" };
export const rotulo = (lista: Opcao[], id: string | null | undefined): string => lista.find((x) => x.id === id)?.label ?? (id ? LEGADO[id] : undefined) ?? id ?? "";
export const rotulos = (lista: Opcao[], ids: string[]): string => ids.map((i) => rotulo(lista, i)).join(", ");

export const tipoDor = (c: Crisis) => c.pain_types.map(id =>
  id === "outro" && c.pain_type_other?.trim() ? c.pain_type_other.trim() : rotulo(TIPOS_DOR, id)
).join(", ");
export const irradiacao = (c: Crisis) => c.irradiation.map(id =>
  id === "outro" && c.irradiation_other?.trim() ? c.irradiation_other.trim() : rotulo(IRRADIACOES, id)
).join(", ");

export const intensidadeFaixa = (n: number): "leve" | "moderada" | "forte" => (n <= 3 ? "leve" : n <= 6 ? "moderada" : "forte");

/** Ex.: "Dipirona 500 mg × 2". Vazio se nada foi informado. */
export const remedioTexto = (c: Crisis): string =>
  [c.medication?.trim(), c.med_dose?.trim(), c.med_qty ? `× ${c.med_qty}` : ""].filter(Boolean).join(" ");
/** Faixas do alívio do remédio (mesmas da dor): 0-3 pouco ou nada, 4-6 em parte, 7-10 aliviou. */
export const ALIVIO = { nao: "Não ajudou", parcial: "Em parte", sim: "Ajudou" } as const;
export const aliviouFaixa = (n: number): "nao" | "parcial" | "sim" => (n <= 3 ? "nao" : n <= 6 ? "parcial" : "sim");
