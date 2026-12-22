# Design visual e acessibilidade: Lume, Pulso e Brisa (22/12/2026)

Testado em 375×812, 320×568, 375×667 (só crise em andamento) e 1280×800. Dados fictícios em `http://[::1]:4183`, origem separada para não mexer no armazenamento das outras abas. Nenhum arquivo do projeto foi alterado. Caminhos abaixo são relativos a `app-cefaleia/src/web/`.

## Prioridade 1: crise em andamento

### 1. Botões fixos cobrem "Evolução da crise" (Lume e Pulso; os três em 667 px de altura)
**Medido (375×812, animações ligadas):**

| Tema | "Evolução da crise" (y) | Bloco "A dor passou" (y) | Resultado |
|---|---|---|---|
| Lume | 460–508 | 472–594 | 36 de 48 px cobertos |
| Pulso | 476–524 | 454–577 | 100% coberto |
| Brisa | 460–508 | 506–628 | visível |

A página não rola nessa altura (scrollHeight 812), então não há como alcançar. Só aparece um risco vertical à esquerda do botão. Sobra uma área vazia grande embaixo.

**Causa:** `.cron` tem a classe `entra`. A animação (`styles.css:287-291`, `transform` com `fill: both`) faz o `.cron` virar a referência do `position: fixed` de `.fim-acoes` (`fluxo.css:20`). Com `data-anim="off"` o bloco vai para o lugar certo (Lume: y 601–724). O layout muda conforme a preferência de animação.

**Correção:** em `Cronometro.tsx`, tirar `entra` da `<section className="cron">`, ou mover `.fim-acoes` para fora dela. Alternativa: `@keyframes entra` só com `opacity` para `.cron`. Depois, rever o `padding-bottom:150px` (`fluxo.css:19`) e testar com animações ligadas e desligadas.

### 2. "A dor passou" fica fora da tela em 320×568
**Medido e visto:** em Lume e Pulso o botão aparece cortado sob a barra de navegação, sem texto legível. É preciso rolar para encerrar. Brisa não foi capturado nessa largura.
**Correção:** junto com o item 1. Com o bloco de fato fixo, garantir rolagem suficiente e compactar em `@media(max-height:600px)`: título, cronômetro e "Dor agora" (`fluxo.css`).

## Prioridade 2

### 3. Intensidade no calendário do Resumo só pela cor (três temas)
**Observado:** Leve, Moderada e Forte são o mesmo quadrado; muda só amarelo, laranja e vermelho. `docs/AJUSTES.md` pede também forma (ponto, barra, barra dupla).
**Correção:** `CalendarioDor.tsx` e `insights.css` (`[data-n]` 2, 3, 4): marca por forma no dia e na legenda.

### 4. Calendário em 320 px perde os dias da semana em colunas
**Medido/visto:** vira grade de 6 colunas, e os dias da semana "andam" a cada linha. Difícil ver padrão semanal.
**Correção:** `insights.css:35-38`: manter 7 colunas com célula de ~42 px (`overflow` zero), ou rolagem horizontal. Os 48 px de largura não cabem em 320.

### 5. Blocos muito saturados em tema escuro
**Medido:** dia "Forte" no Lume `rgb(255,124,128)`, luminância 0,37 sobre fundo 0,006. O mês vira um mosaico de cores vivas.
**Opinião:** ruim para fotofobia. Usar preenchimento a ~45% sobre `--card` com borda na cor cheia, em `insights.css`. Medir o texto do dia depois.

### 6. Brisa é muito claro para uso em crise
**Medido:** fundo `#fcf3e7`, luminância 0,906 (Lume 0,006; Pulso 0,014).
**Opinião:** Lume como padrão está certo. No Brisa, avisar no seletor que é um tema claro, ou oferecer um "modo crise" escuro durante crise em andamento (`theme.ts`, `TemaSeletor.tsx`). Não mudar a paleta sem o Douglas pedir (`DESIGN_V3.md` manda preservar).

### 7. Bordas com contraste baixo
**Medido** (`--line` sobre `--bg`; WCAG 1.4.11 pede 3:1 para limite de controle):

| Tema | linha/fundo | linha/cartão | card-2/fundo |
|---|---|---|---|
| Lume | 2,23 | 1,93 | 1,52 |
| Pulso | 2,63 | 2,36 | 1,28 |
| Brisa | 1,59 | 1,63 | 1,14 |

As bordas `--borda` (65% de `--line`) são ainda mais fracas. No Brisa, chips, caixas de marcação e campos quase somem.
**Correção:** `temas.css`/`styles.css`: clarear `--line` nos escuros e escurecer no Brisa até 3:1 em campos, chips e rádios. Cartões decorativos podem ficar como estão.

### 8. Barras de intensidade estreitas
**Medido:** 21–24 px de largura × 122 px (mínimo pedido 48 px). Há − e + e arrastar, então existe alternativa.
**Opinião:** em crise, onze alvos estreitos favorecem erro. Em `detalhes.css:12` e `layout.css:161`, reduzir o `gap` e tratar a faixa inteira como um controle deslizante.

## Prioridade 3

### 9. Texto pequeno
**Medido:**
- Mapa "Onde dói?" em Padrões: letra "E"/"D" a **8,7 px** (SVG). Aumentar em `ilustracoes/Rosto.tsx` ou `insights.css` para ≥12 px.
- Relatório: notas e intervalos a 12,5 px. `insights.css`: subir para 13–14 px.
- Resumo: aba "Relatório", cobertura, datas e cabeçalhos de tabela a 13 px. Barra em 320 px: "Perfil" a 13 px. Dentro da regra (≥13), mas no limite para quem está em crise.

### 10. Alvos um pouco abaixo de 48 px
**Medido:**
- Brisa, Início, "Registrar crise passada": 311×45 (`temas.css:110`, `min-height:48px`).
- Pulso, Início em 320 px, dias da semana: 41×82 (`fluxo.css:11`).
- Diário em 320 px, dias: 44×87 (`Semanas.tsx` / CSS da faixa).

### 11. Barra de navegação no desktop
**Visto (1280×800):** pílula flutuante no meio da página, sobre o calendário (Resumo) e o formulário (Perfil). Rolando, o conteúdo sai de baixo.
**Opinião:** em `layout.css`/`temas.css`, `@media(min-width:900px)`: faixa de fundo na largura toda ou navegação no topo/lateral.

### 12. Padrões muito longo e barras repetidas
**Medido:** ~5.000 px de altura com `details` abertos (nos testes abri todos).
**Opinião:** manter recolhidos e limitar listas a 5 itens com "ver mais" (`Padroes.tsx`). Parte das barras 100% vem dos dados fictícios repetidos; não é defeito.

### 13. Botões desabilitados discretos
**Medido:** "−250 ml" e "Limpar" (passo 6) a 3,5–3,7:1. WCAG isenta desabilitados. Baixa prioridade.

## O que está bom (medido)
- Texto: com animações desligadas, nenhuma falha de contraste de texto nas quatro abas, subseções do Resumo e passos da edição, exceto os desabilitados do item 13. Texto principal entre 12,7:1 e 16,9:1. Destaque sobre fundo entre 8,5:1 e 12,7:1. O fundo com imagem ou degradê foi estimado, não medido pixel a pixel.
- Sem estouro horizontal em 320 px nas telas testadas.
- Animações curtas (0,15–0,35 s), sem loop, com opção de desligar.
- Sem branco puro nos fundos. Temas com mesma estrutura e navegação; identidade distinta.
- "Iniciar crise" visível sem rolar em 320×568 nos três.

## Opinião geral
Lume é o mais adequado para crise. Pulso é claro e legível; o menta grande é a área mais luminosa. Brisa é o mais bonito e o menos indicado com luz incomodando. No Início, a ilustração ocupa muito espaço nos três; vale encolher em telas baixas.

## Não avaliado
Aparelho físico, leitor de tela, teclado/foco, PDF gerado, tela de login da versão com servidor, aviso de atualização.
