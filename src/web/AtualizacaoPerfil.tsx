import { useAtualizacao, verificarAtualizacao, versao } from "./atualizacao";
import { IconDesfazer, IconDownload } from "./Icons";

export function AtualizacaoPerfil({bloqueado}:{bloqueado:boolean}) {
  const {ultima,pronta,buscando,mensagem}=useAtualizacao();
  const demo=import.meta.env.MODE==="previa";
  return <section className="card manutencao atualizacao">
    <h3><IconDesfazer/>Atualizações</h3>
    <div className="estado-perfil"><span>{demo?"Versão da prévia":"Versão instalada"}</span><b>{versao}</b></div>
    {demo?<p>As atualizações ficam disponíveis no aplicativo publicado.</p>:<>
      <p className="muted small">Última verificação · {ultima?new Date(ultima).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):"Ainda não concluída"}</p>
      <div role="status">{pronta?<b>Nova versão disponível. {bloqueado?"Salve as alterações ou conclua a restauração primeiro.":"Seus registros salvos serão mantidos."}</b>:mensagem}</div>
      {pronta?<button className="primary" disabled={bloqueado} onClick={()=>location.reload()}><IconDownload/>Atualizar agora</button>:
        <button className="secondary" disabled={buscando} onClick={verificarAtualizacao}><IconDesfazer/>{buscando?"Verificando…":"Verificar atualizações"}</button>}
    </>}
  </section>;
}
