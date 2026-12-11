import { BOAT, DAVIT, VIP, WATER_Y, WINCH } from './dims'
import * as sfx from './sfx'
import type { Step } from './steps'

const D2R = Math.PI / 180

// Estado continuo da cena. T = alvo; S = valor atual (anda ate o alvo).
const base = {
  pin: 0,      // trava de seguranca do turco (1 = colocada)
  cable: 1,    // cabo de energia / carga (1 = conectado)
  lashF: 1, lashA: 1,   // peias de vante e de re
  fpd: 1,      // travas de seguranca dos gatos (1 = colocadas)
  pend: 1,     // manilha / pendente de manutencao no gato (1 = no gato)
  hatch: 0,    // escotilha lateral (1 = aberta)
  hooks: 1,    // gatos (1 = fechados)
  painter: 1,  // boca
  away: 0,     // afastamento do navio
  jog: 0,      // pequeno recolhimento de teste
  lingueta: 0, // lingueta hidrostatica visivel
}
export type Keys = keyof typeof base
export const S = { ...base }
export const T = { ...base }

// Estado da descida (integrado, nao interpolado)
/** Zoom da vista pelo scroll do mouse: alvo pedido e valor atual (1 = sem zoom). */
export const ZOOM = { alvo: 1, z: 1, max: 8 }

export const M = {
  swing: 0, drop: 0, speed: 0, afloat: false, engine: false, pump: 0,
  lashT: 0, crankA: 0,   // tempo de puxada do triangulo da trapa; angulo da manivela no passo do recolhimento
  pull: 0,         // 0 solto, 1 puxada leve, 2 puxada forte (entrada do usuario)
  pullK: 0,        // suavizado, para maos e alavanca
  gesture: 'idle' as Gesture, gestureT0: 0, time: 0,
  crew: false,     // ocupantes a bordo
  walkPhase: 0, walkAmp: 0, bob: 0,   // passada do executante (andar com WASD)
  blocked: false,  // tecla de andar apertada, mas sem conseguir sair do lugar
  px: 0, py: 0, pz: 0,   // posicao do executante no andar livre (py = altura do piso)
  grip: null as Grip | null,   // pega: ponto do equipamento que a mao direita segura
  crouch: 0,       // quanto o executante se abaixa para alcancar uma peca baixa (m)
  lift: 0,         // altura extra dos olhos (plataforma do lanca-retinida)
  tp: 0 as 0 | 1,  // visao: 0 = primeira pessoa (so as maos), 1 = terceira pessoa (camera atras e acima do executante)
  tpK: 0,          // transicao suave entre as duas visoes (0 a 1)
  kick: 0,         // recuo do disparo, somado a inclinacao do olhar (rad)
  yaw: 0, pitch: 0,   // direcao do olhar no andar livre (referencial do simulador)
}
/** Pega com uma mao: p = ponto (referencial do simulador) onde a palma abraca a peca; roll 0 = palma para baixo
 *  (barra horizontal, volante, punho de bola), 1 = polegar para cima (haste vertical); tip = aperta com o indicador. */
export interface Grip { p: () => [number, number, number]; roll?: number; tip?: boolean; curl?: number }
export function setGrip(g: Grip | null) { M.grip = g }
/** Pega da mao esquerda (so na 1a pessoa): usada no volante do bote de resgate. */
export const G2: { g: Grip | null } = { g: null }
export function setGrip2(g: Grip | null) { G2.g = g }
export type Gesture = 'idle' | 'point' | 'reach' | 'pump' | 'both' | 'pull' | 'handle' | 'plt'

// Ligacao com a interface
export const R: {
  step: Step | null
  onGoal: () => void
  onWarn: (msg: string) => void
  look: { yaw: number; pitch: number }
  snap: boolean
  fired: boolean   // objetivo do passo interativo ja comunicado
  keys: { w: boolean; a: boolean; s: boolean; d: boolean; run: boolean }   // andar pelo conves
  home: boolean    // pedido de volta ao ponto de vista do passo
} = { step: null, onGoal: () => {}, onWarn: () => {}, look: { yaw: 0, pitch: 0 }, snap: true, fired: false, keys: { w: false, a: false, s: false, d: false, run: false }, home: false }

function goal() { if (!R.fired) { R.fired = true; R.onGoal() } }

export function resetSim(mode: 1 | 2) {
  Object.assign(S, base); Object.assign(T, base)
  if (mode === 2) { S.fpd = T.fpd = 0; S.pend = T.pend = 0 }
  Object.assign(M, { swing: 0, drop: 0, speed: 0, afloat: false, engine: false, pump: 0, pull: 0, pullK: 0, gesture: 'idle', crew: false, grip: null, lashT: 0, crankA: 0 })
  R.look.yaw = 0; R.look.pitch = 0; R.snap = true
}

export function setGesture(g: Gesture) { M.gesture = g; M.gestureT0 = M.time; M.grip = null }

const ease = (x: number) => x * x * (3 - 2 * x)

type V2 = [number, number]
const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]], len = (a: V2) => Math.hypot(a[0], a[1])
const LAC = len(sub(VIP.C, VIP.A)), LBD = len(sub(VIP.D, VIP.B)), LCD = len(sub(VIP.D, VIP.C))
// polia de cabeca no referencial do braco superior (eixo u de C para D, eixo v perpendicular)
const HL = (() => { const u = sub(VIP.D, VIP.C), k = 1 / LCD, ux: V2 = [u[0] * k, u[1] * k], uy: V2 = [-ux[1], ux[0]], h = sub(VIP.H, VIP.C); return [h[0] * ux[0] + h[1] * ux[1], h[0] * uy[0] + h[1] * uy[1]] as V2 })()
const ang0CD = Math.atan2(VIP.D[0] - VIP.C[0], VIP.D[1] - VIP.C[1]), ang0BD = Math.atan2(VIP.D[0] - VIP.B[0], VIP.D[1] - VIP.B[1])

/** Mecanismo de 4 barras do VIP1000 para um angulo do braco principal (rad, da vertical para fora). Pontos no referencial
 *  da torre (z para fora, y para cima). Devolve tambem as rotacoes (rad, em x) de cada peca em relacao a posicao estivada. */
export function quatroBarras(th: number) {
  const C: V2 = [VIP.A[0] + LAC * Math.sin(th), VIP.A[1] + LAC * Math.cos(th)]
  const d = sub(VIP.B, C), dd = len(d), a = (LCD * LCD - LBD * LBD + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, LCD * LCD - a * a))
  const px = C[0] + (a * d[0]) / dd, py = C[1] + (a * d[1]) / dd
  const D: V2 = [px + (h * d[1]) / dd, py - (h * d[0]) / dd]
  const u: V2 = [(D[0] - C[0]) / LCD, (D[1] - C[1]) / LCD], v: V2 = [-u[1], u[0]]
  const H: V2 = [C[0] + HL[0] * u[0] + HL[1] * v[0], C[1] + HL[0] * u[1] + HL[1] * v[1]]
  const th0 = VIP.angStowed * D2R
  return { C, D, H, rotMain: th - th0, rotUpper: Math.atan2(D[0] - C[0], D[1] - C[1]) - ang0CD, rotStay: Math.atan2(D[0] - VIP.B[0], D[1] - VIP.B[1]) - ang0BD }
}
const FB0 = quatroBarras(VIP.angStowed * D2R)
/** Queda estivada: da polia de cabeca ao gato da baleeira (NB5694). */
export const FALL0 = FB0.H[1] - DAVIT.hookStowedY

/** Posicao da baleeira e do braco do turco para o estado atual. headZ, headY: ponto onde o cabo de queda deixa a polia de
 *  cabeca (referencial do simulador). */
/** Pose de uma estacao de baleeira a partir do rebatimento, do cabo arriado e de estar ou nao flutuando. */
export function poseDe(swing: number, drop: number, afloat: boolean, jog = 0, away = 0) {
  const ang = (VIP.angStowed + (VIP.angOut - VIP.angStowed) * ease(swing)) * D2R
  const fb = quatroBarras(ang)
  const headZ = DAVIT.pivotZ + fb.H[0] + VIP.rSheave
  const headY = fb.H[1]
  const floatY = WATER_Y - BOAT.draft
  let keelY = headY - FALL0 - drop + jog * 0.12 - BOAT.hookY
  const bob = afloat ? 0.1 * Math.sin(M.time * 1.3) : 0
  if (afloat) keelY = floatY + bob
  const z = headZ + away * 16
  const x = away * 9
  return { ang, fb, headZ, headY, keelY, z, x, toWater: Math.max(0, keelY - floatY), roll: afloat ? 0.03 * Math.sin(M.time * 0.9) : 0 }
}
export const pose = () => poseDe(M.swing, M.drop, M.afloat, S.jog, S.away)

/** M.swing em que o motor para no fim de curso: a cabeca do turco fica a cerca de 15 cm do batente. */
export const K15 = 0.11
let warned = 0
/** Integra a descida enquanto o passo atual e do tipo "hold". */
export function stepSim(dt: number) {
  M.time += dt
  for (const k of Object.keys(S) as Keys[]) {
    const d = T[k] - S[k]
    const r = k === 'away' ? 0.12 : k === 'hatch' ? 0.9 : 1.6
    S[k] += Math.sign(d) * Math.min(Math.abs(d), r * dt)
  }
  const st = R.step
  const holding = st?.kind === 'hold'
  const pull = holding ? M.pull : 0
  M.pullK += ((pull / 2) - M.pullK) * Math.min(1, dt * 8)
  M.speed = 0
  if (!holding) return
  // Trapas laterais (Gilney, 11/12/2026): puxar o triangulo amarelo abre o gato de escape; o gancho sai do olhal soldado no
  // verdugo e a trapa fica pendurada no braco do turco. PROVISORIO: o tempo de puxada (1,1 s).
  if (st!.goal === 'lashF' || st!.goal === 'lashA') {
    if (pull >= 1) { M.lashT += dt; if (M.lashT > 1.1) { T[st!.goal] = 0; M.lashT = 0; sfx.clunk(); goal() } } else M.lashT = Math.max(0, M.lashT - dt * 2)
    return
  }
  // Recolhimento (Gilney, 11/12/2026): botao verde SUBIR da botoeira ica a baleeira da agua e recolhe o turco ate o fim de
  // curso, a cerca de 15 cm do batente; a manivela, girada no sentido horario, vence o resto.
  // PROVISORIO: a subida e acelerada (12 vezes os 3,1 m/min do Final Drawings), para nao levar mais de 5 minutos.
  if (st!.goal === 'up') {
    if (pull >= 1) {
      if (M.afloat) { const p = pose(); M.afloat = false; M.drop = p.headY - FALL0 - BOAT.hookY - (WATER_Y - BOAT.draft) }
      if (M.drop > 0) { M.speed = -WINCH.hoist * 12; M.drop = Math.max(0, M.drop + M.speed * dt) }
      else if (M.swing > K15) M.swing = Math.max(K15, M.swing - dt / WINCH.swingTime)
      else goal()
    }
    return
  }
  if (st!.goal === 'crank') {
    if (pull >= 1) { M.crankA += dt * 5; M.swing = Math.max(0, M.swing - (K15 * dt) / 8); if (M.swing <= 0) goal() }
    return
  }
  if (M.afloat) { goal(); return }
  if (M.swing < 1) {
    if (pull >= 1 && (S.lashF > 0.5 || S.lashA > 0.5)) { if (M.time - warned > 2.5) { warned = M.time; R.onWarn('Passo esquecido: as trapas laterais ainda estão passadas. Puxe o triângulo amarelo de cada uma antes de rebater o turco.') } return }
    if (pull === 1) M.swing = Math.min(1, M.swing + dt / WINCH.swingTime)
    else if (pull === 2 && M.time - warned > 2.5) {
      warned = M.time
      R.onWarn('Puxada forte durante o rebatimento. Use puxada leve até o braço do turco rebater todo (manual do turco, p. 336).')
    }
    if (M.swing >= 1 && st!.goal === 'swing') goal()
    return
  }
  if (st!.goal === 'swing') { goal(); return }
  M.speed = pull === 1 ? WINCH.lowerSlow : pull === 2 ? WINCH.lowerMax : 0
  M.drop += M.speed * dt
  if (pose().toWater <= 0.001) { if (!M.afloat) sfx.splash(); M.afloat = true; M.speed = 0; T.lingueta = 1; goal() }
}
