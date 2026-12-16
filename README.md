# Diário de Enxaqueca (PWA)

React + Vite (PWA) no front. Cloudflare Workers + D1 no servidor.

## Rodar local
    npm install
    npx wrangler d1 create cefaleia      # copie o database_id para wrangler.jsonc
    npm run db:local
    npm run dev:api                      # terminal 1 (API em :8787)
    npm run dev                          # terminal 2 (app)

## Publicar
    npx wrangler secret put JWT_SECRET
    npm run db:remote
    npm run deploy

## Pendências
- Rate limiting em /api/login e /api/register: configurar regra de rate limiting da Cloudflare (WAF > Rate limiting rules) no painel. Ainda não feito.

## Próximos passos
- Check-in diário "dia sem crise" (precisa de tabela nova) para dar linha de base real aos gatilhos.
- Lembrete/notificação.
- Modo offline completo (hoje só o registro rápido de crise fica pendente e é reenviado).
