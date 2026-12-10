import { BOAT, DAVIT, WATER_Y, WINCH } from './dims'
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
export const M = {
  swing: 0, drop: 0, speed: 0, afloat: false, engine: false, pump: 0,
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
  Object.assign(M, { swing: 0, drop: 0, speed: 0, afloat: false, engine: false, pump: 0, pull: 0, pullK: 0, gesture: 'idle', crew: false, grip: null })
  R.look.yaw = 0; R.look.pitch = 0; R.snap = true
}

export function setGesture(g: Gesture) { M.gesture = g; M.gestureT0 = M.time; M.grip = null }

const ease = (x: number) => x * x * (3 - 2 * x)

/** Posicao da baleeira e do braco do turco para o estado atual. */
export function pose() {
  const ang = (DAVIT.angStowed + (DAVIT.angOut - DAVIT.angStowed) * ease(M.swing)) * D2R
  const headZ = DAVIT.foundationZ + DAVIT.armLen * Math.sin(ang)
  const headY = DAVIT.pivotY + DAVIT.armLen * Math.cos(ang)
  const floatY = WATER_Y - BOAT.draft
  let keelY = headY - DAVIT.fall0 - M.drop + S.jog * 0.12 - BOAT.hookY
  const bob = M.afloat ? 0.1 * Math.sin(M.time * 1.3) : 0
  if (M.afloat) keelY = floatY + bob
  const z = headZ + S.away * 16
  const x = S.away * 9
  return { ang, headZ, headY, keelY, z, x, toWater: Math.max(0, keelY - floatY), roll: M.afloat ? 0.03 * Math.sin(M.time * 0.9) : 0 }
}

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
  if (M.afloat) { goal(); return }
  if (M.swing < 1) {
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
