import type { Crisis } from "./api";
import { DistList } from "./DistList";
import { IRRADIACOES, LADOS, SINTOMAS, TIPOS_DOR } from "./opcoes";
import { distribution } from "./stats";

export function Distribuicoes({ list }: { list: Crisis[] }) {
  return (
    <div className="cols">
      <DistList title="Regiões da dor" options={LADOS} rows={distribution(list, "sides")} />
      <DistList title="Irradiação" options={IRRADIACOES} rows={distribution(list, "irradiation")} />
      <DistList title="Tipo de dor" options={TIPOS_DOR} rows={distribution(list, "pain_types")} />
      <DistList title="Sintomas" options={SINTOMAS} rows={distribution(list, "symptoms")} />
    </div>
  );
}
