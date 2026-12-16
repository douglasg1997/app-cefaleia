import { useEffect, useState } from "react";
import { Crisis, fmtTime } from "./api";
import { IconApagar, IconDesfazer } from "./Icons";

type Props = {
  crisis: Crisis; onDetail: () => void; onUndo: () => void; onAskRemove: () => void;
  onFinish: () => void; onClose: () => void;
};

const JANELA_MS = 10000;

/** Topo da tela. Nos 10 primeiros segundos: Detalhar + Desfazer. Depois vira snackbar com Detalhar + Apagar. */
export function Confirmacao({ crisis, onDetail, onUndo, onAskRemove, onFinish, onClose }: Props) {
  const [tarde, setTarde] = useState(false);
  useEffect(() => { setTarde(false); const t = setTimeout(() => setTarde(true), JANELA_MS); return () => clearTimeout(t); }, [crisis.id]);
  const andamento = crisis.duration_min == null;
  return (
    <div className={`confirm card ${tarde ? "snack" : ""}`} role="status">
      <p><strong>Registrado às {fmtTime(crisis.at)}.</strong>{andamento && " Em andamento."}</p>
      <div className="duo">
        <button type="button" className="primary" onClick={onDetail}>Detalhar agora</button>
        {tarde
          ? <button type="button" className="secondary" onClick={onAskRemove}><IconApagar /> Apagar</button>
          : <button type="button" className="secondary" onClick={onUndo}><IconDesfazer /> Desfazer</button>}
      </div>
      <div className="duo">
        {andamento && <button type="button" className="secondary slim" onClick={onFinish}>Terminou agora</button>}
        <button type="button" className="link" onClick={onClose}>Ok, fechar</button>
      </div>
    </div>
  );
}
