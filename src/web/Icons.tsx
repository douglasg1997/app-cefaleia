import { ReactNode } from "react";

const Svg = ({ children }: { children: ReactNode }) => (
  <svg className="ico" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const IconCrises = () => <Svg><path d="M8 6h12M8 12h12M8 18h12" /><path d="M4 6h.01M4 12h.01M4 18h.01" /></Svg>;
export const IconResumo = () => <Svg><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Svg>;
export const IconPerfil = () => <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></Svg>;
export const IconEditar = () => <Svg><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></Svg>;
export const IconApagar = () => <Svg><path d="M4 7h16M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13M9 7V4h6v3" /></Svg>;
export const IconDesfazer = () => <Svg><path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 010 12h-3" /></Svg>;
export const IconCasa = () => <Svg><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10M10 20v-6h4v6" /></Svg>;
export const IconRelogio = () => <Svg><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
export const IconCheck = () => <Svg><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
export const IconMais = () => <Svg><path d="M12 5v14M5 12h14" /></Svg>;
export const IconFechar = () => <Svg><path d="M6 6l12 12M18 6L6 18" /></Svg>;
export const IconSeta = () => <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
export const IconRemedio = () => <Svg><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(-35 12 12)" /><path d="M9.5 9.5l5 5" /></Svg>;
export const IconTermometro = () => <Svg><path d="M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0z" /></Svg>;
export const IconOndas = ({ n }: { n: 1 | 2 | 3 }) => (
  <Svg>{[0, 1, 2].slice(0, n).map((i) => <path key={i} d={`M3 ${8 + i * 4}c3-3 6 3 9 0s6 3 9 0`} />)}</Svg>
);
