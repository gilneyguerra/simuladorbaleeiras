// Cabo de reboque de emergencia (castelo de proa): guincho pneumatico, cabeco, buzina e valvula de ar.
//
// FONTE: descricao, fotos e gravacao do tour 3D enviadas por Gilney (06/12/2026): o cabo de aco sai do
// tambor do guincho pneumatico, passa por dentro do cabeco e sai do navio pela buzina (SWL 74 t). A manete
// do guincho tem uma mangueira de ar comprimido; o operador conecta a ponta da mangueira na conexao da
// valvula branca do piso, abre a valvula e entao movimenta o guincho. No fim do cabo ha um batente de ferro
// mais grosso que o furo do cabeco: quando ele topa no cabeco, a ponta fica presa e a manobra termina.
// PROVISORIO: posicao dos equipamentos no castelo (bombordo, a vante), comprimento do cabo (60 m),
// velocidade e tempo acelerado. NAO MODELADO: passagem do cabo ao rebocador e recolhimento final.
import { BEAM, BOW_LEN, DECK_B, XFB, bowHalf } from './nav'
import { M, setGesture, setGrip } from './state'
import * as sfx from './sfx'

// Arranjo em linha, de re para vante: guincho, cabeco e buzina, com o guincho afastado do cabeco para o cabo
// correr quase reto. A manete fica na posicao real, ao lado do tambor, no bloco de comando acoplado ao eixo do
// guincho (correcao de Gilney, 07/12/2026). O executante fica nessa ponta do eixo, do lado de dentro, olhando
// para vante: tem a mao na manete e ve o cabo no tambor, o cabeco e a buzina.
const WX = 18.0, WZ = -14.8, LX = 23.95, LZ = -BEAM / 2 + bowHalf(LX), SL = (BEAM * (LX - XFB)) / BOW_LEN ** 2, NL = Math.hypot(SL, 1)
/** n = normal do costado na buzina (para fora), no plano x-z; pivot = eixo da manete; stand = onde fica o executante;
 *  hy = altura do furo do cabeco e da buzina sobre o conves.
 *  len = cabo pago ate o batente topar: leva o soquete ate perto da agua (PROVISORIO, tirado da altura da buzina). */
export const TOW = { winch: [WX, WZ] as [number, number], valve: [WX + 0.7, WZ - 1.9] as [number, number], bollard: [WX + 3.2, WZ] as [number, number], lead: [LX, LZ] as [number, number], n: [SL / NL, 1 / NL] as [number, number],
  pivot: [WX, DECK_B + 1.04, WZ - 0.9] as [number, number, number], stand: [WX - 0.6, WZ - 1.25] as [number, number], hy: 0.75, len: 13 }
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
  const t = T.tDone < 0 ? -1 : M.time - T.tDone - 2
  if (t < 0) return { on: false, t, D: 95, c: 0, pull: 0, cap: '' }
  if (t < 8) return { on: true, t, D: 95 - 88 * sm(t / 8), c: 0, pull: 0, cap: 'O AHTS se aproxima de popa, por baixo da buzina, para pegar o soquete.' }
  if (t < 13) return { on: true, t, D: 7, c: sm((t - 8) / 3), pull: 0, cap: 'O AHTS puxa o soquete para o convés e o conecta, com um elo tipo pera, ao soquete do cabo de reboque dele.' }
  if (t < 30) return { on: true, t, D: 7 + 133 * sm((t - 13) / 17), c: 1, pull: 0, cap: 'O AHTS se afasta pagando o cabo de reboque dele: fica uma catenária de cabo de aço na água.' }
  return { on: true, t, D: 140, c: 1, pull: sm((t - 30) / 8), cap: 'PULL IN: o AHTS começa a puxar e o navio, sem propulsão, passa a ser rebocado.' }
}
export type TowTarget = 'air' | 'lever'
export const PASSOS_REB = [
  'Conectar a mangueira de ar da manete na conexão da válvula branca do piso',
  'Abrir a válvula branca (libera o ar comprimido para o guincho)',
  'Pagar o cabo pela manete até o batente topar no cabeço: o soquete desce pela buzina até perto da água',
]
export const VISTAS_REB = ['', 'Cabo fora da buzina', 'Tambor do guincho', 'AHTS e cabo de reboque']
export const T = { hose: false, valve: 0, valveT: 0, out: 0, lever: 0, i: 0, errs: 0, done: false, msg: '', bad: false, near: null as TowTarget | null, hold: 0 as -1 | 0 | 1, view: 0, tDone: -1, auto: false }
export function resetTow() { Object.assign(T, { hose: false, valve: 0, valveT: 0, out: 0, lever: 0, i: 0, errs: 0, done: false, msg: '', bad: false, hold: 0, view: 0, tDone: -1, auto: false }) }
export const nextTowView = () => { T.view = (T.view + 1) % VISTAS_REB.length }
const ok = (m: string) => { T.msg = m; T.bad = false }
const fail = (n: number) => { T.msg = `Sequência errada: não executado. Ficou para trás o passo ${n + 1}: ${PASSOS_REB[n]}.`; T.bad = true; T.errs++; sfx.buzz() }

export function towPrompt(): { nome: string; keys: string } | null {
  if (!T.near) return null
  return T.near === 'air' ? { nome: 'Válvula de ar comprimido (branca, no piso)', keys: 'E: conectar a mangueira de ar · C: abrir (anti-horário) ou fechar (horário) a válvula · V: câmera · N: recomeçar' }
    : { nome: 'Manete do guincho de reboque de emergência', keys: 'segure E: pagar o cabo · segure C: recolher · V: câmera · N: recomeçar' }
}
export function towAct(dir: 1 | -1, down: boolean) {
  if (!down) { if (T.hold === dir) { T.hold = 0; T.lever = 0; setGesture('idle') } return }
  if (!T.near || T.hold === dir) return
  if (T.near === 'lever') {
    if (T.i < 2) return fail(T.i)
    if (T.done && dir > 0) return ok('O batente já topou no cabeço: manobra concluída.')
    T.hold = dir; setGesture('handle'); setGrip({ p: knob, curl: 0.7 }); return
  }
  setGesture('reach'); setTimeout(() => { if (!T.hold) setGesture('idle') }, 1900)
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
export function stepTow(dt: number) {
  let best: TowTarget | null = null, bd = 1.3
  if (Math.abs(M.py - DECK_B) < 0.4) for (const [id, p] of [['air', TOW.valve], ['lever', TOW.stand]] as const) { const d = Math.hypot(M.px - p[0], M.pz - p[1]); if (d < bd) { bd = d; best = id } }
  if (best !== T.near) { T.near = best; if (T.hold) { T.hold = 0; setGesture('idle') } if (!best) T.view = 0 }
  T.valve += Math.sign(T.valveT - T.valve) * Math.min(Math.abs(T.valveT - T.valve), dt * 1.5)
  T.lever = T.hold && T.near === 'lever' ? T.hold : 0
  if (T.lever) {
    if (T.valve < 0.9) { ok('Sem ar comprimido: a válvula branca está fechada.'); return }
    const o0 = T.out; T.out = Math.min(TOW.len, Math.max(0, T.out + T.lever * 0.7 * dt))
    if (T.out !== o0) { ok(`${T.lever > 0 ? 'Pagando' : 'Recolhendo'} o cabo: ${T.out.toFixed(1)} de ${TOW.len} m.`); if (Math.floor(T.out * 3) !== Math.floor(o0 * 3)) sfx.clank(0.15) }
    if (T.out >= TOW.len && !T.done) { T.done = true; T.i = 3; T.hold = 0; T.tDone = M.time; T.auto = false; setGesture('idle'); sfx.clunk(); ok('O batente topou no cabeço: o cabo ficou preso a bordo e o soquete está perto da água, pronto para o AHTS.') }
    if (T.out < TOW.len - 0.5 && T.done) { T.done = false; T.i = 2; T.tDone = -1 }
  }
  sfx.run(T.lever && T.valve > 0.9 ? 0.5 : 0)
  if (T.done && !T.auto && tug().on && T.near) { T.auto = true; T.view = 3 }      // o corte do AHTS abre sozinho uma vez
}
