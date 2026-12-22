# Contrato do app (v3)

Objetivo: acompanhar crises de enxaqueca para descobrir gatilhos e hábitos. Texto em português do Brasil.

## Registro de crise (campos)
Todos opcionais, exceto `day` e `at`. Listas são arrays de ids (strings) abaixo.

| campo | tipo | valores |
|---|---|---|
| day | "YYYY-MM-DD" | dia local |
| at | ISO UTC | início. Dia passado sem hora = 12:00:59.999 local ("sem hora") |
| duration_min | inteiro 0–4320 ou null | duração em minutos; null = em andamento/não sabe |
| intensity | 0–10 ou null | 0-3 leve, 4-6 moderada, 7-10 forte |
| side | string ou null | esquerdo, direito, ambos, frontal, topo, nuca |
| sides | string[] | regiões de side, sem repetições. Esquerda e direita juntas viram ambos |
| pain_types | string[] | pulsatil, pressao, queimacao, pontada, outro. Pode marcar vários (latejante e queimação juntos) |
| pain_type | string ou null | espelho do primeiro de pain_types (compatibilidade com registros antigos) |
| pain_type_other | texto ≤200 ou null | descrição quando pain_types inclui outro |
| irradiation | string[] | olho, ouvido, face, mandibula, dente, pescoco, ombro, outro |
| irradiation_other | texto ≤200 ou null | descrição quando irradiation inclui outro |
| symptoms | string[] | nausea, vomito, fotofobia, fonofobia, osmofobia, aura, tontura, desmaio, sintomas_visuais, sono_excessivo, insonia, tremores, formigamento, confusao, perda_apetite, desejos_alimentares, agitacao, congestao_nasal, dor_face |
| medication | texto ≤200 ou null | nome do remédio (a tela oferece Dipirona, Ibuprofeno, Paracetamol e Outro) |
| med_dose | texto ≤40 ou null | dose de cada comprimido (500 mg, 750 mg, 1 g ou texto livre) |
| med_qty | inteiro 1–20 ou null | quantos comprimidos tomou |
| med_at | ISO UTC ou null | hora em que tomou o remédio (até 24 h no futuro; "" ou null limpa) |
| med_relief_score | 0–10 ou null | nota de alívio. Faixas do resumo de 0 a 3, 4 a 6 e 7 a 10 |
| med_relief_kind | string ou null | resposta rápida nao, parcial ou sim. Não entra nas médias numéricas |
| intensity_approx | 0 ou 1, ou null | 1 = a intensidade veio de uma faixa (Leve/Moderada/Forte), não da escala 0-10. null = origem desconhecida (registros antigos) |
| triggers_reviewed | 0 ou 1, ou null | 1 = a pessoa revisou hábitos e alimentos (inclusive "nenhum destes") |
| period | string ou null | madrugada, manha, tarde, noite. Só tem sentido quando a hora é "sem hora"; a API não cruza os campos |
| sleep_hours | 0–24 ou null | horas dormidas na noite anterior |
| stress | 0–10 ou null | estresse nas 24h anteriores |
| habits | string[] | sono_ruim, jejum, pouca_agua, excesso_cafe (excesso de cafeína), alcool, tela (excesso de telas), exercicio (exercício físico intenso), analgesicos (uso excessivo de analgésicos), menstruacao, clima, cheiro, barulho, luz |
| foods | string[] | chocolate, queijo, cafe, vinho, cerveja, embutidos, ultraprocessados, fast_food, molhos_prontos, adocante, citricos, fritura, refrigerante, leite (laticínios), trigo, outro. `glutamato` é antigo: a migração 0004 troca por ultraprocessados |
| foods_other | texto ≤200 ou null | quando foods inclui "outro" |
| notes | texto ≤1000 ou null | |

Servidor guarda listas como JSON em colunas TEXT. A migração 0003_regioes_e_outros.sql copia side para sides. O PWA lê registros antigos do mesmo modo. Em gravações, sides tem prioridade e side espelha a primeira região ou null. O resumo conta cada região marcada uma vez por crise.

A migração 0004_medicacao_e_sintomas.sql cria med_dose, med_qty e med_relief_score, converte o antigo med_relief (sim=10, parcial=5, nao=0) e troca glutamato por ultraprocessados. A coluna med_relief continua no banco, mas a API não a usa mais. O navegador conserva respostas legadas ainda sem nota como categoria.

A migração 0007_alivio_categoria.sql acrescenta med_relief_kind. A API recusa duas respostas simultâneas. Ao gravar uma categoria, a nota é limpa e vice-versa. O CSV mantém a coluna numérica e acrescenta a resposta rápida ao final. As notas antigas permanecem como foram gravadas, pois não há indicação segura de quais vieram de atalhos.

A migração 0005_checkin_e_horarios.sql cria med_at, intensity_approx, triggers_reviewed e period em crises (todas NULL nos registros antigos) e a tabela `dias`. No PATCH, enviar `intensity` não altera `intensity_approx`; o cliente manda os dois.

## Check-in do dia (`dias`)
Base de comparação para os gatilhos, com ou sem crise. Chave (user_id, day).

| campo | tipo | valores |
|---|---|---|
| day | "YYYY-MM-DD" | dia real, até 1 dia no futuro |
| sleep_hours | 0–24 ou null | |
| stress | inteiro 0–10 ou null | |
| habits | string[] | mesma lista de habits das crises |
| foods | string[] | mesma lista de foods das crises |
| foods_other | texto ≤200 ou null | só guardado se foods inclui outro |

## API da versão com servidor
- `POST /api/crises` aceita todos os campos acima; responde o registro completo.
- `PATCH /api/crises/:id` altera qualquer subconjunto dos campos (só os enviados).
- `GET /api/crises?from&to` devolve registros completos (listas já como arrays).
- `DELETE /api/crises/:id` apaga o registro.
- `GET /api/dias?from&to` (mesma regra de datas e limite de 400 dias de /api/crises) devolve Dia[] com habits/foods como arrays.
- `PUT /api/dias/:day` faz upsert do check-in; campos ausentes viram null ou []. `DELETE /api/dias/:day` apaga (404 se não existe).
- Na prévia/Pages, as mesmas rotas gravam em `dados.dias` no mesmo JSON do localStorage.
- Validar tudo contra as listas de valores permitidos.
- Resumo é calculado no cliente (módulos `src/web/stats.ts` e `src/web/insights.ts`), sem endpoint novo.

## Uso dos dados

- O registro rápido grava a crise antes do detalhamento. No histórico e em “Ontem teve crise?”, o POST ocorre ao salvar. A data sozinha é válida. O histórico permite selecionar a semana, editar, apagar e cadastrar crises anteriores.
- Os campos livres de tipo de dor e irradiação são opcionais. Ao salvar sem a opção Outro, o assistente envia null no texto correspondente.
- O Resumo agrega crises em períodos de 30 dias, 90 dias, 6 meses ou 1 ano. Uma crise pode contribuir para várias regiões. As porcentagens de regiões não precisam somar 100%. Os textos personalizados aparecem nas distribuições e na exportação CSV.
- O ranking de hábitos e alimentos usa crises detalhadas e mantém o aviso sobre ausência de comprovação de causa.
- O Perfil inclui sexo, peso, altura e IMC. A opção de menstruação aparece se o sexo é F ou não informado, ou se já estava marcada naquele registro.

Veja [os fluxos e temas](DESIGN_V3.md) e [os ambientes de armazenamento](CONTEXTO.md).

## Insights · regras de agregação local

- A comparação usa o mesmo número de dias imediatamente anteriores. Cada crise conta pelo início. O calendário inclui as continuações e usa a maior intensidade do dia. A hora final é exclusiva e intervalos reais sobrepostos contam uma vez. Incluem-se quatro dias antes da janela para buscar continuações. Sem hora, atribui-se toda a duração ao dia informado. Duração ausente fica fora do total. Uma crise sem fim e com hora real pode continuar até agora dentro da janela de 72 horas.
- Dia sem crise exige check-in e ausência de dor registrada. Sem registro fica em aberto. As médias de intensidade usam apenas notas numéricas. Sono e estresse contam uma vez por dia, com preferência pelo check-in e depois pela média dos inícios. Hábitos e alimentos usam listas preenchidas ou revisão explícita sem itens.
- A data do remédio vem de med_at ou do dia da crise se faltar o horário. O agrupamento separa nome e dose, ignorando caixa e espaços na dose. Respostas por faixa não entram na média numérica de alívio. Os CSV preservam o formato e a seleção por data de início e por dia de check-in.

## Backup do diário local · formato 1

Arquivo JSON local com formato "app-cefaleia", versao 1, criado (data ISO), demonstracao (booleano), diario (perfil, crises e dias) e preferencias (tema, animacoes e ultimoRemedio). Ver src/web/backup.ts. Não enviar ao servidor. A leitura separa simulação e dados reais. A chave de produção continua app-cefaleia.diario.v1. Nenhum campo novo na API ou no D1.

A restauração importa somente novos registros. Conflitos de ID ou dia ficam com o valor local. Crises iguais com IDs diferentes são ignoradas ao mesclar com as já salvas. Perfil e preferências são opcionais. O diário é gravado em uma única operação após confirmação e conferência do estado original. O histórico de exportação indica geração do arquivo, não garantia de download.


## Impacto na rotina · 2.1

Migração 0008_impacto.sql. Em crises, impact é inteiro opcional de 0 (nenhum) a 3 (alto), com 1 leve e 2 moderado. null significa sem resposta. impact_areas é uma lista de trabalho, estudos, casa, exercicio, social, repouso e falta. lost_min é inteiro de 0 a 4320 ou null. Enviar impact ao alterar esses detalhes. Abaixo de 2, a lista fica vazia e o tempo nulo. Backups v1 antigos mantêm ausência de resposta. O CSV inclui três colunas ao fim. Dias afetados e faltas explícitas contam datas distintas de início das crises moderadas ou altas em impacto. Repouso conta crises e o tempo soma os minutos declarados.


## Versão 3.0.0 · acompanhamento e relatório

A migração 0009 adiciona campos JSON em texto no D1, objetos e listas no PWA e nas respostas HTTP. Campos ausentes mantêm compatibilidade. A chave local permanece app-cefaleia.diario.v1. Backup novo usa versão 2 e aceita importação de 1 ou 2. Restaurar perfil também substitui planos, mediante seleção.
- Profile.plans guarda kind, name, dose, frequency, start e end. Datas locais AAAA-MM-DD inclusivas. Fim vazio para tratamento contínuo. A adesão é geral e opcional, sem inferência pela frequência livre.
- Crisis.tracking guarda effects da primeira tomada, doses adicionais com medication, med_at ISO opcional, med_dose, med_qty, med_relief_kind ou med_relief_score e effects. Ordem de entrada define primeira e posteriores. Sem horário, usar o dia da crise. A média até a primeira tomada exige horas conhecidas e intervalo até 24 h. A lista pain contém at, value e approx. intensity representa o pico. O primeiro valor legado usa a hora de início como referência.
- Crisis e Dia recebem nutrition com water em ml, gap, caffeine de 0 a 4 (4 ou mais), drinks, times por alimento (turno ou HH:mm) e adherence do dia. Tipos e validação em src/acompanhamento.ts. Para o resumo diário, priorizar o check-in e depois o primeiro valor disponível das crises do dia. Não somar valores diários repetidos.
- O período seleciona crises pela data de início e uso de remédio pela data da tomada. Para comparar planos usam-se janelas iguais de até 30 dias limitadas ao intervalo carregado, incluindo o período de comparação. CSV inclui evolução, tomadas e nutrição. PDF e CSV não servem para restauração.
