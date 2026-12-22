import { useEffect, useRef, useState } from "react";
import { dayKey, plural, type Profile } from "./api";
import { combinar, lerBackup, validarDiario, type Backup } from "./backup";
import { IconDownload, IconCheck, IconDesfazer } from "./Icons";
import { lerUltimoRemedio, gravarUltimoRemedio } from "./remedio";
import { chave, chaveDiario, gravarLocal, lerLocal, apagarLocal } from "./store";
import { lerAnimacoes, lerTema, salvarAnimacoes, salvarTema } from "./theme";

const demo=import.meta.env.MODE==="previa";
const key=chave(chaveDiario);
const dataBackup=chaveDiario+".ultimoBackup";
const aviso=key+".restaurado";
const quando=(iso:string)=>new Date(iso).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"});

function lerAtual(perfil:Profile) {
  const original=localStorage.getItem(key);
  if(original===null&&demo) throw new Error("Armazenamento da prévia indisponível.");
  const dados=original===null?{perfil,crises:[],dias:[]}:JSON.parse(original);
  dados.dias??=[];
  return {original,dados,diario:validarDiario(dados)};
}
function preparar(arquivo:Backup,perfil:Profile) {
  const atual=lerAtual(perfil);
  return {...atual,arquivo,...combinar(atual.diario,arquivo.diario)};
}

export function avisoRestauracao() {
  try {const msg=sessionStorage.getItem(aviso);sessionStorage.removeItem(aviso);return msg;} catch {return null;}
}

export function BackupPerfil({perfil,alterado,revisar}:{perfil:Profile;alterado:boolean;revisar:(ativo:boolean)=>void}) {
  const input=useRef<HTMLInputElement>(null);
  const [ultimo,setUltimo]=useState(()=>lerLocal(dataBackup));
  const [plano,planejar]=useState<ReturnType<typeof preparar>|null>(null);
  const [usarPerfil,setPerfil]=useState(false);
  const [usarTema,setTema]=useState(false);
  const [mensagem,informe]=useState("");
  const [ocupado,ocupar]=useState(false);
  const [erro,falha]=useState("");

  useEffect(()=>revisar(!!plano||ocupado),[revisar,plano,ocupado]);

  function exportar() {
    falha("");informe("");
    try {
      const {diario}=lerAtual(perfil);
      const criado=new Date().toISOString();
      const arquivo:Backup={formato:"app-cefaleia",versao:2,criado,demonstracao:demo,diario,
        preferencias:{tema:lerTema(),animacoes:lerAnimacoes(),ultimoRemedio:lerUltimoRemedio()}};
      const json=JSON.stringify(arquivo);
      lerBackup(json,demo);
      const url=URL.createObjectURL(new Blob([json],{type:"application/json"}));
      const link=document.createElement("a");
      link.href=url;
      link.download=(demo?"simulacao-":"")+"diario-"+dayKey(new Date())+"-"+criado.slice(11,19).replaceAll(":","")+".json";
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      setUltimo(criado);gravarLocal(dataBackup,criado);
      informe("Arquivo gerado. Confira se o download foi salvo antes de trocar de aparelho.");
    } catch {falha("Não foi possível gerar o backup. Confira as permissões de armazenamento e os registros do diário.");}
  }

  async function abrir(file:File) {
    planejar(null);falha("");informe("");ocupar(true);
    try {
      if(file.size>20*1024*1024) throw new Error("O arquivo ultrapassa 20 MB.");
      const arquivo=lerBackup(await file.text(),demo);
      const plano=preparar(arquivo,perfil);
      const vazio=!plano.diario.crises.length&&!plano.diario.dias.length&&!perfil.name&&!perfil.plans?.length;
      setPerfil(vazio);setTema(vazio);
      planejar(plano);
    } catch(e){falha(e instanceof Error?e.message:"Não foi possível abrir este arquivo.");}
    finally {ocupar(false);}
  }

  function restaurar() {
    if(!plano||alterado) return;
    const {original,dados,arquivo,crises,dias}=plano;
    try {
      if(localStorage.getItem(key)!==original) {
        planejar(null);falha("Seu diário mudou. Abra o arquivo novamente para revisar as diferenças.");return;
      }
      const novo={...dados,perfil:usarPerfil?{...arquivo.diario.perfil,email:perfil.email}:dados.perfil,
        crises:[...dados.crises,...crises],dias:[...dados.dias,...dias]};
      // Gravação única do diário. Quota excedida preserva o valor anterior.
      localStorage.setItem(key,JSON.stringify(novo));
    } catch {falha("Não foi possível gravar. Confira o espaço disponível. Seu diário foi preservado.");return;}
    if(usarTema) {
      salvarTema(arquivo.preferencias.tema);salvarAnimacoes(arquivo.preferencias.animacoes);
      if(arquivo.preferencias.ultimoRemedio) gravarUltimoRemedio(arquivo.preferencias.ultimoRemedio);
      else apagarLocal("ultimo_remedio");
    }
    try {sessionStorage.setItem(aviso,"Backup restaurado. "+plural(crises.length,"crise","crises")+" e "+plural(dias.length,"check-in","check-ins")+" adicionados.");} catch { /* O diário já foi salvo. */ }
    location.reload();
  }

  return <section className="card manutencao backup">
    <h3><IconDownload/>Backup e restauração</h3>
    <p>Salve o diário completo para usar neste ou em outro aparelho. Inclui crises, tomadas, check-ins, perfil, tratamentos e preferências. Rascunhos ficam de fora.</p>
    <div className="estado-perfil"><span>Último arquivo gerado</span><b>{ultimo?quando(ultimo):"Ainda nenhum"}</b></div>
    <p className="muted small">{demo?"Simulação · arquivos exclusivos da prévia. ":""}O JSON contém dados de saúde sem criptografia. Guarde em local privado. O app não envia o arquivo a um servidor.</p>
    {alterado&&<p role="status">Salve as mudanças do perfil antes de continuar.</p>}
    {!ultimo&&<p className="aviso">Faça um backup de tempos em tempos. Os registros só existem neste aparelho.</p>}
    <button className="primary" disabled={ocupado||alterado} onClick={exportar}><IconDownload/>Baixar backup</button>
    <input type="file" ref={input} hidden accept=".json,application/json" aria-label="Arquivo de backup" onChange={e=>{
      const file=e.target.files?.[0];e.target.value="";if(file) void abrir(file);
    }}/>
    <button className="secondary" disabled={ocupado||alterado} onClick={()=>input.current?.click()}><IconDesfazer/>{ocupado?"Lendo arquivo…":"Restaurar backup"}</button>
    {mensagem&&<p role="status">{mensagem}</p>}
    {erro&&<p role="alert" className="err">{erro}</p>}
    {plano&&<div className="revisar-backup" aria-live="polite">
      <h4>Revisar antes de restaurar</h4>
      <p>Backup de {quando(plano.arquivo.criado)} · {plano.arquivo.diario.perfil.name||"Sem nome"}</p>
      <div className="estado-perfil">Novas crises<b>{plano.crises.length}</b></div>
      <div className="estado-perfil">Novos check-ins<b>{plano.dias.length}</b></div>
      <p>{plano.repetidos} repetidos · {plano.conflitos} conflitos. Os registros atuais serão mantidos.</p>
      <label><input type="checkbox" checked={usarPerfil} onChange={e=>setPerfil(e.target.checked)}/>Substituir perfil e tratamentos pelos do arquivo ({plano.arquivo.diario.perfil.plans?.length??0} tratamentos)</label>
      <label><input type="checkbox" checked={usarTema} onChange={e=>setTema(e.target.checked)}/>Usar tema, animações e último remédio do arquivo</label>
      {!plano.crises.length&&!plano.dias.length&&<p>Nenhum registro novo para adicionar.</p>}
      <button className="primary" disabled={alterado||!(plano.crises.length||plano.dias.length||usarPerfil||usarTema)} onClick={restaurar}><IconCheck/>Confirmar restauração</button>
      <button className="secondary" onClick={()=>{planejar(null);falha("")}}>Cancelar</button>
    </div>}
  </section>;
}
