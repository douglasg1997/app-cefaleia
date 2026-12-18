# Design v3 · Lume, Pulso e Brisa

## Revisão 3.2.0 · 18/12/2026

Esta revisão prevalece sobre as referências anteriores. Preservar a paleta, as ilustrações, a tipografia e o contraste de cada tema.

- **Navegação.** Usar quatro destinos fixos, com ícone e texto, na ordem Início, Diário, Resumo e Perfil. A identificação da aba ativa acompanha o destino real.
- **Crise.** Usar cronômetro compacto, última medição e pico identificados separadamente. Priorizar nova nota e nova tomada. Deixar o encerramento acessível e separar as ações de concluir e reabrir na confirmação.
- **Diário.** Começar a semana no domingo e indicar continuações na faixa horizontal.
- **Resumo.** Priorizar remédios usados durante crises antes de mostrar o tratamento preventivo. Manter a síntese e o acesso à geração do PDF em destaque. Agrupar os detalhes clínicos, alimentação e hábitos e anotações em seções recolhíveis.
- **Perfil.** Apresentar dados pessoais e tratamento primeiro, seguidos de aparência, backup e atualização. Em telas largas, distribuir formulário e manutenção em duas colunas.

## Revisão de 16/12/2026

As três pranchas fornecidas por Douglas têm prioridade sobre a [especificação original arquivada](https://github.com/douglasg1997/app-cefaleia/blob/af8b5b6/docs/DESIGN_V3.md). A aba Perfil permite trocar entre Lume (padrão), Brisa e Pulso. No Pulso, o ícone de pessoa abre o Perfil e a semana de Hoje vai de domingo a sábado. No Lume, o Resumo fica em Histórico. No Lume e no Brisa, o sino mostra avisos do app sem ativar notificações externas. O menu de três pontos contém Detalhar tudo e, nos primeiros dez segundos, Desfazer. A galeria de referência e capturas está em preview/comparacao/index.html.

- Iniciar crise grava imediatamente nos três temas. Lume abre a folha de intensidade. Brisa abre localização e sintomas. Outro expande os sintomas adicionais. Pulso abre a escala de 0 a 10.
- No Início, as ações de registro vêm antes do check-in recolhível e de Completar. Sim abre a edição de ontem. O Diário permite editar e desfazer o check-in.
- Lume fecha a folha ao gravar a intensidade e oferece Desfazer registro nos primeiros dez segundos. Brisa permite salvar já na localização. Pulso e a escala completa permitem deslizar pelas barras.
- Durante a crise, mantenha as abas acessíveis e o encerramento acima da navegação. Depois, destaque Registro salvo, alívio e reabertura antes de iniciar outra crise. O Cronômetro tem faixa de dor inline, "Tomei remédio agora" e "A dor passou" com hora opcional.
- Detalhar tudo dá acesso a sete passos (seis se a crise está em andamento, pois a Duração some). Hábitos e alimentos ficam juntos em Gatilhos e hábitos. O Salvar do rodapé grava em qualquer passo. Tipo de dor e irradiação aceitam uma descrição em Outro. Onde dói permite marcar várias regiões. Duração e Medicação têm telas separadas. Hábitos e alimentos combinam ícones e texto. O controle de sono reserva espaço para Limpar. O registro básico continua salvo se os detalhes forem dispensados.
- O Resumo (Insights no Brisa) exibe os quatro períodos como botões de acesso direto e mantém Personalizar período para escolher início e fim. A Visão geral mostra a síntese com comparação expansível, calendário com cobertura e um bloco de intensidade e duração. O percentual de mudança só aparece com cobertura completa dos dois períodos e base anterior positiva. A barra inclui em cinza as crises sem nota. Tocar na data abre os registros do dia.
- Padrões reúne localização, características, horários e rotina. Os detalhes de sono, ambiente, alimentação e hidratação abrem por toque. Remédios reúne uso e alívio e apresenta uma tabela de doses por medicamento. Relatório organiza identificação, síntese, meses, características, medicação, rotina, notas e exportação CSV.
- A prévia é gerada por npm run previa. Alterar os componentes React e regenerar o HTML.

### Páginas internas e histórico

Cabecalho.tsx e internas.css definem o visual das páginas internas. A galeria antiga em preview/telas/index.html corresponde à versão anterior com oito etapas. A comparação atual está em preview/revisao-fluxo.html. As imagens são capturas estáticas com dados fictícios. A prévia HTML funciona separadamente e não pede login.

Semanas.tsx usa as 57 semanas disponíveis na consulta de useCrises, de 395 dias atrás até três dias à frente. A última semana é centrada em hoje. Arrastar a faixa, rolar com a roda do mouse ou usar os botões laterais muda a semana, mantendo o dia da semana. No teclado, as setas horizontais mudam o dia, Page Up e Page Down mudam a semana e Home volta para hoje. A faixa da página inicial do Pulso é independente.

## Edição completa da crise

A barra de progresso permite mudar de etapa. Voltar, Pular e Continuar preservam as escolhas em memória. Salvar grava a edição. A hora pode ser ajustada pelo cabeçalho.

1. **Intensidade da dor** usa a escala de 0 a 10, barras e controles de menos e mais. Tipos de dor exibe as cinco opções com ícones e uma contagem de escolhas. É possível marcar várias, desmarcar individualmente e combinar Outro com uma descrição livre.
2. **Onde dói?** aceita várias regiões e destaca os pontos no rosto. Direita e frontal podem coexistir. Esquerda e direita juntas viram Ambos os lados. Irradiou para também aceita várias opções e Outro com texto.
3. **O que você sente?** permite combinar sintomas. Em Brisa, Outro revela mais sintomas.
4. **Duração da crise** oferece tempos predefinidos e entrada manual em minutos. Sem duração, a opção indica dor em andamento ou duração desconhecida conforme a data e a hora.
5. **Medicação** pergunta qual remédio foi tomado e se houve melhora. É possível pular essa etapa.
6. **Gatilhos e hábitos** mostra a opção de nenhum hábito ou alimento fora do normal em linha inteira. Sono e estresse vêm antes de hábitos e alimentos. Outro alimento permite texto livre.
7. **Observações** reúne anotações e revisão antes de Salvar registro.

## Referências de implementação

- Preserve o aviso de que os gatilhos refletem o que a pessoa marcou e não comprovam causa. O Resumo inclui a exportação CSV.
- O Perfil oferece tema e controle de animações. O acesso com conta e a saída pertencem à versão com servidor.
- Use as capturas das galerias para comparar alinhamento e proporção. Brisa usa tons creme e verde com ilustrações, Lume usa roxo noturno e lua, Pulso usa grafite, menta e barras. Preserve os alvos de toque, o foco visível e a redução de movimento.

Padrões e Remédios compartilham os cards de CardAnalise.tsx. No computador, a grade tem duas colunas. Em telas menores, os cards ficam empilhados. Hábitos e alimentos mostram as duas frequências com contagem e percentual. O alívio reúne as respostas por faixa e mostra a média numérica separadamente. A galeria local fica em preview/insights.html.

No PWA, Perfil exibe Atualizações e Backup e restauração nos três temas. Uma nova versão pronta gera aviso no Início. A troca da interface depende do toque em Atualizar agora. A restauração permite revisar contagens, manter o perfil atual e cancelar antes de gravar. Na prévia local não há atualização de versão pela rede.


## Impacto na rotina · 2.1

Nos três temas, o encerramento salva a crise antes da pergunta opcional. Cada toque após encerrar salva automaticamente. Em Duração, usar o botão Salvar da edição. Moderado e alto revelam atividades de múltipla escolha, repouso e tempo perdido. Trabalho revela a confirmação de falta. A visão geral e o relatório mostram quatro indicadores e a cobertura.


## Versão 3.0.0 · acompanhamento e relatório

O início continua em um toque. Em andamento, Dor agora salva uma nota e Evolução da crise abre a linha do tempo. Medicação permite acrescentar outras tomadas. No Perfil, Meu tratamento usa o mesmo Salvar perfil. Histórico permite abrir o check-in em dias com ou sem dor. Água, refeições, cafeína e horário dos alimentos são opcionais. Padrões mostra médias com bases, Remédios separa acompanhamento de resgate. Relatório gera PDF A4 local, com nome, dados de perfil e notas livres das crises desmarcados por padrão. Os demais campos livres podem conter informações pessoais. A prévia usa dados fictícios.
