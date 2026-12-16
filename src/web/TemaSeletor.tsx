import { Arte, Pulso } from "./Arte";
import { IconAjustes } from "./Icons";
import { salvarAnimacoes, salvarTema, Tema, TEMAS, useAnimacoes, useTema } from "./theme";


export function TemaSeletor() {
  const t = useTema();
  const anim = useAnimacoes();
  return (
    <>
      <div role="radiogroup" aria-label="Tema">
        <h4 className="titulo-icone"><IconAjustes/>Tema</h4>
        <div className="temas">
          {TEMAS.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={t === x.id} data-tema={x.id} className={`tema-prev ${t === x.id ? "on" : ""}`} onClick={() => salvarTema(x.id as Tema)}>
              <span className="amostra" aria-hidden="true">{x.id === "noite" ? <Arte nome="lua"/> : x.id === "pulso" ? <Pulso/> : <Arte nome="folha"/>}</span>
              <strong>{x.label}</strong>
            </button>
          ))}
        </div>
      </div>
      <div role="radiogroup" aria-label="Animações">
        <h4>Animações</h4>
        <div className="chips">
          <button type="button" role="radio" aria-checked={anim} className={`chip ${anim ? "on" : ""}`} onClick={() => salvarAnimacoes(true)}>{anim && <span aria-hidden="true">✓ </span>}Ligadas</button>
          <button type="button" role="radio" aria-checked={!anim} className={`chip ${!anim ? "on" : ""}`} onClick={() => salvarAnimacoes(false)}>{!anim && <span aria-hidden="true">✓ </span>}Desligadas</button>
        </div>
      </div>
    </>
  );
}
