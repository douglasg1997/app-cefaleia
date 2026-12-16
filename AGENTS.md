# AGENTS.md — leia primeiro

Este arquivo orienta qualquer IA que continue este projeto. O contexto completo está em `docs/CONTEXTO.md`.

## O que é
PWA (mobile e desktop) para o Douglas registrar crises de enxaqueca e descobrir gatilhos e hábitos. Texto da interface sempre em português do Brasil.

## Stack
- Front: React 18 + Vite + TypeScript, PWA (`vite-plugin-pwa`), em `src/web/`.
- Servidor: Hono em Cloudflare Workers + banco D1, em `src/worker/index.ts`. Migrações em `migrations/`.
- Hospedagem: Cloudflare (Workers com assets estáticos). O Douglas faz o deploy dele mesmo.
- Repositório: https://github.com/douglasg1997/app-cefaleia (o histórico local ainda não foi enviado; ver "Estado").

## Regras de trabalho
1. Responda ao Douglas em português, direto: resposta primeiro, frases curtas, sem enfeite.
2. Contrato de dados em `docs/CONTRATO.md`; visual e fluxos em `docs/DESIGN_V3.md`; regras de usabilidade e acessibilidade em `docs/AJUSTES.md`. Se mudar um campo, atualize o contrato, a migração, o worker, `src/web/api.ts`/`opcoes.ts` e a prévia.
3. Não commite `.dev.vars`, segredos nem `node_modules`. `JWT_SECRET` em produção só via `wrangler secret put`.
4. Não envie nada ao GitHub, não publique e não faça deploy sem o Douglas pedir.
5. Uso em crise: toque único, alvos ≥48px, sem branco puro, sem piscar, sem animação contínua. Animações curtas e desativáveis.
6. O app mostra o que o usuário marcou, nunca afirma causa. Mantenha o aviso nos gatilhos.

## Comandos
```
npm install            # a rede do Douglas bloqueia registry.npmjs.org; veja "Bloqueios"
npm run build          # tsc worker + tsc web + vite build (validado localmente)
npm run dev:api        # wrangler dev na porta 8787
npm run dev            # vite, com proxy /api para 8787
npm run db:local       # aplica migrações no D1 local
```
Primeira configuração: `npx wrangler d1 create cefaleia` e colocar o `database_id` em `wrangler.jsonc`; `.dev.vars` com `JWT_SECRET` (≥32 caracteres).

## Estado em uma frase
Compilação e migrações locais validadas. Fluxos testados em Chrome. Use npm run previa para atualizar a prévia HTML local. Para o GitHub Pages, use npm run build:pages. A versão Cloudflare com contas permanece separada.
