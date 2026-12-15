# Mastro e antenas: desenho Samsung EF38150 rev. C (14/12/2026)

Fonte: "Arrangement of Antenna & Magnetic Compass", Samsung Heavy Industries, cascos 1907/08, escala 1/150, 12 páginas
escaneadas: capa (1), histórico de revisões (2-3), lista de equipamentos (4-6), planta (7), vista de frente olhando para
ré (8), elevação olhando para bombordo (9), torre de perfuração (10), popa (11-12). Só há cotas escritas para os conveses;
o resto foi medido por escala (1 m = 78,7 px a 300 dpi), com erro de cerca de 0,2 m.

## Conveses (elevação, folha 3/6)

| Trecho | Desenho | Simulador |
|---|---|---|
| E-DECK -> N/B-DECK | 3500 | 3,3 m |
| N/B-DECK -> HELI-RECEPTION DECK | 3100 | 3,65 m |
| HELI-RECEPTION DECK -> TOP-DECK (teto da sala de briefing) | 3150 | 2,7 m |

## Mastro (folhas 2/6 e 3/6)

- Posição: no eixo, entre as cavernas 101,8 e 103,4 (centro na 102,6, x = -9,1 no simulador), sobre o TOP-DECK.
- Tronco de cerca de 1,4 m (transversal) por 1,3 m (longitudinal), com escada de marinheiro, alargando em cone sob a plataforma do radar.
- Alturas acima do HELI-RECEPTION DECK: plataforma 1 a 6,3 m (buzina, luzes N.U.C. e RAM); plataforma 2 a 9,1 m (IALA nº 3,
  câmera CCTV); plataforma do radar a 12,55 m, com 6,2 x 3,7 m; antena do radar banda S a 15,3 m; topo do mastro treliçado a
  18,4 m; antenas de topo até 20,7 m.
- Planta: radar banda X a BORESTE e radar banda S a BOMBORDO, numa torre própria; biruta a bombordo do mastro.
- Mastro treliçado de 4 pernas sobre a plataforma do radar, 2,25 x 1,2 m na base e 0,7 x 0,7 m no topo, 1,1 m a ré do tronco.
- Agulha magnética no eixo, centro na caverna 113, sobre pedestal de 4200 mm acima do HELI-RECEPTION DECK.

## No simulador

Modelo `mastro.glb` (`tools/cad/mastro.py`), com as alturas passadas para acima do teto da sala (menos 3150). Centro do
tronco em x = -8,0, e não -9,1, porque o teto da sala de briefing do simulador termina em x = -9,4 e a escada ficaria no ar.

## Divergências com o simulador, ainda não corrigidas

- Alturas entre conveses (tabela acima).
- Na planta o bloco do passadiço tem 10 140 mm do eixo à parede (o simulador usa 9,3 m) e as asas ficam entre as cavernas 109 e
  113,3; a casa do TOP-DECK tem cerca de 13,2 m de largura e vai da caverna 98 à 107, maior que a sala do simulador (6 x 10 m).
- Agulha magnética, antenas de satélite (V-SAT, SAT-TV), consoles das asas, holofotes e demais antenas da lista: não modelados.
