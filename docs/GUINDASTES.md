# Guindastes: modelos CAD e encaixe no simulador (13/12/2026)

Gerador: `tools/cad/guindastes.py` (build123d, pelo `cad`). Modelos: `src/modelos/guindaste-oc3932kce.glb` e
`src/modelos/guindaste-helideck.glb` (cópias em `modelos/`). Grupos de cada modelo: PEDESTAL, GIRO, LANCA, JIB (só no
OC3932KCE), MOITAO e DESCANSO; PEDESTAL e DESCANSO ficam soltos para a cena esconder o que o navio já tem.

## Os 4 guindastes de convés: NOV OC3932KCE-(20-85)-(42-18)(27)

Fonte: `assets/General Arrangement Drawing - Knuckle Boom Crane OC3932KCE...pdf` (arranjo geral iQ0400418-G0001 rev. 0,
National Oilwell Varco Norway, 21/01/2010, 1:50, posição de estiva). Bate com o Arranjo Geral do navio (GY-04), que marca
raio de trabalho de 8 a 42 m. Gilney confirmou este desenho em 13/12/2026.

O manual `assets/0619510-F-04A Knuckle Boom Crane.pdf` NÃO foi usado: é de um guindaste SMST de manuseio de tubos
(12 t a 32 m, com garra) do navio Frontier Phoenix.

| Cota escrita no desenho | Valor |
|---|---|
| Capacidade | 85 t a 20 m; 18 t a 42 m; moitão de 5 pernas SWL 85 t (também 34 t e 17 t) |
| Comprimento total estivado | ca. 32 500 mm |
| Do ponto de referência (centro do rolamento de giro) à ponta | ca. 28 300 mm |
| Topo acima da interface do pedestal | 8 749 mm |
| Ponto de referência acima da interface (trecho do pedestal da NOV) | 2 500 mm |
| Descanso da lança recomendado | 20 300 mm do ponto de referência |
| Raio da cauda | R 5 900 |
| Largura total / para o lado da cabine | 7 326 mm / 5 025 mm |
| Peso seco / em operação | 144,4 t / 149 t |
| Ângulo marcado no jib dobrado | 79° |

Medido na imagem (1 pixel = 8,78 mm): articulação do jib a 27,0 m e 4,3 m acima do ponto de referência; ponta do jib
dobrado a 7,8 m e 3,1 m abaixo; plataforma de serviço a 1,7 m; topo da lança a 4,6 m.

Posições no navio (Plot Plans, `docs/NAVIO-HY04.md`): nº 4 (bombordo) a 40,4 m e nº 3 (boreste) a 78,0 m da PP de ré,
plataforma a 35,5 m; nº 2 (bombordo) e nº 1 (boreste) a 127,1 m, plataforma a 40,3 m; todos a 18,9 m da linha de centro.

No simulador: nº 1 e nº 2 em `src/scene/Upper.tsx` (`DeckCrane`), sobre o pedestal e a escada caracol que já existiam
(pisos e bloqueios não mudaram); nº 3 e nº 4 em `src/scene/Ship.tsx`. No modelo do navio os pedestais passaram a peças
próprias (`PEDESTAIS_DE_RE`, `PEDESTAIS_DE_VANTE`) e o volume simples do guindaste (`GUINDASTES_...`) fica escondido.

PROVISÓRIO: diâmetro do pedestal (3,85 m, do HY-04); casa de máquinas e cabine em volumes; seções da lança e do jib; para
que lado fica a cabine em cada guindaste; direção de estiva e apoio da lança dos nº 3 e nº 4 (sem descanso no simulador);
altura do descanso dos nº 1 e nº 2 (feita para pousar no Pipe Deck).

## Guindaste de serviço do helideck / de provisões

Fonte: `assets/OY-21_DF38160_Arrangement_of_Helideck_Service_Crane-1908.PDF` (Samsung, cascos 1907/08, 6 folhas). É o
mesmo desenho DF38160 já usado antes; agora o guindaste é um modelo CAD.

| Cota | Valor |
|---|---|
| Fabricante / capacidade | Dongnam Marine Crane; SWL 10 t; raio de 5,2 a 23,5 m |
| Pedestal | 2 090 mm de diâmetro, no NAVI deck |
| Plataforma de giro / lança acima do NAVI deck | 8 300 mm / 10 910 mm |
| Posição | 3 130 mm a vante da caverna 97; a boreste, cerca de 12,4 m da linha de centro (por escala) |
| Estiva | lança atravessada para bombordo, 7,1° para ré; descanso no teto do passadiço, a 6 240 mm da linha de centro |
| Descanso | 5 960 mm de altura (detalhe do jib rest) |

No simulador (`Upper.tsx`): passou de `XC + 2,2` e 12,9 m para `XC + 3,13` e 12,4 m da linha de centro.

PROVISÓRIO: coluna, cabine, unidade hidráulica, cilindro e seções da lança (o desenho é de arranjo, não do fabricante).
