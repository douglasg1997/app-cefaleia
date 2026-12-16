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

## Telas (design v3)
- **Início**: saudação, ilustração do tema, "N dias sem crise", botão "Registrar enxaqueca agora" (1 toque), faixa da semana, última crise. Com crise em andamento (sem duração, hora real, últimas 24 h) mostra o cronômetro circular, linhas Intensidade/Sintomas/Medicação e "Encerrar crise"; depois, o cartão "Registro salvo".
- **Bottom sheet** após registrar: hora editável, Leve/Moderada/Forte, Salvar, "Agora não", Desfazer (10 s) e "Detalhar tudo".
- **Assistente de detalhes** (7 passos): intensidade, onde dói (rosto), sintomas, duração e remédio, gatilhos, alimentos, observações e revisão.
- **Histórico**, **Resumo** e **Perfil** (seletor de tema Noite/Pulso/Brisa e animações Ligadas/Desligadas). Tema via atributo `data-tema` e animações via `data-anim` no `<html>`.
- Editar a hora do registro envia `at` no PATCH; o worker precisa aceitar `at` e `day`.

## Pendências
- Rate limiting em /api/login e /api/register: configurar regra de rate limiting da Cloudflare (WAF > Rate limiting rules) no painel. Ainda não feito.

## Próximos passos
- Check-in diário "dia sem crise" (precisa de tabela nova) para dar linha de base real aos gatilhos.
- Lembrete/notificação.
- Modo offline completo (hoje só o registro rápido de crise fica pendente e é reenviado).
