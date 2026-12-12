# Navio Laguna Star: modelo 3D pelos desenhos de construção (HY-04) e pelos Plot Plans do topside

Estado: **modelo aplicado ao simulador a ré do Pipe Deck; casario e proa continuam com as formas do simulador (ver "Encaixe no simulador").**

Fonte: HY-04 "Construction Profile & Deck Plans" (Samsung SB00310, casco 1908, 1:200, 9 folhas). Os PDFs HY ficam só na
máquina (`assets/`, fora do repositório: são marcados como confidenciais pela Samsung). Ainda não lidos: HY-06 a HY-11 e HY-13
(popa, praças de máquinas, porão, proa e chaminé). Faltam na pasta: **HY-12 (casario)** e o **Arranjo Geral (PB10110)**.

Arquivos: `tools/cad/navio_laguna_star.py` (gera o modelo), `tools/cad/navio/linhas_hy04.json` (curvas digitalizadas),
`modelos/navio-laguna-star.glb` (modelo). Gerar: `python tools/cad/navio_laguna_star.py`. Ver: `npm run visor`.

## Como foi digitalizado

As folhas são imagens de 400 dpi: 1 pixel = 12,7 mm no navio. Cada curva foi seguida na imagem por programa e conferida
por sobreposição. Linhas d'água de proa a 2,8 m, 7,3 m, 13,7 m, 19,6 m e 26,9 m; rampas da popa na linha de centro e a
6,24 m e 18,72 m dela; perfil da roda de proa. Conferência da forma: o volume do modelo até 12,0 m de calado é 93 100 m³
(95 400 t, coeficiente de bloco 0,88).

## Cotas lidas do HY-04

| Item | Valor |
|---|---|
| Comprimento total / entre perpendiculares | cerca de 218 m / 209,6 m |
| Boca / pontal moldados | 42,0 m / 19,0 m |
| Calados: escantilhão / operação / trânsito | 13,0 / 12,0 / 9,0 m |
| Cavernas | 800 mm até a 56 e da 97 para vante; 3 200 mm entre a 56 e a 97; PP de vante na caverna 139 |
| Convés principal | 19,0 m no costado e 19,6 m no centro; plano a 19,6 m da caverna 97 para vante |
| Convés A / castelo de proa | 23,1 m / 26,9 m; borda-falsa de 1,4 m no bico |
| Popa | espelho reto na PP de ré, boca inteira acima de 8,5 m; fundo em rampa da caverna 43 até o espelho (4,0 m no centro, 7,0 m a 6,24 m e 8,5 m a 18,72 m do centro) |
| Proa | roda vertical na PP de vante até 14,4 m; acima, lançada até 218,1 m no topo da borda-falsa |
| Área do moonpool no convés principal | cavernas 66 a 78,5, 5,34 m para cada bordo; área rebaixada (16,9 m) até a caverna 82,4, 10,92 m para cada bordo |
| Casario (contorno tracejado do perfil) | cavernas 96 a 124 nos dois pavimentos de baixo, 97 a 124 acima; pisos a 23,1 / 26,5 / 29,8 / 33,2 / 36,9 m e topo a 40 m, lidos por escala |
| Casaria das máquinas e chaminé | cavernas 11 a 22; topo da casaria a 29,7 m e da chaminé a 35,5 m, por escala |
| Pedestais dos guindastes (diâmetro 3,85 m) | bombordo a 42 m e 127 m; boreste a 78 m e 127 m da PP de ré |

## Referencial do modelo e correspondência com o simulador

Modelo: x a partir da PP de ré, para vante; y para cima, da linha de base; z para boreste, da linha de centro (metros).

| Simulador | Navio (HY-04) | Observação |
|---|---|---|
| x = 0 (meio da baleeira nº 2) | 189,6 m da PP de ré | pela antepara de vante do casario: `XFB` = 8 e caverna 124 = 197,6 m |
| y = 0 (Deck C) | 29,7 m acima da linha de base | já era a cota usada (NB5813) |
| z = 0 (costado de bombordo) | 21,0 m da linha de centro | só vale onde o costado é reto |

## O que confere e o que muda

| Item do simulador | Hoje | Pelo HY-04 | Ação proposta |
|---|---|---|---|
| Boca (`BEAM`) | 42 m | 42,0 m | nenhuma |
| Linha d'água (`WATER_Y`) | −17,7 (12,0 m) | 12,0 m em operação; 9,0 m em trânsito | nenhuma |
| Deck A, Deck C | 23,1 e 29,7 m | 23,1 m e 29,8 m (por escala) | nenhuma |
| Deck B | 26,4 m (provisório) | 26,5 m por escala no casario; castelo a 26,9 m | conferir no HY-12; o castelo fica 0,5 m acima do Deck B |
| Convés principal (`DECK_U`) | 19,8 m | 19,6 m | baixar 0,2 m |
| Comprimento do casario (`XC` a `XFB`) | 24,5 m | 24,8 m (cavernas 96 a 124) | ajustar 0,3 m ou manter |
| Do casario ao bico (`BOW_LEN`) | 19 m | 19,5 m no piso do castelo; 20,5 m no topo da borda-falsa | ajustar |
| Costado na zona das baleeiras | reto, a 21 m do centro | afina para vante: meia-boca no convés principal de 20,1 m (caverna 97), 17,8 m (meio da baleeira 2) e 14,9 m (caverna 124) | **depende do HY-12**: falta saber se os Decks A, B e C acompanham o casco ou ficam em balanço |
| Casco sob as baleeiras | caixa | costado afinado e com abertura para cima | trocar a caixa pelo casco do modelo |
| Popa | caixa até −190 | rampa e espelho reto | trocar pelo casco do modelo |
| Navio a ré do casario (blocos do Laguna Twin) | x = Twin − 190 | origem 0,4 m a ré da usada aqui | deslocar 0,4 m ou manter |
| Moonpool, área rebaixada, pedestais | não existem ou aproximados | posições acima | acrescentar |

Equipamentos da simulação (baleeiras 1 a 4, turcos, guinchos, plataformas de embarque, armários das botoeiras, balsas e
escada quebra-peito, bote de resgate e seu turco, ponto de encontro, rotas e escadas): as posições ao longo do navio e as
alturas já batem com o HY-04 dentro de 0,3 m, porque usam as mesmas referências (caverna 124, Deck C a 29,7 m). O que
pode mudar é a posição transversal de tudo o que fica junto ao costado, e isso só se decide com o HY-12 ou o Arranjo Geral.

## Topside (Plot Plans do projeto 7088, as-built de 31/08/2012)

Fonte: pasta `assets/00 - PLOT PLANS - TOP SIDE`, 31 desenhos vetoriais (plantas nas elevações 23000, 30000 e 36000,
corte longitudinal, corte na caverna 69 e os arranjos de cada módulo). Todos foram abertos; as medidas do modelo saíram
das três plantas gerais e dos dois cortes, lidas com uma grade em metros sobreposta (erro de cerca de 0,3 m). Gerador:
`tools/cad/navio_topside.py`.

| Parte | Posição (m da PP de ré) | Elevações (m) | Transversal |
|---|---|---|---|
| Convés de popa aberto | 0 a 19,2 | 19,6 | boca toda |
| Lanças dos queimadores (bombordo e boreste), estivadas levantadas | pé em 0 a 6,7; ponta em 23 | até 39 | 17,7 m do centro |
| Convés elevado de ré (teste de poço, ROV, contêineres) | 19,2 a 44 | 23,0 | boca toda |
| Plataforma do arame | 34 a 42,5 | 37,8 | centro |
| Risers: 4 bancadas, com pórtico por cima | 45 a 72,6 | 23,3 a 33; pórtico a 36,4 | até 15 m do centro |
| Guindastes nº 4 (bombordo) e nº 3 (boreste) | 40,4 e 78,0 | plataforma a 35,5 | 18,9 m do centro |
| Pórtico do BOP | 76 a 85,6 | até 47 | 8 m do centro |
| Módulo de controle submarino (bombordo) | 88 a 113,5 | 23,0 a 33,6 | 10 a 19,8 m |
| Módulo de processo de lama (boreste) | 90,3 a 113,5 | 23,0 a 33,6 | 10 a 19,8 m |
| Piso de perfuração | 86,2 a 116,3 | 37,0 | 14,6 m para cada bordo |
| Torre de dupla atividade | pernas em 89,5 e 113,5 | 37,0 a 100,8; topo a 118; hastes a 126 | 9,3 m na base, 3,8 m no coroamento |
| Centros de poço: principal e auxiliar | 95,9 e 108,2 | top drives a 85 a 91,5 e 88 a 93 | centro |
| Guindastes nº 2 (bombordo) e nº 1 (boreste) | 127,1 | plataforma a 40,3 | 18,9 m do centro |
| Módulo das bombas de lama, cimentação e sacaria | 130 a 160,3 | 23,0 / 26,5 / 30,0 | 19,5 m para cada bordo |
| Convés de tubos | 117,5 a 168,4 | 36,0; tubos até 39,2 | 20,3 m para cada bordo |
| Convés do bote de resgate (só bombordo) | 163,5 a 175,7 | 23,0 | junto ao costado |
| Casario (corte longitudinal) | 175,7 a 197,3 | pisos a 23,0 / 26,3 / 30,0 / 36,2 / 40,0; passadiço até 43,4; mastro a 61 | falta o HY-12 |
| Heliponto | 194 a 223 (centro a 208,5) | 46,9 | octógono de cerca de 27 m |

### O que o corte longitudinal mostra sobre os equipamentos da simulação

| Equipamento | No corte (m da PP de ré) | No simulador (com x = 0 a 189,6 m) | Diferença |
|---|---|---|---|
| Casario | 175,7 a 197,3 (21,6 m) | 173,1 a 197,6 (24,5 m) | o do simulador é 2,9 m mais comprido para ré |
| Baleeira de vante (nº 2 a bombordo) | 188,0 a 197,2; meio em 192,6 | meio em 189,6 | 3 m mais a ré no simulador |
| Baleeira de ré (nº 4 a bombordo) | 178,3 a 187,3; meio em 182,8 | meio em 177,6 | 5 m mais a ré no simulador |
| Bote de resgate (bombordo) | 168,5 a 174,5, a 23,0 m | meio em 165,0 | 6,5 m mais a ré no simulador |
| Heliponto | piso a 46,9 m | 47,45 m | 0,55 m |

As baleeiras do corte são um símbolo do desenho de arranjo (cabem em 9 m; a KISS1000 tem 10,79 m). O que o corte garante
é que as duas estações de cada bordo ficam **dentro do comprimento do casario**, da caverna 97 à 124 (21,6 m, onde cabem
exatamente duas baleeiras de 10,79 m). No simulador a baleeira nº 4 passa 3,5 m para ré da face de ré do casario. A
distância entre as estações, a posição transversal e a altura continuam a depender do HY-12 e dos Final Drawings.

Correção em relação à primeira versão deste modelo: a casaria das máquinas com chaminé, que eu tinha posto na popa pelo
contorno tracejado do HY-04, não existe nas plantas as-built; o convés de popa é aberto, com as descargas dos motores em
colunas finas.

## Encaixe no simulador (12/12/2026)

O modelo entrou no simulador no lugar dos blocos ilustrativos do navio a ré do Pipe Deck (casco em caixa, torre de quatro
pernas, casaria de máquinas a ré). Código: `src/scene/Ship.tsx` (`ShipAft`), que lê `src/modelos/navio-laguna-star.glb`.

**Nenhum equipamento com interação mudou de lugar.** Pipe Deck, guindastes 1 e 2, casario, estações das baleeiras, balsas,
escada quebra-peito, bote de resgate, castelo de proa e helideck continuam desenhados pelo simulador, com os mesmos pisos e
pontos de manobra. As peças do modelo que repetem essa zona ficam escondidas e o casco do modelo é cortado na borda de ré
do bloco do simulador (x = -80): dali para vante vale o casco em caixa, de costado reto.

Referência usada: x do simulador = distância à PP de ré - **196,6 m**; y = elevação - 29,7 m; linha de centro em z = -21 m.
O valor 196,6 amarra o modelo ao Pipe Deck do simulador, que vai da caverna 81 à 95 (124,8 a 169,6 m) com os guindastes 1 e
2 a 127,1 m. As duas cotas batem com os Plot Plans, então a torre, o piso de perfuração, os módulos, os risers e os
guindastes de ré ficam na distância certa do Pipe Deck. O calado do trecho em caixa passou a 12,0 m (antes a caixa parava
5,7 m acima da linha de base).

### O simulador está cerca de 7 m mais comprido que o navio entre o Pipe Deck e a proa

Cada grupo do simulador bate com os desenhos quando é medido sozinho, mas cada um pede uma referência diferente:

| Grupo do simulador | Cota do desenho | Referência que faz bater (m) |
|---|---|---|
| Pipe Deck (cavernas 81 a 95) e guindastes 1 e 2 | 124,8 a 169,6; guindastes a 127,1 | 196,6 |
| Passarelas do Pipe Deck ao Deck E (7,45 m no simulador) | 168,4 a 175,7 (7,3 m) | 195,4 |
| Face de ré do casario e lances da escada de ré | 175,7; escada de 174,5 a 175,7 | 192,2 |
| Antepara de vante do casario, bico de proa e centro do helideck | 197,6; cerca de 218; 208,5 | 189,6 a 190,7 |

A diferença entre a primeira e a última linha é o excesso: cerca de 7 m. Ele está em dois lugares: o casario do simulador
tem 24,5 m e o do navio 21,6 m (cavernas 97 a 124), e o vão entre o Pipe Deck e o casario tem 10,5 m no simulador contra 6,1 m
no navio. Com as duas baleeiras de 10,79 m a 12 m uma da outra, a nº 4 passa 0,9 m da quina de ré do casario do simulador;
no casario de 21,6 m as duas quase não cabem.

Encurtar esse trecho mexe nos pisos por onde o executante anda (escada de ré, passarelas, convés do bote, estações), por
isso não foi feito sem conferência. O que falta para decidir onde tirar os 7 m:

1. a distância entre as duas baleeiras do mesmo bordo (ou entre as torres vizinhas dos dois turcos);
2. quanto a popa da baleeira nº 4 passa da quina de ré do casario, e quanto a proa da nº 2 fica da antepara de vante;
3. a distância da proa do bote de resgate à face de ré do casario;
4. ou o HY-12 (planta do casario), que responde às três.

Depois disso entram também o casco real sob o casario e na proa. Ali o costado do navio afila (meia-boca de 20,1 m na face
de ré do casario e de 14,9 m na antepara de vante, no convés principal), enquanto o simulador tem costado reto: o ferro, o
cabo de reboque, a escada quebra-peito e as balsas estão apoiados nessa forma reta.

## PROVISÓRIO no modelo

Larguras e recortes do casario e do passadiço, posição transversal das descargas dos motores, convés do bote de resgate,
abaulamento do convés, arredondamento do bojo (2,8 m; o corte na caverna 69 indica cerca de 1,2 m), fundo na popa entre as
três rampas lidas e fora delas, moonpool passante entre as cavernas 70 e 78. O topside está em volumes e estruturas
principais: os equipamentos dentro dos módulos não foram modelados. Não estão no modelo: turcos, baleeiras, bote de
resgate e balsas.
