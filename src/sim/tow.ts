// Cabo de reboque de emergencia (castelo de proa): guincho pneumatico, cabeco, buzina e valvula de ar.
//
// FONTE: descricao, fotos e gravacao do tour 3D enviadas por Gilney (06/12/2026): o cabo de aco sai do
// tambor do guincho pneumatico, passa por dentro do cabeco e sai do navio pela buzina (SWL 74 t). A manete
// do guincho tem uma mangueira de ar comprimido; o operador conecta a ponta da mangueira na conexao da
// valvula branca do piso, abre a valvula e entao movimenta o guincho. No fim do cabo ha um batente de ferro
// mais grosso que o furo do cabeco: quando ele topa no cabeco, a ponta fica presa e a manobra termina.
// PROVISORIO: posicao dos equipamentos no castelo (bombordo, a vante), comprimento do cabo (60 m),
// velocidade e tempo acelerado. NAO MODELADO: recolhimento final.
import { BEAM, BOW_LEN, DECK_B, TOWP, XFB, bowHalf } from './nav'
import { WATER_Y } from './dims'
import { M, setGesture, setGrip } from './state'
import * as sfx from './sfx'

// Arranjo em linha, de re para vante: guincho, cabeco e buzina, com o guincho afastado do cabeco para o cabo
// correr quase reto. A manete fica na posicao real, ao lado do tambor, no bloco de comando acoplado ao eixo do
// guincho (correcao de Gilney, 07/12/2026). O executante fica nessa ponta do eixo, do lado de dentro, olhando
// para vante: tem a mao na manete e ve o cabo no tambor, o cabeco e a buzina.
const WX = TOWP.wx, WZ = TOWP.wz, LX = TOWP.lx, LZ = -BEAM / 2 + bowHalf(LX), SL = (BEAM * (LX - XFB)) / BOW_LEN ** 2, NL = Math.hypot(SL, 1)
/** n = normal do costado na buzina (para fora), no plano x-z; pivot = eixo da manete; stand = onde fica o executante;
 *  hy = altura do furo do cabeco e da buzina sobre o conves.
 *  len = cabo pago ate o batente topar: leva o soquete ate perto da agua (PROVISORIO, tirado da altura da buzina). */
export const TOW = { winch: [WX, WZ] as [number, number], valve: [WX + 0.7, WZ - 1.9] as [number, number], bollard: [WX + 3.2, WZ] as [number, number], lead: [LX, LZ] as [number, number], n: [SL / NL, 1 / NL] as [number, number],
  pivot: [WX, DECK_B + 1.04, WZ - 0.9] as [number, number, number], stand: [WX - 0.6, WZ - 1.25] as [number, number], hy: 0.75, len: 12.3 }
// ---- lanca-retinida pneumatico (Restech PLT, tubo 125/150 e projetil PL T 150) ----
// FONTE: catalogo Restech "PLT Pneumatic Line Throwers" e descricao de Gilney (08/12/2026). O cabo de reboque tem um
// cabo mensageiro de seda de 2 pol preso ao soquete; no chicote do mensageiro amarra-se a retinida de 3,2 mm do
// lanca-retinida, antes de descer o soquete. Desce-se o soquete ate 1,5 m acima da agua. O executante sobe em uma
// plataforma junto a borda, na area do guincho de reboque, com o lanca-retinida: abre a valvula preta (anti-horario),
// conta ate 4 e fecha (o ar da ampola pressuriza a antecamara); aponta para o conves do AHTS; aperta o botao preto com
// o polegar esquerdo e o gatilho com a mao direita: todo o ar da antecamara sai e o projetil leva a retinida ate o
// conves do AHTS. Os marinheiros puxam a retinida, o mensageiro e o cabo de aco, e conectam os dois cabos de reboque.
// Catalogo: ampola de 200 ou 300 bar, 4 a 6 disparos; alcance tipico de 140 m com retinida de 3,2 mm seca e limpa
// (caixa com 150 m, ruptura 200 kg); projetil de ponta de borracha; recuo forte.
// PROVISORIO: posicao da plataforma e do mensageiro no conves; distancia do AHTS no disparo (45 m); comprimento do
// mensageiro; velocidade de saida (46 m/s com a antecamara cheia) e arrasto, ajustados para dar cerca de 140 m de
// alcance; curva de pressurizacao (cheia em uns 4 s); o que acontece quando o disparo erra (recolhe e recarrega).
const TGX = 1 / NL, TGZ = -SL / NL                                   // tangente ao costado na buzina, para vante
export const PLT = { stand: [LX - (SL / NL) * 0.95 - TGX * 1.9, LZ - (1 / NL) * 0.95 - TGZ * 1.9] as [number, number], tie: [LX - (SL / NL) * 1.55 + TGX * 1.3, LZ - (1 / NL) * 1.55 + TGZ * 1.3] as [number, number], coil: [LX - (SL / NL) * 0.6 + TGX * 1.3, LZ - (1 / NL) * 0.6 + TGZ * 1.3] as [number, number],
  D0: 45, shots: 6, lift: 0.3, v0: 46, drag: 0.0042, eye: 1.7, deckY: WATER_Y + 1.82 }
/** Popa do AHTS (origem do desenho dele) quando esta a D metros da buzina; o eixo local x aponta para longe do navio. */
export const tugAt = (D: number): [number, number] => [LX + TOW.n[0] * (D + 1.7), LZ + TOW.n[1] * (D + 1.7)]
/** Boca do tubo do lanca-retinida e direcao do disparo, a partir de onde o executante esta e para onde olha. */
export function muzzle(): { p: [number, number, number]; d: [number, number, number] } {
  const pt = M.pitch + M.kick, d: [number, number, number] = [Math.cos(pt) * Math.cos(M.yaw), Math.sin(pt), Math.cos(pt) * Math.sin(M.yaw)], ey = M.py + PLT.eye + M.lift - 0.3
  return { p: [M.px + d[0] * 1.3 + d[2] * 0.1, ey + d[1] * 1.3 + 0.05, M.pz + d[2] * 1.3 - d[0] * 0.1], d }      // a direita e abaixo dos olhos, como o aparelho aparece na tela
}
/** Punho da manete (bola vermelha), com a inclinacao atual: para vante paga o cabo. */
export const knob = (): [number, number, number] => [TOW.pivot[0] + 0.3 * Math.sin(T.lever * 0.5), TOW.pivot[1] + 0.3 * Math.cos(T.lever * 0.5), TOW.pivot[2]]

// ---- depois do batente: o AHTS pega o soquete (ilustracao, tempo acelerado) ----
// FONTE: descricao de Gilney (07/12/2026): o soquete desce pela buzina ate perto da agua; o AHTS se aproxima, puxa o
// soquete para o conves e o conecta, com um elo tipo pera, ao soquete do cabo de reboque dele; afasta-se pagando o
// cabo dele, deixa uma catenaria de cabo de aco na agua e so entao inicia o PULL IN. Usado quando o navio perde a
// propulsao em um black out total. PROVISORIO: forma e tamanho do AHTS, distancias, tempos e flecha da catenaria.
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u) }
/** Fase do AHTS: D = distancia da popa dele a buzina (m), c = soquete ja levado ao conves dele (0 a 1), pull = PULL IN (0 a 1). */
export function tug() {
  const z = { on: false, t: -1, D: 95, c: 0, pull: 0, cap: '', wait: false, haul: 0 }
  const t1 = T.tDone < 0 ? -1 : M.time - T.tDone - 2
  if (t1 < 0) return z
  if (T.tHit < 0) return { ...z, on: true, t: t1, D: 95 - (95 - PLT.D0) * sm(t1 / 8), wait: t1 >= 8, cap: t1 < 8 ? 'O AHTS se aproxima de popa para o navio.' : `AHTS em posição, de popa para o navio, a ${PLT.D0} m da buzina: aguardando a retinida.` }
  const t = M.time - T.tHit
  if (t < 3) return { ...z, on: true, t, D: PLT.D0, cap: 'O projétil caiu no convés do AHTS: os marinheiros pegam a retinida.' }
  if (t < 12) { const h = sm((t - 3) / 9); return { ...z, on: true, t, D: PLT.D0 - (PLT.D0 - 7) * h, haul: h, cap: 'Os marinheiros puxam a retinida e, com ela, o cabo mensageiro de 2 pol, enquanto o AHTS se aproxima da buzina.' } }
  if (t < 17) return { ...z, on: true, t, D: 7, haul: 1, c: sm((t - 12) / 3), cap: 'Pelo mensageiro, o AHTS puxa o soquete para o convés e o conecta, com um elo tipo pera, ao soquete do cabo de reboque dele.' }
  if (t < 34) return { ...z, on: true, t, D: 7 + 133 * sm((t - 17) / 17), haul: 1, c: 1, cap: 'O AHTS se afasta pagando o cabo de reboque dele: fica uma catenária de cabo de aço na água.' }
  return { ...z, on: true, t, D: 140, haul: 1, c: 1, pull: sm((t - 34) / 8), cap: 'PULL IN: o AHTS começa a puxar e o navio, sem propulsão, passa a ser rebocado.' }
}
export type TowTarget = 'air' | 'lever' | 'tie' | 'plt'
export const PASSOS_REB = [
  'Conectar a mangueira de ar da manete na conexão da válvula branca do piso',
  'Abrir a válvula branca (libera o ar comprimido para o guincho)',
  'Amarrar a retinida (3,2 mm) do lança-retinida no chicote do cabo mensageiro de 2 pol, que está preso ao soquete',
  'Pagar o cabo pela manete até o soquete ficar a 1,5 m da linha d\'água (o batente topa no cabeço)',
  'Pegar o lança-retinida, com a retinida presa ao projétil, e subir na plataforma junto à borda',
  'Abrir a válvula preta (anti-horário), contar até 4 e fechar (horário): antecâmara pressurizada',
  'Apontar para o convés do AHTS, apertar o botão preto com o polegar esquerdo e o gatilho com os quatro dedos da mão direita, com a palma apoiada em cima do tubo vermelho',
]
const I_TIE = 2, I_PAY = 3, I_TAKE = 4, I_PRESS = 5, I_FIRE = 6
export const VISTAS_REB = ['', 'Cabo fora da buzina', 'Tambor do guincho', 'AHTS e cabo de reboque']
const T0 = () => ({ hose: false, valve: 0, valveT: 0, out: 0, lever: 0, i: 0, errs: 0, done: false, msg: '', bad: false, hold: 0 as -1 | 0 | 1, view: 0, tDone: -1, auto: false,
  tie: false,                 // retinida amarrada no chicote do mensageiro
  plt: false,                 // lanca-retinida em punho
  pv: false, pvA: 0, tOpen: 0, press: 0,   // valvula preta (aberta, angulo do botao), tempo aberta e pressao da antecamara (0 a 1)
  safe: false, trig: 0,       // botao preto apertado; gatilho (1 logo depois do disparo, volta a 0)
  shots: PLT.shots, loaded: true,
  pj: { on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, land: '' as '' | 'deck' | 'mar', tLand: -1, lx: 0, lz: 0, far: 0 },
  tHit: -1 })
export const T = { ...T0(), near: null as TowTarget | null }
export function resetTow() { Object.assign(T, T0()); M.lift = 0; M.kick = 0 }
export const nextTowView = () => { T.view = (T.view + 1) % VISTAS_REB.length }
const ok = (m: string) => { T.msg = m; T.bad = false }
const bad = (m: string) => { T.msg = m; T.bad = true; sfx.buzz() }
const fail = (n: number) => { T.msg = `Sequência errada: não executado. Ficou para trás o passo ${n + 1}: ${PASSOS_REB[n]}.`; T.bad = true; T.errs++; sfx.buzz() }
/** Leituras para as etiquetas da tela. */
export function towHud() {
  const g = tug(), [bx, bz] = tugAt(g.D), dist = Math.hypot(bx + TOW.n[0] * 20 - M.px, bz + TOW.n[1] * 20 - M.pz)
  return { tie: T.tie, plt: T.plt, pv: T.pv, tOpen: T.tOpen, press: T.press, shots: T.shots, safe: T.safe, elev: (M.pitch * 180) / Math.PI, ahts: g.on ? dist : -1, wait: g.wait, voo: T.pj.on && !T.pj.land, hit: T.tHit >= 0 }
}

export function towPrompt(): { nome: string; keys: string } | null {
  if (!T.near) return null
  return T.near === 'air' ? { nome: 'Válvula de ar comprimido (branca, no piso)', keys: 'E: conectar a mangueira de ar · C: abrir (anti-horário) ou fechar (horário) a válvula · V: câmera · N: recomeçar' }
    : T.near === 'tie' ? { nome: 'Cabo mensageiro (seda de 2 pol) e retinida', keys: T.tie ? 'A retinida já está amarrada no chicote do mensageiro · N: recomeçar' : 'E: amarrar a retinida do lança-retinida no chicote do cabo mensageiro · N: recomeçar' }
    : T.near === 'plt' ? { nome: 'Lança-retinida pneumático · projétil PL T 150', keys: !T.plt ? 'E: pegar o lança-retinida e subir na plataforma · V: câmera · N: recomeçar'
      : T.pv ? `Válvula preta aberta há ${T.tOpen.toFixed(0)} s: conte até 4 · E: fechar (horário)`
      : T.i < I_FIRE ? 'C: abrir a válvula preta (anti-horário), contar até 4 · E: fechar (horário)' : 'mouse: apontar · segure B (botão preto, polegar esquerdo) e tecle G (gatilho, quatro dedos da mão direita)' }
    : { nome: 'Manete do guincho de reboque de emergência', keys: 'segure E: pagar o cabo · segure C: recolher · V: câmera · N: recomeçar' }
}
/** Teclas do disparo: B = botao preto de seguranca (polegar esquerdo, segurar); G = gatilho (mao direita). */
export function towKey(k: 'b' | 'g', down: boolean) {
  if (k === 'b') { T.safe = down && T.plt; return }
  if (!down || !T.plt) return
  if (T.i < I_FIRE) return fail(T.i)
  if (T.pj.on) return
  if (T.pv) return bad('Feche a válvula preta antes de disparar.')
  if (!T.safe) return bad('O gatilho só dispara com o botão preto apertado pelo polegar esquerdo: segure B e tecle G.')
  if (!tug().wait) return bad('Aguarde o AHTS ficar em posição antes de disparar.')
  const m = muzzle(), v = PLT.v0 * Math.sqrt(T.press)
  Object.assign(T.pj, { on: true, x: m.p[0], y: m.p[1], z: m.p[2], vx: m.d[0] * v, vy: m.d[1] * v, vz: m.d[2] * v, land: '', tLand: -1, far: 0 })
  T.press = 0; T.shots--; T.loaded = false; T.trig = 1; M.kick = 0.16; sfx.shot()
  ok('Disparo: todo o ar da antecâmara saiu de uma vez e o projétil leva a retinida.')
}
export function towAct(dir: 1 | -1, down: boolean) {
  if (!down) { if (T.hold === dir) { T.hold = 0; T.lever = 0; setGesture('idle') } return }
  if (!T.near || T.hold === dir) return
  if (T.near === 'lever') {
    if (T.i < I_PAY) return fail(T.i)
    if (T.done && dir > 0) return ok('O batente já topou no cabeço: o soquete está a 1,5 m da água.')
    T.hold = dir; setGesture('handle'); setGrip({ p: knob, curl: 0.7 }); return
  }
  if (T.near === 'tie') {
    if (dir !== 1) return
    if (T.tie) return ok('A retinida já está amarrada no chicote do mensageiro.')
    if (T.i < I_TIE) return fail(T.i)
    setGesture('reach'); setTimeout(() => { if (!T.hold && !T.plt) setGesture('idle') }, 1900); setGrip({ p: () => [PLT.coil[0], DECK_B + 0.44, PLT.coil[1]], curl: 1 })
    T.tie = true; if (T.i === I_TIE) T.i = I_PAY; sfx.clunk(); return ok('Retinida amarrada no chicote do cabo mensageiro de 2 pol. O mensageiro já está preso ao soquete.')
  }
  if (T.near === 'plt') {
    if (!T.plt) {
      if (dir !== 1) return
      if (T.i < I_TAKE) return fail(T.i)
      if (T.tHit >= 0) return ok('A retinida já está no AHTS.')
      if (T.shots <= 0) return bad('Ampola sem ar para outro disparo. N recomeça a manobra.')
      T.plt = true; setGesture('plt'); if (T.i === I_TAKE) T.i = I_PRESS
      return ok('Lança-retinida em punho, sobre a plataforma, com o projétil PL T 150 no tubo e a retinida presa nele. Para sair, afaste-se da plataforma.')
    }
    if (dir === -1) {
      if (T.pv) return ok('A válvula preta já está aberta: conte até 4 e feche com E.')
      if (T.pj.on) return ok('Aguarde: retinida no ar.')
      T.pv = true; T.tOpen = 0; return ok('Válvula preta aberta (anti-horário): o ar da ampola entra na antecâmara. Conte até 4 e feche.')
    }
    if (!T.pv) return ok('A válvula preta está fechada.')
    T.pv = false
    if (T.press < 0.3) return bad(`Válvula fechada com ${T.tOpen.toFixed(1)} s: antecâmara quase sem pressão. Abra de novo e conte até 4.`)
    if (T.i === I_PRESS) T.i = I_FIRE
    return ok(`Válvula fechada (horário) depois de ${T.tOpen.toFixed(1)} s: antecâmara com ${Math.round(T.press * 100)} % da pressão${T.press < 0.75 ? ', abaixo do normal: o projétil pode cair curto' : ''}. Aponte para o convés do AHTS.`)
  }
  setGesture('reach'); setTimeout(() => { if (!T.hold && !T.plt) setGesture('idle') }, 1900)
  const [vx, vz] = TOW.valve
  setGrip(dir === 1 ? { p: () => [vx - 0.16, DECK_B + 0.42, vz], roll: 0.5, curl: 0.9 } : { p: () => [vx + 0.09, DECK_B + 0.53, vz] })   // ponta da mangueira; volante da valvula
  if (dir === 1) {
    if (T.hose) return ok('A mangueira já está conectada.')
    T.hose = true; sfx.clunk(); if (T.i === 0) T.i = 1; ok('Mangueira de ar conectada na válvula do piso.')
  } else {
    if (!T.hose) return fail(0)
    T.valveT = T.valveT ? 0 : 1; sfx.hiss(0.8)
    if (T.valveT && T.i === 1) T.i = 2
    ok(T.valveT ? 'Válvula aberta (volante no sentido anti-horário): ar comprimido na manete. O guincho pode ser movimentado.' : 'Válvula fechada (volante no sentido horário): guincho sem ar.')
  }
}
/** Voo do projetil: gravidade e arrasto do ar (o da retinida entra no mesmo coeficiente). */
function fly(dt: number) {
  const p = T.pj, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n, g = tug(), [bx, bz] = tugAt(g.D), [nx, nz] = TOW.n
  for (let i = 0; i < n; i++) {
    const v = Math.hypot(p.vx, p.vy, p.vz), k = PLT.drag * v
    p.vx -= k * p.vx * h; p.vy -= (9.81 + k * p.vy) * h; p.vz -= k * p.vz * h
    p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; p.far += v * h
    const lx = (p.x - bx) * nx + (p.z - bz) * nz, lz = -(p.x - bx) * nz + (p.z - bz) * nx
    const inside = lx > 0.8 && lx < 80 && Math.abs(lz) < 7.2, top = lx > 47 ? PLT.deckY + 6 : PLT.deckY       // conves de carga do barco; a vante dele, o castelo e o casario
    if (inside && p.y <= top + 0.1 && p.vy < 0) {
      p.land = 'deck'; p.tLand = M.time; p.lx = Math.min(45, lx); p.lz = lz; p.y = PLT.deckY + 0.1; p.vx = p.vy = p.vz = 0
      T.tHit = M.time; T.i = PASSOS_REB.length; T.plt = false; T.safe = false; setGesture('idle'); sfx.clunk()
      ok(`O projétil caiu no convés do AHTS, a ${p.far.toFixed(0)} m de retinida. Os marinheiros assumem a retinida.`); return
    }
    if (p.y <= WATER_Y) {
      p.land = 'mar'; p.tLand = M.time; p.y = WATER_Y; T.errs++; sfx.splash(0.4)
      const onde = lx < 0.5 ? `curto, ${(-lx + 0.5).toFixed(0)} m antes da popa do AHTS` : lx > 80 ? 'longo, além do AHTS' : `ao lado do AHTS, ${Math.max(1, Math.abs(lz) - 8).toFixed(0)} m fora do costado dele`
      bad(`O projétil caiu no mar: ${onde}. ${T.shots > 0 ? `Recolhendo a retinida para recarregar: restam ${T.shots} disparo(s) na ampola.` : 'A ampola ficou sem ar: N recomeça a manobra.'}`); return
    }
  }
}
export function stepTow(dt: number) {
  let best: TowTarget | null = null, bd = 1.3
  if (Math.abs(M.py - DECK_B) < 0.4) for (const [id, p] of [['air', TOW.valve], ['lever', TOW.stand], ['tie', PLT.tie], ['plt', PLT.stand]] as const) { const d = Math.hypot(M.px - p[0], M.pz - p[1]); if (d < bd) { bd = d; best = id } }
  if (best !== T.near) { T.near = best; if (T.hold) { T.hold = 0; setGesture('idle') } if (!best) T.view = 0
    if (T.plt && best !== 'plt') { T.plt = false; T.safe = false; if (T.pv) T.pv = false; setGesture('idle'); ok('Lança-retinida de volta ao suporte.') } }
  T.valve += Math.sign(T.valveT - T.valve) * Math.min(Math.abs(T.valveT - T.valve), dt * 1.5)
  T.lever = T.hold && T.near === 'lever' ? T.hold : 0
  if (T.lever) {
    if (T.valve < 0.9) { ok('Sem ar comprimido: a válvula branca está fechada.'); return }
    const o0 = T.out; T.out = Math.min(TOW.len, Math.max(0, T.out + T.lever * 0.7 * dt))
    if (T.out !== o0) { ok(`${T.lever > 0 ? 'Pagando' : 'Recolhendo'} o cabo: ${T.out.toFixed(1)} de ${TOW.len} m.`); if (Math.floor(T.out * 3) !== Math.floor(o0 * 3)) sfx.clank(0.15) }
    if (T.out >= TOW.len && !T.done) { T.done = true; T.i = I_TAKE; T.hold = 0; T.tDone = M.time; T.auto = false; setGesture('idle'); sfx.clunk(); ok('O batente topou no cabeço: o soquete está a 1,5 m da água, com o mensageiro e a retinida presos. O AHTS se aproxima: pegue o lança-retinida.') }
    if (T.out < TOW.len - 0.5 && T.done && T.tHit < 0 && !T.pj.on) { T.done = false; T.i = I_PAY; T.tDone = -1 }
  }
  sfx.run(T.lever && T.valve > 0.9 ? 0.5 : 0)
  // lanca-retinida: a antecamara enche enquanto a valvula preta esta aberta (cheia em uns 4 s)
  M.lift += ((T.plt ? PLT.lift : 0) - M.lift) * Math.min(1, dt * 6)
  M.kick *= Math.max(0, 1 - dt * 5); T.trig = Math.max(0, T.trig - dt * 3)
  T.pvA += ((T.pv ? 1 : 0) - T.pvA) * Math.min(1, dt * 8)
  if (T.pv) { T.tOpen += dt; T.press += (1 - T.press) * (1 - Math.exp(-dt / 1.25)); if (Math.floor(T.tOpen * 2) !== Math.floor((T.tOpen - dt) * 2)) sfx.hiss(0.25) }
  const p = T.pj
  if (p.on && !p.land) fly(dt)
  if (p.on && p.land === 'mar' && M.time - p.tLand > 4) { p.on = false; p.land = ''; if (T.shots > 0) { T.loaded = true; T.i = I_PRESS; ok('Retinida recolhida e projétil recarregado no tubo. Pressurize de novo a antecâmara.') } }
  if (T.tHit >= 0 && !T.auto && M.time - T.tHit > 1.5) { T.auto = true; T.view = 3 }      // o corte do AHTS abre sozinho depois do acerto
}
