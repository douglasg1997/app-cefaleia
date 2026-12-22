# Avaliação de bugs: Diário de Enxaqueca 3.2.0 (variante Pages)

Data: 22/12/2026. App em http://localhost:4181/app-cefaleia/, com dados fictícios, apagados ao final (ficou só a chave `ultimaVerificacao`). Nenhum arquivo do projeto foi editado.

"Reproduzido" significa visto no navegador. Parte dos cenários foi montada gravando dados no localStorage (crises de dias anteriores e horário do rascunho).

## Alta

### 1. Rascunho antigo apaga notas de dor registradas depois dele
**REPRODUZIDO** (perda de dados).

Passos:
1. Iniciar crise e registrar "Dor agora" 7 (notas: 5, 7).
2. Abrir o detalhamento, tocar em Intensidade 6 e não salvar.
3. Fechar ou recarregar o app.
4. Registrar "Dor agora" 9 (notas: 5, 7, 9; pico 9).
5. Tocar em "Retomar rascunho" e em "Salvar".

Resultado: notas 5 e 6, pico 6. A nota 9 sumiu sem aviso.

Causa: `mesclar` compara campo a campo (`src/web/Assistente.tsx:38-42`), e `tracking` é um campo só, com notas, tomadas e efeitos. Se o rascunho mexeu em qualquer parte dele, o objeto inteiro do rascunho sobrescreve o atual. Pelo código, o mesmo vale para tomadas extras. Se o rascunho não tinha `tracking` (intensidade veio da faixa), tende a ficar pico diferente das notas (inferido).

Correção: mesclar `tracking.pain` e `tracking.doses` por item (base, rascunho, atual) e depois recalcular `intensity` com `pico()`. Alternativa simples: descartar o rascunho, ou avisar, quando a crise atual for diferente de `r.base`.

## Média

### 2. Rascunho de registro novo de hoje perde o horário de início
**REPRODUZIDO** (com o horário do rascunho ajustado no localStorage para simular a espera).

Passos: Diário > hoje > "Registrar crise neste dia", marcar algo, fechar o app sem salvar, voltar horas depois e tocar em "Retomar registro".

Resultado: o início vira a hora da retomada (rascunho das 08:00 voltou como 14:05).

Causa: `Historico.tsx:24` cria `novaCrise(sel)` com a hora atual, e `mesclar` só copia `at` se ele foi alterado.

Correção: para `id === 0`, usar o `at` e o `day` guardados no rascunho.

### 3. Não dá para avançar a data de uma crise
**REPRODUZIDO**.

Passos: editar uma crise de 21/12, tocar na data, escolher "Dia anterior" e "Usar esta hora". Fica 20/12. Ao reabrir, só existem "Neste dia" e "Dia anterior".

Resultado: um toque errado, depois de salvo, só se corrige apagando e recriando o registro.

Arquivo: `src/web/HoraPicker.tsx:24-42` (usado em `Assistente.tsx:441` e em `Sheet.tsx`).

Correção: campo de data, limitado a hoje, no lugar do par de botões.

### 4. Remédio depois da meia-noite não aceita hora exata em crise antiga
**REPRODUZIDO**.

Passos: crise de 18/12 às 23:00, Medicação > Dipirona > "Outra hora" > 01:00.

Resultado: "Esse horário é anterior ao início da crise." Não há opção de dia seguinte. Só os atalhos de 1 h e 2 h depois atravessam a meia-noite.

Arquivo: `src/web/Assistente.tsx:260` (`diaAnterior` só vale para crise das últimas 24 h).

Correção: se a hora escolhida for menor que a do início, assumir o dia seguinte (sem passar de agora), ou oferecer a escolha do dia.

### 5. "1 dia sem crise" logo após uma crise que terminou hoje
**REPRODUZIDO**.

Passos: crise iniciada em 21/12 às 23:00 com 12 h de duração, abrir o Início em 22/12.

Resultado: "1 dia sem crise" e, no check-in, o botão "Hoje foi sem crise", embora tenha havido dor até as 11:00.

Arquivos: `src/web/logic.ts:22-30` e `Inicio.tsx:96` e `:187` usam só o dia de início (`c.day`).

Correção: considerar o dia do fim (`at + duration_min`), como `continua()` já faz no Diário.

### 6. Crise com mais de 24 h sai de "em andamento" sozinha
**REPRODUZIDO**. O corte de 24 h está no contrato, mas o efeito no uso é ruim.

Passos: crise sem fim iniciada há 30 h.

Resultado: somem o cronômetro e "A dor passou", o Início mostra "1 dia sem crise" (a dor pode continuar) e pede a duração à mão. Enxaqueca pode durar até 72 h.

Arquivo: `src/web/logic.ts:39-47`.

Correção: janela de 72 h, perguntando "Ainda está com dor?" como já acontece após 8 h. É decisão de produto.

## Baixa

### 7. Crises do mesmo dia aparecem em ordem invertida
**REPRODUZIDO** em Resumo > Relatório > Anotações (14h antes de 8h).

Arquivo: `src/web/insights.ts:65` e `:101`. A lista chega em ordem decrescente e os dias em ordem crescente. Pelo código, afeta também o histórico do PDF (inferido).

Correção: ordenar `list` por `at` em `resumo()`.

### 8. Diário abre no dia antigo depois da virada
**INFERIDO** do código.

`src/web/App.tsx:33` define o dia selecionado só na montagem. Com o PWA em segundo plano por dias, a aba Diário abre numa data passada, e "Registrar crise neste dia" grava nela.

Correção: quando `k.today` mudar, mover `sel` se ele era o "hoje" anterior.

### 9. Mudança de fuso faz "sem hora" virar hora real
**INFERIDO**.

"Sem hora" é reconhecido por 12:00:59.999 no fuso local (`logic.ts:11`, `api.ts:72`, `stats.ts:7`). Em viagem, ou ao restaurar em aparelho com outro fuso, o registro passa a mostrar, por exemplo, 15:00.

Correção: gravar uma marca explícita de "sem hora", mantendo a regra atual para os registros antigos.

### 10. CSV com sono quebrado pode abrir como data no Excel em português
**INFERIDO**, não testado no Excel.

`src/web/csv.ts:9-13` grava 7.5 com ponto num CSV separado por `;`.

Correção: usar vírgula decimal nos números.

### 11. "Desfazer" do apagar vale só para o último registro
**INFERIDO**.

`src/web/Historico.tsx:18-31`: apagar dois em menos de 10 s perde a chance de restaurar o primeiro. Trocar de aba também perde o "Desfazer".

Correção: guardar uma lista dos apagados na sessão.

## Verificado sem falha
- Brisa: registro rápido (região, sintoma, salvar) executado; não conferi o resultado gravado em detalhe.
- Pulso: registro rápido, salvar e "A dor passou", sem erros de script capturados.
- Backup e restauração (leitura do código): gravação única, conferência do original antes de gravar e falha de espaço preserva os dados. Não repeti o fluxo na tela.
- PDF (leitura do código): caracteres fora da fonte, como emoji, são removidos antes de desenhar. Não gerei o arquivo.
- Não revisei o Worker.
