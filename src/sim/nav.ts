import { DAVIT, PLAT_Y, W80 } from './dims'
// Pisos por onde o executante anda: conves, escadas e plataformas, do Deck C (baleeiras) ao Deck A (bote).
//
// Referencial do simulador: x para vante (0 = meio da baleeira n. 2), z para fora do costado de bombordo
// (0 = costado no Deck C), y para cima (0 = Deck C). A cena e desenhada espelhada em z (App.tsx), de modo
// que, olhando para re, o costado de bombordo fica a direita, como a bordo.
//
// FONTES
//  - Disposicao da rota: cinco gravacoes do tour Matterport do Laguna Star enviadas por Gilney (dez/2026).
//    A torre de escadas fica na face de re do casario, logo depois da quina de re-bombordo; os lances sao
//    transversais, um sob o outro, e todos descem para boreste, com o topo na quina. Em cada conves chega-se
//    ao pe do lance (lado de boreste) e volta-se pela faixa verde ate a quina para pegar o lance seguinte.
//    Deck B: area coberta na quina, com o berco da balsa na borda de bombordo. Deck A: recesso coberto na
//    quina (extintores sobre rodas, banco), de onde a faixa verde sai para re ate o bote de resgate.
//  - Desnivel Deck C - Deck A = 6,6 m: cotas 29700 e 23100 do NB5813 (Final Drawing p. 18).
//  - Baleeira 4 a 12 m a re da baleeira 2: posicoes do Laguna TWIN (precisao de cerca de 2 m).
// PROVISORIO (estimado pelas imagens, sem cota): altura do Deck B (meio do desnivel), todas as larguras,
// comprimentos e distancias, e a posicao exata da quina, das escadas, da balsa e do bote.
// NAO MODELADO: lance Deck C -> Deck D e lance Deck A -> conves abaixo (so desenhados), a continuacao dos
// passadicos para boreste e a continuacao do conves do bote para re.

export const DECK_B = -3.3
export const DECK_A = -6.6
export const RISE = 3.3
export const DECK_U = -9.9          // Upper Deck (conves abaixo do Deck A)
/** Conveses ligados pela torre de escadas, de cima para baixo. Altura entre conveses PROVISORIA (3,3 m). */
export const NIVEIS = [{ n: 'NAV', y: 9.9 }, { n: 'E', y: 6.6 }, { n: 'D', y: 3.3 }, { n: 'C', y: 0 }, { n: 'B', y: -3.3 }, { n: 'A', y: -6.6 }, { n: 'U', y: -9.9 }]
export const BEAM = 42             // boca: cerca de 42 m, medida na planta 1:600 do OY-01 (navio irmao, casco 1907)
export const B4_X = -12            // meio da baleeira n. 4
export const XC = -16.5            // face de re do casario (quina de re-bombordo)
export const XS = -19.7            // borda de re do bloco da quina e dos passadicos das escadas
export const XAFT = -33            // limite de re do conves do bote modelado
export const XFB = 8               // antepara de vante do casario; a vante dela fica o castelo de proa
export const BOW_LEN = 19          // do casario ao bico de proa: cerca de 19 m na planta 1:100 do castelo (OY-01 p. 7)
export const Z_IN = -7.5           // junto a antepara de bombordo do casario (face em z = -7,7)
export const ZE = -14.4            // fim do trecho de bombordo do passadico (dai para boreste segue a passarela)
export const ST = { x0: -17.6, x1: -16.6, zTop: -8.4, zFoot: -12.2 }   // lances de escada: topo a bombordo, pe a boreste
export const XLANE = -17.75        // guarda-corpo entre a escada e a faixa verde
export const ZR_IN = -5.4          // borda de dentro do conves do bote (Deck A)
// Acesso ao bote de resgate. Em 10/12/2026 (fotos de bordo de Gilney) o bote passou a ficar estivado DENTRO do navio, sobre o
// piso do Deck A, junto ao costado; a escada e a plataforma ficam do lado de dentro dele e a faixa verde, mais para dentro.
export const BOAT_ST = { stairX0: -21.4, stairX1: -23.4, platX1: -25.0, z0: -4.0, z1: -3.1, zPlat: -2.95, h: 1.7 }
/** Bote de resgate e turco SA 3,5 (SWL 3,5 t) no Deck A, bombordo. bx, bz: meio do bote estivado; ky: quilha sobre os calcos;
 *  px, pz, py: pino de giro do turco; hz, hy: cabeca do turco em relacao ao pino, estivado; ang: giro ate ficar rebatido;
 *  winch: guincho; man: punho triangular e botoeira, no guarda-corpo da plataforma. PROVISORIO: todas as medidas e a
 *  cinematica (o bote sai na horizontal ate livrar o costado e so entao baixa), tiradas das fotos a olho. */
// Ajustado em 10/12/2026 pelos desenhos Schat-Harding enviados por Gilney (NB5719, arranjo geral SA3,5/Stinger; NB5194, bote;
// 64659, turco; NB5717, peacao; N73265, comando remoto): quilha a 960 mm do conves sobre os bercos; cabeca do turco a 4 175 mm
// do conves; gato a 2 060 mm da quilha e a 3 745 mm da proa (6 350 de comprimento); guincho a 4 405 mm a vante do eixo do turco;
// duas cintas de peacao a 1 020 mm de cada lado do turco. Continuam PROVISORIOS: a distancia do pino de giro ao costado e o
// angulo de rebatimento (lidos por escala), e a cinematica.
export const RSC = { bx: -24.58, bz: -1.3, ky: DECK_A + 0.96, px: -25.15, pz: -2.3, py: DECK_A + 0.45, hz: 1.0, hy: 3.725, ang: 1.019, fmin: 0.45,
  winch: [-20.75, -1.2] as [number, number], caixa: [-20.7, -6.0] as [number, number], man: [-28.55, -1.4] as [number, number] }   // man: no guarda-corpo amarelo atras da popa do bote, no piso do Deck A (Gilney, 10/12/2026)
export const CARTS = { x0: -21.5, x1: XS, z0: -10.6, z1: ZR_IN }       // area dos extintores sobre rodas (Deck A)
export const RAFT_HP: [number, number] = [-18.1, -3.1]   // ponto de manobra da balsa (quina de re do Deck B, bombordo)
export const BOAT_HP: [number, number] = [-3.3, -5.3]    // ponto de manobra da baleeira n. 2 (Deck C, junto ao guincho)
export const LAT_Z = -5.8            // borda de fora da rota de fuga lateral dos Decks D e E (largura igual a das demais faixas)
export const PASS = { xWide: -8.5, zCasing: -5.2, doorZ0: -3.7, doorZ1: -2.6 }   // corredor do Deck B ate a proa
// Castelo de proa (no nivel do Deck B). Posicoes do guincho e do mordente: planta do castelo, OY-01 p. 7
// (guincho a 1,56 m da linha de centro, para boreste). Demais posicoes: estimadas pelas gravacoes.
export const BOW = {
  wx: 18.4, wz: -BEAM / 2 - 1.56,           // centro do guincho de ancora (coroa de barbotin)
  stopX: 22.6,                               // mordente
  hawseX: 24.7,                              // boca do escovem
  wheel: [17.1, -21.35] as [number, number], // volante do freio
  lever: [18.9, -24.75] as [number, number], // manete de pagar e recolher
  box: [21.2, -26.3] as [number, number],    // caixa das botoeiras, em coluna
  handle: [22.6, -BEAM / 2 - 1.51 - 2.15] as [number, number], // manopla amarela do mordente: lado direito de quem olha para vante (boreste)
  area: [24.75, -BEAM / 2 - 1.51 - 1.0] as [number, number],   // ponto de onde se confere a área livre: junto ao escovem, por boreste
  cable: [23.75, -BEAM / 2 - 1.51 + 1.75] as [number, number],  // cabo stopper: entre o mordente e o escovem, lado de bombordo
  pin: [22.6, -BEAM / 2 - 1.51 + 1.45] as [number, number],    // pino trava do mordente: lado esquerdo (bombordo)
  wash: [16.3, -24.9] as [number, number],   // valvula verde da lavagem do escovem (posicao aproximada da gravacao)
}
// ---- Conveses de cima (Gilney, 08/12/2026, com 14 imagens do tour): Deck E, NAV DECK, conves da sala de briefing e helideck ----
// Do Deck E saem duas passarelas (uma por bordo) que ligam o casario ao Pipe Deck. Do Deck E sobe-se, pelas escadas
// dos dois bordos, ao NAV DECK. A re do NAV DECK, duas escadas sobem para o conves da sala de briefing do helideck,
// onde as pessoas aguardam o embarque; a vante da sala, no mesmo piso, escadas sobem para o helideck (piso verde).
// PROVISORIO: todas as medidas e posicoes abaixo, tiradas das imagens a olho; a altura entre conveses (3,3 m, 2,8 m no
// helideck); o desnivel do Pipe Deck (1 m abaixo do Deck E); a largura das passarelas; o diametro do helideck.
// Alturas com fonte (DF38160 p. 4, 10112-0002): NAV.BRI ao W/HOUSE deck = 3 100 mm; helideck em EL +47450, com o Deck C
// em +29700 (NB5813) = 17,75 m acima do Deck C.
// Pipe Deck na mesma altura do Deck E (Gilney, 09/12/2026)
// BRF: conves de recepcao do helideck (teto do passadico), EL +43250 no AY-06 (10112-3004) = 13,55 m acima do Deck C do simulador (29,7 m)
export const NAV_Z = -7.7          // borda do NAV DECK a bombordo: a face do casario
export const NAV = 9.9, BRF = 13.55, HELI = 17.75, PIPE = 6.6
const CLZ = -BEAM / 2
export const UP = {
  // NAV DECK: so o teto do casario. Os Decks E e NAV NAO tem a varanda lateral; ela so existe ate o Deck D (Gilney, 13/12/2026)
  navZ0: -BEAM - NAV_Z + 0.15, navZ1: NAV_Z - 0.15,
  // o teto do passadico (conves da sala de briefing, "house") continua com 12 m de meia-largura, em balanco sobre a passagem
  // paredes do passadico no NAV DECK: retangulo inteiro, da face de re (junto as escadas) a face de vante, nos dois bordos
  // (Gilney, 13/12/2026: nao ha vazio na quina de re). Meia-largura de 9,3 m: alem da faixa verde junto a parede sobra piso
  // cinza ate o pedestal do guindaste, como na foto. PROVISORIO ate a adequacao dos conveses pelo arranjo geral
  wh: [XC + 2.3, 1.2, CLZ - 9.3, CLZ + 9.3] as [number, number, number, number],
  // asas do passadico, uma por bordo: patamar de piso verde que vai ate a boca toda, para o piloto ver o costado (Gilney,
  // 13/12/2026, com fotos). Posicao no comprimento pelo GY-04: de 184,3 a 189,0 m da PP de re. PROVISORIO: borda-falsa
  wing: { x0: -3.5, x1: 1.2 },   // 4,7 m de comprimento (GY-04), com a ponta de vante alinhada a face de vante do passadico
  // pedestal do guindaste de servico do helideck: 12,4 m do eixo (OY-21, por escala); 1,7 m mais a vante que antes, longe
  // da escada de boreste (Gilney, 13/12/2026)
  // 12,1 m do eixo (era 12,4): o pedestal inteiro fica dentro do guarda-corpo da borda, que antes o atravessava
  hcrane: [XC + 4.83, CLZ - 12.1] as [number, number],
  // casa do passadico: a face de re fica a uma escada (1,2 m) e uma faixa de rota de fuga (cerca de 1 m) do guarda-corpo de re
  // do NAV DECK, que da para o Pipe Deck (foto e correcao de Gilney, 09/12/2026). PROVISORIO: a face de vante foi mantida.
  // face de vante: no alinhamento do fim da asa (foto e correcao de Gilney, 13/12/2026). No AY-06 (10112-6001) o conves de
  // recepcao termina 6,8 m a re da antepara de vante do casario, isto e, em x = 1,2; dai saem as passarelas para o helideck
  house: [XC + 2.3, 1.2, CLZ - 12, CLZ + 12] as [number, number, number, number],
  room: [-9.4, -3.4, CLZ - 5, CLZ + 5] as [number, number, number, number],           // sala de briefing: a re; a vante dela fica o ponto de encontro (Gilney, 09/12/2026)
  muster: [-2.4, 0.9, CLZ - 9.5, CLZ + 9.5] as [number, number, number, number],     // ponto de encontro do conves da sala de briefing
  // escadas do NAV DECK para o conves da sala de briefing, uma por bordo: junto a face de re da casa do passadico, subindo no
  // sentido BB/BE, de dentro para fora; no topo ha um patamar e vira-se para vante (video e correcao de Gilney, 09/12/2026).
  // za, zb: distancia do pe e do topo ao eixo; zl: fim do patamar. PROVISORIO: comprimento e posicao do pe.
  st1: { x0: XC + 1.05, x1: XC + 2.25, za: 6.2, zb: 10.8, zl: 12 },
  // (o acesso ao helideck esta em HACC, abaixo)
  heli: { cx: 19.522, r: 11.1 },                              // helideck: octogono de 22,2 m entre faces; centro 11,522 m a vante da antepara de vante do casario (AY-06, 10112-3001: 322 mm a vante da caverna 138)
  // passarelas do Pipe Deck para o Deck E: saem da borda de vante do Pipe Deck nas fiadas B e C, a 6,24 m de cada lado do
  // eixo (planta do Pipe Deck enviada por Gilney em 09/12/2026), e chegam ao passadico de re do Deck E. Largura: PROVISORIO
  // Saindo do Deck E: 4 degraus subindo, plato, e 4 degraus descendo ja no Pipe Deck (Gilney, 09/12/2026)
  cat: { x0: -27, x1: XS + 0.15, z0: CLZ + 6.24 - 0.675, z1: CLZ + 6.24 + 0.675, run: 1.0, up: 0.8 },
  // comprimento entre os frames 81 e 95 = 44,8 m; largura entre as fiadas A e D = 37,44 m (mesma planta)
  pipe: { x0: -71.8, x1: -27, hw: 18.72 },                       // Pipe Deck (Drill Pipe & Casing Storage Area): alargado ate a borda dos pedestais dos guindastes (Gilney, 09/12/2026)
  // guindastes 1 (boreste) e 2 (bombordo): junto a extremidade de re do Pipe Deck, com o pedestal faceando a borda lateral
  // (planta de rotas de fuga enviada por Gilney em 09/12/2026). PROVISORIO: raio do pedestal, altura da cabine, escada caracol.
  crane: { x: -69.6, zo: 17.02, r: 1.7, H: 6, rs: 2.85, rp: 3.1, arc: (300 * Math.PI) / 180, flat: 0.45 },   // flat: primeiro trecho plano, no nivel do conves, onde a rota de fuga chega
}
/** Dentro do octogono do helideck? */
/** Recorte do Pipe Deck na quina de vante-boreste (Gilney, 09/12/2026): o conves contorna a area, seguindo a borda de fora
 *  da rota de fuga. x e z: quina interna do recorte; bz0..bz1: ponte que leva a passarela de boreste ate o conves (PROVISORIO). */
export const PCUT = { x: -35.9, z: CLZ - 12.4 }   // area "lay down" da planta: cerca de 8,9 x 6,3 m, por escala
/** Acesso ao helideck em cada bordo (videos de Gilney, 09/12/2026; patamar do desenho 10112-0001): do conves da sala de
 *  briefing sai uma rampa e depois uma escada, na diagonal, ate o patamar do canhao de espuma, junto a face diagonal de re do
 *  helideck; do patamar, uma escada curta leva ao piso verde. s = 1 bombordo, -1 boreste. PROVISORIO: comprimentos e alturas.
 *  n: para fora da face diagonal; t: ao longo da face, para vante e para fora; at(d, a): ponto a d da face e a ao longo dela. */
type V2 = [number, number]
const Q = Math.SQRT1_2
export const HL = HELI - 1.0
/** Arrumacao do patamar do canhao, pelos frames dos videos de Gilney (09/12/2026), em [d, a] (d: distancia da face do
 *  helideck; a: ao longo dela, crescendo no sentido de quem chega pela escada diagonal, que desemboca em a = -1,85).
 *  Chegando: a escada curta para o piso verde fica logo a direita (lado do helideck); depois dela, junto ao mesmo lado, o
 *  tanque de 200 L e o canhao, com o banco amarelo na frente do canhao; ao fundo, contra o guarda-corpo, o armario "FOAM
 *  HYDRANT CABINET" com o piso vermelho na frente; do lado de fora (esquerda), a caixa vermelha e preta presa ao
 *  guarda-corpo e o poste do holofote. PROVISORIO: todas as medidas; a caixa de partida dos canhoes nao aparece nos videos
 *  com clareza: foi posta no guarda-corpo de fora, logo a esquerda de quem chega, longe do armario. */
export const PAT = { sa: -1.05, mon: [1.45, 0.75] as V2, tank: [1.5, 0.1] as V2, bench: [1.95, 0.75] as V2, cab: [2.45, 1.6] as V2, mat: [2.6, 0.95] as V2,
  box: [2.9, -1.05] as V2, case: [3.0, 0.4] as V2, light: [3.05, -0.25] as V2 }
export function HACC(s: number) {
  const n: V2 = [-Q, s * Q], t: V2 = [Q, s * Q], F: V2 = [UP.heli.cx + n[0] * UP.heli.r, CLZ + n[1] * UP.heli.r]
  const at = (d: number, a: number): V2 => [F[0] + n[0] * d + t[0] * a, F[1] + n[1] * d + t[1] * a]
  return { n, t, F, at, D: 2.15, a0: -1.85, ramp: 2.0, stair: 3.6, rise: 0.5, top: 1.2, sa: PAT.sa }
}
/** Passarela lateral de cada bordo (13/12/2026): liga a borda de vante do conves da sala de briefing ao pe da rampa do acesso
 *  ao helideck. z: distancia do eixo; x1: ate onde vai (um pouco alem do pe da rampa). No AY-06 as passarelas laterais ficam a
 *  6,24 m do eixo e sobem por uma escada a 28,57 graus; aqui seguem o pe da rampa existente. PROVISORIO. */
export const LATW = ((h) => { const p = h.at(h.D, h.a0 - h.stair - h.ramp); return { z: p[1] - CLZ, x1: p[0] + 0.45, hw: 0.6, px: p[0] } })(HACC(1))
/** Piso inclinado ou plano num retangulo girado: comeca em o, segue dir por len, meia-largura hw, altura de h0 a h1. */
const obl = (o: V2, dir: V2, len: number, hw: number, h0: number, h1: number): Surf => {
  const A = (x: number, z: number) => (x - o[0]) * dir[0] + (z - o[1]) * dir[1], Bp = (x: number, z: number) => -(x - o[0]) * dir[1] + (z - o[1]) * dir[0]
  const e: V2 = [o[0] + dir[0] * len, o[1] + dir[1] * len], m = hw + 0.1
  return { r: [Math.min(o[0], e[0]) - m, Math.max(o[0], e[0]) + m, Math.min(o[1], e[1]) - m, Math.max(o[1], e[1]) + m], h: (x, z) => h0 + (Math.min(1, Math.max(0, A(x, z) / len))) * (h1 - h0),
    inside: (x, z) => { const a = A(x, z); return a >= -0.02 && a <= len + 0.02 && Math.abs(Bp(x, z)) <= hw } }
}
/** Terceiro caminho para o helideck (Gilney, 09/12/2026): do meio da borda de vante do conves da sala de briefing sai uma
 *  passarela comprida que passa por baixo de todo o piso verde ate a borda de vante do helideck; no fim, uma escada sobe
 *  para a esquerda (bombordo) ate o patamar do canhao de proa; do patamar, um lance curto, de novo a esquerda (para re),
 *  sobe ao piso verde. PROVISORIO: larguras, comprimentos, inclinacao da escada e tamanho do patamar.
 *  xf: face de vante do helideck; x0..x1: faixa da escada e fim da passarela; hw: meia-largura da passarela;
 *  zs: topo da escada / inicio do patamar; zl: fim do patamar; zc: eixo do lance curto; top: comprimento do lance curto. */
export const FWD = { xf: UP.heli.cx + UP.heli.r, x0: UP.heli.cx + UP.heli.r + 2.4, x1: UP.heli.cx + UP.heli.r + 3.6, hw: 0.6, zs: 3.6, zl: 6.6, zc: 4.1, top: 1.2 }
/** Armarios vermelhos das palamentas de combate a incendio, ao lado das antenas redondas de vante: [x, z] bombordo e boreste. */
export const ARMARIOS: [number, number][] = [[0.5, CLZ + 10.2], [0.5, CLZ - 10.2]]   // junto a borda de vante, por fora do ponto de encontro (13/12/2026: o conves ficou 4,3 m mais curto)
/** Ponto de encontro em frente a sala de briefing (contagem global do POB, usado no alarme de gas): dois blocos de 90 bolas,
 *  com uma coluna em branco no eixo. Recolhido em 10/12/2026 para ficar livre das antenas redondas de vante (que tampavam as
 *  bolas 10 e 180) e para deixar um corredor junto a antepara da sala, onde ficam os escaninhos dos cartoes T.
 *  zi, zo: distancia ao eixo da borda de dentro e da de fora de cada bloco. PROVISORIO: todas as medidas. */
export const MB = { x0: -2.4, x1: 0.9, zi: 0.55, zo: 9.5, cols: 15, rows: 6 }   // 13/12/2026: 15 colunas de 6, porque o conves ficou mais curto
/** Ponto de encontro das baleeiras: fica no DECK B, em frente as balsas (correcao de Gilney, 10/12/2026: e la que todos se
 *  agrupam em todos os alarmes, menos o de gas; depois da contagem sobem as escadas para as baleeiras). Bombordo; boreste e
 *  o espelho. As bolas foram redistribuidas para haver passagem sem atravessar quem ja esta em posicao: colunas de 6 bolas,
 *  perpendiculares a antepara do casario, aos pares, com um corredor de cada lado do par; cada pessoa entra pelo corredor
 *  vizinho da sua coluna e a coluna enche da antepara para fora. Entre as bolas e as balsas fica a passagem geral.
 *  x0: inicio (a re); p: largura de cada faixa (coluna ou corredor); z0: junto a antepara; rz: passo ao longo da coluna;
 *  zp: eixo da passagem geral. PROVISORIO: todas as medidas e o sentido da numeracao (1 a re, junto a antepara). */
export const MK = { x0: -5.2, p: (XFB - 0.4 + 5.2) / 23, z0: -7.45, rz: 0.575, rows: 6, cols: 15, zp: -3.15 }
/** Bola n (1 a 90) do Deck B, bombordo: [x, z, x do corredor por onde se chega a ela]. */
export function bolaB(n: number): [number, number, number] {
  const c = Math.floor((n - 1) / MK.rows), r = (n - 1) % MK.rows, k = Math.floor((c - 1) / 2), j = (c - 1) % 2
  const u = c === 0 ? 0 : 2 + 3 * k + j, ua = c === 0 ? 1 : j === 0 ? 1 + 3 * k : 4 + 3 * k
  return [MK.x0 + (u + 0.5) * MK.p, MK.z0 + (r + 0.5) * MK.rz, MK.x0 + (ua + 0.5) * MK.p]
}
/** Caixas laranja de coletes salva-vidas (Gilney, 10/12/2026): [x, z] do centro, conves e para que lado fica a frente
 *  (n: de onde a pessoa chega). Ordem: sala de briefing BB, BE; Deck B bombordo (baleeira 2), Deck B boreste (baleeira 1).
 *  No Deck B ficam encostadas na face de vante do bloco que estreita o corredor, antes do escaninho. PROVISORIO: posicoes. */
export const COLETES: { c: [number, number]; y: number; n: [number, number] }[] = [
  { c: [-10.5, CLZ + 10.9], y: BRF, n: [0, -1] }, { c: [-10.5, CLZ - 10.9], y: BRF, n: [0, 1] },
  { c: [-8.0, -4.2], y: DECK_B, n: [1, 0] }, { c: [-8.0, -BEAM + 4.2], y: DECK_B, n: [1, 0] },
]
/** Canhoes de espuma do helideck: [x, z]. O de proa fica no patamar do terceiro caminho; os de re, nos patamares de acesso. */
/** Patamar do canhao de proa no mesmo padrao dos de re (Gilney, 09/12/2026): [d, a] com d a distancia da face de vante do
 *  helideck e a ao longo dela (para bombordo, a partir do eixo). Chegando pela escada da passarela (em a = 3,6): escada curta
 *  logo a direita, depois o tanque de 200 L, o canhao com o estrado atras, e ao fundo o armario de espuma com o piso vermelho;
 *  no guarda-corpo de fora (vante), a caixa de botoeiras perto da chegada e a caixa vermelha e preta. PROVISORIO: medidas. */
export const PROA = { at: (d: number, a: number): V2 => [FWD.xf + d, CLZ + a], mon: [1.45, 5.75] as V2, tank: [1.5, 4.95] as V2, cab: [3.1, 6.35] as V2,
  mat: [3.05, 5.75] as V2, box: [3.4, 4.3] as V2, case: [3.55, 5.15] as V2 }
export const MON: [number, number][] = [PROA.at(...PROA.mon), HACC(-1).at(...PAT.mon), HACC(1).at(...PAT.mon)]
/** Estrado atras de cada canhao (Gilney, 09/12/2026): um pouco mais alto que o patamar, so o bastante para o executante subir
 *  e alcancar a manopla que gira o canhao. Retangulo orientado: centro c, eixo u (comprimento len), meia-largura hw. Mesma
 *  ordem de MON (proa, boreste, bombordo). PROVISORIO: altura (0,35 m) e tamanho. */
export const PLAT_H = 0.35
export const PLATS: { c: [number, number]; u: [number, number]; len: number; hw: number }[] = [
  { c: PROA.at(PROA.mon[0] + 0.75, PROA.mon[1]), u: [0, 1], len: 0.9, hw: 0.28 },
  ...[-1, 1].map(s => { const h = HACC(s); return { c: h.at(PAT.mon[0] + 0.75, PAT.mon[1]), u: h.t, len: 0.9, hw: 0.28 } }),
]
export const MON_H = HELI - 0.5, MON_W = 1.7
/** Escada caracol de um guindaste (s = 1 bombordo, -1 boreste): angulo em torno do pedestal, 0 no lado de dentro, crescendo para vante. */
export const craneAng = (x: number, z: number, s: number) => { const a = Math.atan2(x - UP.crane.x, -(z - (CLZ + s * UP.crane.zo)) * s); return a < 0 ? a + Math.PI * 2 : a }
const craneR = (x: number, z: number, s: number) => Math.hypot(x - UP.crane.x, z - (CLZ + s * UP.crane.zo))
export const inHeli = (x: number, z: number, m = 0) => { const dx = Math.abs(x - UP.heli.cx), dz = Math.abs(z - CLZ), r = UP.heli.r - m; return dx <= r && dz <= r && dx + dz <= r * Math.SQRT2 }
/** Colunas que sustentam o helideck, do castelo de proa ate a estrutura sob o piso verde (Gilney, 09/12/2026). PROVISORIO:
 *  as posicoes reais NAO FORAM ENCONTRADAS; estas foram escolhidas sob o helideck, fora dos equipamentos do castelo (guinchos,
 *  mordente, escovem, reboque, lanca-retinida), da faixa verde e das escadas do helideck. Diametro 0,6 m: PROVISORIO. */
// quatro colunas H800x300 do helideck, nas fileiras B e A (6,4 e 13,6 m a vante da antepara) com 1 e 2 (5,84 m do eixo): AY-06, 10112-3003 e 3004
export const COLS: [number, number][] = [[14.4, -15.16], [14.4, -26.84], [21.6, -15.16], [21.6, -26.84]]
/** Meia-boca do castelo de proa na posicao x (forma aproximada, afilando ate o bico). */
/** Guincho do cabo de reboque de emergencia (centro) e posicao da buzina ao longo do costado. Em 13/12/2026 o conjunto saiu
 *  da linha z = -14,8, onde ficam as colunas e a mao francesa do helideck (fileira 2, a 5,84 m do eixo), e foi para a linha
 *  z = -12,0, 3,2 m mais para bombordo. PROVISORIO, como antes: a posicao real no castelo NAO FOI ENCONTRADA. */
export const TOWP = { wx: 16.6, wz: -12.0, lx: 22.36 }
export const bowHalf = (x: number) => (BEAM / 2) * Math.max(0, 1 - ((x - XFB) / BOW_LEN) ** 2)
/** Espelha z de bombordo para boreste. */
export const mz = (z: number) => -BEAM - z

type Rect = [number, number, number, number]   // x0, x1, z0, z1
interface Surf { r: Rect; h: number | ((x: number, z: number) => number); holes?: Rect[]; inside?: (x: number, z: number) => boolean }
const inside = ([x0, x1, z0, z1]: Rect, x: number, z: number) => x >= x0 && x <= x1 && z >= z0 && z <= z1
const mrect = ([x0, x1, z0, z1]: Rect): Rect => [x0, x1, mz(z1), mz(z0)]
const mirror = (s: Surf): Surf => ({ r: mrect(s.r), h: typeof s.h === 'number' ? s.h : ((f => (x: number, z: number) => f(x, mz(z)))(s.h)), holes: s.holes?.map(mrect) })
const stairR: Rect = [ST.x0, ST.x1, ST.zFoot, ST.zTop]
const hole: Rect = [XLANE, XC, ST.zFoot, ST.zTop - 0.01]
const holes = [hole, mrect(hole)]
const drop = (z: number) => ((ST.zTop - z) / (ST.zTop - ST.zFoot)) * RISE      // 0 no topo (bombordo), RISE no pe (boreste)
const platStair = (x0: number): Surf[] => [
  { r: [x0 - 3.3, x0 - 0.5, -5.25, -4.2], h: x => ((x - (x0 - 3.3)) / 2.8) * PLAT_Y },   // escada da plataforma de embarque
  { r: [x0 - 0.5, x0 + 1.95, -5.25, -3.0], h: PLAT_Y },                                     // plataforma de embarque
]
const WX0 = XS + 0.15, WX1 = XC - 0.1      // faixa util dos passadicos e do bloco da quina

// Valem nos dois bordos (boreste e o espelho de bombordo): plataformas, lances de escada, conves das
// baleeiras e corredor do Deck B ate a antepara de vante.
const SIDE: Surf[] = [
  ...platStair(0), ...platStair(B4_X),
  ...NIVEIS.slice(0, -1).map((l): Surf => ({ r: stairR, h: (_x, z) => l.y - drop(z) })),     // um lance por conves, todos descendo para o centro
  { r: [WX0, XFB - 0.3, Z_IN, -0.5], h: 0 },                         // Deck C: conves das baleeiras
  { r: [WX1 - 0.2, PASS.xWide, Z_IN, PASS.zCasing - 0.25], h: DECK_B },          // Deck B: corredor estreito
  ...[3.3].map((y): Surf => ({ r: [WX0, XFB - 0.3, -7.62, LAT_Z - 0.15], h: y })),      // so o Deck D tem a rota de fuga lateral, ao longo do casario (Gilney, 13/12/2026)
  { r: [PASS.xWide, XFB + 0.6, Z_IN, -0.5], h: DECK_B, holes: [[XFB - 0.35, XFB + 0.35, Z_IN, PASS.doorZ0 + 0.1], [XFB - 0.35, XFB + 0.35, PASS.doorZ1 - 0.1, -0.5]] },   // Deck B: trecho largo e porta estanque
]
// Em ordem de preferencia: escadas e plataformas antes dos conveses.
const SURFS: Surf[] = [
  ...SIDE.slice(0, 10), ...SIDE.slice(0, 10).map(mirror),
  { r: [BOAT_ST.stairX1, BOAT_ST.stairX0, BOAT_ST.z0, BOAT_ST.z1], h: x => DECK_A + ((BOAT_ST.stairX0 - x) / (BOAT_ST.stairX0 - BOAT_ST.stairX1)) * BOAT_ST.h },
  { r: [BOAT_ST.platX1, BOAT_ST.stairX1, BOAT_ST.z0, BOAT_ST.zPlat], h: DECK_A + BOAT_ST.h },
  ...SIDE.slice(10), ...SIDE.slice(10).map(mirror),
  ...[6.6, 3.3].map((y): Surf => ({ r: [WX0, WX1, mz(Z_IN), Z_IN], h: y, holes })),   // Deck E e Deck D: passadico e passarela
  // NAV DECK: so o patamar de chegada da escada, em cada bordo (nao ha varanda a re do casario)
  ...((l: Rect): Surf[] => [{ r: l, h: 9.9 }, { r: mrect(l), h: 9.9 }])([ST.x0 + 0.05, WX1 + 0.05, ST.zTop - 0.05, NAV_Z - 0.15]),
  { r: [WX0, WX1, mz(Z_IN), Z_IN], h: 0, holes },                    // Deck C: passadico e passarela entre os bordos
  { r: [WX0, WX1, mz(-0.45), -0.45], h: DECK_B, holes },             // Deck B: idem, com as areas cobertas das quinas
  { r: [WX0, WX1, mz(-0.5), -0.5], h: DECK_A, holes },               // Deck A: idem, com os recessos
  { r: [CARTS.x0 + 0.2, WX0, CARTS.z0 + 0.2, ZR_IN], h: DECK_A },    // Deck A: area dos extintores
  { r: [XAFT + 0.2, WX0, ZR_IN + 0.2, -0.5], h: DECK_A },            // Deck A: conves do bote
  { r: [-45, WX1, -BEAM + 0.5, -0.5], h: DECK_U },                   // Upper Deck: conves a re do casario
  { r: [XFB + 0.6, XFB + BOW_LEN, -BEAM, 0], h: DECK_B, inside: (x, z) => Math.abs(z + BEAM / 2) < bowHalf(x) - 0.7 },   // castelo de proa
  // conveses de cima: escadas antes dos pisos
  // estrados atras dos canhoes (antes dos patamares, para o executante poder subir neles)
  ...PLATS.map((q): Surf => obl([q.c[0] - q.u[0] * q.len / 2, q.c[1] - q.u[1] * q.len / 2], q.u, q.len, q.hw, HL + PLAT_H, HL + PLAT_H)),
  ...[1, -1].flatMap((s): Surf[] => [
    { r: [UP.st1.x0, UP.st1.x1, CLZ + Math.min(s * UP.st1.za, s * UP.st1.zb), CLZ + Math.max(s * UP.st1.za, s * UP.st1.zb)], h: (_x, z) => NAV + ((Math.abs(z - CLZ) - UP.st1.za) / (UP.st1.zb - UP.st1.za)) * (BRF - NAV) },
    { r: [UP.st1.x0, UP.st1.x1 + 0.1, CLZ + Math.min(s * UP.st1.zb, s * UP.st1.zl), CLZ + Math.max(s * UP.st1.zb, s * UP.st1.zl)], h: BRF },   // patamar no topo
    ...((h): Surf[] => [
      obl(h.at(h.D, h.a0 - h.stair - h.ramp), h.t, h.ramp, 0.55, BRF, BRF + h.rise),            // rampa
      obl(h.at(h.D, h.a0 - h.stair), h.t, h.stair, 0.55, BRF + h.rise, HL),                    // escada diagonal
      obl(h.at(h.top + 0.05, h.sa), [-h.n[0], -h.n[1]], h.top, 0.55, HL, HELI),                // escada curta para o piso verde
      obl(h.at(0.1, h.sa), [-h.n[0], -h.n[1]], 0.9, 0.55, HELI, HELI),                            // chegada ao piso verde, por cima da borda
      obl(h.at(h.D, h.a0), h.t, 3.7, 0.95, HL, HL),                                            // patamar do canhao
    ])(HACC(s)),
  ]),
  ...[UP.cat.z0, mz(UP.cat.z1)].map((z0): Surf => ({ r: [UP.cat.x0, UP.cat.x1, z0, z0 + (UP.cat.z1 - UP.cat.z0)], h: x => 6.6 + UP.cat.up * Math.max(0, Math.min(1, (x - UP.cat.x0) / UP.cat.run, (UP.cat.x1 - 0.15 - x) / UP.cat.run)) })),
  // guindastes do Pipe Deck: escada caracol em torno do pedestal e plataforma da cabine
  ...[1, -1].flatMap((s): Surf[] => { const c = UP.crane, zc = CLZ + s * c.zo, r: Rect = [c.x - c.rp, c.x + c.rp, zc - c.rp, zc + c.rp]
    return [
      { r, h: (x, z) => PIPE + (Math.max(0, craneAng(x, z, s) - c.flat) / (c.arc - c.flat)) * c.H, inside: (x, z) => { const d = craneR(x, z, s); return d >= c.r && d <= c.rs && craneAng(x, z, s) <= c.arc } },
      { r, h: PIPE + c.H, inside: (x, z) => craneR(x, z, s) <= c.rp },
    ] }),
  // terceiro caminho: escada para bombordo, lance curto para re, chegada ao piso verde, patamar do canhao de proa e passarela
  { r: [FWD.x0, FWD.x1, CLZ + FWD.hw - 0.1, CLZ + FWD.zs + 0.05], h: (_x, z) => BRF + Math.min(1, Math.max(0, (z - CLZ - FWD.hw) / (FWD.zs - FWD.hw))) * (HL - BRF) },
  obl([FWD.xf + FWD.top + 0.05, CLZ + FWD.zc], [-1, 0], FWD.top, 0.5, HL, HELI),
  obl([FWD.xf + 0.1, CLZ + FWD.zc], [-1, 0], 0.9, 0.5, HELI, HELI),
  { r: [FWD.xf + FWD.top, FWD.x1, CLZ + FWD.zs, CLZ + FWD.zl], h: HL },
  { r: [UP.house[1] - 0.1, FWD.x1, CLZ - FWD.hw, CLZ + FWD.hw], h: BRF },
  // passarelas laterais: da borda de vante do conves da sala de briefing ate o pe da rampa de cada acesso ao helideck
  ...[1, -1].map((s): Surf => ({ r: [UP.house[1] - 0.1, LATW.x1, CLZ + s * LATW.z - LATW.hw, CLZ + s * LATW.z + LATW.hw], h: BRF })),
  { r: [XC - 0.1, XFB + 0.6, UP.navZ0, UP.navZ1], h: NAV, holes: [[UP.wh[0] - 0.15, UP.wh[1] + 0.15, UP.wh[2] - 0.15, UP.wh[3] + 0.15]] },   // NAV DECK
  ...((l: Rect): Surf[] => [{ r: l, h: NAV }, { r: mrect(l), h: NAV }])([UP.wing.x0 + 0.15, UP.wing.x1 - 0.15, NAV_Z - 0.3, -0.3]),   // asas do passadico
  { r: [UP.house[0] - 0.1, UP.house[1] + 0.1, UP.house[2] - 0.05, UP.house[3] + 0.05], h: BRF },                    // conves da sala de briefing
  { r: [UP.heli.cx - UP.heli.r, UP.heli.cx + UP.heli.r, CLZ - UP.heli.r, CLZ + UP.heli.r], h: HELI, inside: (x, z) => inHeli(x, z, 0.15) },   // helideck
  { r: [UP.pipe.x0 + 0.5, UP.pipe.x1, CLZ - UP.pipe.hw + 0.5, CLZ + UP.pipe.hw - 0.5], h: PIPE, holes: [[PCUT.x, UP.pipe.x1 + 0.2, CLZ - UP.pipe.hw, PCUT.z]] },   // Pipe Deck, com o recorte de vante-boreste
  // castelo de proa
]
const hOf = (s: Surf, x: number, z: number) => (typeof s.h === 'number' ? s.h : s.h(x, z))
const on = (s: Surf, x: number, z: number) => inside(s.r, x, z) && !(s.holes?.some(h => inside(h, x, z))) && (!s.inside || s.inside(x, z))

/** Altura do piso em (x, z) para quem esta no nivel "cur"; null = sem piso alcancavel (guarda-corpo, vao). */
export function floorAt(x: number, z: number, cur: number): number | null {
  for (const s of SURFS) { if (!on(s, x, z)) continue; const h = hOf(s, x, z); if (Math.abs(h - cur) <= 0.6) return h }
  return null
}
/** Altura do piso mais baixo que fica acima de quem esta no nivel "cur" em (x, z): o teto. null = ceu aberto. */
export function ceilAt(x: number, z: number, cur: number): number | null {
  let c: number | null = null
  for (const s of SURFS) { if (!on(s, x, z)) continue; const h = hOf(s, x, z); if (h > cur + 1.2 && (c === null || h < c)) c = h }
  return c
}
/** Piso mais proximo da altura dada (para assumir o andar a partir de um ponto de vista do quiz). */
export function nearestFloor(x: number, z: number, y: number): number {
  let best = 0, d = Infinity
  for (const s of SURFS) { if (!on(s, x, z)) continue; const h = hOf(s, x, z), e = Math.abs(h - y); if (e < d) { d = e; best = h } }
  return best
}

// Obstaculos: [x0, x1, z0, z1, yMin, yMax] (faixa de altura do piso em que valem)
type Block = [number, number, number, number, number, number]
const station = (x0: number): Block[] => [
  // torres do turco VIP1000: fundacao de DAVIT.foundationZ ate 0,35 m por fora do pivo, 0,8 m no sentido proa-popa
  [x0 - DAVIT.towerX - 0.4, x0 - DAVIT.towerX + 0.4, DAVIT.foundationZ - 0.05, DAVIT.pivotZ + 0.35, -0.5, 0.6],
  [x0 + DAVIT.towerX - 0.4, x0 + DAVIT.towerX + 0.4, DAVIT.foundationZ - 0.05, DAVIT.pivotZ + 0.35, -0.5, 0.6],
  [x0 + W80.x - 0.5, x0 + W80.x + 0.68, W80.z - 1.0, W80.z + 1.25, -0.5, 0.6],   // guincho W80, junto a torre de RE, com o braco do freio na face de vante (fotos de 11/12/2026)
]
const B = DECK_B, A = DECK_A
const mblock = (b: Block): Block => [b[0], b[1], mz(b[3]), mz(b[2]), b[4], b[5]]
const around = ([x, z]: [number, number], r: number): Block => [x - r, x + r, z - r, z + r, B - 0.5, B + 0.6]
// Obstaculos que existem nos dois bordos
const BOTH: Block[] = [
  ...station(0), ...station(B4_X),
  [XLANE - 0.02, XLANE + 0.02, ST.zFoot + 0.1, ST.zTop - 0.5, DECK_U + 0.7, 10.5],
  [XS, XC, -7.7, 0, DECK_U - 0.5, DECK_U + 0.6],     // bloco da quina, visto do Upper Deck
]
const BLOCKS: Block[] = [
  ...BOTH, ...BOTH.map(mblock),
  ...COLETES.map((q): Block => { const a = q.n[0] ? 0.5 : 0.9, b = q.n[0] ? 0.9 : 0.5; return [q.c[0] - a, q.c[0] + a, q.c[1] - b, q.c[1] + b, q.y - 0.5, q.y + 0.6] }),
  ...[0, B4_X].flatMap((x): Block[] => [[x - 0.15, x + 1.65, -4.92, -3.92, -0.5, 0.6], [x - 0.15, x + 1.65, -BEAM + 3.92, -BEAM + 4.92, -0.5, 0.6],      // caixas de coletes sob o patamar de cada baleeira
    [x + 3.52, x + 4.22, -4.11, -3.69, -0.5, 0.6], [x + 3.52, x + 4.22, -BEAM + 3.69, -BEAM + 4.11, -0.5, 0.6], [x - 3.05, x - 2.35, -3.51, -3.09, -0.5, 0.6], [x - 3.05, x - 2.35, -BEAM + 3.09, -BEAM + 3.51, -0.5, 0.6]]),      // patamares amarelos das trapas
    // caixas de coletes do Deck C (so desenhadas), sob o patamar da escada das baleeiras n. 4 e n. 3   // caixas de coletes
  [-17.0, XC, -5.0, -3.9, B - 0.5, B + 0.6],         // gaiola de tela (Deck B)
  // bercos das balsas (quina e trecho largo) e pilha da escada quebra-peito, nos dois bordos
  ...([[-18.9, -17.3, -2.3, -0.5, B - 0.5, B + 0.6], [-4.1, -2.5, -2.3, -0.5, B - 0.5, B + 0.6], [0.5, 2.1, -2.3, -0.5, B - 0.5, B + 0.6], [-1.5, -0.5, -1.25, -0.3, B - 0.5, B + 0.6]] as Block[]).flatMap(b => [b, mblock(b)]),
  [-17.0, XC, -5.0, -3.9, A - 0.5, A + 0.6],         // gaiola de tela (Deck A)
  [-17.3, XC, -3.7, -1.9, A - 0.5, A + 0.6],         // banco
  [-18.9, -17.4, -1.1, -0.5, A - 0.5, A + 0.6],      // prateleiras do recesso
  [-21.0, -20.1, -10.0, -8.2, A - 0.5, A + 0.6],     // extintores sobre rodas
  [-21.4, -20.0, -6.3, -5.7, A - 0.5, A + 0.6],      // caixa laranja, agora na area dos extintores
  [RSC.winch[0] - 0.75, RSC.winch[0] + 0.75, RSC.winch[1] - 0.65, RSC.winch[1] + 0.65, A - 0.5, A + 0.6],   // guincho do bote
  [RSC.bx - 3.1, RSC.bx + 3.1, RSC.bz - 1.3, RSC.bz + 1.25, A - 0.5, A + 0.6],                          // bote estivado sobre os calcos e base do turco
  // escada e plataforma do bote (Gilney, 10/12/2026: o boneco passava por entre a estrutura): quem esta no piso nao entra por
  // baixo da escada nem da plataforma, e os corrimaos fecham os dois lados da escada; a entrada e so pelo pe da escada
  [BOAT_ST.platX1, BOAT_ST.stairX0 - 0.75, BOAT_ST.z0, BOAT_ST.zPlat, A - 0.5, A + 0.25],
  [BOAT_ST.stairX1, BOAT_ST.stairX0, BOAT_ST.z0 - 0.16, BOAT_ST.z0, A - 0.5, A + BOAT_ST.h + 0.3],
  [BOAT_ST.stairX1 + 0.02, BOAT_ST.stairX0, BOAT_ST.z1, BOAT_ST.z1 + 0.16, A - 0.5, A + BOAT_ST.h + 0.3],
  [-80, XS, ZR_IN, 0, DECK_U - 0.5, DECK_U + 0.6],   // costado sob o conves do bote, visto do Upper Deck
  // conveses de cima
  [UP.room[0], UP.room[1], UP.room[2], UP.room[3], BRF - 0.5, BRF + 0.6],                   // sala de briefing
  ...[1, -1].map((s): Block => [UP.st1.x0 + 0.15, UP.st1.x1 - 0.15, CLZ + Math.min(s * (UP.st1.za + 1.8), s * (UP.st1.za + 3.0)), CLZ + Math.max(s * (UP.st1.za + 1.8), s * (UP.st1.za + 3.0)), NAV - 0.5, NAV + 0.4]),   // so onde a escada fica a menos de 2,2 m do piso; do meio para o topo e sob o patamar passa-se por baixo
  // (antes ia ate o fim do patamar e fechava a rota de fuga para vante)   // vao sob as escadas de re
  ...[1, -1].map((s): Block => [-7.1, -6.1, CLZ + s * 8.5 - 0.5, CLZ + s * 8.5 + 0.5, BRF - 0.5, BRF + 0.6]),   // pedestais dos radomes
  // patamares dos canhoes de re: armario, tanque, pedestal do canhao e caixa vermelha e preta
  ...[1, -1].flatMap((sd): Block[] => { const h = HACC(sd); return ([[PAT.cab, 0.3], [PAT.tank, 0.15], [PAT.mon, 0.08], [PAT.case, 0.08]] as [V2, number][]).map(([q, r]) => { const [x, z] = h.at(...q); return [x - r, x + r, z - r, z + r, HL - 0.5, HL + 0.6] }) }),
  ...([[PROA.cab, 0.25], [PROA.tank, 0.15], [PROA.mon, 0.08], [PROA.case, 0.08]] as [V2, number][]).map(([q, r]): Block => { const [x, z] = PROA.at(...q); return [x - r, x + r, z - r, z + r, HL - 0.5, HL + 0.6] }),
  ...ARMARIOS.map(([x, z]): Block => [x - 0.2, x + 0.2, z - 0.65, z + 0.65, BRF - 0.5, BRF + 0.6]),                // armarios das palamentas
  // estaleiros de tubos: o miolo do Pipe Deck, deixando livre o contorno das rotas de fuga e a area de manuseio de materiais (vante-boreste)
  [UP.crane.x + UP.crane.rs + 0.9, PCUT.x - 2.2, CLZ - UP.pipe.hw + 3.2, CLZ + UP.pipe.hw - 3.2, PIPE - 0.5, PIPE + 0.6],
  [PCUT.x - 2.2, UP.pipe.x1 - 3.2, PCUT.z + 2.2, CLZ + UP.pipe.hw - 3.2, PIPE - 0.5, PIPE + 0.6],
  ...[1, -1].flatMap((s): Block[] => { const c = UP.crane, zc = CLZ + s * c.zo; return [
    [c.x - 1.2, c.x + 1.2, zc - 1.2, zc + 1.2, PIPE - 0.5, PIPE + c.H - 0.7],          // pedestal
    [c.x - 1.3, c.x + 1.3, zc - 1.3, zc + 1.3, PIPE + c.H - 0.5, PIPE + c.H + 0.6],    // casa de maquinas e cabine
  ] }),
  [UP.hcrane[0] - 1.0, UP.hcrane[0] + 1.0, UP.hcrane[1] - 1.0, UP.hcrane[1] + 1.0, NAV - 0.5, NAV + 0.6],   // pedestal do guindaste do helideck
  // colunas do portico de descanso da lanca dos guindastes 1 e 2: uma de cada lado da rota de fuga, 20,3 m a vante do pedestal
  ...[1, -1].flatMap((s): Block[] => [1, -1].map((k): Block => { const x = UP.crane.x + 20.3, z = CLZ + s * UP.crane.zo + k * 1.0; return [x - 0.12, x + 0.12, z - 0.12, z + 0.12, PIPE - 0.5, PIPE + 0.6] })),
  // castelo de proa
  ...COLS.map(([x, z]): Block => [x - 0.45, x + 0.45, z - 0.25, z + 0.25, B - 0.5, B + 0.6]),          // colunas do helideck
  [BOW.wx - 1.5, BOW.wx + 1.5, BOW.wz - 1.55, BOW.wz + 1.0, B - 0.5, B + 0.6],     // guincho de ancora
  [BOW.stopX - 0.7, BOW.stopX + 0.7, BOW.wz - 1.7, BOW.wz + 0.9, B - 0.5, B + 0.6], // mordente
  [BOW.hawseX - 0.8, BOW.hawseX + 0.8, BOW.wz - 0.3, BOW.wz + 1.3, B - 0.5, B + 0.6], // escovem com guarda-corpo
  around(BOW.wheel, 0.12), around(BOW.box, 0.25),
  around(BOW.wash, 0.18), around([TOWP.wx + 0.7, TOWP.wz - 1.9], 0.12),
  [TOWP.wx - 0.8, TOWP.wx + 0.8, TOWP.wz - 1.1, TOWP.wz + 0.5, B - 0.5, B + 0.6],      // guincho do cabo de reboque de emergencia
  around([TOWP.wx + 3.2, TOWP.wz], 0.36),             // cabeco do cabo de reboque
  // maos francesas das colunas de re do helideck: descem da coluna ate o conves, 2,4 m a vante (10112-3004)
  ...COLS.filter(([x]) => x < 18).map(([x, z]): Block => [x + 0.45, x + 2.6, z - 0.2, z + 0.2, B - 0.5, B + 0.6]),
  [11.2, 14.0, -27.6, -23.4, B - 0.5, B + 0.6],      // guincho de amarracao
  [12.0, 13.4, -4.3, -3.4, B - 0.5, B + 0.6],        // cabecos de bombordo
]
const inBlock = (b: Block, x: number, z: number) => x > b[0] - 0.3 && x < b[1] + 0.3 && z > b[2] - 0.3 && z < b[3] + 0.3
/** Destino barrado por obstaculo? Quem ja esta dentro de um (ponto de vista do quiz) pode sair dele. */
export function blocked(x: number, z: number, h: number, cx: number, cz: number) {
  return BLOCKS.some(b => h >= b[4] && h <= b[5] && inBlock(b, x, z) && !inBlock(b, cx, cz))
}

/** Nome do local, para o painel. */
export function placeName(x: number, y: number, z = 0): string {
  const sb = z < -BEAM / 2, bordo = sb ? 'boreste' : 'bombordo', zp = sb ? mz(z) : z     // zp: posicao equivalente a bombordo
  const lv = NIVEIS.reduce((a, l) => (Math.abs(l.y - y) < Math.abs(a.y - y) ? l : a)), deck = lv.n, nome = deck === 'NAV' ? 'NAV DECK' : deck === 'U' ? 'Upper Deck' : `Deck ${deck}`
  if (y > 1 && y < 3.25 && x > XC) return 'Plataforma de embarque'
  if (y > HELI - 0.5) return 'Helideck'
  if (y > BRF + 0.3) return 'Escada do helideck'
  if (y > BRF - 0.3 && x > UP.house[1] + 0.2) return 'Passarela sob o helideck · caminho para o canhão de proa'
  if (y > BRF - 0.3) return 'Convés da sala de briefing do helideck'
  if (y > NAV + 0.3) return `Escada do NAV DECK para a sala de briefing · ${bordo}`
  if (deck === 'NAV' && x > XC) return x > UP.house[1] ? 'NAV DECK · frente do passadiço' : x < UP.house[0] ? 'NAV DECK · ré' : `NAV DECK · asa de ${bordo}`
  if (x < XS && y > PIPE - 0.4 && y < 7.7 && zp > ZE) return x < UP.cat.x0 + 0.3 ? 'Pipe Deck' : `Deck E · passarela de ${bordo} para o Pipe Deck`
  const mid = x < XC && zp < ZE
  const tower = x < XC && zp < -7.7 && !mid
  if (deck === 'U') return 'Upper Deck · convés a ré do casario'
  if (mid) return `${nome} · passarela entre os bordos`
  if (lv.y > 0 && (x > XC || zp > -7.7)) return `${nome} · rota de fuga lateral de ${bordo}`
  if (tower || lv.y > 0) return `${nome} · escadas de ${bordo}`
  if (deck === 'C') return `Deck C · baleeira nº ${sb ? (x < -5.9 ? 3 : 1) : x < -5.9 ? 4 : 2}`
  if (deck === 'B') return x > XFB ? 'Castelo de proa' : x > XC ? `Deck B · corredor de ${bordo}` : sb ? 'Deck B · quina de boreste' : 'Deck B · estação da balsa'
  if (sb) return 'Deck A · recesso de boreste (enfermaria)'
  return x < XS ? 'Deck A · estação do bote de resgate' : 'Deck A · recesso'
}
