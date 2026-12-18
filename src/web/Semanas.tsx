import { useLayoutEffect, useMemo, useRef } from "react";
import { addDays, Crisis, dayKey, fmtDay, plural } from "./api";
import { IconAvancar } from "./Icons";
import { continua } from "./insights";
import { Marca } from "./Marca";
import { DIAS_ANTERIORES } from "./useCrises";

const nomes = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
type Props = { hoje: Date; sel: string; lista: Crisis[]; selecionar: (dia: string) => void };

export function Semanas({ hoje, sel, lista, selecionar }: Props) {
  const trilho = useRef<HTMLDivElement>(null);
  const arrasto = useRef<{ x: number; inicio: number; moveu: boolean } | null>(null);
  const inicio=DIAS_ANTERIORES+addDays(hoje,-DIAS_ANTERIORES).getDay();
  const dias = useMemo(() => Array.from({ length: inicio+7-hoje.getDay() }, (_, i) => {
    const data = addDays(hoje, i - inicio);
    return { data, chave: dayKey(data) };
  }), [hoje,inicio]);
  const registros = useMemo(() => {
    const mapa = new Map<string, Crisis[]>();
    for (const c of lista) {
      if (!mapa.has(c.day)) mapa.set(c.day, []);
      mapa.get(c.day)!.push(c);
      for(let i=1;i<=4;i++){
        const dia=dayKey(addDays(new Date(c.day+"T12:00:00"),i));
        if(!continua(c,dia,hoje))break;
        mapa.set(dia,[...(mapa.get(dia)??[]),c]);
      }
    }
    return mapa;
  }, [lista,hoje]);
  const pos = Math.max(0, dias.findIndex(d => d.chave === sel));
  const semana = Math.floor(pos / 7);
  const mes = dias[pos].data.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const atual = dayKey(hoje);
  const minimo=inicio-DIAS_ANTERIORES;
  const ir = (i: number) => selecionar(dias[Math.max(minimo, Math.min(i, inicio))].chave);

  useLayoutEffect(() => {
    const el = trilho.current!;
    const ajustar = () => {
      const pagina = el.children[semana] as HTMLElement;
      el.scrollLeft = pagina.offsetLeft;
      if (el.contains(document.activeElement)) {
        const alvo = pagina.children[pos % 7] as HTMLElement;
        alvo.focus({ preventScroll: true });
      }
    };
    ajustar();
    const tamanho = new ResizeObserver(ajustar);
    tamanho.observe(el);
    return () => tamanho.disconnect();
  }, [semana, pos]);

  useLayoutEffect(() => {
    const el = trilho.current!;
    let espera: number;
    const terminar = () => {
      if (arrasto.current) return;
      const pagina = Math.round(el.scrollLeft / el.clientWidth);
      if (pagina !== semana && pagina >= 0 && pagina < el.children.length) {
        ir(pagina * 7 + pos % 7);
      }
    };
    const rolar = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(terminar, 110);
    };
    const roda = (event: WheelEvent) => {
      // Rodas convencionais não enviam deltaX. O trackpad usa a rolagem nativa.
      if (event.ctrlKey || event.shiftKey || event.deltaX || Math.abs(event.deltaY) < 30) return;
      const proxima = semana + Math.sign(event.deltaY);
      if (proxima < 0 || proxima >= el.children.length) return;
      event.preventDefault();
      el.scrollLeft = proxima * el.clientWidth;
      rolar();
    };
    el.addEventListener("wheel", roda, {passive: false});
    el.addEventListener("scroll", rolar);
    return () => { window.clearTimeout(espera); el.removeEventListener("wheel", roda); el.removeEventListener("scroll", rolar); };
  }, [semana, pos, dias, selecionar]);

  function soltar() {
    const el = trilho.current!;
    const a = arrasto.current;
    arrasto.current = null;
    if (!a?.moveu) return;
    const distancia = (el.scrollLeft - a.inicio) / el.clientWidth;
    el.classList.remove("arrastando");
    const salto = Math.abs(distancia) > .18 ? Math.sign(distancia) : 0;
    el.scrollLeft = (semana + salto) * el.clientWidth;
    ir(pos + salto * 7);
  }

  return <section className="calendario" aria-label="Calendário de crises">
    <div className="mes">
      <button disabled={semana === 0} onClick={() => ir(pos - 7)} aria-label="Semana anterior"><IconAvancar/></button>
      <strong aria-live="polite">{mes}</strong>
      <button disabled={semana === dias.length / 7 - 1} onClick={() => ir(pos + 7)} aria-label="Próxima semana"><IconAvancar/></button>
      <button className="hoje" onClick={() => selecionar(atual)}>Hoje</button>
    </div>
    <div ref={trilho} className="trilho" role="group" aria-label="Dias da semana"
      onKeyDown={e => {
        const teclas: Record<string, number> = { ArrowLeft: pos - 1, ArrowRight: pos + 1, PageUp: pos - 7, PageDown: pos + 7, Home: inicio };
        if (Object.hasOwn(teclas, e.key)) { e.preventDefault(); ir(teclas[e.key]); }
      }}
      onPointerDown={e => {
        if (e.pointerType === "mouse" && e.button === 0) arrasto.current = { x: e.clientX, inicio: e.currentTarget.scrollLeft, moveu: false };
      }}
      onPointerMove={e => {
        const a = arrasto.current;
        if (!a || !e.buttons) return;
        const deslocamento = a.x - e.clientX;
        if (!a.moveu && Math.abs(deslocamento) < 5) return;
        a.moveu = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.classList.add("arrastando");
        e.currentTarget.scrollLeft = a.inicio + deslocamento;
      }}
      onPointerUp={soltar} onPointerCancel={soltar} onLostPointerCapture={soltar}
      onPointerLeave={() => { if (!arrasto.current?.moveu) arrasto.current = null; }}>
      {Array.from({length: dias.length / 7}, (_, s) =>
        <div className="semana" key={s} aria-hidden={s !== semana}>
          {dias.slice(s * 7, s * 7 + 7).map(({data, chave}) => {
            const crises = registros.get(chave) ?? [];
            const segue=crises.some(c=>c.day!==chave);
            const max = crises.reduce<number | null>((m, c) => c.intensity == null ? m : Math.max(m ?? 0, c.intensity), null);
            return <button key={chave} disabled={chave<dias[minimo].chave || chave>atual} tabIndex={sel === chave ? 0 : -1} aria-pressed={sel === chave}
              aria-label={fmtDay(chave) + ", " + plural(crises.length,"crise","crises")+(segue?", continuação":"")}
              aria-current={chave === atual ? "date" : undefined} onClick={() => selecionar(chave)}>
              <span>{nomes[data.getDay()]}</span><strong>{data.getDate()}</strong>
              <i>{segue&&"↳"}{crises.length > 0 && <Marca intensidade={max}/>}</i>
            </button>;
          })}
        </div>)}
    </div>
  </section>;
}
