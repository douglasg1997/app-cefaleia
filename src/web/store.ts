// localStorage com try/catch: modo privado ou dados bloqueados nao quebram o app.
export const lerLocal = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
export const gravarLocal = (k: string, v: string): void => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
export const apagarLocal = (k: string): void => { try { localStorage.removeItem(k); } catch { /* sem armazenamento */ } };
