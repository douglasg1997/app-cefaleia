import { createContext } from "react";
import type { Dia, Profile } from "./api";

// Memória temporária de uma sessão. Nunca é enviada ao servidor ou ao backup.
export type Sessao = {
  perfil?: Profile;
  dias: Map<string, Dia>;
  resumo?: {periodo:number|{de:string;ate:string}; aba:number; y:number};
};
export const SessaoApp = createContext<Sessao>({dias:new Map()});
