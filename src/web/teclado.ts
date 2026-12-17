import { useEffect } from "react";

const CAMPO = 'input:not([type="time"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]), textarea, select';

/** Esconde a navegacao enquanto um campo de texto esta em foco (teclado aberto) e centraliza o campo. */
export function useTeclado() {
  useEffect(() => {
    const html = document.documentElement;
    const dentro = (e: FocusEvent) => (e.target instanceof Element && e.target.matches(CAMPO) ? e.target : null);
    const entrou = (e: FocusEvent) => {
      const el = dentro(e);
      if (!el) return;
      html.classList.add("kb");
      setTimeout(() => { if(document.activeElement===el) el.scrollIntoView({ block: "center" }); }, 250);
    };
    const saiu = (e: FocusEvent) => { if (dentro(e)) html.classList.remove("kb"); };
    document.addEventListener("focusin", entrou);
    document.addEventListener("focusout", saiu);
    return () => { document.removeEventListener("focusin", entrou); document.removeEventListener("focusout", saiu); html.classList.remove("kb"); };
  }, []);
}
