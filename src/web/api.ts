export type Profile = { email: string; name: string; sex: string | null; weight_kg: number | null; height_cm: number | null };
export type Crisis = { id: number; day: string; at: string; intensity: number | null; notes: string | null };

const KEY = "token";
export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t: string | null) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json", ...(getToken() ? { Authorization: "Bearer " + getToken() } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const data: { error?: string } = await res.json().catch(() => ({}));
  if (res.status === 401 && getToken()) { setToken(null); window.dispatchEvent(new Event("auth-expired")); }
  if (!res.ok) throw new Error(data.error ?? "Erro inesperado.");
  return data as unknown as T;
}

export const pad = (n: number) => String(n).padStart(2, "0");
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const bmi = (kg: number, cm: number) => kg / Math.pow(cm / 100, 2);
export function bmiClass(v: number) {
  if (v < 18.5) return "Abaixo do peso";
  if (v < 25) return "Peso normal";
  if (v < 30) return "Sobrepeso";
  if (v < 35) return "Obesidade grau I";
  if (v < 40) return "Obesidade grau II";
  return "Obesidade grau III";
}
