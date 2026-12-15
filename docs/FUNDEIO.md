# Sistema de fundeio: amarra, ferro e mordente em CAD (13/12/2026)

Gerador: `tools/cad/ancora.py` (build123d, pelo `cad`). Modelos: `modelos/amarra-d111.glb`, `modelos/ancora-15t.glb`
(também em `src/modelos/`, usado pelo simulador) e `modelos/mordente-114.glb`.

## Fontes e cotas

| Documento | O que traz |
|---|---|
| Anchor Chain Cable, Dai Han SS-1907-01-1 (24/02/2011) | amarra de 111 mm com malhete, grau 3; 385 000 mm por bordo = tornel 3 570 + 23 930 + 13 quartéis de 27 500; elo comum 666 x 399,6; elo alargado 122,1 (732,6 x 439,6); elo final 133,2 sem malhete (749,3 x 444); manilha do ferro 155,4 (965,7 x 577,2); manilha Kenter 666 x 466,2 x 168,7, pintada de vermelho; tornel 699,3 x 521,7; ruptura 8 482,8 kN; prova 5 942,8 kN; peso total 108 540 kg |
| Bow Anchor, Kum Hwa KHC-15000 (12/06/2012) | ferro sem cepo de alto poder de garra, 15 000 kg; altura total 5 418; haste 3 926 entre pinos; cruz 3 560 (3 261) x 1 069 x 658; unhas a 1 896, 777 entre as faces de dentro; patas abrem 35°; manilha de 174, raio interno 298, 660; pintura preta |
| Anchor Chain Cable Stopper, JB1907-0327-A03 (27/03/2012), tamanho 114 | rolete D 1 140; L 1 330; L1 677; L2 390; L3 595; L4 482; H1 490; H2 285; H3 180; l 1 040; l1 607; B 598; b 1 270; T 40; eixo do rolete a 949 do convés; 5 164 kg; convés inclinado 14,4°, abaulamento 2,46°; barra atravessada num pino longitudinal, pino trava com contrapino na corrente, contrapeso num braço |

NÃO ENCONTRADO nestes documentos: guincho do ferro (molinete) e escovém (tubo, gola do convés, gola do costado). Onde procurar:
desenho do fabricante do guincho; `assets/HY-11_SF07110_Fore_end_Construction` (ainda não lido) para o escovém.

## No simulador

- Elos: forma e medidas do elo comum (666 x 399,6 mm, bitola 111, com malhete), em malha leve feita em `Bow.tsx` (`geoElo`),
  porque o elo do CAD tem 3 700 triângulos e é repetido centenas de vezes. Vale para a amarra no convés, no costado e no paiol.
- Ferro: modelo CAD de 15 t no lugar do ferro de primitivas; a cruz com as patas gira no pino. O comprimento do ferro no
  cálculo do toque no fundo passou de 3,4 m para 5,33 m (`ALEN` em `anchor.ts`) e a haste estivada no escovém ficou 1,5 m mais
  comprida (`STOW.L`).
- Mordente: modelo CAD feito, AINDA NÃO aplicado. O do simulador não tem o rolete de 1,14 m; aplicá-lo muda a altura por onde a
  amarra passa (eixo a 949 mm do convés) e os pontos de mão do mordente, do pino trava e do cabo stopper.

PROVISÓRIO no CAD: raios e espessuras não cotados (malhete, patas, cruz, haste), tirados por proporção; forma da barra, do
braço do contrapeso e do punho do mordente.
