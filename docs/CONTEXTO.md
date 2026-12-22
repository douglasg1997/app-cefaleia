# Diário de Enxaqueca — continuidade em 18/12/2026

Avaliações e plano do que falta: [docs/avaliacoes/plano.md](avaliacoes/plano.md).

## Versão 3.5.0 · pendências das avaliações (22/12/2026)

- Crise sem fim continua "em andamento" por até 72 h (antes 24 h). O app pergunta se a dor continua depois de 8 h.
- Um só bloco de remédio na crise; lembrete de backup (nunca feito ou há mais de 30 dias); botão Voltar do celular fecha a tela aberta.
- CSV com vírgula decimal; desfazer vários apagados; Diário acompanha a virada do dia.
- 3D: nervo supraorbital (trajeto aproximado) e explicações curtas.
- Mantido como está: primeiro passo diferente em cada tema; limite do alerta de remédio (10 dias em 30); "sem hora" continua reconhecido por 12:00:59.999.

## Versão 3.3.0 · datas, facilidade de uso e acessibilidade (22/12/2026)

- Datas: a contagem sem crise usa o fim da crise; remédio após a meia-noite; a data pode avançar ou voltar.
- Uso: dor agora em três botões (número exato opcional), "Agora" e "Pior", alívio antes do impacto, pergunta sobre ontem mesmo com outro cartão, gatilhos no topo de Padrões.
- Design: pontos no calendário, sete colunas em 320 px, bordas com 3:1, Brisa um pouco menos claro.
- Antes de publicar, rode também `node tests/datas.mjs`.

## Versão 3.2.1 · correções (22/12/2026)

- "A dor passou" não cobre mais "Evolução da crise" nem fica sob a navegação. A causa era o transform da animação no cartão `.cron`.
- Retomar rascunho junta notas de dor e tomadas item a item (`src/web/mesclar.ts`, teste em `tests/rascunho.mjs`). Registro novo mantém a hora de início.

## Retomar em casa · versão 3.2.0

O [PWA](https://douglasg1997.github.io/app-cefaleia/) funciona sem conta. Cada navegador guarda seu próprio diário. O [GitHub](https://github.com/douglasg1997/app-cefaleia) guarda o projeto. A troca de computador exige levar separadamente os registros que existirem apenas no computador antigo.

### Transferir o diário

1. No aparelho de origem, salve as edições pendentes. Em **Perfil → Backup e restauração → Baixar backup**, confira o download de `diario-*.json`. O arquivo contém dados de saúde sem criptografia. Mantenha-o em armazenamento pessoal protegido e fora do repositório.
2. Abra o PWA no aparelho de destino, no navegador que vai usar diariamente. Se já houver dados, faça uma cópia local deles primeiro. Em **Perfil → Restaurar backup**, selecione o JSON e confira as contagens de novos registros, repetidos e conflitos.
3. Confira as opções de perfil, tratamentos e preferências. Os registros locais prevalecem nos conflitos. Selecione **Confirmar restauração** e confira Diário e Resumo. Rascunhos ficam fora da cópia. Os backups da simulação são exclusivos da prévia.
4. Se o diário já está no celular e você continuará usando esse aparelho, basta mantê-lo no mesmo navegador. Evite limpar os dados do site para atualizar o PWA.

### Preparar o projeto em outro computador

Instale Git e Node.js com npm. A referência local é Node.js 24.21.0. No terminal, execute o bloco abaixo e abra `preview/diario-enxaqueca.html` para experimentar 60 dias fictícios.

```sh
git clone https://github.com/douglasg1997/app-cefaleia.git
cd app-cefaleia
npm ci
npm run previa
```

Para testar a versão estática, execute `npm run build:pages` e depois `npm run dev -- --mode pages` para desenvolver localmente. Use um perfil isolado do navegador. Confira o PWA compilado com `npx vite preview --mode pages` na URL mostrada pelo Vite. A versão com servidor é opcional. As instruções do PC antigo abaixo são históricas.

Leia [AGENTS.md](../AGENTS.md), [CONTRATO.md](CONTRATO.md), [DESIGN_V3.md](DESIGN_V3.md) e [AJUSTES.md](AJUSTES.md). Trabalhe em `main`. A publicação estática usa `gh-pages` e exige pedido do Douglas para cada nova entrega. Nunca envie credenciais, arquivos `.dev.vars`, backups ou dados pessoais. Mantenha a chave `app-cefaleia.diario.v1` e a leitura de registros antigos com `side`.

### Validação de 18/12

A versão 3.2.0 passou nas quatro suítes de teste, na compilação Pages e na verificação TypeScript do Worker. Em Chrome isolado a 360 × 740, nos três temas, a sequência 8 → 6 → 4 passou a 4 → 6 → 4 após corrigir a primeira leitura. Perfil, período e aba foram preservados ao navegar. Na atualização local da versão 3.1.0 para a 3.2.0 o registro de teste foi preservado e o PDF e o backup funcionaram offline. Localize no histórico de main e gh-pages os commits com 3.2.0.

### Mudanças e próximos passos

- As três aparências usam Início, Diário, Resumo e Perfil. O Diário começa a semana no domingo e indica continuações. A tela de crise separa a última nota do pico. A edição atua na medição selecionada e recalcula o pico.
- `src/web/sessao.ts` mantém em memória rascunhos de perfil e check-in, período, aba e posição do Resumo durante a navegação. Salve os dados antes de recarregar ou trocar de aparelho.
- O relatório em tela tem seções recolhíveis. A evolução do PDF compara o período selecionado com o período imediatamente anterior de igual duração. A regra substitui a divisão em metades da versão anterior.
- Antes de uma nova publicação, rode `node tests/backup.mjs`, `node tests/insights.mjs`, `node tests/acompanhamento.mjs`, `node tests/relatorio.mjs` e `node tests/rascunho.mjs`. Execute `npm run build` antes de `npm run build:pages`, pois ambos usam `dist/`.
- Pendências de validação em aparelhos físicos incluem retorno do Android, teclado, áreas seguras, atualização do PWA instalado e restauração em outro dispositivo. Use dados fictícios. Verifique também a edição de notas empatadas, crises que atravessam a meia-noite e períodos personalizados.

## Histórico anterior à versão 3.2.0

Douglas aprovou a publicação no GitHub Pages. A versão estática está em `gh-pages` no commit `c6722b2`. Veja [a comparação](../preview/revisao-fluxo.html) e [a prévia interativa](../preview/diario-enxaqueca.html).

- Etapa 2.0 · Perfil traz versão instalada, busca de atualização e backup JSON local no PWA. O app verifica a versão ao abrir, ao voltar para a janela e periodicamente. O botão Atualizar agora recarrega a interface. A versão é definida em src/web/atualizacao.ts. Manter skipWaiting e clientsClaim e testar a troca de versão em perfil isolado.
- A cópia inclui perfil, todas as crises e check-ins, tema, animações e último remédio. O JSON não é criptografado. Importação por confirmação, sem apagar dados locais. Não há restauração de rascunhos, tokens ou preferências de instalação. A prévia usa arquivos próprios. Testes com node tests/backup.mjs.
- Tipos de dor exibe ícones e contador de escolhas nos três temas. Veja [as capturas](../preview/tipos-de-dor.png). A lista pain_types continua compatível com registros antigos.
- Ações principais acima do check-in e da navegação. A intensidade no Lume fecha a folha, o Brisa salva a localização diretamente e a escala aceita arrastar. A confirmação prioriza alívio e reabertura.
- O histórico cria registros apenas ao salvar. Cada edição usa uma chave por crise ou, para uma nova, por dia. Os rascunhos podem ser retomados por 12 horas. O histórico permite editar e remover check-ins. O botão Sim abre diretamente o registro de ontem.
- Horários digitáveis. Tomei remédio agora preenche o horário ao abrir a primeira edição. A resposta rápida de alívio é uma categoria, separada das médias numéricas. A migração 0007 foi aplicada apenas ao D1 local.
- Os testes usaram dados fictícios em Chrome isolado. Incluíram os três temas, tamanhos móveis emulados, armazenamento local, D1 local, rascunhos, check-in, uso offline e CSV. Ainda falta validar em aparelho físico.

## Entrega anterior

Nesta sessão o Douglas pediu, em ordem: ajustes da nutricionista Dani (sintomas, remédio, alívio 0 a 10, gatilhos), duas rodadas de usabilidade, correção visual, melhoria do fluxo de registro (check-in diário, fim da crise com hora, remédio com horário) e, por último, **vários tipos de dor no mesmo registro**. Tudo foi testado e publicado no [GitHub Pages](https://douglasg1997.github.io/app-cefaleia/). No [repositório](https://github.com/douglasg1997/app-cefaleia), a última entrega de código está em `main` no commit `9f3009b` e o PWA em `gh-pages` no commit `202adba`. Aguarde a próxima solicitação do Douglas antes de enviar algo ao GitHub ou publicar.

**Pendências para o próximo passo (nenhuma foi pedida ainda):**
- As migrações 0004 a 0007 só foram aplicadas ao D1 local. O D1 remoto e o `database_id` em `wrangler.jsonc` são do Douglas.
- Confirmar com a Dani o limite do alerta de remédio (hoje: mais de 10 dias com remédio nos últimos 30).
- Não feito: fila offline para alterações (PATCH) na versão com conta, lembrete diário, botão Voltar do celular sem aviso, PNG 192/512 e teste em aparelho físico.
- Limites conhecidos: registros antigos sem `intensity_approx` entram na média como nota exata; `previa.ts` valida menos que o Worker.
- As capturas em `preview/telas` e `preview/comparacao` estão desatualizadas. Pulso e Brisa foram menos testados no navegador que o Lume.

| Ambiente | Como executar | Onde ficam os dados |
| --- | --- | --- |
| PWA publicado | `npm run build:pages` gera `dist/` com base `/app-cefaleia/` | `localStorage` na chave `app-cefaleia.diario.v1`, sem login ou sincronização |
| Prévia | `npm run previa` e abrir [o HTML](../preview/diario-enxaqueca.html) | `cefaleia.previa.v5` com 60 dias fictícios, ou `cefaleia.previa.v4` na opção anterior |
| Versão com contas | `npm run db:local`, depois `npm run dev:api` e `npm run dev` em terminais separados | Worker Hono e D1 local. Aplicar as migrações locais em cada computador |

**Preserve os registros do Douglas.** Limpar os dados do site pode apagá-los. Para transferência use Perfil → Baixar backup. A exportação CSV fica em Resumo → Relatório → Exportar crises (CSV). Não há restauração automática por CSV. Teste apenas com dados fictícios em perfil isolado. O Pages e a prévia usam `src/web/previa.ts` e `store.ts`. Mudanças no Worker não migram o armazenamento do navegador.

## Histórico das alterações publicadas

Fluxo de registro (avaliação de 16/12/2026, relatório em docs/avaliacao-fluxo.html). Migração 0005 e rotas /api/dias novas (só aplicadas ao D1 local):
- **Check-in diário.** Cartão no Início: "Ontem teve crise?" (Sim abre o Histórico de ontem; Não grava o dia) e "Hoje foi sem crise". Depois dá para acrescentar sono, estresse, hábitos e alimentos. Na etapa 1 dos Insights, a comparação usa dias com dor e dias sem crise confirmados. Cada lista tem sua própria base.
- **A dor passou.** O botão grava o fim agora (1 toque). "Passou antes? Informar a hora" oferece há 30 min, 1 h, 2 h ou outra hora. Crise aberta há mais de 8 h pergunta "Ainda está com dor?". "A dor voltou" reabre a crise recém-encerrada. "Registrar outra crise" aparece após 2 h.
- **Remédio.** "Tomei remédio agora" grava o último remédio em um toque (campo med_at); no assistente há "A que horas?". Duas horas depois o Início pergunta se ajudou (cartão Completar). O Resumo mostra tempo até o remédio e alívio com remédio cedo versus tarde.
- **Cartão Completar:** alívio pendente, crise sem duração (mais de 24 h) e crise recente sem gatilhos. "Agora não" dispensa (chave completar_dispensadas).
- **Intensidade.** A faixa Leve/Moderada/Forte grava intensity_approx = 1 (Lume e linha de faixa do Cronômetro). Só notas 0 a 10 entram na média; as faixas são contadas à parte.
- **Hora.** HoraPicker tem "Agora/Há 30 min/Há 1 h/Há 2 h", "Ontem" e, para registros "sem hora", o período do dia (campo period). Os minutos passam para a hora seguinte.
- **Assistente.** Salva só os campos alterados. O rascunho é mesclado com a crise atual (não apaga o que mudou depois). "Descartar rascunho" visível. "Nenhum destes" (triggers_reviewed). Vinho ou cerveja marcam Álcool. "Registrar crise neste dia" não deixa registro vazio se for fechado sem mudanças.
- **Resumo.** Alerta de remédio usa os últimos 30 dias (limite de 10 dias a confirmar com a Dani). Exporta também o CSV de check-ins.
- **Textos.** "A dor passou" em todo lugar, "Registrar crise passada" nos três temas, "Diário" e "Insights" também no título, "A dor foi para…", "Sair sem salvar as edições?".
- Não feito: fila offline para alterações (PATCH) na versão com conta, lembrete diário (sem push no GitHub Pages) e agrupamento visual de álcool/vinho/cerveja.

Menos toques (avaliação de usabilidade de 16/12/2026, relatório em docs/avaliacao-usabilidade.html):
- Folha do Lume grava a faixa de dor e a hora ao tocar, mostra "Salvo" e fecha com "Pronto". Não há mais botão Salvar nem perda de dados ao fechar.
- Assistente: "Salvar" fixo no rodapé (no lugar de "Pular"). Sete passos: Hábitos e Alimentos viraram "Gatilhos e hábitos", com sono em atalhos (4 a 9 h) e o ajuste fino. A Duração some quando a crise está em andamento. Os atalhos do Cronômetro e do Início usam os índices 0 a 6 (Duração = 3, Medicação = 4, Gatilhos = 5).
- Rascunho do assistente em localStorage (chave rascunho_assistente, 12 h, um registro por vez). Descartar ou salvar apaga.
- Medicação: chip "Repetir: ..." com o último remédio (chave ultimo_remedio), quantidade 1 ao escolher o nome, alívio 0 a 10 recolhido.
- Ao encerrar a crise, o cartão "Registro salvo" pergunta o alívio em três botões (2, 5 ou 9).
- "Mais sintomas" aberto na primeira vez, extras em ordem de frequência. No Brisa, Vômito entra na grade e Cheiro incomoda vai para "Mais sintomas".
- Histórico apaga na hora e mostra "Desfazer" por 10 s (recria o registro com id novo). Lápis e lixeira ficaram mais afastados.

Não feito: botão Voltar do celular ainda sai do app sem aviso; ideias menores do relatório (CSV no topo, atalhos "Agora" e "Há 1 h", "Encerrar" desfazível).

Ajustes pedidos pela nutricionista Dani (16/12/2026): doze sintomas novos em "Mais sintomas"; remédio com opções Dipirona, Ibuprofeno, Paracetamol e Outro, dose (500 mg, 750 mg, 1 g, Outro) e quantidade de comprimidos; alívio do remédio em escala de 0 a 10; hábitos "Excesso de cafeína", "Excesso de telas", "Exercício físico intenso" e "Uso excessivo de analgésicos"; alimentos "Ultraprocessados", "Fast food" e "Molhos prontos" no lugar de Glutamato. Migração 0004 aplicada só ao D1 local. As capturas em preview/telas e preview/comparacao ainda mostram a versão anterior.

- A tela de detalhes tem oito etapas opcionais. Duração e Medicação são independentes. Os atalhos usam índices a partir de zero em `Inicio.tsx` e `Cronometro.tsx`.
- **Tipo de dor aceita vários** (latejante e queimação juntos). Campo novo `pain_types` (lista); `pain_type` espelha o primeiro por compatibilidade. Migração 0006 converte os registros antigos. `tipoDor()` junta os rótulos; o Resumo conta cada tipo.
- Tipo de dor e Irradiou para aceitam Outro com até 200 caracteres. Os textos aparecem na revisão, no resumo e no CSV. Desmarcar Outro e salvar limpa o texto correspondente.
- Onde dói aceita várias regiões. `src/regioes.ts` agrupa esquerda e direita em ambos, preservando as outras regiões. O campo `sides` guarda a lista. O campo antigo `side` espelha a primeira região. A migração 0003 e a leitura local preservam registros antigos.
- `Stepper.tsx` reserva espaço para Limpar. O botão + do sono permanece no lugar. `ilustracoes/IconeOpcao.tsx` fornece ícones para hábitos e alimentos.
- O histórico tem rolagem horizontal por toque, mouse e teclado em `Semanas.tsx`. Veja [as telas internas](../preview/telas/index.html) e [os fluxos rápidos](../preview/comparacao/index.html). As capturas são estáticas e precisam ser atualizadas separadamente da prévia.

## Validação da entrega

- Passaram `npm run build`, `npm run previa` e `npm run build:pages`. As duas compilações escrevem em `dist/`. Antes de uma publicação autorizada no Pages, gere a versão pages por último e confira o escopo `/app-cefaleia/` no manifesto. A branch estática recebe apenas o conteúdo dessa saída e `.nojekyll`.
- Chrome com larguras de 320 e 420 px nos três temas. Testados o histórico, a edição de registro antigo, as regiões simultâneas, os campos livres, a posição do botão +, a revisão, o resumo e o perfil.
- Testes no D1 local com conta fictícia cobriram criação, alteração, consulta e limpeza dos campos. Na URL pública, o Chrome não apontou erros de instalação. Após o carregamento online, o teste abriu o app offline, editou uma crise, reabriu e conferiu o resumo e o CSV. Ainda falta validar a instalação em aparelho físico.
- Os scripts auxiliares em `.wrangler/test/` são locais e não versionados. Não execute scripts antigos de publicação. Para repetir a verificação pública em perfil temporário neste PC, use `node .wrangler/test/pwa.cjs https://douglasg1997.github.io/app-cefaleia/`.

## Ambiente e pendências

Dependências instaladas com o espelho do Yarn autorizado para esta instalação, após timeout do npm. A configuração global foi preservada. Há um `package-lock.json`. O proxy Vite usa `/api/` com barra final.

O D1 remoto e o segredo de produção continuam sob responsabilidade de Douglas. O identificador em `wrangler.jsonc` é provisório. Antes de disponibilizar contas, revisar a limitação de tentativas de cadastro e login. Check-in de dias sem crise, lembretes, sincronização com contas e testes versionados são ideias para discutir.

## Pedido original do Douglas
App mobile e desktop para registro de crises de enxaqueca. Objetivo: acompanhar crises para avaliar gatilhos e hábitos que possam causá-las.
- Cadastro com login. Perfil com sexo, peso, altura e IMC calculado automaticamente.
- Página de registros: mostra a semana (hoje, 3 dias antes e 3 depois). Permite registrar dias anteriores; dá para ver mais dias, mas o padrão é só a semana.
- Botão **muito grande** "Registrar enxaqueca agora": um toque grava na hora (para quem está em crise e não pode olhar muito o celular).
- Opção de detalhar a crise: lado da cabeça, intensidade, irradiação, duração e semelhantes. Também alimentos que possam ser gatilho.
- Etapa 1 dos Insights publicada nos três temas. Os botões 30 dias, 90 dias, 6 meses e 1 ano ficam visíveis acima de Personalizar período.
- Decisões dele: tudo em **PWA**, código no **GitHub**, hospedagem na **Cloudflare** (ele mesmo faz o deploy).
- Pediu avaliações de usabilidade, layout e design (feitas, aplicadas).
- Referências visuais que ele enviou: **Lume** (roxo noturno, lua que vira cronômetro, folha inferior), **Pulso** (grafite e menta, número grande 6/10, barras em degradê) e **Brisa** (creme e verde, rosto ilustrado para marcar onde dói, cartões de sintomas). O tema padrão Lume usa o identificador interno `noite`.
- Sugestões de animação dele: lua vira cronômetro; ondas/barras seguem a intensidade; região da cabeça preenche aos poucos; sintomas ganham destaque ao toque. Recomendação dele: modo escuro padrão, registro em um toque, animações suaves e desativáveis, botões grandes para uma mão, detalhes depois, nada piscando nem em movimento contínuo.

## Estrutura
```
AGENTS.md                 regras e comandos
docs/CONTRATO.md          campos da crise, valores permitidos, API, telas
docs/DESIGN_V3.md         temas, tokens, fluxos (Início, folha, assistente, Histórico, Resumo, Perfil)
docs/AJUSTES.md           resultado das avaliações (usabilidade, layout, design); regras que continuam valendo
migrations/               0001 usuários e crises; 0002 detalhes; 0003 regiões e campos livres; 0004 remédio e sintomas; 0005 check-in e horários; 0006 tipos de dor (vários); 0007 categoria de alívio
src/worker/index.ts       API Hono: /api/register, /login, /profile, /crises (GET, POST, PATCH, DELETE)
src/web/                  app React (ver abaixo)
preview/diario-enxaqueca.html   prévia autocontida (localStorage), separada do PWA publicado
```

### Front (`src/web`)
- `App.tsx` abas Início, Histórico, Resumo, Perfil; `Auth.tsx` login/cadastro.
- `Inicio.tsx` saudação, "N dias sem crise", botão grande, crise em andamento (`Cronometro.tsx`), faixa da semana (`WeekStrip.tsx`).
- `Sheet.tsx` folha inferior pós-registro (dor Leve/Moderada/Forte, editar hora com `HoraPicker.tsx`, desfazer).
- `Assistente.tsx` tem sete etapas, seis durante a crise. Veja `docs/DESIGN_V3.md`.
- `Historico.tsx`, `DayCard.tsx`, `CrisisRow.tsx` lista e edição por dia.
- `Resumo.tsx`, `ResumoCorpo.tsx`, `CardsResumo.tsx`, `Gatilhos.tsx`, `GraficosPadrao.tsx`, `Distribuicoes.tsx`, `EficaciaRemedio.tsx`, `BarChart.tsx`, `csv.ts`.
- Lógica pura e testável com Node: `stats.ts`, `logic.ts` (rodar com `node --experimental-strip-types`).
- `api.ts` tipos e fetch (token em localStorage; 401 dispara evento `auth-expired`), `opcoes.ts` listas com rótulos, `pending.ts` fila de registros rápidos que falharam, `store.ts`, `theme.ts`, `teclado.ts`, `useCrises.ts`.
- Ilustrações SVG em `src/web/ilustracoes/` (Hero, Rosto, IconesSintomas).

## Decisões importantes
- Cada crise guarda `day` (dia local do cliente, AAAA-MM-DD) e `at` (UTC). Ao mudar `at`, o front envia também `day`. Dia passado sem hora usa 12:00:59.999 local e aparece como "sem hora".
- "Crise em andamento" = crise com `duration_min` nulo, com hora real, iniciada nas últimas 72 h. "Encerrar crise" grava `duration_min = agora − at`.
- Registro rápido tem proteção contra toque duplo (pergunta se registrar de novo dentro de 60 s) e falha de rede vira pendente.
- O ranking de gatilhos usa só crises com algum detalhe (hábito, alimento, sono ou estresse), mostra "X de Y", esmaece n<3 e avisa que não prova causa.
- Login: PBKDF2-SHA256 (100000 iterações, o máximo do Workers), token HMAC de 90 dias, comparação em tempo constante, `JWT_SECRET` mínimo 32 caracteres.
- O Resumo é calculado no cliente. A versão com servidor consulta o período atual e o anterior separadamente, com limite de 400 dias por consulta.

## Modelo 3D da cabeça
Desde a 3.4.0 usa um modelo anatômico real. `public/cabeca3d.html` (WebGL2 próprio, sem dependências) carrega `public/cabeca3d/modelo.bin.gz` (2,1 MB, no cache offline) e `nomes-pt.js`. Camadas, toque para ver o nome e "Onde dói?" (lado e região, por distância a um ponto). Segue o tema do app. Link no Perfil (`ProfilePage.tsx`).
Fonte: Z-Anatomy e BodyParts3D, CC BY-SA 4.0 (`public/cabeca3d/LICENCA.md`); manter o crédito. Para gerar de novo: `blender --background --factory-startup --disable-autoexec Startup.blend --python ferramentas/exportar-modelo3d.py -- pasta-de-saida`.
Na 3D, "Cérebro e meninges" deixa músculos e ossos transparentes; a lista junta os dois lados. Todas as peças têm nome em português.
Pendências: nomes em português e listas por região sem revisão profissional; os nervos occipitais (maior, menor, terceiro) e o auriculotemporal são desenho próprio em `public/cabeca3d/nervos-esquema.js` (trajeto aproximado, laranja, sem revisão); o supraorbital também; explicações curtas em `public/cabeca3d/descricoes.js`; não testado em aparelho real.

## Insights · etapa 1 no GitHub Pages

Galeria em preview/insights.html, com 36 capturas de exemplo. A prévia interativa continua em preview/diario-enxaqueca.html. Testes de cálculo com node tests/insights.mjs. Não houve alteração do armazenamento, da API nem do banco. Os arquivos de interface adicionais são CalendarioDor.tsx, Evolucao.tsx, Padroes.tsx, Tratamento.tsx e insights.css. O cálculo por dia fica em insights.ts. CardsResumo.tsx, CalendarioDor.tsx e SobreCrises.tsx formam a Visão geral. O Relatório tem oito seções compactas. Os estilos compartilhados ficam em resumo-grupos.css. A prévia carrega 60 dias fictícios na primeira abertura, preservando datas já preenchidas. O PWA público não recebe exemplos. JanelaResumo.tsx abre o registro sem sair do calendário. Personalizar período filtra as quatro seções e os CSV por datas inclusivas. A consulta mostra os dados existentes e permite exportar CSV. PDF e novos campos não fazem parte desta etapa.


## Impacto na rotina · 2.1

Etapa 2.1 publicada no GitHub Pages nos três temas. Impacto opcional após encerrar no Início ou Histórico, editável em Duração. Resumo e Relatório usam contarImpacto. Testar com node tests/backup.mjs e node tests/insights.mjs. Aplicar 0008 antes de atualizar o Worker. O PWA local dispensa migração.


## Versão 3.0.0 · acompanhamento e relatório

Etapas 2.2 a 2.5 e 3 no PWA. Dor agora adiciona notas sem apagar o pico. A primeira tomada usa os campos históricos, as demais ficam em tracking.doses. Planos ficam no Perfil, adesão no check-in. Resumo apresenta nutrição em Padrões e acompanhamento em Remédios. Relatório baixa PDF com pdf-lib local, incluindo offline. Código compartilhado em src/acompanhamento.ts. Testar com node tests/backup.mjs, node tests/insights.mjs e node tests/acompanhamento.mjs. Rodar npm run build, npm run previa e npm run build:pages nessa ordem. Migração 0009 somente para a variante com servidor, aplicar depois da 0008 antes de implantar o Worker. Cloudflare continua separada do Pages.


## Versão 3.1.0 · relatórios de consulta

Resumo → Relatório → Gerar relatório. Consulta completa em duas páginas, médico e nutricional em uma página cada. Diário detalhado e anexos têm extensão variável. Identificação e anotações são opcionais. Teste com node tests/relatorio.mjs. A prévia local abre o resumo de 60 dias em cefaleia.previa.v5. O Perfil permite recuperar a simulação anterior via #anterior (v4). O Pages mantém app-cefaleia.diario.v1 sem registros simulados.
