import { useEffect, useState } from "react";
import { IconDownload } from "./Icons";

interface EventoInstalacao extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const janela = matchMedia("(display-mode: standalone)");
const instalado = () => janela.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
let convite: EventoInstalacao | null = null;
window.addEventListener("beforeinstallprompt", e => {
  convite = e as EventoInstalacao;
  window.dispatchEvent(new Event("pwa-disponivel"));
});
window.addEventListener("appinstalled", () => { convite = null; });

export function Instalar({ compacto = false }: { compacto?: boolean } = {}) {
  const [ativo, setAtivo] = useState(instalado);
  const [pronto, setPronto] = useState(!!convite);
  const [ajuda, setAjuda] = useState(false);
  useEffect(() => {
    const pode = () => setPronto(!!convite);
    const feito = () => setAtivo(true);
    window.addEventListener("pwa-disponivel", pode);
    window.addEventListener("appinstalled", feito);
    return () => {
      window.removeEventListener("pwa-disponivel", pode);
      window.removeEventListener("appinstalled", feito);
    };
  }, []);
  async function instalar() {
    if (!convite) { setAjuda(!ajuda); return; }
    const evento = convite;
    convite = null;
    setPronto(false);
    try {
      await evento.prompt();
      if ((await evento.userChoice).outcome === "accepted") setAtivo(true);
    } catch { setAjuda(true); }
  }
  if (ativo || import.meta.env.MODE === "previa") return null;
  return <section className={compacto ? "instalacao compacta" : "instalacao"}>
    <button type="button" aria-label="Instalar aplicativo" className={compacto ? "baixar" : "secondary wide"} onClick={instalar}>
      <IconDownload/>{compacto ? <small>Instalar</small> : pronto ? "Instalar aplicativo" : "Como instalar o app"}
    </button>
    {ajuda && <div className="card">
      <p><b>iPhone e iPad</b> — Abra no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.</p>
      <p><b>Android</b> — No menu do Chrome, escolha “Adicionar à tela inicial” e “Instalar”.</p>
      <p><b>Computador</b> — No Chrome ou Edge, procure o ícone de instalação na barra de endereço ou a opção de instalar no menu do navegador.</p>
      <button className="link" onClick={() => setAjuda(false)}>Fechar</button>
    </div>}
  </section>;
}
