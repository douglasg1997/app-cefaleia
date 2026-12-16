# AGENTS.md — leia primeiro

Este arquivo orienta qualquer IA que continue este projeto. O contexto completo está em `docs/CONTEXTO.md`.

## O que é
PWA (mobile e desktop) para o Douglas registrar crises de enxaqueca e descobrir gatilhos e hábitos. Texto da interface sempre em português do Brasil.

## Stack
- Front: React 18 + Vite + TypeScript, PWA (`vite-plugin-pwa`), em `src/web/`.
- Servidor: Hono em Cloudflare Workers + banco D1, em `src/worker/index.ts`. Migrações em `migrations/`.
- [PWA publicado](https://douglasg1997.github.io/app-cefaleia/) no GitHub Pages, sem conta. Os registros ficam no navegador. O Douglas cuida da eventual implantação da versão com servidor na Cloudflare.
- [Repositório](https://github.com/douglasg1997/app-cefaleia) com código em `main` e arquivos estáticos em `gh-pages`.

## Regras de trabalho
1. Responda ao Douglas em português, direto: resposta primeiro, frases curtas, sem enfeite.
2. Contrato de dados em `docs/CONTRATO.md`; visual e fluxos em `docs/DESIGN_V3.md`; regras de usabilidade e acessibilidade em `docs/AJUSTES.md`. Se mudar um campo, atualize o contrato, a migração, o worker, `src/web/api.ts`/`opcoes.ts` e a prévia.
3. Não commite `.dev.vars`, segredos nem `node_modules`. `JWT_SECRET` em produção só via `wrangler secret put`.
4. Não envie nada ao GitHub, não publique e não faça deploy sem o Douglas pedir.
5. Uso em crise: toque único, alvos ≥48px, sem branco puro, sem piscar, sem animação contínua. Animações curtas e desativáveis.
6. O app mostra o que o usuário marcou, nunca afirma causa. Mantenha o aviso nos gatilhos.

## Comandos
```
npm run db:local       # aplica migrações somente ao D1 local
npm run dev:api        # Wrangler na porta 8787
npm run dev            # Vite com proxy /api/ para 8787
npm run build          # verifica Worker e web, gera a versão com servidor
npm run previa         # gera preview/diario-enxaqueca.html
npm run build:pages    # gera dist/ para GitHub Pages
```

As dependências já estão instaladas neste PC. As duas compilações usam a mesma pasta `dist/`. Para preparar o PWA público, rode `build:pages` por último. Compilar não publica.

## Cuidados com os dados

Preserve a chave `app-cefaleia.diario.v1` e os registros antigos com `side`. Use um perfil de navegador isolado para testes. A prévia, o Pages e o D1 têm dados independentes. Consulte [o contexto](docs/CONTEXTO.md) antes de mudar a persistência.
