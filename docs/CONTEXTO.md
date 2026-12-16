# Contexto do projeto (para passar a outra IA)

## Distribuição

GitHub Pages usa o modo pages do Vite, preparado por npm run build:pages. Funciona sem conta, guarda os registros no navegador e não envia os dados ao Worker. A publicação estática usa a branch gh-pages. A compilação padrão mantém contas, autenticação e D1. A prévia em arquivo continua separada.

## Atualização de 16/12/2026

O histórico abaixo descreve a versão anterior. O app já compila. Dependências instaladas pelo espelho do Yarn autorizado por Douglas, sem alterar configurações globais. O arquivo package-lock.json registra as versões. As duas migrações foram aplicadas só ao D1 local. O identificador de produção ainda é provisório.

Validação em Chrome com conta de teste no Worker local, em cadastro, início, intensidade, localização, sintomas, alimentos, encerramento e Resumo anual. A API aceita até 400 dias por consulta. O Resumo consulta o período atual e o anterior separadamente. O proxy de desenvolvimento usa /api/ com a barra final para permitir o carregamento de api.ts.

Execute npm run previa para gerar preview/diario-enxaqueca.html, que usa a interface React e um armazenamento separado via src/web/previa.ts. Abra o HTML diretamente. A prévia usa perfil local sem senha e não importa contas da prévia antiga. Exemplos só pelo Perfil. A prévia não sincroniza com D1. A entrada para a versão com contas é npm run dev mais npm run dev:api.

O tema interno noite chama-se Lume. Consulte docs/DESIGN_V3.md para os fluxos atualizados. As artes de Brisa e Lume usam regiões das imagens fornecidas, em public/. Pulso usa SVG. Continuam pendentes a validação em celular físico, a instalação como PWA, os ícones PNG específicos e a configuração da Cloudflare por Douglas.


## Pedido original do Douglas
App mobile e desktop para registro de crises de enxaqueca. Objetivo: acompanhar crises para avaliar gatilhos e hábitos que possam causá-las.
- Cadastro com login. Perfil com sexo, peso, altura e IMC calculado automaticamente.
- Página de registros: mostra a semana (hoje, 3 dias antes e 3 depois). Permite registrar dias anteriores; dá para ver mais dias, mas o padrão é só a semana.
- Botão **muito grande** "Registrar enxaqueca agora": um toque grava na hora (para quem está em crise e não pode olhar muito o celular).
- Opção de detalhar a crise: lado da cabeça, intensidade, irradiação, duração e semelhantes. Também alimentos que possam ser gatilho.
- Página de Resumo com tudo publicado.
- Decisões dele: tudo em **PWA**, código no **GitHub**, hospedagem na **Cloudflare** (ele mesmo faz o deploy).
- Pediu avaliações de usabilidade, layout e design (feitas, aplicadas).
- Referências visuais que ele enviou: **Lume** (roxo noturno, lua que vira cronômetro, folha inferior), **Pulso** (grafite e menta, número grande 6/10, barras em degradê) e **Brisa** (creme e verde, rosto ilustrado para marcar onde dói, cartões de sintomas). Virou três temas: Noite (padrão), Pulso, Brisa.
- Sugestões de animação dele: lua vira cronômetro; ondas/barras seguem a intensidade; região da cabeça preenche aos poucos; sintomas ganham destaque ao toque. Recomendação dele: modo escuro padrão, registro em um toque, animações suaves e desativáveis, botões grandes para uma mão, detalhes depois, nada piscando nem em movimento contínuo.

## Estrutura
```
AGENTS.md                 regras e comandos
docs/CONTRATO.md          campos da crise, valores permitidos, API, telas
docs/DESIGN_V3.md         temas, tokens, fluxos (Início, folha, assistente, Histórico, Resumo, Perfil)
docs/AJUSTES.md           resultado das avaliações (usabilidade, layout, design); regras que continuam valendo
migrations/               0001 usuários e crises; 0002 campos de detalhe (listas em JSON/TEXT)
src/worker/index.ts       API Hono: /api/register, /login, /profile, /crises (GET, POST, PATCH, DELETE)
src/web/                  app React (ver abaixo)
preview/diario-enxaqueca.html   prévia autocontida (localStorage), mesma UX; é o que foi publicado como artefato
```

### Front (`src/web`)
- `App.tsx` abas Início, Histórico, Resumo, Perfil; `Auth.tsx` login/cadastro.
- `Inicio.tsx` saudação, "N dias sem crise", botão grande, crise em andamento (`Cronometro.tsx`), faixa da semana (`WeekStrip.tsx`).
- `Sheet.tsx` folha inferior pós-registro (dor Leve/Moderada/Forte, editar hora com `HoraPicker.tsx`, desfazer).
- `Assistente.tsx` detalhes em 8 passos (intensidade, onde dói com `ilustracoes/Rosto.tsx`, sintomas, duração, medicação, gatilhos, alimentos, observações e revisão).
- `Historico.tsx`, `DayCard.tsx`, `CrisisRow.tsx` lista e edição por dia.
- `Resumo.tsx`, `ResumoCorpo.tsx`, `CardsResumo.tsx`, `Gatilhos.tsx`, `GraficosPadrao.tsx`, `Distribuicoes.tsx`, `EficaciaRemedio.tsx`, `BarChart.tsx`, `csv.ts`.
- Lógica pura e testável com Node: `stats.ts`, `logic.ts` (rodar com `node --experimental-strip-types`).
- `api.ts` tipos e fetch (token em localStorage; 401 dispara evento `auth-expired`), `opcoes.ts` listas com rótulos, `pending.ts` fila de registros rápidos que falharam, `store.ts`, `theme.ts`, `teclado.ts`, `useCrises.ts`.
- Ilustrações SVG em `src/web/ilustracoes/` (Hero, Rosto, IconesSintomas).

## Decisões importantes
- Cada crise guarda `day` (dia local do cliente, AAAA-MM-DD) e `at` (UTC). Ao mudar `at`, o front envia também `day`. Dia passado sem hora usa 12:00:59.999 local e aparece como "sem hora".
- "Crise em andamento" = crise com `duration_min` nulo, com hora real, iniciada nas últimas 24 h. "Encerrar crise" grava `duration_min = agora − at`.
- Registro rápido tem proteção contra toque duplo (pergunta se registrar de novo dentro de 60 s) e falha de rede vira pendente.
- O ranking de gatilhos usa só crises com algum detalhe (hábito, alimento, sono ou estresse), mostra "X de Y", esmaece n<3 e avisa que não prova causa.
- Login: PBKDF2-SHA256 (100000 iterações, o máximo do Workers), token HMAC de 90 dias, comparação em tempo constante, `JWT_SECRET` mínimo 32 caracteres.
- Resumo é calculado no cliente a partir de `GET /api/crises` (até 400 dias).

## Estado anterior
- Feito: toda a API, migrações, app React, prévia, três rodadas de revisão (código, usabilidade, layout, design), design v3 com temas e animações.
- **Nunca compilado**: `npm install` não funcionou na rede do Douglas, então `tsc` e `vite build` nunca rodaram. Primeira tarefa de quem assumir: instalar, rodar `npm run build`, corrigir erros de tipo.
- **Não testado em execução**: worker contra D1 real, fluxo completo no navegador, PWA instalável, layout em celular real, arrastar da folha inferior.
- Git: 5 commits locais em `main`. O remoto `origin` aponta para o repositório do GitHub, que já tem um commit inicial próprio; falta integrar (`git pull --allow-unrelated-histories` ou rebase) e dar push, só quando o Douglas autorizar.

## Bloqueios conhecidos
- `registry.npmjs.org` dá timeout na rede dele (proxy local na porta 3128). `registry.yarnpkg.com` responde, mas usar espelho precisa de autorização dele. Alternativas: rede sem proxy, ou configurar o proxy do npm (`npm config set proxy`), ou instalar em outro computador.
- Cloudflare: criar o D1, colocar o `database_id` em `wrangler.jsonc`, `wrangler secret put JWT_SECRET`, rodar `npm run db:remote` e `npm run deploy`. É com o Douglas.
- Ícones PNG 192/512 do PWA ainda não existem (só `public/icon.svg`); necessários para instalar no iOS/Android com ícone bom.

## Próximos passos sugeridos na versão anterior
1. Instalar dependências, `npm run build`, corrigir.
2. Testar local: `npm run db:local`, `npm run dev:api`, `npm run dev`; percorrer cadastro, registrar agora, folha, assistente, encerrar, histórico, resumo, perfil, três temas, animações ligadas/desligadas.
3. Gerar ícones PNG; conferir manifest e service worker.
4. Limite de tentativas em `/api/login` e `/api/register` (regra de rate limiting da Cloudflare).
5. Check-in diário "dia sem crise" (tabela nova) para dar linha de base real aos gatilhos; lembretes; modo offline completo.
6. Testes automatizados do worker e de `stats.ts`/`logic.ts`.

## Modelo 3D da cabeça
`public/cabeca3d.html`: página única, sem dependências (WebGL próprio, malhas geradas por código). Camadas: pele, músculos, ossos e coluna, seios da face, meninges, cérebro, olhos, nervos (trigêmeo V1 a V3, facial, óptico, occipital), vasos. Gira por toque, pinça aproxima, toque numa parte mostra o texto. Link no Perfil (`ProfilePage.tsx`). Textos em `INFO` dentro do arquivo. Testado só no navegador do Claude (tela de celular emulada), não em aparelho real.
