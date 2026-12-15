# Casario, baleeiras e bote pelo Arranjo Geral (GY-04 / PF10110): levantamento de 13/12/2026

Estado (13/12/2026): **etapa 1 feita: o casario do modelo 3D do navio foi refeito por este levantamento** (`tools/cad/navio_casario.py`,
peças `CASARIO_COSTADO_ATE_O_DECK_C`, `CASARIO_CONVESES`, `CASARIO_ANTEPARAS`, `PASSADICO`, `ESCADAS_DA_FACE_DE_RE`). No simulador essas
peças continuam escondidas: os equipamentos ainda não mudaram de lugar (etapa 2 em diante). Complementa `docs/NAVIO-HY04.md`.

Fonte: `assets/GY-04_PF10110_General_Arrt-1908.pdf` (Samsung, 07/03/2012, 1 folha, escala 1:400, imagem de 400 dpi:
1 pixel = 25,4 mm no navio). Medidas tiradas por pixel e conferidas pela régua de cavernas (da 97 para vante, 800 mm;
da 56 à 97, 3 200 mm). Erro estimado: 0,2 m; ângulos, 1 grau. Ainda NÃO lidos: `HY-12_SF08111_Deck_House_Construction`
(41 folhas) e o desenho do guindaste knuckle boom OC3932KCE.

Referência: caverna 97 = 176,0 m e caverna 124 = 197,6 m da PP de ré (HY-04).

## O que o Arranjo Geral mostra

| Item | Valor lido | No simulador hoje |
|---|---|---|
| Casario (Decks B e C) | da caverna 97 à 124 (21,6 m); meia-largura de 12,3 a 12,5 m | 24,5 m de comprimento |
| Borda do Deck C | acompanha o casco: 20,7 m da linha de centro 4,1 m a ré da caverna 97; 16,6 m cerca de 1 m a vante da 124 | reta, a 21 m |
| Borda do Deck B | 20,6 m na caverna 97; 16,9 m na 124 | reta, a 21 m |
| Passagem lateral no Deck B (casario à borda) | 8,3 m a ré; 4,6 m a vante | constante |
| Baleeira de ré (nº 3 / nº 4) | meio 2,4 m a vante da caverna 97 (178,4 m); eixo a 18,7 m da linha de centro; inclinada cerca de 3 graus (proa para dentro) | meio em 177,6 m; paralela, junto ao costado reto |
| Baleeira de vante (nº 1 / nº 2) | meio 15,8 m a vante da caverna 97 (191,8 m); eixo a 16,8 m da linha de centro; inclinada cerca de 11,6 graus | meio em 189,6 m; paralela |
| Distância entre os meios das duas baleeiras | 13,4 m | 12,0 m |
| Escada e plataforma de embarque | uma por baleeira, do lado de dentro, a cerca de 0,40 a 0,45 do comprimento a partir da popa da baleeira | no meio da baleeira |
| Balsas (Deck B) | junto à borda curva, nos dois bordos | junto à borda reta |
| Escadas externas da face de ré | duas por bordo (sobe / desce), de 7,3 a 10,8 m da linha de centro | torre de escadas na face de ré |
| Deck A (23,0 m) | a superestrutura vai de bordo a bordo, com o contorno do casco | casario mais estreito |
| Bote de resgate (só bombordo, Deck A) | comprimento 6,3 m; meio a 19,7 m da linha de centro; proa cerca de 3,8 m a ré da face de ré do casario; escada "UP" entre o bote e o casario | proa cerca de 8 m a ré da face |
| Perfil | as duas baleeiras de cada bordo ficam dentro do comprimento do casario; heliponto em treliça a vante; guincho do ferro no castelo | confere |

## Elevações (corte típico do GY-04)

| Convés | GY-04 (m) | Simulador hoje (m) |
|---|---|---|
| B | 26,4 | 26,4 |
| C | 29,8 | 29,7 |
| D | 33,2 | 33,0 |
| E | 36,6 | 36,3 |
| NAV / passadiço | 40,1 | 39,6 |
| Teto do passadiço | 43,25 | — |
| Heliponto | 46,2 | 47,45 (os Plot Plans dão 46,9) |

## Estações das baleeiras no referencial do simulador (para a etapa 2)

x do simulador = distância à PP de ré − 189,6 m; costado reto do simulador a 21,0 m da linha de centro.

| Estação | Meio (x do simulador) | Borda do Deck C ali (m da linha de centro) | Recuo da borda em relação ao costado reto | Ângulo da borda |
|---|---|---|---|---|
| De ré (nº 3 / nº 4) | −10,9 (hoje −12,0) | 20,36 | 0,64 m | 4,7° |
| De vante (nº 1 / nº 2) | +2,4 (hoje 0) | 18,52 | 2,48 m | 11,6° |

Na planta, o eixo de cada baleeira estivada fica de 1,55 a 1,65 m para dentro da borda (no simulador, 1,41 m) e paralelo a ela.

## Consequência

Para o simulador ficar igual ao navio, a zona do casario muda de forma: bordas curvas nos Decks A a E, estações das
baleeiras giradas (3 e 11,6 graus) e mais para dentro, balsas e escada quebra-peito sobre a borda curva, bote de resgate
3,8 m da face de ré, casario 2,9 m mais curto. Isso mexe nos pisos por onde o executante anda (`src/sim/nav.ts`) e em
todos os pontos de manobra ligados ao costado.

## Etapas propostas

1. Modelo CAD do casario e da proa pelos desenhos (GY-04 e HY-12), no lugar das peças PROVISÓRIO do navio.
2. Estações das baleeiras giradas e reposicionadas (as quatro), com guincho, turcos, plataforma, botoeira e caixa de coletes.
3. Pisos, bordas, guarda-corpos e escadas dos Decks A a E pela planta; rotas de fuga.
4. Balsas, escada quebra-peito, bote de resgate e ponto de encontro na borda real.
5. Castelo de proa (ferro, reboque), heliponto e casco real sob o casario.
6. Guindastes knuckle boom pelo desenho OC3932KCE.

PROVISÓRIO no modelo do casario: aberturas do costado entre os Decks B e C (modeladas como galeria aberta com pilares),
recortes de ré dos conveses, escadas externas, emenda do costado com a borda-falsa da proa na caverna 124.

PROVISÓRIO neste levantamento: ângulo da baleeira de ré (3 a 4 graus), posição exata das plataformas de embarque, número
de balsas por bordo lido pelo símbolo.
