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
    npx wrangler d1 create cefaleia      # copie o database_id para wrangler.jsonc
    npm run db:local
    npm run dev:api                      # terminal 1 (API em :8787)
    npm run dev                          # terminal 2 (app)

## Publicar na Cloudflare
    npx wrangler secret put JWT_SECRET
    npm run db:remote
    npm run deploy

## Telas (design v3)
- **Início**: saudação, ilustração do tema, "N dias sem crise", botão "Registrar enxaqueca agora" (1 toque), faixa da semana, última crise. Com crise em andamento (sem duração, hora real, últimas 24 h) mostra o cronômetro circular, linhas Intensidade/Sintomas/Medicação e "Encerrar crise"; depois, o cartão "Registro salvo".
- **Bottom sheet** após registrar: hora editável, Leve/Moderada/Forte, Salvar, "Agora não", Desfazer (10 s) e "Detalhar tudo".
- **Assistente de detalhes** (8 passos): intensidade, onde dói (rosto), sintomas, duração, medicação, gatilhos, alimentos, observações e revisão.
- **Histórico**, **Resumo** e **Perfil** (seletor de tema Noite/Pulso/Brisa e animações Ligadas/Desligadas). Tema via atributo `data-tema` e animações via `data-anim` no `<html>`.
- Editar a hora do registro envia `at` no PATCH; o worker precisa aceitar `at` e `day`.

## Pendências
- Rate limiting em /api/login e /api/register: configurar regra de rate limiting da Cloudflare (WAF > Rate limiting rules) no painel. Ainda não feito.

## Próximos passos
- Check-in diário "dia sem crise" (precisa de tabela nova) para dar linha de base real aos gatilhos.
- Lembrete/notificação.
- Sincronização offline completa para a versão com contas.
