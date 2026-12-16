import { ReactNode } from "react";

const S = ({ children }: { children: ReactNode }) => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{children}</svg>
);

const ICONES: Record<string, ReactNode> = {
  nausea: <><circle cx="12" cy="12" r="9" /><path d="M8 15c1.3-1.2 2.7 1.2 4 0s2.7 1.2 4 0M9 9.5h.01M15 9.5h.01" /></>,
  vomito: <><path d="M7 4h10l-1 8H8z" /><path d="M12 12v8M9 17l3 3 3-3" /></>,
  fotofobia: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></>,
  fonofobia: <><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11" /></>,
  osmofobia: <><path d="M8 21c-2.5-3 2-5 0-8s2-5 0-9M15 21c-2.5-3 2-5 0-8s2-5 0-9" /></>,
  aura: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" /><path d="M12 10l.8 1.2L14 12l-1.2.8L12 14l-.8-1.2L10 12l1.2-.8z" /></>,
  tontura: <><path d="M12 9c5-1 3-3-1-2s-6 5 0 5c8 0 13-8 4-8S-1 12 5 14c4 2 13 0 16-4M4 19q3 2 6 0m4 0q3 2 6 0"/></>
};
export const IconeSintoma = ({ id }: { id: string }) => <S>{ICONES[id] ?? ICONES.aura}</S>;
