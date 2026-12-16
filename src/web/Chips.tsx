import { IconeOpcao } from "./ilustracoes/IconeOpcao";
import { Chip } from "./Chip";
import { Opcao } from "./opcoes";

type Multi = { icones?: boolean; options: Opcao[]; value: string[]; onChange: (v: string[]) => void };
type Single = { options: Opcao[]; value: string | null; onChange: (v: string | null) => void };

export function ChipsMulti({ icones, options, value, onChange }: Multi) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className={icones ? "chips ilustradas" : "chips"}>
      {options.map((o) => <Chip key={o.id} className={o.id === "ultraprocessados" ? "largo" : ""} on={value.includes(o.id)} onClick={() => toggle(o.id)}>{icones && <IconeOpcao id={o.id}/>}{o.label}</Chip>)}
    </div>
  );
}

// Toque no item marcado desmarca (campo volta a "nao informado").
export function ChipsSingle({ options, value, onChange }: Single) {
  return (
    <div className="chips">
      {options.map((o) => <Chip key={o.id} on={value === o.id} onClick={() => onChange(value === o.id ? null : o.id)}>{o.label}</Chip>)}
    </div>
  );
}
