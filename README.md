# app-cefaleia

## Diário de Enxaqueca (PWA)

[Abrir o aplicativo](https://douglasg1997.github.io/app-cefaleia/)

O GitHub Pages oferece uma versão pessoal sem login. No primeiro acesso, aguarde o carregamento com internet. No Chrome ou Edge, use o botão de instalação no topo ou no Perfil. No iPhone, abra o endereço no Safari e use Compartilhar → Adicionar à Tela de Início.

Os registros ficam no armazenamento local do navegador. Não há sincronização, cópia automática ou migração da prévia. Quem tiver acesso ao mesmo perfil do navegador poderá ver os registros. Limpar os dados do site pode apagá-los. Use **Resumo → Exportar CSV** para guardar uma cópia dos registros.

O código está em **main**. A versão estática em **gh-pages** é gerada por `npm run build:pages` com o caminho /app-cefaleia/. Publique somente o conteúdo de dist nessa branch. A versão com contas, a seguir, usa outra compilação e exige a configuração da Cloudflare.

## Versão com servidor

React + Vite (PWA) no front. Cloudflare Workers + D1 no servidor.

## Rodar local
    npm install
    # Configure JWT_SECRET local em .dev.vars (mínimo de 32 caracteres)
    npm run db:local
    npm run dev:api                      # terminal 1 (API em :8787)
    npm run dev                          # terminal 2 (app)

## Publicar na Cloudflare
    npx wrangler d1 create cefaleia      # apenas se ainda não existir. Copie o database_id para wrangler.jsonc
    npx wrangler secret put JWT_SECRET
    npm run db:remote
    npm run deploy

## Telas e documentação

O botão Iniciar crise grava o horário imediatamente. Lume abre a intensidade em uma folha inferior, Brisa começa pela localização e Pulso abre a escala numérica. O menu Detalhar tudo permite editar a crise em oito etapas. O Histórico oferece rolagem horizontal por semana.

Consulte [o contexto do projeto](docs/CONTEXTO.md), [o contrato dos dados](docs/CONTRATO.md) e [os fluxos dos três temas](docs/DESIGN_V3.md). Para visualizar as telas neste computador, abra `preview/telas/index.html`. Para gerar a prévia interativa, rode `npm run previa`.

## Pendências
- Rate limiting em /api/login e /api/register: configurar regra de rate limiting da Cloudflare (WAF > Rate limiting rules) no painel. Ainda não feito.

## Próximos passos
- Check-in diário "dia sem crise" (precisa de tabela nova) para dar linha de base real aos gatilhos.
- Lembrete/notificação.
- Sincronização offline completa para a versão com contas.
