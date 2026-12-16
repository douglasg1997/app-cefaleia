import { Crisis, fmtDuration, fmtTime } from "./api";
import { IconApagar, IconEditar } from "./Icons";
import { Marca } from "./Marca";
import { intensidadeFaixa, LADOS, rotulo } from "./opcoes";

type Props = { c: Crisis; hoje: boolean; onEdit: () => void; onRemove: () => void; onFinish: () => void };

function Detalhes({ c, hoje }: { c: Crisis; hoje: boolean }) {
  return (
    <span className="info">
      <strong>{fmtTime(c.at)}</strong>
      {c.intensity != null && <span className="inten"><Marca intensidade={c.intensity} />{c.intensity} · {intensidadeFaixa(c.intensity)}</span>}
      {c.duration_min != null ? <span>{fmtDuration(c.duration_min)}</span> : hoje && <span className="andamento">em andamento</span>}
      {c.side && <span>{rotulo(LADOS, c.side).toLowerCase()}</span>}
    </span>
  );
}

export function CrisisRow({ c, hoje, onEdit, onRemove, onFinish }: Props) {
  const hora = fmtTime(c.at);
  return (
    <div className="row">
      <div className="texto">
        <Detalhes c={c} hoje={hoje} />
        {hoje && c.duration_min == null && <button type="button" className="secondary slim" onClick={onFinish}>Terminou agora</button>}
      </div>
      <span className="actions">
        <button type="button" className="mini" aria-label={`Editar crise de ${hora}`} onClick={onEdit}><IconEditar /></button>
        <button type="button" className="mini danger" aria-label={`Apagar crise de ${hora}`} onClick={onRemove}><IconApagar /></button>
      </span>
    </div>
  );
}
