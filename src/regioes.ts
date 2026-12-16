export const REGIOES = ["esquerdo", "direito", "ambos", "frontal", "topo", "nuca"] as const;

export function normalizarRegioes(ids: string[]): string[] {
  const unicos = new Set(ids);
  if (unicos.has("ambos") || (unicos.has("esquerdo") && unicos.has("direito"))) {
    unicos.delete("esquerdo");
    unicos.delete("direito");
    unicos.add("ambos");
  }
  return REGIOES.filter(id => unicos.has(id));
}

export function alternarRegiao(atuais: string[], id: string) {
  if (atuais.includes(id)) return atuais.filter(x => x !== id);
  const lateral = id === "esquerdo" || id === "direito";
  return normalizarRegioes([...atuais.filter(x => !lateral || x !== "ambos"), id]);
}
