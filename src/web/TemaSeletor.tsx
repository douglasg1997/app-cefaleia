import { useState } from "react";
import { Chip } from "./Chip";
import { lerTema, salvarTema, Tema, TEMAS } from "./theme";

export function TemaSeletor() {
  const [t, setT] = useState<Tema>(lerTema);
  const escolher = (x: Tema) => { setT(x); salvarTema(x); };
  return (
    <div role="group" aria-label="Tema">
      <h4>Tema</h4>
      <div className="chips">
        {TEMAS.map((x) => <Chip key={x.id} on={t === x.id} onClick={() => escolher(x.id)}>{x.label}</Chip>)}
      </div>
    </div>
  );
}
