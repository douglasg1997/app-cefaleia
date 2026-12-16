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
| pain_type | string ou null | pulsatil, pressao, queimacao, pontada, outro |
| pain_type_other | texto ≤200 ou null | descrição quando pain_type é outro |
| irradiation | string[] | olho, ouvido, face, mandibula, dente, pescoco, ombro, outro |
| irradiation_other | texto ≤200 ou null | descrição quando irradiation inclui outro |
| symptoms | string[] | nausea, vomito, fotofobia, fonofobia, osmofobia, aura, tontura |
| medication | texto ≤200 ou null | nome do remédio |
| med_relief | string ou null | sim, parcial, nao |
| sleep_hours | 0–24 ou null | horas dormidas na noite anterior |
| stress | 0–10 ou null | estresse nas 24h anteriores |
| habits | string[] | sono_ruim, jejum, pouca_agua, excesso_cafe, alcool, tela, exercicio, menstruacao, clima, cheiro, barulho, luz |
| foods | string[] | chocolate, queijo, cafe, vinho, cerveja, embutidos, glutamato, adocante, citricos, fritura, refrigerante, leite, trigo, outro |
| foods_other | texto ≤200 ou null | quando foods inclui "outro" |
| notes | texto ≤1000 ou null | |

Servidor guarda listas como JSON em colunas TEXT. A migração 0003_regioes_e_outros.sql copia side para sides. O PWA lê registros antigos do mesmo modo. Em gravações, sides tem prioridade e side espelha a primeira região ou null. O resumo conta cada região marcada uma vez por crise.

## API (já existente, estender)
- `POST /api/crises` aceita todos os campos acima; responde o registro completo.
- `PATCH /api/crises/:id` altera qualquer subconjunto dos campos (só os enviados).
- `GET /api/crises?from&to` devolve registros completos (listas já como arrays).
- `DELETE` igual. Validar tudo contra as listas de valores permitidos.
- Resumo é calculado no cliente (módulo `src/web/stats.ts`), sem endpoint novo.

## Telas
1. **Crises**: botão enorme "Registrar enxaqueca agora" (1 toque grava na hora). Depois do toque aparece confirmação com botão "Detalhar agora" (abre o formulário daquele registro) e "Desfazer". Faixa da semana (hoje −3 a +3), "mostrar mais 7 dias", toque no dia lista as crises e permite adicionar/editar/apagar. Botão secundário "Registrar e detalhar".
2. **Detalhes da crise** em oito etapas opcionais. Intensidade e tipo de dor, regiões e irradiação, sintomas, duração, medicação, gatilhos e hábitos, alimentos, observações e revisão.
3. **Resumo**: período 30/90/365 dias. Cartões: total de crises, dias com crise, intensidade média, duração média, dias com remédio. Gráficos simples (SVG): crises por semana; por dia da semana; por faixa de hora. Distribuições: lado, irradiação, tipo de dor, sintomas. Ranking de gatilhos: hábitos e alimentos mais presentes nas crises (contagem e % das crises), intensidade média quando presente. Eficácia do remédio. Aviso fixo: "Padrões ajudam a conversar com o médico, não confirmam causa". Botão exportar CSV (app real).
4. **Perfil**: como já existe (sexo, peso, altura, IMC). Opção "menstruacao" só aparece se sexo = F ou não informado.
5. Navegação inferior: Crises, Resumo, Perfil.

## Visual
Tema escuro (tokens em `src/web/styles.css`): fundo #111827, cartão #1f2937, vermelho #ef4444 ação principal, azul #3b82f6 secundária. Alvos de toque ≥ 48px. Pensado para uso em crise: contraste alto, pouca luz, sem animação forte.
