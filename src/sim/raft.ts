// Lancamento das balsas salva-vidas do Laguna Star (Deck B), passo a passo. Sao 12 balsas: tres bercos por
// bordo (quina de re e dois no trecho largo), cada um com duas balsas, uma sobre a outra.
//
// FONTE: sequencia e fotos de Gilney (06/12/2026): verificar destrocos no mar e o costado; retirar o pino
// trava da alavanca; empurrar a alavanca para frente, o que leva a rampa (que fica na vertical) para a
// horizontal; abrir o gato, que solta a cinta, e a balsa rola pela rampa ate a agua; o cabo de
// acionamento fica preso a bordo e e puxado com forca: a balsa rompe o casulo e infla na superficie.
// CORRECOES de Gilney (07/12/2026, com foto): o pino trava aparece em destaque e e visto saindo; a cinta e de
// fita e termina em um gato de escape de inox (haste com olhal, lingueta e anel de trava que corre na haste):
// subir o anel solta a lingueta e a cinta. No pe do gato ficam a unidade hidrostatica e o cabo vermelho (boca),
// preso a estrutura do navio; ele fica recolhido dentro do casulo, com o comprimento da altura ate a agua, e e
// puxado com o casulo ja na agua para disparar o enchimento.
// PEDIDO de Gilney (07/12/2026): todas as balsas podem ser lancadas pelo mesmo procedimento, 6 em bombordo e
// 6 em boreste.
// PROVISORIO: posicao dos bercos e das pecas, ordem dentro do berco (aqui, primeiro a de baixo), alavanca,
// pino e rampa proprios da balsa de cima, se a balsa rola sozinha ao soltar a cinta, e os tempos (a inflacao
// esta acelerada). NAO MODELADO: embarque, corte do cabo e liberacao automatica pela unidade hidrostatica.
import { DECK_B, mz } from './nav'
import { WATER_Y } from './dims'
import { M, setGesture, setGrip } from './state'
import * as sfx from './sfx'

export const RZ = -1.55                                  // eixo dos bercos (z local do bordo: positivo = para fora)
export const RACKS = [-18.1, -3.3, 1.3]                  // x dos bercos, de re para vante
const T0 = { check: -1, pin: -1, lever: -1, hook: -1, pull: -1 }
export interface Raft { n: number; x: number; y: number; sb: boolean; up: boolean; i: number; errs: number; done: boolean; msg: string; bad: boolean; check: number; pin: number; lever: number; hook: number; pull: number }
export const RAFTS: Raft[] = [false, true].flatMap(sb => RACKS.flatMap(x => [false, true].map(up => ({ n: 0, x, y: DECK_B + (up ? 1.83 : 0.83), sb, up, i: 0, errs: 0, done: false, msg: '', bad: false, ...T0 }))))
RAFTS.forEach((r, i) => { r.n = i })
/** Balsa do ponto de manobra atual. */
export let C: Raft = RAFTS[0]
/** Estado para a interface (espelha a balsa atual). */
export const B = { i: 0, errs: 0, done: false, msg: '', bad: false, near: false, ext: false, busy: false, cap: '', nome: '' }
const sync = () => { B.i = C.i; B.errs = C.errs; B.done = C.done; B.msg = C.msg; B.bad = C.bad
  B.nome = `Balsa de ${C.sb ? 'boreste' : 'bombordo'} · berço ${C.x === RACKS[0] ? 'da quina de ré' : C.x === RACKS[1] ? 'do meio' : 'de vante'} · ${C.up ? 'de cima' : 'de baixo'}` }
const clear = (r: Raft) => Object.assign(r, { i: 0, errs: 0, done: false, msg: '', bad: false, ...T0 })
/** N: recomeca a balsa atual. */
export function resetRaft() { clear(C); sync() }
/** Botao Recomecar: as duas balsas do berco atual voltam para a condicao inicial. */
export function resetRack() { RAFTS.filter(r => r.x === C.x && r.sb === C.sb).forEach(clear); B.busy = B.ext = false; B.cap = ''; sync() }
export function resetRafts() { RAFTS.forEach(clear); B.busy = B.ext = false; B.cap = ''; sync() }
export const PASSOS_BALSA = [
  { k: 'check', t: 'Verificar se há destroços no mar e se o costado está livre' },
  { k: 'pin', t: 'Retirar o pino trava da alavanca' },
  { k: 'lever', t: 'Empurrar a alavanca para frente (a rampa vai para a horizontal)' },
  { k: 'hook', t: 'Abrir o gato de escape da cinta (a cinta se solta e a balsa rola para a água)' },
  { k: 'pull', t: 'Com o casulo na água, puxar com força o cabo vermelho preso ao navio' },
] as const
/** Acoes na ordem em que aparecem na caixa de interacao (fora da ordem da manobra, de proposito). */
export const ACOES = [3, 1, 4, 0, 2]
const since = (t: number) => (t < 0 ? -1 : M.time - t)
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u) }
type V3 = [number, number, number]
/** z local do bordo para z do simulador. */
export const wz = (r: Raft, lz: number) => (r.sb ? mz(lz) : lz)
const W = (r: Raft, p: V3): V3 => [p[0], p[1], wz(r, p[2])]
// ---- pecas de cada balsa, no referencial local do bordo (mesmas posicoes em scene/Route.tsx) ----
/** Piso de referencia da balsa: o conves para a de baixo, um metro acima para a de cima. */
export const base = (r: Raft) => r.y - 0.83
export const HZ = RZ - 0.44                                              // prumo do gato de escape, do lado de dentro do casulo
export const hx = (r: Raft) => r.x + 0.15
export const shk = (r: Raft): V3 => [hx(r), base(r) + 0.5, HZ - 0.04]     // manilha vermelha da boca, na estrutura do berco
const g0 = (r: Raft): V3 => [hx(r) - 0.2, base(r) + 0.62, HZ + 0.22]      // onde a mao pega a boca
/** Pino trava: quanto ja saiu (0 a 1). */
export const pinOut = (r: Raft) => sm((since(r.pin) - 0.7) / 0.8)
/** Gato de escape: anel de trava subindo (0 a 1), lingueta abrindo (0 a 1) e cinta escapando (0 a 1). */
export const hookAnim = (r: Raft) => { const s = since(r.hook); return { ring: sm((s - 0.8) / 0.6), open: sm((s - 1.4) / 0.4), strap: sm((s - 1.7) / 0.6) } }
/** Puxao na boca: dois trancos (0 a 1). */
export const tugK = (r: Raft) => { const s = since(r.pull); return s < 0 ? 0 : sm((s - 0.7) / 0.2) * (1 - sm((s - 1.0) / 0.3)) + sm((s - 1.5) / 0.2) * (1 - sm((s - 2.3) / 0.4)) }
/** Ponto da boca seguro pela mao, com o tranco (local). */
export const tugPoint = (r: Raft): V3 => { const k = tugK(r), g = g0(r); return [g[0] + 0.12 * k, g[1] + 0.2 * k, g[2] - 0.38 * k] }
/** Balsa trazida ao pe da escada quebra-peito para o embarque (pedido de Gilney, 11/12/2026): n = balsa, k = 0 (onde
 *  derivou) a 1 (encostada no costado, ao pe da escada), x e z = ponto de chegada. PROVISORIO: quem puxa e por onde; aqui
 *  ela vem pelo cabo vermelho, que continua preso a bordo. */
export const PUX = { n: -1, k: 0, x: 0, z: 1.95 }
/** Posicao (x, z local do bordo) da balsa na agua, ja com a puxada para o pe da escada. */
export const balsaXZ = (r: Raft, pz: number): [number, number] => (PUX.n === r.n && PUX.k > 0 ? [r.x + (PUX.x - r.x) * PUX.k, pz + (PUX.z - pz) * PUX.k] : [r.x, pz])
/** A balsa ja saiu do berco? */
export const launched = (r: Raft) => since(r.hook) > 2.3

/** Posicao da balsa (casulo): no berco, rolando pela rampa, caindo e na agua. z local do bordo. */
export function raftPos(r: Raft) {
  const t = since(r.hook) - 2.3, yW = WATER_Y + 0.25
  if (t <= 0) return { y: r.y, z: RZ, rot: 0, wet: false }
  const tr = Math.min(t, 1.9), dz = 0.5 * 1.15 * tr * tr                    // rola ate a ponta da rampa
  const tf = Math.max(0, t - 1.9), y = Math.max(yW, r.y - 4.9 * tf * tf), wet = y <= yW
  const tw = Math.max(0, tf - Math.sqrt((r.y - yW) / 4.9))
  // na agua, cada balsa deriva para um ponto proprio, para nao ficarem umas sobre as outras
  return { y: wet ? yW + 0.06 * Math.sin(M.time * 1.4 + r.n) : y, z: RZ + dz + Math.min(tf, 1.9) * 2.2 + Math.min(4 + (r.up ? 3.6 : 0), tw * 0.5), rot: dz * 2.7 + Math.min(tf, 2) * 3, wet }
}
/** Enchimento: 0 casulo fechado, 1 balsa toda inflada. */
export const inflate = (r: Raft) => { const t = since(r.pull) - 2.2; return t <= 0 ? 0 : Math.min(1, t / 7) }

type Cut = { ext: boolean; p?: V3; t: V3; cap: string }
/** Camera durante a manobra da balsa atual: olhar do executante dirigido a peca, ou corte externo. */
export function raftCut(): Cut | null {
  const r = C, x = r.x, by = base(r), cut = (ext: boolean, p: V3 | undefined, t: V3, cap: string): Cut => ({ ext, p: p && W(r, p), t: W(r, t), cap })
  let s = since(r.check)
  // debrucado sobre o guarda-corpo, ao lado do berco: o executante fica a bordo, por dentro do guarda-corpo (que esta em
  // z = -0,2), e o olhar varre a agua junto ao costado por cima do corrimao (correcao de Gilney, 08/12/2026)
  if (s >= 0 && s < 4.2) { const cx = x + (x === RACKS[2] ? 1.35 : -1.35); return cut(false, [cx, DECK_B + 1.6, -0.3], [cx + 3.5 * Math.sin(s * 1.3), WATER_Y, 7 + 2.5 * Math.cos(s * 0.9)], 'Com os pés no convés, debruçado sobre o guarda-corpo: mar e costado conferidos, sem destroços, sem embarcações, sem pessoas na água.') }
  s = since(r.pin); if (s >= 0 && s < 2.4) return cut(false, [x + 0.75, by + 0.85, RZ - 1.2], [x + 0.12, by + 0.36, RZ - 0.5], 'O pino trava (vermelho, com argola) sai da alavanca.')
  s = since(r.lever); if (s >= 0 && s < 1.2) return cut(false, r.up ? [x + 0.6, by + 0.75, RZ - 1.9] : undefined, [x, by + 0.3, RZ - 0.75], '')
  if (s >= 1.2 && s < 3.6) return cut(false, r.up ? [x + 0.6, by + 0.75, RZ - 1.9] : undefined, [x, by + 0.7, RZ + 0.8], 'A rampa desce para a horizontal.')
  s = since(r.hook); if (s >= 0 && s < 2.6) return cut(false, [hx(r) + 0.42, r.y + 0.12, HZ - 0.62], [hx(r), r.y - 0.03, HZ], 'Gato de escape: o anel de trava sobe pela haste, a lingueta abre e a cinta se solta.')
  if (s >= 2.6 && s < 10.2) { const p = raftPos(r); return cut(true, [x + 5.5, Math.max(WATER_Y + 3, p.y + 2.2), p.z + 6.5], [x, p.y, p.z], 'A balsa rola pela rampa e cai na água. O cabo vermelho, preso ao navio, sai de dentro do casulo: tem o comprimento da altura até a água.') }
  s = since(r.pull); if (s >= 0 && s < 2.2) { const g = g0(r); return cut(false, [x + 0.85, by + 1.05, RZ - 1.3], [g[0], g[1] + 0.05, g[2]], 'Com o casulo na água, o puxão forte no cabo vermelho dispara o sistema.') }
  if (s >= 2.2 && s < 16) { const k = inflate(r), z = raftPos(r).z; return cut(true, [x + 5.5, WATER_Y + 2.6, z + 7], [x, WATER_Y + 0.6, z], k < 1 ? 'O puxão dispara o cilindro de gás: a balsa rompe o casulo e começa a inflar (tempo acelerado).' : 'Balsa totalmente inflada, boiando junto ao costado, pronta para o embarque.') }
  return null
}

/** Tecla 1 a 5 na caixa de interacao. */
export function pickRaft(n: number) {
  if (!B.near || B.busy || n < 0 || n >= ACOES.length) return
  const j = ACOES[n], r = C, say = (m: string, bad = false) => { r.msg = m; r.bad = bad; sync() }
  if (r.done) return say('Manobra concluída. Vá a outro berço para lançar a próxima balsa, ou tecle N para repetir esta.')
  if (j < r.i) return say('Esse passo já foi feito.')
  if (j > r.i) { r.errs++; sfx.buzz(); return say(`Sequência errada: não executado. Ficou para trás o passo ${r.i + 1}: ${PASSOS_BALSA[r.i].t}.`, true) }
  const k = PASSOS_BALSA[j].k
  r[k] = M.time
  setGesture(k === 'check' ? 'idle' : 'reach'); setTimeout(() => setGesture('idle'), k === 'check' ? 4200 : k === 'lever' ? 1800 : k === 'pin' ? 2300 : 2550)
  const t0 = M.time, e = () => Math.min(1, Math.max(0, (M.time - t0) / 0.9)), by = base(r)
  if (k === 'pin') setGrip({ p: () => W(r, [r.x + 0.2 + 0.4 * pinOut(r), by + 0.36, RZ - 0.5]), roll: 0.6, curl: 1 })          // argola do pino trava
  if (k === 'lever') setGrip({ p: () => W(r, [r.x, by + 0.1, RZ - 1.08 + 0.3 * e()]) })                                     // punho em T da alavanca
  if (k === 'hook') setGrip({ p: () => W(r, [hx(r) + 0.012, r.y + 0.02 + 0.09 * hookAnim(r).ring, HZ - 0.01]), roll: 1, curl: 1 })  // anel de trava do gato de escape
  if (k === 'pull') setGrip({ p: () => W(r, tugPoint(r)), roll: 0.3, curl: 1 })                                             // boca (cabo vermelho)
  if (k === 'pin') setTimeout(() => sfx.clunk(), 900)
  if (k === 'lever') sfx.clunk()
  if (k === 'hook') { setTimeout(() => sfx.clunk(), 1500); setTimeout(() => sfx.splash(), 6300) }
  if (k === 'pull') setTimeout(() => sfx.hiss(6), 2200)
  r.i++; if (r.i >= PASSOS_BALSA.length) { r.done = true; const up = RAFTS[r.n + 1]; if (!r.up && up.i === 0) up.msg = 'Balsa de baixo inflada, pronta para o embarque. Agora a balsa de cima deste berço.' }
  say(['Mar e costado livres.', 'Pino trava retirado: a alavanca está livre.', 'Alavanca empurrada: rampa na horizontal.', 'Gato de escape aberto: cinta solta, balsa na água, presa ao navio pelo cabo vermelho.', 'Balsa inflada, pronta para o embarque.'][j])
}
/** Ponto de manobra de um berco (referencial do simulador). */
export const rackHP = (x: number, sb: boolean): [number, number] => [x, sb ? mz(-3.1) : -3.1]
export function stepRaft() {
  const c = raftCut(); B.busy = !!c; B.ext = !!c?.ext; B.cap = c?.cap ?? ''
  if (B.busy) return
  // berco mais perto; dentro dele, primeiro a balsa de baixo e depois a de cima
  let best: Raft | null = null, bd = 1.7
  if (Math.abs(M.py - DECK_B) < 0.4) for (const r of RAFTS) { if (r.up) continue; const [hx0, hz0] = rackHP(r.x, r.sb), d = Math.hypot(M.px - hx0, M.pz - hz0); if (d < bd) { bd = d; best = r } }
  B.near = !!best
  if (best) { C = best.done ? RAFTS[best.n + 1] : best; sync() }
}
