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
export const NIVEIS = [{ n: 'Passadiço', y: 9.9 }, { n: 'E', y: 6.6 }, { n: 'D', y: 3.3 }, { n: 'C', y: 0 }, { n: 'B', y: -3.3 }, { n: 'A', y: -6.6 }, { n: 'U', y: -9.9 }]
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
export const BOAT_ST = { stairX0: -21.4, stairX1: -23.4, platX1: -25.0, z0: -2.6, z1: -1.7, zPlat: -0.9, h: 1.7 }  // acesso ao bote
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
/** Meia-boca do castelo de proa na posicao x (forma aproximada, afilando ate o bico). */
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
  { r: [x0 - 3.3, x0 - 0.5, -5.25, -4.2], h: x => ((x - (x0 - 3.3)) / 2.8) * 3.15 },   // escada da plataforma de embarque
  { r: [x0 - 0.5, x0 + 1.95, -5.25, -3.0], h: 3.15 },                                     // plataforma de embarque
]
const WX0 = XS + 0.15, WX1 = XC - 0.1      // faixa util dos passadicos e do bloco da quina

// Valem nos dois bordos (boreste e o espelho de bombordo): plataformas, lances de escada, conves das
// baleeiras e corredor do Deck B ate a antepara de vante.
const SIDE: Surf[] = [
  ...platStair(0), ...platStair(B4_X),
  ...NIVEIS.slice(0, -1).map((l): Surf => ({ r: stairR, h: (_x, z) => l.y - drop(z) })),     // um lance por conves, todos descendo para o centro
  { r: [WX0, XFB - 0.3, Z_IN, -0.5], h: 0 },                         // Deck C: conves das baleeiras
  { r: [WX1 - 0.2, PASS.xWide, Z_IN, PASS.zCasing - 0.25], h: DECK_B },          // Deck B: corredor estreito
  ...[3.3, 6.6].map((y): Surf => ({ r: [WX0, XFB - 0.3, -7.62, LAT_Z - 0.15], h: y })),      // Decks D e E: rota de fuga lateral, ao longo do casario
  { r: [PASS.xWide, XFB + 0.6, Z_IN, -0.5], h: DECK_B, holes: [[XFB - 0.35, XFB + 0.35, Z_IN, PASS.doorZ0 + 0.1], [XFB - 0.35, XFB + 0.35, PASS.doorZ1 - 0.1, -0.5]] },   // Deck B: trecho largo e porta estanque
]
// Em ordem de preferencia: escadas e plataformas antes dos conveses.
const SURFS: Surf[] = [
  ...SIDE.slice(0, 10), ...SIDE.slice(0, 10).map(mirror),
  { r: [BOAT_ST.stairX1, BOAT_ST.stairX0, BOAT_ST.z0, BOAT_ST.z1], h: x => DECK_A + ((BOAT_ST.stairX0 - x) / (BOAT_ST.stairX0 - BOAT_ST.stairX1)) * BOAT_ST.h },
  { r: [BOAT_ST.platX1, BOAT_ST.stairX1, BOAT_ST.z0, BOAT_ST.zPlat], h: DECK_A + BOAT_ST.h },
  ...SIDE.slice(10), ...SIDE.slice(10).map(mirror),
  ...[9.9, 6.6, 3.3].map((y): Surf => ({ r: [WX0, WX1, mz(Z_IN), Z_IN], h: y, holes })),   // Passadico, Deck E e Deck D: passadico e passarela
  { r: [WX0, WX1, mz(Z_IN), Z_IN], h: 0, holes },                    // Deck C: passadico e passarela entre os bordos
  { r: [WX0, WX1, mz(-0.45), -0.45], h: DECK_B, holes },             // Deck B: idem, com as areas cobertas das quinas
  { r: [WX0, WX1, mz(-0.5), -0.5], h: DECK_A, holes },               // Deck A: idem, com os recessos
  { r: [CARTS.x0 + 0.2, WX0, CARTS.z0 + 0.2, ZR_IN], h: DECK_A },    // Deck A: area dos extintores
  { r: [XAFT + 0.2, WX0, ZR_IN + 0.2, -0.5], h: DECK_A },            // Deck A: conves do bote
  { r: [-45, WX1, -BEAM + 0.5, -0.5], h: DECK_U },                   // Upper Deck: conves a re do casario
  { r: [XFB + 0.6, XFB + BOW_LEN, -BEAM, 0], h: DECK_B, inside: (x, z) => Math.abs(z + BEAM / 2) < bowHalf(x) - 0.7 },   // castelo de proa
  // castelo de proa
]
const hOf = (s: Surf, x: number, z: number) => (typeof s.h === 'number' ? s.h : s.h(x, z))
const on = (s: Surf, x: number, z: number) => inside(s.r, x, z) && !(s.holes?.some(h => inside(h, x, z))) && (!s.inside || s.inside(x, z))

/** Altura do piso em (x, z) para quem esta no nivel "cur"; null = sem piso alcancavel (guarda-corpo, vao). */
export function floorAt(x: number, z: number, cur: number): number | null {
  for (const s of SURFS) { if (!on(s, x, z)) continue; const h = hOf(s, x, z); if (Math.abs(h - cur) <= 0.6) return h }
  return null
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
  [x0 - 5.75, x0 - 4.6, -4.4, -2.5, -0.5, 0.6], [x0 + 4.6, x0 + 5.75, -4.4, -2.5, -0.5, 0.6],   // torres do turco
  [x0 - 4.6, x0 - 1.9, -3.4, -2.1, -0.5, 0.6],                                                  // guincho
]
const B = DECK_B, A = DECK_A
const DX = BOAT_ST.stairX0 + 29.6
const mblock = (b: Block): Block => [b[0], b[1], mz(b[3]), mz(b[2]), b[4], b[5]]
const around = ([x, z]: [number, number], r: number): Block => [x - r, x + r, z - r, z + r, B - 0.5, B + 0.6]
// Obstaculos que existem nos dois bordos
const BOTH: Block[] = [
  ...station(0), ...station(B4_X),
  [6.4, 7.4, -4.3, -3.5, -0.5, 0.6],                 // degrau de acesso a peia de vante
  [XLANE - 0.02, XLANE + 0.02, ST.zFoot + 0.1, ST.zTop - 0.5, DECK_U + 0.7, 10.5],
  [XS, XC, -7.7, 0, DECK_U - 0.5, DECK_U + 0.6],     // bloco da quina, visto do Upper Deck
]
const BLOCKS: Block[] = [
  ...BOTH, ...BOTH.map(mblock),
  [-9.5, -7.7, -2.1, -1.1, -0.5, 0.6],               // caixa de coletes
  [-17.0, XC, -5.0, -3.9, B - 0.5, B + 0.6],         // gaiola de tela (Deck B)
  [-6.45, -5.95, -4.55, -4.05, -0.5, 0.6],           // tomada do cabo de energia
  // bercos das balsas (quina e trecho largo) e pilha da escada quebra-peito, nos dois bordos
  ...([[-18.9, -17.3, -2.3, -0.5, B - 0.5, B + 0.6], [-4.1, -2.5, -2.3, -0.5, B - 0.5, B + 0.6], [0.5, 2.1, -2.3, -0.5, B - 0.5, B + 0.6], [-1.5, -0.5, -1.25, -0.3, B - 0.5, B + 0.6]] as Block[]).flatMap(b => [b, mblock(b)]),
  [-17.0, XC, -5.0, -3.9, A - 0.5, A + 0.6],         // gaiola de tela (Deck A)
  [-17.3, XC, -3.7, -1.9, A - 0.5, A + 0.6],         // banco
  [-18.9, -17.4, -1.1, -0.5, A - 0.5, A + 0.6],      // prateleiras do recesso
  [-21.0, -20.1, -10.0, -8.2, A - 0.5, A + 0.6],     // extintores sobre rodas
  [-23.4, -22.0, -5.35, -4.75, A - 0.5, A + 0.6],    // caixa laranja junto a faixa
  [-30.7 + DX, -29.3 + DX, -1.5, -0.5, A - 0.5, A + 0.6],      // guincho do bote
  [-34.3 + DX, -33.3 + DX, -1.5, -0.5, A - 0.5, A + 0.6],      // base do turco do bote
  [-80, XS, ZR_IN, 0, DECK_U - 0.5, DECK_U + 0.6],   // costado sob o conves do bote, visto do Upper Deck
  // castelo de proa
  [BOW.wx - 1.5, BOW.wx + 1.5, BOW.wz - 1.55, BOW.wz + 1.0, B - 0.5, B + 0.6],     // guincho de ancora
  [BOW.stopX - 0.7, BOW.stopX + 0.7, BOW.wz - 1.7, BOW.wz + 0.9, B - 0.5, B + 0.6], // mordente
  [BOW.hawseX - 0.8, BOW.hawseX + 0.8, BOW.wz - 0.3, BOW.wz + 1.3, B - 0.5, B + 0.6], // escovem com guarda-corpo
  around(BOW.wheel, 0.12), around(BOW.box, 0.25),
  around(BOW.wash, 0.18), around([18.7, -16.7], 0.12),
  [17.2, 18.8, -15.9, -14.3, B - 0.5, B + 0.6],      // guincho do cabo de reboque de emergencia
  around([21.2, -14.8], 0.36),                        // cabeco do cabo de reboque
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
  const lv = NIVEIS.reduce((a, l) => (Math.abs(l.y - y) < Math.abs(a.y - y) ? l : a)), deck = lv.n, nome = deck === 'Passadiço' ? 'Convés do passadiço' : deck === 'U' ? 'Upper Deck' : `Deck ${deck}`
  if (y > 1 && y < 3.25 && x > XC) return 'Plataforma de embarque'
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
