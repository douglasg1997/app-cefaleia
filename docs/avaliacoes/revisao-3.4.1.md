# Revisão da versão 3.4.1 (22/12/2026)

Feita no navegador, em 320 × 568, com dados fictícios. Nenhum código foi alterado.

## Situação

Itens 1 a 11 corrigidos em 22/12/2026 (no 11, o desenho ficou menor e o "Onde dói?" subiu). Traduções sem revisão profissional. Falta testar em celular real.

## Bugs

1. **3D fica em branco se o aparelho descartar o WebGL** (app em segundo plano, pouca memória). Falta tratar `webglcontextlost`/`restored`. Reproduzido simulando a perda.
2. **3D: ao escolher uma região, o nome do toque anterior continua na tela**, sem nada destacado (`marcar()` zera `sel.peca`, mas não o texto).

## Usabilidade

3. **3D: cerca de 2/3 das peças mostram nome em inglês** (654 de 973). Maiores grupos: cérebro (247) e vasos (155).
4. **3D: "Cérebro e meninges" parece não fazer nada**, porque os músculos e ossos cobrem o cérebro.
5. **3D: "Os dois" repete cada estrutura** (direito e esquerdo), e a lista fica longa. A lista corta em 8 por grupo sem avisar.
6. **3D: "Voltar ao app" leva ao Início**, não ao Perfil.
7. **Crise marcada só como "Forte" aparece como "8/10" no detalhe.** O dado não muda ao salvar; é só a tela.
8. **"Registrar crise passada" abre o Diário** em ontem; falta outro toque (já estava no plano).

## Design (320 px)

9. **Pergunta "Registrar outra?" (Pulso) fica com os botões sob a navegação**; é preciso rolar.
10. "Desfazer registro" quebra em duas linhas no topo (Lume).
11. 3D: o desenho ocupa mais da metade da tela e não rola a página quando o dedo está sobre ele; camadas e "Onde dói?" ficam bem abaixo.

## Não coberto nesta rodada

Celular real, pinça com dois dedos, remédios, check-in, backup/restauração e PDF na tela (os testes automáticos passaram na publicação). Pendências antigas em `plano.md`. Nomes e trajetos do 3D sem revisão profissional.

## Ordem sugerida

1, 2 e 9 (correções pequenas); depois 4, 5, 6 e 7; por último 3 (traduzir, com revisão).
