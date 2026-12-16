import { ReactNode } from "react";

const Svg = ({ children }: { children: ReactNode }) => (
  <svg className="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const IconPrato = () => <Svg><circle cx="12" cy="12" r="5.5"/><path d="M2 3v6q0 2 2 2V3m0 8v10M22 21V3q-3 2-3 10h3"/></Svg>;
export const IconLua = () => <Svg><path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/></Svg>;
export const IconLocal = () => <Svg><path d="M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12Z"/><circle cx="12" cy="10" r="3"/></Svg>;
export const IconSino = () => <Svg><path d="M3 18h18c-2-2-2.5-3.5-2.5-9a6.5 6.5 0 0 0-13 0c0 5.5-.5 7-2.5 9ZM12 1v1m-3 17a3 3 0 0 0 6 0"/></Svg>;
export const IconLivro = () => <Svg><path d="M12 6Q7 2 1 5v15q6-3 11 1 5-4 11-1V5Q17 2 12 6v15"/></Svg>;
export const IconPulso = () => <Svg><path d="M1 13h5L9 3l6 18 3-11 2 3h3"/></Svg>;
export const IconAvancar = () => <Svg><path d="m9 5 7 7-7 7"/></Svg>;
export const IconPausa = () => <Svg><circle cx="12" cy="12" r="10" fill="currentColor"/><rect x="6" y="6" width="12" height="12" rx="1.5" stroke="none" fill="var(--accent)"/></Svg>;
export const IconMenu = () => <Svg><path strokeWidth="3.5" d="M4 12h.01M12 12h.01M20 12h.01"/></Svg>;
export const IconDownload = () => <Svg><path d="M12 2v13M6 9l6 6 6-6M3 16v5h18v-5"/></Svg>;
export const IconAjustes = () => <Svg><path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></Svg>;
export const IconCrises = () => <Svg><path d="M8 6h12M8 12h12M8 18h12" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></Svg>;
export const IconResumo = () => <Svg><path d="M4 21V13M12 21V8M20 21V3" /></Svg>;
export const IconPerfil = () => <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></Svg>;
export const IconEditar = () => <Svg><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></Svg>;
export const IconApagar = () => <Svg><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></Svg>;
export const IconDesfazer = () => <Svg><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 010 12h-3" /></Svg>;
export const IconCasa = () => <Svg><path d="M2.5 10 12 2l9.5 8V22h-7v-7h-5v7h-7Z"/></Svg>;
export const IconCalendario = () => <Svg><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></Svg>;
export const IconVoltarTempo = () => <Svg><path d="M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2"/></Svg>;
export const IconRelogio = () => <Svg><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
export const IconCheck = () => <Svg><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
export const IconMais = () => <Svg><path d="M12 5v14M5 12h14" /></Svg>;
export const IconFechar = () => <Svg><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const IconSeta = () => <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
export const IconRemedio = () => <Svg><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)" /><path d="M9.5 9.5l5 5" /></Svg>;
export const IconTermometro = () => <Svg><path d="M8 13V4a3 3 0 016 0v9a5 5 0 11-6 0zM15 5h3m-3 4h2M11 9v7" /></Svg>;
export const IconOndas = ({ n }: { n: 1 | 2 | 3 }) => (
  <Svg>{[0, 1, 2].slice(0, n).map((i) => <path key={i} d={`M2 ${12 + (i - (n - 1) / 2) * 5}q4-2.5 10 0t10 0`} />)}</Svg>
);
