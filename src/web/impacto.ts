import { fmtDuration, type Crisis } from "./api";
import { AREAS, IMPACTO, rotulos } from "./opcoes";

export type Impacto = Pick<Crisis,"impact"|"impact_areas"|"lost_min">;

export function textoImpacto(c: Impacto) {
  if(c.impact==null) return "";
  return [IMPACTO[c.impact], rotulos(AREAS,c.impact_areas),
    c.lost_min!=null && "Tempo perdido · "+fmtDuration(c.lost_min)].filter(Boolean).join(" · ");
}

export function contarImpacto(list:Crisis[]) {
  const respondidas=list.filter(c=>c.impact!=null);
  const afetadas=respondidas.filter(c=>c.impact!>=2);
  const tempos=afetadas.flatMap(c=>c.lost_min==null?[]:[c.lost_min]);
  return {
    respostas:respondidas.length,
    dias:new Set(afetadas.map(c=>c.day)).size,
    faltas:new Set(afetadas.filter(c=>c.impact_areas.includes("falta")).map(c=>c.day)).size,
    repouso:afetadas.filter(c=>c.impact_areas.includes("repouso")).length,
    tempos:tempos.length,
    minutos:tempos.length?tempos.reduce((a,b)=>a+b,0):null
  };
}
