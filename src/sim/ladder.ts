// Escada quebra-peito (escada de embarque), uma em cada bordo do Deck B, entre os bercos das balsas.
//
// FONTE: descricao e fotos de Gilney (07/12/2026): escada de cabo tipo sisal com degraus de madeira, guardada
// dobrada (degraus uns sobre os outros) debaixo de uma lona laranja, entre as balsas. Depois de lancar as
// balsas, a lona e retirada e a escada e arriada a mao ate ficar toda lancada, encostada no costado. O alto da
// escada fica preso ao navio por duas manilhas com pino e cavirao; ela desce ate perto da agua, e e por ela que
// as pessoas descem para as balsas.
// Descida (pedido de Gilney, 07/12/2026): com a escada arriada e uma balsa inflada, o executante desce pela escada,
// de frente para o costado, e passa para a balsa.
// PROVISORIO: posicao ao longo do bordo, comprimento (altura do Deck B ate perto da agua no modelo), numero de
// degraus, velocidades, e como a balsa e trazida ao pe da escada (aqui o executante simplesmente passa para ela).
import { DECK_B, mz } from './nav'
import { WATER_Y } from './dims'
import { M, R, setGesture, setGrip } from './state'
import { PUX, RAFTS, RZ, balsaXZ, inflate, launched, raftPos } from './raft'
import * as sfx from './sfx'

export const LADX = -1.0, LADZ = -0.75                         // pilha da escada sob a lona (x; z local do bordo)
export const LEN = Math.round((DECK_B - WATER_Y - 0.9) / 0.31) * 0.31   // da borda do conves ate perto da agua
export const PASSOS_ESC = [
  'Lançar as balsas deste bordo (ao menos uma na água)',
  'Retirar a lona de proteção da escada',
  'Arriar a escada à mão até ficar toda lançada, encostada no costado',
  'Descer pela escada e embarcar na balsa inflada',
]
const mk = (sb: boolean) => ({ sb, tarp: 0, tarpT: 0, out: 0, i: 0, errs: 0, done: false, msg: '', bad: false })
export const LADS = [mk(false), mk(true)]
/** modo: '' no conves; 'borda' passando a borda; 'escada' na escada (W sobe, S desce); 'embarca' indo para a balsa; 'balsa' dentro
 *  da balsa; 'volta' indo da balsa ao pe da escada; 'sobe' passando da escada ao conves. desc >= 0 enquanto fora do conves. */
export const L = { near: -1, hold: false, view: 0, desc: -1, raft: -1, cap: '', modo: '' as '' | 'borda' | 'escada' | 'puxa' | 'embarca' | 'balsa' | 'volta' | 'sobe',
  /** boneco visto de fora nos cortes de embarque e de volta: [x, y dos pes, z, rumo, agachamento] no referencial do simulador */
  body: null as [number, number, number, number, number] | null, t0: 0, y: 0, ox: 0, oz: 0,
  face: null as number | null, from: [0, 0, 0] as [number, number, number] }
export const lz = (sb: boolean, z: number) => (sb ? mz(z) : z)
const cur = () => LADS[Math.max(0, L.near)]
export function resetLadder(all = false) { for (const l of all ? LADS : [cur()]) Object.assign(l, mk(l.sb)); L.hold = false; L.view = 0; L.desc = -1; L.cap = ''; L.modo = ''; L.body = null; PUX.n = -1; PUX.k = 0 }
export function ladPrompt() {
  if (L.near < 0) return null
  const l = cur()
  if (L.modo === 'escada') return { nome: 'Na escada quebra-peito', keys: (L.y <= Y_BOT + 0.05 ? 'E: trazer a balsa e embarcar · ' : '') + 'S: descer · W: subir · mouse: olhar em volta' }
  if (L.modo === 'balsa') return { nome: 'Dentro da balsa salva-vidas', keys: 'mouse: olhar em volta · WASD: mover-se na balsa · C: voltar à escada' }
  if (L.desc >= 0) return { nome: 'Escada quebra-peito', keys: 'aguarde' }
  return { nome: `Escada quebra-peito de ${l.sb ? 'boreste' : 'bombordo'}`, keys: (l.done ? 'E: descer pela escada até a balsa' : l.tarpT ? 'segure E: arriar a escada' : 'E: retirar a lona') + ' · V: câmera · N: recomeçar' }
}
export const nextLadView = () => { L.view = (L.view + 1) % 2 }
export function ladAct(down: boolean) {
  const l = cur()
  if (!down) { if (L.hold) { L.hold = false; setGesture('idle') } return }
  if (L.near < 0 || L.hold) return
  const say = (m: string, bad = false) => { l.msg = m; l.bad = bad }
  if (!RAFTS.some(r => r.sb === l.sb && launched(r))) { l.errs++; sfx.buzz(); return say(`Sequência errada: não executado. Ficou para trás o passo 1: ${PASSOS_ESC[0]}.`, true) }
  if (l.i < 1) l.i = 1
  if (!l.tarpT) { l.tarpT = 1; l.i = 2; sfx.clunk(); setGesture('reach'); setGrip({ p: () => [LADX + 0.35, DECK_B + 0.95, lz(l.sb, LADZ - 0.45)], curl: 0.9 }); setTimeout(() => { if (!L.hold) setGesture('idle') }, 1700); return say('Lona retirada: a escada está dobrada, com os degraus uns sobre os outros.') }
  if (l.done) {                                                  // descer: precisa de uma balsa inflada neste bordo
    if (L.modo === 'escada') { if (L.y <= Y_BOT + 0.05) { PUX.n = L.raft; PUX.x = LADX; vai(PUX.k >= 1 ? 'embarca' : 'puxa') } else say('Desça até o pé da escada (S) para passar para a balsa.'); return }
    if (L.desc >= 0) return
    const r = RAFTS.filter(q => q.sb === l.sb && inflate(q) >= 1).sort((a, b) => Math.abs(a.x - LADX) - Math.abs(b.x - LADX))[0]
    if (!r) { l.errs++; sfx.buzz(); return say('Não executado: não há balsa inflada neste bordo. Complete o lançamento de uma balsa (puxão no cabo vermelho) antes de descer.', true) }
    L.desc = M.time; L.raft = r.n; L.view = 0; l.i = 3; L.y = Y_TOP; L.ox = L.oz = 0; L.from = [M.px, DECK_B + 1.7, M.pz]; vai('borda'); return say('Na escada: de frente para o costado, três pontos de apoio. S desce, W sobe; o mouse olha em volta.')
  }
  L.hold = true; setGesture('reach')
  // mao sobre mao no cabo da escada, junto a borda
  setGrip({ p: () => { const u = (l.out / 0.62) % 1; return [LADX + 0.24, DECK_B + 1.0 - 0.5 * u, lz(l.sb, -0.3)] }, roll: 1, curl: 1 })
}
const Y_TOP = DECK_B + 1.55, Y_BOT = WATER_Y + 2.3, ZL = 0.62          // olhos no alto e no pe da escada; distancia do costado
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u) }
const vai = (m: typeof L.modo) => { L.modo = m; L.t0 = M.time }
/** Rumo do olhar (yaw do executante) de frente para o costado, para quem esta fora dele. */
const paraCostado = (sb: boolean) => (sb ? Math.PI / 2 : -Math.PI / 2)
/** Olhos do executante dentro da balsa: sentado, acompanha o balanco dela. Referencial local do bordo. */
function naBalsa(): [number, number, number] { const r = RAFTS[L.raft], [x, z] = balsaXZ(r, raftPos(r).z); return [x + L.ox, WATER_Y + 0.25 + 0.08 * Math.sin(M.time * 1.3 + r.n) + 0.92, z + L.oz] }
/** C: dentro da balsa, volta ao pe da escada. */
export function ladUp() { if (L.modo === 'balsa') vai('volta') }
/** Camera fora do conves. p = olhos (referencial do simulador); t = alvo do olhar nas passagens automaticas; sem t, o olhar e o do
 *  mouse (o executante gira a cabeca livremente na escada e dentro da balsa). */
export function ladCut(): { p: [number, number, number]; t?: [number, number, number] } | null {
  if (L.desc < 0 || L.near < 0) return null
  const l = cur(), z = (v: number) => lz(l.sb, v), t = M.time - L.t0, pe: [number, number, number] = [LADX, Y_BOT, ZL]
  const mix = (a: number[], b: number[], k: number): [number, number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
  const W = (v: number[]): [number, number, number] => [v[0], v[1], z(v[2])]
  if (L.modo === 'borda') { const k = sm(t / 2.2), a = [L.from[0], L.from[1], lz(l.sb, L.from[2])], b = [LADX, Y_TOP, ZL]       // do conves para a escada
    L.cap = 'Passando a borda: de frente para o costado, mãos nos cabos da escada.'
    if (k >= 1) { vai('escada'); L.face = paraCostado(l.sb) }
    const p = mix(a, b, k); return { p: W(p), t: W([LADX, p[1] - 0.2 - 1.2 * k, p[2] + 2 - 4 * k]) } }
  if (L.modo === 'escada') { const bob = 0.03 * Math.abs(Math.sin(((Y_TOP - L.y) / 0.31) * Math.PI))                             // um balanco por degrau
    L.cap = L.y <= Y_BOT + 0.05 ? 'Pé da escada. E traz a balsa para junto do costado e embarca; W sobe de volta.' : `Na escada quebra-peito, ${(Y_TOP - L.y).toFixed(0)} m abaixo da borda. S desce, W sobe; gire o mouse para olhar em volta.`
    return { p: W([LADX, L.y + bob, ZL]) } }
  if (L.modo !== 'puxa' && L.modo !== 'embarca' && L.modo !== 'volta') L.body = null
  if (L.modo === 'puxa' || L.modo === 'embarca' || L.modo === 'volta') {      // cortes externos: a balsa chega, o boneco embarca; depois, o boneco volta a escada
    const r = RAFTS[L.raft], lado = r.x >= LADX ? -1 : 1, yP = WATER_Y + 0.72, face = paraCostado(l.sb)
    const cam: [number, number, number] = [LADX + lado * 4.6, WATER_Y + 2.7, 6.4], alvo: [number, number, number] = [LADX, WATER_Y + 1.25, 1.3]
    const mao = () => setGrip({ p: () => [LADX + 0.24, (L.body ? L.body[1] : yP) + 1.75, z(0.14)], roll: 1, curl: 1 })
    if (L.modo === 'puxa') { const k = sm(t / 4.5); PUX.k = k; L.body = [LADX, yP, z(0.42), face, 0]; mao()
      L.cap = 'A balsa é trazida pelo cabo vermelho até encostar no costado, ao pé da escada.'
      if (k >= 1) vai('embarca')
      return { p: W(cam), t: W(alvo) } }
    cam[0] = LADX + lado * 4.4; cam[1] = WATER_Y + 2.3; cam[2] = 2.3; alvo[2] = 0.9      // de lado, rente ao costado: ve-se o vao entre a escada e a balsa
    const k0 = sm(t / 3.6), k = L.modo === 'embarca' ? k0 : 1 - k0                  // 0 = na escada, 1 = dentro da balsa
    const zb = PUX.z - 0.55, a = sm(k / 0.45), b = sm((k - 0.35) / 0.65)              // a: vira-se de costas para o costado; b: passa por cima do flutuador
    L.body = [LADX, yP + (WATER_Y + 0.32 - yP) * b + 0.28 * Math.sin(Math.PI * b), z(0.42 + (zb - 0.42) * b), face + Math.PI * a, 0.5 * sm((k - 0.6) / 0.4)]
    if (b < 0.25) mao(); else setGrip(null)
    L.cap = L.modo === 'embarca' ? 'Do pé da escada para a balsa: um pé no flutuador e entra pela abertura da cobertura.' : 'Da balsa de volta à escada: mãos nos cabos, pés no degrau de baixo.'
    if (k0 >= 1) { const entrou = L.modo === 'embarca'; setGrip(null); L.body = null
      if (entrou) { vai('balsa'); if (l.i < 4) { l.i = 4; l.msg = 'Embarque concluído: executante dentro da balsa.'; l.bad = false } } else { vai('escada'); L.y = Y_BOT }
      L.face = entrou ? face + Math.PI : face }
    return { p: W(cam), t: W(alvo) } }
  if (L.modo === 'balsa') { L.cap = 'Dentro da balsa salva-vidas. Gire o mouse para olhar em volta; C volta à escada.'; return { p: W(naBalsa()) } }
  if (L.modo === 'sobe') { const k = sm(t / 2), a = [LADX, Y_TOP, ZL], b = [L.from[0], L.from[1], lz(l.sb, L.from[2])], p = mix(a, b, k)     // da escada para o conves
    L.cap = 'Passando a borda de volta ao convés.'
    if (k >= 1) { L.desc = -1; L.modo = ''; L.cap = ''; l.msg = 'De volta ao convés.'; l.bad = false; return null }
    return { p: W(p), t: W([LADX, p[1] - 0.3, p[2] - 3]) } }
  return null
}
export function stepLadder(dt: number) {
  let best = -1, bd = 1.5
  if (Math.abs(M.py - DECK_B) < 0.4) LADS.forEach((l, i) => { const d = Math.hypot(M.px - LADX, M.pz - lz(l.sb, -2.0)); if (d < bd) { bd = d; best = i } })
  if (L.desc >= 0) {                                              // fora do conves: o ponto de manobra fica preso a escada
    const k = R.keys
    if (L.modo === 'escada') {                                    // W sobe, S desce; no alto, passa a borda de volta
      L.y = Math.max(Y_BOT, L.y + ((k.w ? 1 : 0) - (k.s ? 1 : 0)) * (k.run ? 1.6 : 1.0) * dt)
      if (L.y >= Y_TOP + 0.02) { L.y = Y_TOP; if (k.w) vai('sobe') }
    }
    if (L.modo === 'balsa') {                                     // mexer-se um pouco dentro da balsa
      const v = 0.6 * dt, s = cur().sb ? -1 : 1; L.ox += ((k.d ? 1 : 0) - (k.a ? 1 : 0)) * v * s; L.oz += ((k.s ? 1 : 0) - (k.w ? 1 : 0)) * v
      const d = Math.hypot(L.ox, L.oz); if (d > 0.55) { L.ox *= 0.55 / d; L.oz *= 0.55 / d }
    }
    return
  }
  if (best !== L.near) { if (L.hold) { L.hold = false; setGesture('idle') } L.near = best; if (best < 0) L.view = 0 }
  for (const l of LADS) l.tarp += Math.sign(l.tarpT - l.tarp) * Math.min(Math.abs(l.tarpT - l.tarp), dt * 1.1)
  if (L.hold && L.near >= 0) {
    const l = cur(), o0 = l.out; l.out = Math.min(LEN, l.out + 0.9 * dt)
    if (Math.floor(l.out / 0.31) !== Math.floor(o0 / 0.31)) sfx.clank(0.1)
    l.msg = `Arriando a escada: ${l.out.toFixed(1)} de ${LEN.toFixed(1)} m.`; l.bad = false
    if (l.out >= LEN) { l.done = true; l.i = 3; L.hold = false; setGesture('idle'); l.msg = 'Escada toda arriada, encostada no costado e presa a bordo pelas duas manilhas com pino e cavirão. É por ela que se desce para as balsas.' }
  }
}
