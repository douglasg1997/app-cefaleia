# Design v3 (inspirado em 3 referências: Lume, Pulso, Brisa)

## Revisão de 16/12/2026

As três pranchas fornecidas por Douglas têm prioridade sobre a especificação original abaixo. A aba Perfil permite trocar entre Lume (padrão), Brisa e Pulso. No Pulso, o ícone de pessoa abre o Perfil e a semana de Hoje vai de domingo a sábado. No Lume, o Resumo fica em Histórico. No Lume e no Brisa, o sino mostra avisos do app sem ativar notificações externas. O menu de três pontos contém Detalhar tudo e, nos primeiros dez segundos, Desfazer. A galeria de referência e capturas está em preview/comparacao/index.html.

- Iniciar crise grava imediatamente nos três temas. Lume abre a folha de intensidade. Brisa abre localização e sintomas. Outro expande os sintomas adicionais. Pulso abre a escala de 0 a 10.
- Detalhar tudo dá acesso aos oito passos. Tipo de dor e irradiação aceitam uma descrição em Outro. Onde dói permite marcar várias regiões. Duração e Medicação têm telas separadas. Hábitos e alimentos combinam ícones e texto. O controle de sono reserva espaço para Limpar. O registro básico continua salvo se os detalhes forem dispensados.
- O Resumo inclui o perfil atual e a quantidade de crises com alimentos anotados. No Brisa, a aba se chama Insights.
- A prévia é gerada por npm run previa. Alterar os componentes React e regenerar o HTML.

### Páginas internas e histórico

Cabecalho.tsx e internas.css definem o visual das páginas internas. A galeria em preview/telas/index.html mostra Histórico, Resumo, Perfil, os oito passos de edição e as duas telas de acesso nos três temas. As imagens são capturas estáticas com dados fictícios. A prévia HTML funciona separadamente e não pede login.

Semanas.tsx usa as 57 semanas disponíveis na consulta de useCrises, de 395 dias atrás até três dias à frente. A última semana é centrada em hoje. Arrastar a faixa, rolar com a roda do mouse ou usar os botões laterais muda a semana, mantendo o dia da semana. No teclado, as setas horizontais mudam o dia, Page Up e Page Down mudam a semana e Home volta para hoje. A faixa da página inicial do Pulso é independente.

## Especificação original

Substitui os tokens/visual de AJUSTES.md onde houver conflito. Mantém: CONTRATO.md (campos e API), regras de usabilidade e acessibilidade de AJUSTES.md (toque duplo, desfazer, confirmação in-page, Resumo com gatilhos honestos, aviso de causa, teclado, safe-area, alvos ≥48px, contraste AA).

## Três temas (seletor no Perfil: Noite | Pulso | Brisa; padrão Noite; guardar em localStorage com try/catch)
Tokens por tema (--bg --card --card-2 --fg --muted --line --accent --on-accent --leve --moderada --forte):
- **Noite** (Lume, padrão, ideal em crise): bg #14112a; card #1e1a3a; card-2 #28234a; fg #ece9f7; muted #a9a3c9; line #5a5385; accent lilás #b9a2f5; on-accent #1b1535; leve #8ef0c4; moderada #e6d28a; forte #f59a8c. Fundo do topo com céu noturno: lua crescente em SVG, estrelinhas e 2-3 ondas (colinas) lilás em degradê, tudo suave, sem animação.
- **Pulso** (grafite + menta): bg #1b1f24; card #23282f; card-2 #2c323a; fg #eef1f4; muted #a3abb5; line #566170; accent menta #8ef0c4; on-accent #0e2a1f; leve #8ef0c4; moderada #e6d28a; forte #f59a8c. Onda de áudio/pulso em barras no lugar da lua.
- **Brisa** (claro creme, sem branco puro): bg #f7efe2; card #fbf6ec; card-2 #eadfcb; fg #1f3a2b; muted #5b6a5e; line #9a9285; accent verde-floresta #24502f; on-accent #f7efe2; leve #5f9b6a; moderada #c9a23a (texto escuro por cima quando fundo); forte #d4705a. Títulos em serifa (Georgia, 'Iowan Old Style', serif); ilustração de folhas e sol em SVG no topo.
Raios: 12px campos/chips, 20px cartões, 28px botões grandes e bottom sheet (arredondado em cima). Texto base 17px; nada <13px. Sem animações fortes (só fade ≤150ms respeitando prefers-reduced-motion).
Nada de emoji; ícones SVG inline de traço 2px (casa, barras, pessoa, relógio, sino não é necessário, lápis, check, remédio, termômetro, lixeira, desfazer, seta).

## Navegação inferior (4 abas): Início, Histórico, Resumo, Perfil
Pílula ativa em --card-2, ícone+rótulo 13px+, indicador accent.

## Início
- Cabeçalho "Boa noite/Bom dia/Boa tarde, {nome}" (pela hora). Ilustração do tema (lua+colinas / pulso / folhas).
- Texto grande "N dias sem crise" (calculado do último registro; se nunca registrou, "Nenhuma crise registrada").
- Botão enorme (altura mín. clamp(120px,22vh,200px), raio 28px, cor accent com on-accent): **"Registrar enxaqueca agora"** com ícone +. Grava na hora (1 toque, protegido contra toque duplo/60 s como antes). Abaixo: link "Registrar crise passada".
- Faixa da semana (hoje −3 a +3, como Pulso): dia da semana, número, ponto colorido pela intensidade máxima do dia; hoje destacado; toque abre o Histórico naquele dia.
- Cartão "Última crise: 12 dez · 2h15min" (toque abre).
- **Estado "Crise em andamento"** (existe crise com duration_min null, iniciada nas últimas 24 h e com hora real): no lugar do botão aparece o cronômetro circular (HH:MM, arco em SVG, "Início às 21:10"), linhas editáveis estilo Lume "Intensidade · Moderada ✎", "Sintomas · Adicionar ✎", "Medicação · Adicionar ✎" (cada uma abre o passo correspondente do assistente) e botão **"Encerrar crise"** (grava duration_min = agora − at via PATCH). Depois de encerrar mostra cartão "Registro salvo" (Pulso): hora, "Dor moderada 6/10", duração e atalhos "Adicionar sintomas", "Adicionar medicação", "Adicionar gatilhos".

## Bottom sheet após registrar (Lume)
Sobe de baixo: check + "Crise iniciada", "Hoje, 21:10 ✎" (editar hora com seletor de hora in-page), "Como está a dor?" com 3 opções Leve/Moderada/Forte (radio, com ícone de ondas: 1, 2, 3 linhas; grava intensidade 2/5/8), botão "Salvar" e link "Agora não" (mantém o registro sem intensidade). "Desfazer" (10 s) e "Detalhar tudo" (abre o assistente). Fechar no X/arrastar; foco preso; Esc fecha.

## Assistente de detalhes (passo a passo, estilo Brisa; barra de progresso de segmentos no topo; "Pular" e "Voltar"; "Continuar"; último passo "Salvar registro"; tocar nos segmentos pula de passo; no modo edição tudo salva ao final)
1. **Intensidade** (Pulso): número grande "6/10", rótulo em pílula (Leve/Moderada/Forte) na cor da faixa, 11 barras crescentes em degradê leve→forte com a atual destacada (tocáveis, alvos ≥48px de altura útil via área de toque maior), botões − e + redondos. Depois "Tipo de dor" (chips: Pulsátil, Pressão, Queimação, Pontada).
2. **Onde dói?** Ilustração SVG de rosto de frente (traço) com região destacada conforme o lado (esquerdo/direito/ambos/frontal/topo/nuca; "nuca" = destaque atrás/pescoço); lista radio Esquerda, Direita, Ambos os lados, Frontal, Topo, Nuca. Abaixo, "Irradiou para?" chips (olho, ouvido, face, mandíbula, dente, pescoço, ombro).
3. **O que você sente?** Grade 2×N de cartões com ícone SVG simples + rótulo: Náusea, Vômito, Luz incomoda, Som incomoda, Cheiro incomoda, Aura, Tontura (check no canto quando marcado; também aria-pressed).
4. **Duração e remédio**: duração (chips 15 min, 30 min, 1 h, 2 h, 3 h, 6 h, 12 h, 1 dia, ou "Ainda em andamento"), remédio (texto) e "Melhorou?" Sim/Parcial/Não.
5. **Gatilhos e hábitos**: chips de hábitos, sono (stepper 7 h inicial, ±0,5), estresse 0-10.
6. **Alimentos (últimas 24 h)**: chips, "Outro" abre campo.
7. **Observações** e salvar. Resumo das seleções no fim ("Revisão") antes de Salvar.

## Histórico
Faixa da semana expandível (Mostrar mais 7 dias / Voltar), lista do dia selecionado com cartões (hora, intensidade colorida + forma, duração, lado), Editar (abre assistente) e Apagar (confirmação in-page com a hora), "Registrar crise neste dia" (dia passado, hora opcional "sem hora").

## Resumo
Mesmo conteúdo de AJUSTES.md (gatilhos sobre crises detalhadas, comparação, avisos, vazio, CSV), restilizado com os tokens: barras dos gráficos em accent, intensidade média nas cores leve/moderada/forte, cartões KPI com número grande tabular. Aviso "Isto mostra o que você marcou, não o que causa a crise" dentro do cartão de gatilhos.

## Perfil
Como antes + seletor de tema (3 cartões de pré-visualização: Noite, Pulso, Brisa) + "Sair" com confirmação in-page.

## Prévia
A prévia HTML deve ter exatamente as mesmas telas, fluxos e três temas (dados em localStorage com try/catch e fallback em memória; exemplos só pelo botão "Carregar dados de exemplo"; ilustrações em SVG inline).
