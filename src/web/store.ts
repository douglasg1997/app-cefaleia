export const simulacao = import.meta.env.MODE==="previa" && location.hash!=="#anterior";
export const chaveDiario = import.meta.env.MODE === "pages" ? "diario.v1" : simulacao?"cefaleia.previa.v5":"cefaleia.previa.v4";
export const chave = (k: string) => import.meta.env.MODE === "pages" ? "app-cefaleia." + k : k;
// localStorage com try/catch: modo privado ou dados bloqueados nao quebram o app.
export const lerLocal = (k: string): string | null => { try { return localStorage.getItem(chave(k)); } catch { return null; } };
export const gravarLocal = (k: string, v: string): void => { try { localStorage.setItem(chave(k), v); } catch { /* sem armazenamento */ } };
export const apagarLocal = (k: string): void => { try { localStorage.removeItem(chave(k)); } catch { /* sem armazenamento */ } };
