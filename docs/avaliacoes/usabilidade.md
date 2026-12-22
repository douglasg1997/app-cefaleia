# Avaliação de usabilidade · Diário de Enxaqueca 3.2.0 · 22/12/2026

## Como foi testado
- App compilado em `localhost:4182`, tela 375 × 812, tema **Lume**, dados fictícios (1 crise feita à mão, depois 24 crises e check-ins injetados no localStorage).
- Parte dos passos foi feita por script (o painel do navegador ficou oculto). Toques contados pelo caminho na tela.
- **Não testado no navegador:** Pulso e Brisa, teclado do celular, aparelho real, download do PDF e do backup, restauração.
- "Observado" é o que vi. "Opinião" é meu julgamento e a proposta.

## Toques por tarefa (observado)

| Tarefa | Toques | Caminho |
|---|---|---|
| Iniciar crise | 1 | Iniciar crise |
| Iniciar com faixa de dor | 2 | Iniciar, Forte (a folha fecha sozinha) |
| Primeiro remédio (sem histórico) | 4 depois de iniciar | Tomei remédio agora, nome, dose, Salvar |
| Sintoma na crise | 3 | Sintomas, chip, Salvar |
| Encerrar | 1 | A dor passou |
| Depois de encerrar: impacto + alívio + concluir | 3 + rolagem | alívio fica abaixo da dobra |
| Crise passada (ontem, só a data) | 3 | Registrar crise passada, Registrar crise neste dia, Salvar |
| Check-in "ontem sem crise" | 1 | Não |
| Ver gatilhos | 3 a 4 + rolagem longa | Resumo, Padrões, rolar ~2500 px, abrir grupo |
| PDF para o médico | 5 | Resumo, Relatório, Gerar relatório, Médico, Baixar PDF |
| Backup | 2 + rolagem ~1500 px | Perfil, Baixar backup |

O registro em 1 toque, o encerramento em 1 toque e o "Salvar" fixo funcionam bem. Manter.

## Achados, por impacto x esforço

### Prioridade 1 · alto impacto, esforço pequeno

**1. "Evolução da crise" fica escondida atrás do botão "A dor passou"** (Crise em andamento)
- Observado: com remédio registrado, o bloco está em y≈485, no mesmo lugar do botão fixo (y 483). O toque nesse ponto cai no botão. A página quase não rola (816 px para 812). O usuário não vê nem abre a evolução, e quem tentar tocar ali encerra a crise.
- Proposta: reservar no fim da lista um espaço igual à altura do bloco fixo (`.fim-acoes`), em `Cronometro.tsx` / `fluxo.css`.

**2. "O remédio ajudou?" fica abaixo da pergunta de impacto** (Registro salvo)
- Observado: o alívio começa em y≈718, coberto pela navegação (começa em ~724). Ao marcar "Moderado", abre atividades, horas e minutos, e o alívio desce para y≈1078. A tela vai a 1639 px.
- Proposta: ordem resumo → alívio (3 botões) → impacto. Atividades e tempo perdido num bloco recolhido "Mais sobre o impacto". "Concluir" também no rodapé.
- Opinião: logo após a crise, o alívio é o dado mais valioso e o mais fácil.

**3. Check-in "Ontem teve crise?" some quando há cartão "Completar"** (Início)
- Observado: com alívio pendente, o Início mostra só "O remédio das 10:04 ajudou?". O check-in não aparece, mesmo sem resposta para ontem (código: `!lacuna` em `Inicio.tsx`).
- Impacto: perdem-se dias sem crise, a base de comparação dos gatilhos.
- Proposta: mostrar os dois; o de ontem numa linha compacta (Sim / Não). No cartão de alívio, incluir nome e dia: "Dipirona, hoje 10:04, ajudou?".

**4. "Dor agora" é uma lista suspensa com o texto "Registrar nova nota"** (Crise em andamento)
- Observado: seletor nativo com 11 itens (0/10 a 10/10). São 2 toques mais a roleta do sistema, sem indicação de qual ponta é a pior dor.
- Opinião: "nota" se confunde com anotação escrita. A lista do sistema pode abrir clara e ofuscar (não verifiquei em aparelho).
- Proposta: três botões Leve / Moderada / Forte (os mesmos da folha) e "Número exato" como opção. Título: "Como está a dor agora?".

**5. Termos difíceis na tela de crise e no assistente**
- Observado: "≈8/10" depois de tocar em "Forte"; após encerrar vira "8/10" sem o ≈. "Última nota" e "Pico". No registro de uma crise **passada**, o passo 1 diz: "Para registrar uma nova nota, use “Dor agora” na crise em andamento", mas não há crise em andamento.
- Proposta: mostrar "Forte" quando veio da faixa; "Agora" e "Pior" no lugar de "Última nota" e "Pico"; mostrar a frase só quando a crise está em andamento.

**6. O alvo principal (gatilhos) está no fim de Padrões** (Resumo)
- Observado: Padrões abre com a tabela "Nutrição e sono", com Água, Cafeína e Jejum vazios ("—"). "Rotina e possíveis gatilhos" fica perto do fim (y≈2580 de 3026) e com os 4 grupos fechados.
- Proposta: subir "Possíveis gatilhos" para o topo, aberto, com os 3 mais marcados. Ocultar linhas sem dado. Manter o aviso "não o que causa a crise".

**7. "Não" no check-in abre um formulário longo** (Início)
- Observado: o toque já salva "Ontem: sem crise", mas em seguida abre sono, estresse, hábitos, água e refeições. A tela vai de 948 para 1563 px e "Salvar check-in" fica em y≈1350.
- Opinião: parece que ainda falta salvar.
- Proposta: confirmar "Ontem: sem crise ✓" e oferecer o link "Adicionar sono e estresse (opcional)".

### Prioridade 2 · impacto médio

**8. Dois caminhos para remédio na mesma tela** (Crise em andamento)
- Observado: sem remédio, há "Medicação · Adicionar" e "Tomei remédio agora". Sem histórico, "Tomei remédio agora" não grava nada: abre o passo 4 de 6. Com remédio, surge "Registrar outra tomada" **acima** de "Medicação". Os dois abrem o mesmo passo.
- Proposta: um só bloco. Vazio: "Tomei remédio". Preenchido: o remédio e a hora, com "Tomar de novo" abaixo. Sem histórico, folha curta: nome e pronto; dose depois. Esforço M.

**9. "Registrar crise passada" não abre o registro** (Início)
- Observado: leva ao Diário, no dia de ontem; é preciso tocar em "Registrar crise neste dia". A hora ("21/12/2026 · sem hora") só se muda tocando no cabeçalho.
- Proposta: abrir folha com "Ontem / Anteontem / Outro dia" e o período (madrugada, manhã, tarde, noite) visível no passo 1. Esforço M.

**10. "Alívio médio —" ao lado de respostas dadas** (Resumo, Remédios)
- Observado: "Ajudou 3, Em parte 3, Não ajudou 2" e, abaixo, "Alívio médio —". Na tabela de Dipirona: "Alívio médio —", "Avaliações 7 de 7".
- Opinião: parece defeito.
- Proposta: esconder a média quando não houver nota de 0 a 10, ou mostrar "Ajudou em 3 de 8".

**11. Assistente longo para quem está com dor** (Detalhes)
- Observado: "Mais sintomas" mostra 12 botões de texto; um tem 5 linhas ("Sintomas visuais (vertigem, ...)"). "Aura" não tem explicação e se sobrepõe a "Sintomas visuais".
- Proposta: recolher depois da primeira vez (conferir o comportamento atual em aparelho), encurtar para "Visão alterada" e dar apoio a "Aura": "luzes ou manchas antes da dor". Confirmar o texto com a Dani.

**12. Backup escondido e sem lembrete** (Perfil)
- Observado: "Baixar backup" fica em y≈1540, depois de perfil, tratamento, tema e animações. "Último arquivo gerado: Ainda nenhum", e o sino diz "Nenhum aviso pendente". Os dados só existem no navegador.
- Proposta: aviso no sino e no Perfil quando nunca houve backup ou passaram 30 dias; subir a seção ou pôr atalho no topo do Perfil.

### Prioridade 3 · ajustes menores

**13. Ícone de instalar no topo** (Início). Observado: seta para baixo sem texto, ao lado do sino. Opinião: parece "baixar dados". Proposta: rótulo "Instalar".

**14. Primeiro acesso** (Início). Observado: a arte da lua ocupa cerca de um terço da tela; o check-in já aparece cortado, perguntando sobre ontem, antes de qualquer uso. Proposta: no primeiro uso, mostrar só "Iniciar crise", a dica e "Registrar crise passada"; reduzir a arte. Esforço P.

**15. "Desfazer registro" logo abaixo de "Pronto"** (folha do Lume). Observado: os dois empilhados, na zona do polegar; o desfazer vale 10 s. Opinião: risco de apagar por engano. Proposta: mais espaço entre eles ou levar para o menu "…".

**16. Temas com fluxos diferentes** (lido no código, `App.tsx`). Lume abre a folha de intensidade; Pulso abre o assistente no passo 1; Brisa abre em "Onde dói", sem pedir intensidade. Proposta (já sugerida em 16/12 e ainda aberta): mesmo primeiro passo nos três.

## Ordem sugerida
1. Itens 1, 2, 3 e 5 (pequenos).
2. Itens 4, 6 e 7.
3. Itens 8, 9 e 12.
4. O restante.
