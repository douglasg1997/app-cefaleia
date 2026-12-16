import { useEffect, useState } from "react";
import { Crisis, dayKey, fmtDay, fmtTime } from "./api";
import { Confirmacao } from "./Confirmacao";
import { CrisisForm } from "./CrisisForm";
import { DayCard } from "./DayCard";
import { Pergunta } from "./Pergunta";
import { gravarLocal, lerLocal } from "./store";
import { useCrises } from "./useCrises";
import { WeekStrip } from "./WeekStrip";

type Ask = { texto: string; sim: string; onSim: () => void; perigo?: boolean };
const DICA = "dica_vista";

export function Crises() {
  const k = useCrises();
  const [sel, setSel] = useState(dayKey(new Date()));
  const [last, setLast] = useState<Crisis | null>(null); // recem-criado, aguardando Detalhar/Desfazer
  const [editing, setEditing] = useState<Crisis | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState("");
  const [dica, setDica] = useState(() => lerLocal(DICA) !== "1");
  const todayKey = dayKey(k.today);

  useEffect(() => { if (!flash) return; const t = setTimeout(() => setFlash(""), 2000); return () => clearTimeout(t); }, [flash]);

  async function registrar(detalhar: boolean) {
    setAsk(null); setBusy(true);
    const c = await k.create(dayKey(new Date()));
    setBusy(false);
    if (c === null) return;
    if (dica) { gravarLocal(DICA, "1"); setDica(false); }
    if (c === "pendente") { setFlash("Sem conexão. Registro guardado; envio quando voltar."); return; }
    setSel(c.day);
    if (detalhar) setEditing(c); else setLast(c);
  }
  function registrarAgora() {
    const recente = [...k.list, ...(last ? [last] : [])].find((c) => Date.now() - new Date(c.at).getTime() < 60000 && c.at <= new Date().toISOString());
    if (!recente) { registrar(false); return; }
    setAsk({ texto: `Já registrou às ${fmtTime(recente.at)}. Registrar outra?`, sim: "Registrar outra", onSim: () => registrar(false) });
  }
  async function addToSelected() { const c = await k.create(sel); if (c && c !== "pendente") setEditing(c); }
  function pedirApagar(c: Crisis) {
    setAsk({
      texto: `Apagar o registro de ${fmtDay(c.day)}, ${fmtTime(c.at)}?`, sim: "Apagar", perigo: true,
      onSim: async () => { setAsk(null); if (await k.remove(c)) { if (last?.id === c.id) setLast(null); setFlash("Registro apagado"); } }
    });
  }
  async function desfazer(c: Crisis) { if (await k.remove(c)) setLast(null); }
  async function terminou(c: Crisis) { const n = await k.finish(c); if (n && last?.id === n.id) setLast(n); }
  async function closeForm(changed: boolean) {
    setEditing(null); setLast(null);
    if (changed) { setFlash("Salvo"); await k.load().catch(() => {}); }
  }

  if (editing) return <CrisisForm crisis={editing} onClose={closeForm} />;

  return (
    <>
      {ask && <Pergunta texto={ask.texto} sim={ask.sim} nao="Cancelar" perigo={ask.perigo} onSim={ask.onSim} onNao={() => setAsk(null)} />}
      {last && !ask && (
        <Confirmacao crisis={last} onDetail={() => { setEditing(last); setLast(null); }} onUndo={() => desfazer(last)}
          onAskRemove={() => pedirApagar(last)} onFinish={() => terminou(last)} onClose={() => setLast(null)} />
      )}
      {flash && <p className="flash" role="status">{flash}</p>}
      {k.pend > 0 && <p className="aviso">Aguardando envio: {k.pend}. Envio quando a conexão voltar.</p>}
      <button type="button" className="big" disabled={busy} onClick={registrarAgora}>{busy ? "Registrando..." : "Registrar enxaqueca agora"}</button>
      {dica && <p className="muted dica">Um toque grava agora. Detalhe depois.</p>}
      <button type="button" className="secondary wide" disabled={busy} onClick={() => registrar(true)}>Registrar e detalhar</button>
      {k.err && <p className="err" role="alert">{k.err}</p>}

      <WeekStrip days={k.days} today={todayKey} sel={sel} list={k.list} onSelect={setSel} />
      <div className="week-actions">
        <button type="button" className="link" onClick={() => k.setExtra(k.extra + 7)}>Mostrar mais 7 dias</button>
        {k.extra > 0 && <button type="button" className="link" onClick={() => k.setExtra(0)}>Voltar para a semana</button>}
      </div>

      <DayCard day={sel} today={todayKey} list={k.list.filter((c) => c.day === sel)} onAdd={addToSelected} onEdit={setEditing} onRemove={pedirApagar} onFinish={terminou} />
    </>
  );
}
