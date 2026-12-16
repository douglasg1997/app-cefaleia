import { Arte, Pulso } from "./Arte";
import { useTema } from "./theme";

export function Cabecalho({ titulo }: { titulo: string }) {
  const tema = useTema();
  return <header className="cabecalho">
    <div>
      <span className="assinatura">
        {tema === "brisa" ? <><Arte nome="folha"/>Brisa</> :
          tema === "pulso" ? <><Pulso mini/>Pulso</> : <><i/>Lume</>}
      </span>
      <h1>{titulo}</h1>
    </div>
    <div className="paisagem" aria-hidden="true">
      {tema === "noite" ? <Arte nome="lua"/> : tema === "pulso" ? <Pulso/> :
        <svg viewBox="0 0 164 126" fill="none">
          <circle cx="96" cy="53" r="42" fill="#ffb981"/>
          <path d="M14 120Q41 109 78 42M55 125Q90 103 131 90M81 110Q92 68 114 47" stroke="#787f4d" strokeWidth="1.6"/>
          <path d="M50 87Q24 52 48 24Q62 52 50 87M55 80Q57 29 92 12Q80 56 55 80M29 110Q60 72 89 82Q69 105 29 110" fill="#647446"/>
          <path d="M82 111Q88 65 81 47Q59 78 82 111M89 89Q117 81 132 35Q100 46 89 89M91 105Q118 76 158 78Q137 103 91 105" fill="#294e32"/>
        </svg>}
    </div>
  </header>;
}
