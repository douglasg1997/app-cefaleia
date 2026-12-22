import { useEffect, useRef } from "react";

/** Botão Voltar do celular: fecha a tela aberta em vez de sair do app. Rascunhos são preservados. */
export function useVoltar(aberto: boolean, fechar: () => void) {
  const acao = useRef(fechar);
  acao.current = fechar;
  const ignorar = useRef(false);
  const estado = useRef(aberto);
  estado.current = aberto;
  useEffect(() => {
    const aoVoltar = () => {
      if (ignorar.current) { ignorar.current = false; return; }
      if (!estado.current) return;
      acao.current();
      // Se ainda sobrar uma tela aberta, o efeito abaixo cria outra entrada.
      setTimeout(() => { if (estado.current && !history.state?.tela) history.pushState({ tela: 1 }, ""); });
    };
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, [estado]);
  useEffect(() => {
    if (aberto && !history.state?.tela) history.pushState({ tela: 1 }, "");
    else if (!aberto && history.state?.tela) { ignorar.current = true; history.back(); }
  }, [aberto]);
}
