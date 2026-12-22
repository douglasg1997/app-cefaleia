import { useSyncExternalStore } from "react";
import { lerLocal, gravarLocal } from "./store";

export const versao="3.4.1";
const chave="ultimaVerificacao";
const base=import.meta.env.BASE_URL;
const publicado=import.meta.env.MODE==="pages";
const eventos=new Set<()=>void>();
let estado={pronta:false,buscando:false,ultima:publicado?lerLocal(chave):null,mensagem:""};
function mudar(delta:Partial<typeof estado>) {
  estado={...estado,...delta};
  eventos.forEach(f=>f());
}
function ouvir(f:()=>void) {
  eventos.add(f);
  return ()=>{eventos.delete(f)};
}
export const useAtualizacao=()=>useSyncExternalStore(ouvir,()=>estado);

async function conferirPagina() {
  if(!navigator.serviceWorker.controller) return;
  // O index pré-carregado pelo worker ativo aponta para o pacote que o próximo
  // carregamento usará. Comparar o arquivo também cobre uma janela retomada.
  const atual=document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src;
  const resposta=await fetch(base+"index.html",{cache:"no-store"});
  if(!resposta.ok) throw new Error();
  const html=await resposta.text();
  const arquivo=html.match(/<script\b[^>]*type="module"[^>]*src="([^"]+)"/)?.[1];
  if(!arquivo||!atual) throw new Error();
  if(new URL(arquivo,location.href).href!==atual) mudar({pronta:true,mensagem:""});
}
function esperar(worker:ServiceWorker) {
  return new Promise<void>((resolve,reject)=>{
    const fim=(ok:boolean)=>{
      clearTimeout(limite);
      worker.removeEventListener("statechange",alteracao);
      if(ok) resolve(); else reject(new Error());
    };
    const alteracao=()=>{
      if(worker.state==="activated") fim(true);
      else if(worker.state==="redundant") fim(false);
    };
    const limite=setTimeout(()=>fim(false),30000);
    worker.addEventListener("statechange",alteracao);
    alteracao();
  });
}

export async function verificarAtualizacao() {
  if(!publicado||estado.buscando||estado.pronta) return;
  if(!("serviceWorker" in navigator)) {
    mudar({mensagem:"Este navegador não permite verificar a instalação."});return;
  }
  mudar({buscando:true,mensagem:""});
  try {
    const registro=await navigator.serviceWorker.register(base+"sw.js",{scope:base,updateViaCache:"none"});
    if(!navigator.onLine) {
      await conferirPagina();
      mudar({mensagem:"Sem conexão. Tente novamente quando estiver online."});return;
    }
    if(!registro.installing && registro.active) await registro.update();
    const worker=registro.installing??registro.waiting??registro.active;
    if(!worker) throw new Error();
    if(worker.state!=="activated") await esperar(worker);
    await conferirPagina();
    const ultima=new Date().toISOString();
    gravarLocal(chave,ultima);
    mudar({ultima,mensagem:"Você está usando a versão mais recente."});
  } catch {
    mudar({mensagem:"Não foi possível verificar agora. Confira a conexão e tente novamente."});
  } finally {mudar({buscando:false});}
}

export function acompanharAtualizacoes() {
  if(!publicado) return;
  if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("controllerchange",()=>{
    void conferirPagina().catch(()=>{});
  });
  const retomar=()=>{
    if(document.hidden) return;
    if(!estado.ultima||Date.now()-Date.parse(estado.ultima)>60000) void verificarAtualizacao();
    else if("serviceWorker" in navigator) void conferirPagina().catch(()=>{});
  };
  window.addEventListener("online",verificarAtualizacao);
  window.addEventListener("pageshow",retomar);
  document.addEventListener("visibilitychange",retomar);
  window.setInterval(retomar,60*60*1000);
  void verificarAtualizacao();
}
