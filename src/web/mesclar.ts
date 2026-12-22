import type { Crisis } from "./api";
import { leituras, pico } from "./linha";

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Junta listas item a item: o que entrou na crise depois do rascunho fica; o que o rascunho mudou vale. */
function mesclarLista<T>(base: T[], atual: T[], rasc: T[], chave: (x: T) => string): T[] {
  const mapa = (xs: T[]) => {
    const vistos = new Map<string, number>();
    return new Map(xs.map(x => {
      const k = chave(x), n = vistos.get(k) ?? 0;
      vistos.set(k, n + 1);
      return [k + "#" + n, x] as const;
    }));
  };
  const b = mapa(base), a = mapa(atual), r = mapa(rasc), out: T[] = [];
  for (const [k, x] of a) {
    const antes = b.get(k), novo = r.get(k);
    if (novo !== undefined) out.push(igual(novo, antes) ? x : novo);
    else if (!igual(x, antes)) out.push(x); // igual à base e fora do rascunho: foi removido nele
  }
  for (const [k, x] of r) if (!a.has(k) && !igual(x, b.get(k))) out.push(x);
  return out;
}

/** Aplica sobre a crise atual só o que a pessoa mudou no rascunho. */
export function mesclar(atual: Crisis, r: { c: Crisis; base: Crisis }): Crisis {
  const out: Record<string, unknown> = { ...atual };
  for (const k of Object.keys(r.c) as (keyof Crisis)[]) if (!igual(r.c[k], r.base[k])) out[k] = r.c[k];
  const res = out as unknown as Crisis;

  // Crise ainda não salva: vale o início de quando o registro começou, não o da retomada.
  if (!atual.id) { res.at = r.c.at; res.day = r.c.day; return res; }

  // Notas de dor e tomadas ficam em "tracking" e podem ter crescido depois do rascunho.
  if (!igual(r.c.tracking, r.base.tracking) || !igual(leituras(r.c), leituras(r.base))) {
    const tracking = { ...atual.tracking };
    if (!igual(r.c.tracking?.effects, r.base.tracking?.effects)) tracking.effects = r.c.tracking?.effects;

    const doses = mesclarLista(r.base.tracking?.doses ?? [], atual.tracking?.doses ?? [], r.c.tracking?.doses ?? [],
      d => d.med_at ?? d.medication);
    if (doses.every(d => d.med_at)) doses.sort((x, y) => Date.parse(x.med_at!) - Date.parse(y.med_at!));
    if (doses.length || tracking.doses) tracking.doses = doses;

    const pain = mesclarLista(leituras(r.base), leituras(atual), leituras(r.c), p => p.at)
      .sort((x, y) => Date.parse(x.at) - Date.parse(y.at));
    if (pain.length > 1 || atual.tracking?.pain || r.c.tracking?.pain) tracking.pain = pain;
    if (pain.length) Object.assign(res, pico(pain));
    res.tracking = tracking;
  }
  return res;
}
