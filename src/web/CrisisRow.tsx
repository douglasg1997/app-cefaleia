import { temRascunho } from "./rascunho";
import { Crisis, fmtDuration, fmtTime } from "./api";
import { IconApagar, IconEditar, IconRelogio } from "./Icons";
import { textoImpacto } from "./impacto";
import { Marca } from "./Marca";
import { SINTOMAS, rotulos, intensidadeFaixa, LADOS, tipoDor, irradiacao } from "./opcoes";

type Props = { c: Crisis; hoje: boolean; onEdit: () => void; onRemove: () => void; onFinish: () => void };

function Detalhes({ c, hoje }: { c: Crisis; hoje: boolean }) {
  return (
    <span className="info">
      <strong><IconRelogio/>{fmtTime(c.at)}</strong>
      {c.intensity != null && <span className="inten"><Marca intensidade={c.intensity} />{c.intensity_approx ? intensidadeFaixa(c.intensity) : c.intensity + "/10 · " + intensidadeFaixa(c.intensity)}</span>}
      {c.duration_min != null ? <span>{fmtDuration(c.duration_min)}</span> : hoje && <span className="andamento">em andamento</span>}
      {c.impact!=null && <span className="sintomas-linha">Impacto · {textoImpacto(c)}</span>}
      {c.sides.length > 0 && <span>{rotulos(LADOS, c.sides)}</span>}
      {c.pain_types.length > 0 && <span>{tipoDor(c)}</span>}
      {c.irradiation.length > 0 && <span className="sintomas-linha">Irradiação · {irradiacao(c)}</span>}
      {c.symptoms.length > 0 && <span className="muted sintomas-linha">{rotulos(SINTOMAS,c.symptoms)}</span>}
    </span>
  );
}

export function CrisisRow({ c, hoje, onEdit, onRemove, onFinish }: Props) {
  const hora = fmtTime(c.at);
  return (
    <div className="row">
      <div className="texto">
        {temRascunho(c) && <button type="button" className="link" onClick={onEdit}>Retomar rascunho</button>}
        <Detalhes c={c} hoje={hoje} />
        {hoje && c.duration_min == null && <button type="button" className="secondary slim" onClick={onFinish}>A dor passou</button>}
      </div>
      <span className="actions">
        <button type="button" className="mini" aria-label={`Editar crise de ${hora}`} onClick={onEdit}><IconEditar /></button>
        <button type="button" className="mini danger" aria-label={`Apagar crise de ${hora}`} onClick={onRemove}><IconApagar /></button>
      </span>
    </div>
  );
}
