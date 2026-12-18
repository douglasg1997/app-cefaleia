import { IconCasa, IconPerfil, IconCalendario, IconResumo, IconLivro } from "./Icons";
import { useTema } from "./theme";

export type Tab = "inicio" | "historico" | "resumo" | "perfil";

export function Navegacao({ tab, ir }: { tab: Tab; ir: (t: Tab) => void }) {
  const tema = useTema();
  const pulso = tema === "pulso";
  const abas: [Tab, string, () => JSX.Element][] = [
    ["inicio", "Início", IconCasa],
    ["historico", "Diário", pulso ? IconLivro : IconCalendario],
    ["resumo", "Resumo", IconResumo],
    ["perfil", "Perfil", IconPerfil]
  ];
  return <nav aria-label="Principal">
    {abas.map(([id, label, Icone]) => {
      const ativo = id === tab;
      return <button key={id} className={ativo ? "on" : ""} aria-current={ativo ? "page" : undefined}
        onClick={() => ir(id)}><Icone /><span>{label}</span></button>;
    })}
  </nav>;
}
