import { IconCasa, IconPerfil, IconCalendario, IconResumo, IconLivro } from "./Icons";
import { useTema } from "./theme";

export type Tab = "inicio" | "historico" | "resumo" | "perfil";

export function Navegacao({ tab, ir }: { tab: Tab; ir: (t: Tab) => void }) {
  const tema = useTema();
  const pulso = tema === "pulso", lume = tema === "noite";
  const abas: [Tab, string, () => JSX.Element][] = [
    ["inicio", pulso ? "Hoje" : "Início", IconCasa],
    ["historico", lume ? "Histórico" : "Diário", pulso ? IconLivro : lume ? IconResumo : IconCalendario]
  ];
  if (!lume) abas.push(["resumo", pulso ? "Resumo" : "Insights", IconResumo]);
  if (!pulso) abas.push(["perfil", "Perfil", IconPerfil]);
  return <nav aria-label="Principal">
    {abas.map(([id, label, Icone]) => {
      const ativo = id === tab || (lume && tab === "resumo" && id === "historico");
      return <button key={id} className={ativo ? "on" : ""} aria-current={ativo ? "page" : undefined}
        onClick={() => ir(id)}><Icone /><span>{label}</span></button>;
    })}
  </nav>;
}
