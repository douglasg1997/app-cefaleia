# Ajustes de usabilidade, layout e design

## Critérios da versão 3.2.0 · 18/12/2026

Aplicar aos temas Brisa, Lume e Pulso. Os critérios atuais têm prioridade sobre os registros históricos abaixo.

- Com notas 8, 6 e 4, reduzir quatro pontos na primeira deve resultar em 4, 6 e 4, com pico 6. Verificar também duas medições com a mesma nota e horário próximo.
- Durante a crise, conferir se o rodapé permite alcançar o registro de nova nota, medicação e sintomas. Garantir alvos de pelo menos 48 px nas ações principais e respeitar a preferência de movimento reduzido.
- Ao alternar abas, conferir a recuperação do perfil em edição e do check-in ao reabrir a mesma data. Salvar explicitamente antes de atualizar ou fechar o app.
- Selecionar 90 dias e Relatório, passar pelo Início e retornar ao Resumo. Verificar filtro, seção e posição. Comparar datas e indicadores da evolução no PDF e na tela, inclusive para intervalos com poucos registros.
- Conferir semana de domingo a sábado, rolagem horizontal e indicação de crise que continua no dia seguinte. Contar o início da crise uma única vez.

## Histórico da versão 2.1

Esta avaliação é histórica. As orientações de usabilidade e acessibilidade continuam válidas onde forem compatíveis com [o design atual](DESIGN_V3.md). Para cores, navegação e etapas, siga os três temas atuais. Edite os componentes React e regenere a prévia com `npm run previa`.

## Design (tokens)
- Paleta quente, sem branco puro, sem azul: --bg #14181f; --card #1c2129; --card-2 #252c36; --fg #e5e7eb; --muted #a1a8b3; --accent âmbar #e0a35a (texto sobre âmbar #1a1208); --brasa #8f3b2b com texto #f5efe6 e borda interna 2px #c4684f (SÓ no botão "Registrar enxaqueca agora" e intensidade forte); --line #6b7684 (bordas de campos/chips 1.5px).
- Botão grande: manter tamanho útil mas `min-height: clamp(120px,22vh,200px)`, centralizado, fonte 28-34px/700, raio 24px, em telas de altura ≤640px min-height 96px. :active escurece.
- Chips: não selecionado fundo --card-2 + borda --line; selecionado fundo âmbar, texto escuro, peso 700 e "✓" antes do texto.
- Cor de intensidade: leve #7fb4a8, moderada #e8c46a, forte #d98b6a (além do número; marcar também por forma: leve ponto, moderada barra, forte barra dupla). Usar na escala 0-10 (borda inferior 4px na cor da faixa), na faixa da semana e na lista de crises.
- Texto: base 17px/1.5; nada abaixo de 13px (gráficos ≥12px); números tabulares; fonte 'Segoe UI Variable','Segoe UI',system-ui,sans-serif. Raios: 8px campos/chips, 14px cartões, 24px botão grande. Um só estilo de cartão KPI e um só botão secundário.
- Estados: :active em todos os botões; :hover só em (hover:hover); disabled sem opacidade (fundo #252c36, texto #7b838f, borda tracejada); foco anel âmbar 3px offset 2px; dia selecionado com borda inferior âmbar 3px; "hoje" por box-shadow inset (não outline).
- Gráficos: barras âmbar, valor acima da barra 12px, eixo 12px muted, linha de base 1px; gatilhos com preenchimento âmbar sobre --card-2; separar gráficos com borda fina; máx 6 rótulos de eixo em largura estreita.
- Ícones SVG inline de traço 2px (24px) na navegação (Crises, Resumo, Perfil), editar, apagar, desfazer. Sem emoji. Nav ativa: pill --card-2 + indicador âmbar 3px.
- Aviso (.demo/.aviso): fundo #2a2418, borda esquerda 4px #e8c46a, texto --fg, 14px.
- Tema: dark por padrão; adicionar "Claro suave" (sem #fff: bg #ece6dc, card #f4efe6, card-2 #e3dccf, fg #23201b, muted #5b564d, accent #8a5a14 com texto #fffaf0, brasa #8f3b2b, linha #9a9285) com seletor Auto/Escuro/Claro suave no Perfil (guardar em localStorage, com try/catch).

## Layout
- main padding-bottom calc(88px + env(safe-area-inset-bottom)); nav z-index 10, border-top, botões min-height 56px, safe-area; padding lateral com env(safe-area-inset-left/right).
- Teclado: esconder nav no focusin de input/textarea/select (mostrar no focusout) e @media (max-height:480px){nav{display:none}}; scroll-margin-bottom 140px nos campos e scrollIntoView({block:"center"}) no foco.
- Faixa da semana: scroll-snap x, padding 6px 2px 10px, scrollbar oculta, dia flex 1 0 48px, min-height 64px; ao montar centralizar "hoje" (scrollIntoView inline center); "Mostrar mais 7 dias" e "Voltar para a semana" lado a lado numa linha (.week-actions, min-height 40px).
- Linha de crise: nowrap, texto flex:1 min-width:0, ações flex-shrink:0; abaixo de 420px coluna com ações à direita.
- Escala 0-10: grid de 6 colunas (6+5) com rótulos "sem dor" e "pior dor" nos extremos.
- Resumo: .dist em ≤480px vira "rótulo | contagem" na 1ª linha e medidor ocupando a largura inteira abaixo; KPIs com clamp(20px,6vw,28px); em ≥900px main max-width 960px, KPIs 4 colunas e gráficos/listas em 2 colunas; nav centralizado com botões max 200px.
- CrisisForm: summary das seções com "+"/"–" à direita e contador de marcados ("Sintomas · 2"); botão Salvar sticky acima do nav (bottom calc(72px + safe-area)) com padding-bottom no form; labels longos divididos em label curto + texto de apoio.
- Login: margin-top max(16px,6vh), usar dvh; Perfil: peso e altura lado a lado em ≥400px; "Sair" separado (margem 24px), com confirmação in-page (sem confirm() nativo).

## Usabilidade
- "Registrar agora": desabilitar durante o POST; se já há registro nos últimos 60 s, perguntar in-page "Já registrou às HH:MM. Registrar outra?".
- Confirmação no TOPO da tela (acima do botão grande): botões "Detalhar agora" (primário) e "Desfazer", altura 56px, lado a lado; Desfazer disponível 10 s e depois vira snackbar de "Apagar" pela lista; trocar todo confirm() nativo por confirmação in-page que mostra a hora do registro.
- "Terminou agora" na confirmação e no DayCard de crises de hoje sem duração: grava duration_min = agora − at (PATCH); mostrar "em andamento" quando duration_min é null e é hoje. Chips de duração acrescentam 3 h e 6 h.
- Voltar do formulário com alterações: perguntar "Descartar alterações?" in-page. Após salvar mostrar "Salvo" por 2 s.
- Stepper de sono: ponto de partida único 7 h, passo 0,5 nos dois sentidos.
- Resumo, ordem: cartões; Gatilhos; Remédio; gráficos de padrão; distribuições; "Exportar CSV" perto do topo. Gatilhos: título "Marcados nas crises detalhadas"; denominador = só crises com algum detalhe preenchido, mostrando "X de Y crises detalhadas"; linhas com n<3 esmaecidas com "poucos dados"; separar listas Hábitos e Alimentos; aviso dentro do cartão: "Isto mostra o que você marcou, não o que causa a crise". Mostrar sono médio e estresse médio nas crises. Alerta "Remédio em 10 ou mais dias no período: fale com seu médico". Com menos de 5 crises mostrar "Poucos dados: evite concluir". Comparar com o período anterior ("+2 vs. 30 dias antes").
- Estado vazio único no Resumo com botão "Ir para Crises"; dica de 1 linha sob o botão grande na primeira abertura.
- Login: role="alert" no erro, "Mostrar senha", erro de rede dizendo "Sem conexão. Tente de novo". Se um registro falhar por rede ou sessão expirada, guardar pendente em localStorage e reenviar depois (no app React).
- Acessibilidade: aria-pressed no dia selecionado, aria-current="date" em hoje, plural certo ("1 crise"), Perfil: rótulo "Sexo (usado para mostrar opções como menstruação)", min/max em peso e altura.

## Fora deste ciclo (registrar no README como próximos passos)
Check-in diário "dia sem crise" (precisa tabela nova) para dar linha de base real aos gatilhos; lembrete/notificação; modo offline completo.
