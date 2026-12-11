import { BL } from '../sim/baleeiras'
import { BP } from '../sim/dims'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { A } from '../sim/anchor'
import { T as TW } from '../sim/tow'
import { L as LD } from '../sim/ladder'
import { B as RB } from '../sim/raft'
import { RS } from '../sim/rescue'
import { M, R, pose, type Grip, G2, ZOOM } from '../sim/state'
import { G as FG } from '../sim/fire'
import { Box, Cyl } from './util'

interface HP { p: [number, number, number]; r: [number, number, number]; curl: number; index?: boolean }
const IDLE = (s: number): HP => ({ p: [s * 0.25, -0.25, -0.5], r: [0.35, s * -0.2, 0], curl: 0.3 })
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const cl = (x: number) => Math.min(1, Math.max(0, x))

// lanca-retinida em punho: posicao e giro do aparelho no espaco da camera (embaixo, a direita, com a boca do tubo
// apontando para o centro da tela), e a conversao de um ponto do aparelho para o espaco da camera
export const DEV = { p: [0.2, -0.27, -0.32] as [number, number, number], r: [0.02, 0.1, 0] as [number, number, number] }
const dv = new THREE.Vector3(), de = new THREE.Euler(DEV.r[0], DEV.r[1], DEV.r[2])
const dev = (x: number, y: number, z: number): [number, number, number] => { dv.set(x, y, z).applyEuler(de); return [dv.x + DEV.p[0], dv.y + DEV.p[1], dv.z + DEV.p[2]] }
/** Pose das maos (espaco da camera) para o gesto atual. */
function target(s: number, t: number): HP {
  const k = M.pullK
  switch (M.gesture) {
    case 'point': return s > 0 ? { p: [0.17, -0.1 + 0.01 * Math.sin(t * 3), -0.62], r: [0.05, 0.1, 0], curl: 1, index: true } : IDLE(s)
    case 'reach': {
      if (s < 0) return IDLE(s)
      const u = t / 2.4
      if (u < 0.35) { const a = cl(u / 0.35); return { p: [mix(0.25, 0.05, a), mix(-0.25, -0.06, a), mix(-0.5, -0.74, a)], r: [0.1, 0, 0], curl: 0.2 } }
      if (u < 0.6) return { p: [0.05, -0.06, -0.74], r: [0.1, 0, 0], curl: 1 }
      const a = cl((u - 0.6) / 0.4)
      return { p: [mix(0.05, 0.14, a), mix(-0.06, -0.2, a), mix(-0.74, -0.5, a)], r: [0.1, 0, mix(0, -0.5, a)], curl: 1 }
    }
    case 'pump': { const o = Math.sin(t * 7); return { p: [s > 0 ? 0.07 : -0.09, -0.15 + 0.07 * o, -0.6 + (s > 0 ? 0 : 0.09)], r: [0.3 - 0.25 * o, 0, s * -1.2], curl: 1 } }
    case 'both': { const o = Math.sin(t * 5 + (s > 0 ? 0 : 1.6)); return { p: [s * 0.1, -0.08 + 0.02 * o, -0.62 + 0.03 * o], r: [0.15, s * 0.3, s * -0.5], curl: 0.85 } }
    case 'pull': return { p: [s * 0.04, -0.2 - (s > 0 ? 0 : 0.05) + k * 0.13, -0.52 + (s > 0 ? 0 : 0.12)], r: [0.35, 0, s * -1.35], curl: 1 }      // o triangulo e puxado para cima (Gilney, 11/12/2026)
    case 'plt': {         // lanca-retinida: mao direita atras, no gatilho; mao esquerda a frente, com o polegar no botao preto; a esquerda vai a valvula preta
      const kick = TW.trig * 0.07
      // mao direita: palma apoiada em cima do tubo vermelho do punho; os quatro dedos abracam o gatilho, por baixo, e o apertam
      if (s > 0) { const q = dev(0.045, 0.138, -0.03 + kick); return { p: q, r: [0.3, 1.15, 0], curl: TW.trig > 0 ? 1 : 0.5 } }
      if (TW.pv || (TW.pvA > 0.05 && TW.pvA < 0.95)) { const q = dev(-0.112, 0.0, -0.04); return { p: q, r: [0.2, 0.3, 1.25 - TW.pvA * 0.9], curl: 0.85 } }
      const q = dev(-0.04, 0.085, -0.34 + kick); return { p: q, r: [0.55, -0.7, 1.3], curl: TW.safe ? 1 : 0.85 }
    }
    case 'handle': return { p: [s * 0.045, 0.1 + (s > 0 ? 0 : 0.07) - k * 0.2, -0.46], r: [1.25, 0, s * -0.4], curl: 1 }
    default: return { ...IDLE(s), p: [s * 0.25, -0.25 + 0.006 * Math.sin(t * 1.6 + s), -0.5] }
  }
}

// Luva de seguranca de impacto: tecido cinza-oliva, protecoes de borracha amarelo-limao no dorso e nos dedos,
// palma de couro sintetico escuro e punho de neoprene. Formas arredondadas (capsulas e caixas boleadas).
const mat = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
const FAB = mat('#4b5142', 0.92), SEAM = mat('#373c31', 0.95), PADM = mat('#bccb33', 0.55), GRIP = mat('#2a2d28', 0.8)
const CUFF = mat('#17191b', 0.9), SLEEVE = mat('#e2541c', 0.9), FOLD = mat('#c94a18', 0.9), REFL = mat('#d9dcdc', 0.35, 0.3)
// roupa de bombeiro em primeira pessoa (Gilney, 09/12/2026): com as luvas vestidas, luva preta com reforcos amarelo-couro;
// com o sobretudo, manga azul-marinho com faixa refletiva amarela. Indices em PECAS (fire.ts): capa 2, luva 6.
const COR0 = [FAB, SEAM, PADM, GRIP, CUFF, SLEEVE, FOLD, REFL].map(m => m.color.clone())
const COR_LUVA = ['#18191b', '#0e0f10', '#e3b04a', '#c9963c', '#18191b'].map(c => new THREE.Color(c))
const COR_CAPA = ['#1b2236', '#151b2b', '#e9f02a'].map(c => new THREE.Color(c))
function vesteMaos() {
  const luva = FG.on[6], capa = FG.on[2];
  [FAB, SEAM, PADM, GRIP, CUFF].forEach((m, i) => m.color.copy(luva ? COR_LUVA[i] : COR0[i]));
  [SLEEVE, FOLD, REFL].forEach((m, i) => m.color.copy(capa ? COR_CAPA[i] : COR0[5 + i]))
}
const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r)

// dedos: indicador, medio, anelar, minimo. x e z da articulacao na palma, abertura, comprimento relativo e raio
const FINGERS = [
  { x: -0.0335, z: -0.050, yaw: 0.07, k: 0.95, r: 0.0108 },
  { x: -0.0112, z: -0.055, yaw: 0.02, k: 1.0, r: 0.0112 },
  { x: 0.0110, z: -0.052, yaw: -0.04, k: 0.93, r: 0.0106 },
  { x: 0.0315, z: -0.044, yaw: -0.11, k: 0.76, r: 0.0094 },
]
const PH = [0.04, 0.026, 0.022]      // comprimento das falanges do dedo medio

// ---- pega com uma mao: a palma e os dedos abracam a peca, o antebraco vem do ombro ----
const SH = new THREE.Vector3(0.21, -0.34, 0.12), REACH = 0.84           // ombro direito (espaco da camera) e alcance do braco
const GC = new THREE.Vector3(0.002, -0.036, -0.042)                 // centro da pega: sob a palma, junto a base dos dedos
const TIP = new THREE.Vector3(-0.0335, -0.004, -0.135)              // ponta do indicador esticado
const HANDLE = { f: 'boat' as const, p: [BP.handle[0], BP.handle[1] + 0.1, BP.handle[2]] as [number, number, number] }   // punho do cabo de acionamento remoto, dentro da baleeira
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), fw = new THREE.Vector3(), rt = new THREE.Vector3(), sh = new THREE.Vector3(), xc = new THREE.Vector3(), yc = new THREE.Vector3(), zc = new THREE.Vector3()
const qi = new THREE.Quaternion(), qr = new THREE.Quaternion(), mb = new THREE.Matrix4(), ZAX = new THREE.Vector3(0, 0, 1), YAX = new THREE.Vector3(0, 1, 0), eu = new THREE.Euler()
const gq: Grip = { p: () => [0, 0, 0] }
/** Pega em uso: a do ponto de manobra ou, nos passos da baleeira, o ponto de interesse do passo. */
function gripNow(): Grip | null {
  if (M.grip) return M.grip
  const g = M.gesture, st = R.step
  if (!st || (g !== 'reach' && g !== 'both' && g !== 'pump' && g !== 'handle')) return null
  const poi = st.poi ?? (g === 'handle' && st.cam?.frame === 'boat' ? HANDLE : null)
  if (!poi) return null
  const b = poi.f === 'boat' ? pose() : null, t = M.time - M.gestureT0
  const dy = g === 'pump' ? 0.07 * Math.sin(t * 7) : g === 'handle' ? -M.pullK * 0.2 : 0
  gq.p = () => [poi.p[0] + (b ? b.x : 0), poi.p[1] + (b ? b.keelY : 0) + dy, poi.p[2] + (b ? b.z : 0)]; gq.roll = g === 'reach' ? 0.35 : 0; gq.curl = 0.85; gq.tip = false
  return gq
}
/** Ombro (espaco da camera), preso ao corpo: acompanha so o giro horizontal da cabeca. */
function shoulder(camera: THREE.Camera, side: number, out: THREE.Vector3) {
  camera.getWorldDirection(fw); fw.y = 0; if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1); fw.normalize(); rt.set(-fw.z, 0, fw.x)
  return out.set(0, SH.y, 0).addScaledVector(rt, side * SH.x).addScaledVector(fw, -SH.z).applyQuaternion(qi.copy(camera.quaternion).invert())
}
/** Posicao e giro da mao direita (espaco da camera) para abracar o ponto da pega. */
function gripPose(camera: THREE.Camera, g: Grip, p: THREE.Vector3, q: THREE.Quaternion, side = 1) {
  const w = g.p(); shoulder(camera, side, sh)
  v1.set(w[0], w[1], -w[2]).sub(camera.position).applyQuaternion(qi)          // a cena e espelhada em z
  // ombro no referencial do corpo (so o giro horizontal da cabeca), levado ao espaco da camera
  v2.subVectors(v1, sh); const L = v2.length(); if (L > REACH) v1.copy(sh).addScaledVector(v2, REACH / L)
  zc.copy(v2).normalize(); zc.z -= 0.12; zc.normalize().negate()             // os dedos apontam do ombro para a peca
  yc.set(0, 1, 0).applyQuaternion(qi); yc.addScaledVector(zc, -yc.dot(zc))
  if (yc.lengthSq() < 1e-4) yc.set(0, 0, -1).addScaledVector(zc, zc.z)
  yc.normalize(); xc.crossVectors(yc, zc)
  q.setFromRotationMatrix(mb.makeBasis(xc, yc, zc)).multiply(qr.setFromAxisAngle(ZAX, -(g.roll ?? 0) * Math.PI / 2))
  p.copy(v1).sub(v2.copy(g.tip ? TIP : GC).applyQuaternion(q))
}

/** Falange: capsula deitada ao longo de -z, levemente achatada, com a protecao de borracha no dorso. */
function Phalanx({ len, r, tip }: { len: number; r: number; tip?: boolean }) {
  const pad = useMemo(() => rbox(r * 1.45, 0.006, len * (tip ? 0.8 : 0.66), 0.0028), [len, r, tip])   // criada uma vez: recriar a cada desenho pesa e vaza memoria
  return (
    <group>
      <mesh position={[0, 0, -len / 2]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.9]} material={FAB}><capsuleGeometry args={[r, len, 5, 12]} /></mesh>
      <mesh position={[0, r * 0.9 - 0.0012, -len * (tip ? 0.56 : 0.5)]} material={PADM} geometry={pad} />
      {tip && <mesh position={[0, -r * 0.55, -len * 0.62]} scale={[1, 0.55, 1.25]} material={GRIP}><sphereGeometry args={[r * 0.86, 12, 8]} /></mesh>}
    </group>
  )
}

function Hand({ side }: { side: 1 | -1 }) {
  const g = useRef<THREE.Group>(null!)
  const { camera } = useThree()
  const cp = useRef(new THREE.Vector3(side * 0.25, -0.25, -0.5)), cq = useRef(new THREE.Quaternion()), gp = useMemo(() => new THREE.Vector3(), []), gqt = useMemo(() => new THREE.Quaternion(), [])
  const j1 = useRef<THREE.Group[]>([]), j2 = useRef<THREE.Group[]>([]), j3 = useRef<THREE.Group[]>([])
  const th1 = useRef<THREE.Group>(null!), th2 = useRef<THREE.Group>(null!)
  const cur = useRef<HP>(IDLE(side))
  const ua = useRef<THREE.Mesh>(null!), elb = useRef<THREE.Mesh>(null!), sv = useMemo(() => new THREE.Vector3(), []), ev = useMemo(() => new THREE.Vector3(), [])
  const idx = useRef(0)
  const geo = useMemo(() => ({ palm: rbox(0.094, 0.034, 0.104, 0.0155), grip: rbox(0.078, 0.01, 0.086, 0.005), rib: rbox(0.0145, 0.008, 0.046, 0.0038), strap: rbox(0.062, 0.008, 0.022, 0.0035), tab: rbox(0.016, 0.009, 0.024, 0.003) }), [])
  useFrame((_, dt) => {
    vesteMaos()
    const gd = gripNow(), grip = side > 0 ? gd : G2.g ?? gd, minha = side > 0 ? !!gd : !!G2.g, c = cur.current, a = Math.min(1, dt * 9)
    let curl: number, index = false
    if (grip && minha) {
      gripPose(camera, grip, gp, gqt, side)
      const close = 1 - cl(cp.current.distanceTo(gp) / 0.1)           // abre a mao no caminho e fecha ao encostar
      curl = grip.tip ? 1 : mix(0.12, grip.curl ?? 0.82, close); index = !!grip.tip
    } else {
      const tg = grip ? IDLE(side) : target(side, M.time - M.gestureT0)   // com a pega, a outra mao fica em repouso
      gp.set(tg.p[0], tg.p[1], tg.p[2]); gqt.setFromEuler(eu.set(tg.r[0], tg.r[1], tg.r[2])); curl = tg.curl; index = !!tg.index
    }
    cp.current.lerp(gp, a); cq.current.slerp(gqt, a)
    c.curl = mix(c.curl, curl, Math.min(1, dt * 12))
    idx.current = mix(idx.current, index ? 1 : 0, a)
    g.current.position.copy(cp.current); g.current.quaternion.copy(cq.current)
    // braco: do cotovelo (fim da manga do antebraco) ate o ombro
    ev.set(0, -0.005, 0.47).applyQuaternion(cq.current).add(cp.current); shoulder(camera, side, sv)
    elb.current.position.copy(ev); v2.subVectors(sv, ev); const UL = v2.length() || 0.001
    ua.current.position.copy(ev).addScaledVector(v2, 0.5); ua.current.scale.set(1, UL, 1); ua.current.quaternion.setFromUnitVectors(YAX, v2.divideScalar(UL))
    for (let i = 0; i < 4; i++) {
      const cu = i === 0 ? mix(c.curl, 0.04, idx.current) : c.curl * (1 + i * 0.04)     // os dedos de fora fecham um pouco mais
      j1.current[i].rotation.x = -cu * 1.15; j2.current[i].rotation.x = -cu * 1.4; j3.current[i].rotation.x = -cu * 0.85
    }
    th1.current.rotation.set(-c.curl * 0.35, -c.curl * 0.55, 0); th2.current.rotation.x = -c.curl * 0.75
  })
  return (
    <>
    <mesh ref={elb} material={SLEEVE}><sphereGeometry args={[0.064, 16, 12]} /></mesh>
    <mesh ref={ua} material={SLEEVE}><cylinderGeometry args={[0.062, 0.062, 1, 18]} /></mesh>
    <group ref={g} scale={[side, 1, 1]}>
      {/* manga do macacao com dobras e faixa refletiva */}
      <mesh position={[0, -0.005, 0.28]} rotation={[Math.PI / 2, 0, 0]} material={SLEEVE}><cylinderGeometry args={[0.064, 0.0475, 0.4, 24]} /></mesh>
      {[0.125, 0.155].map((z, i) => <mesh key={z} position={[0, -0.004, z]} material={i ? SLEEVE : FOLD}><torusGeometry args={[0.047 + i * 0.002, 0.0055, 8, 24]} /></mesh>)}
      <mesh position={[0, -0.005, 0.215]} rotation={[Math.PI / 2, 0, 0]} material={REFL}><cylinderGeometry args={[0.0535, 0.0555, 0.05, 24]} /></mesh>
      {/* punho de neoprene com debrum e cinta de ajuste */}
      <mesh position={[0, -0.002, 0.082]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.86]} material={CUFF}><cylinderGeometry args={[0.04, 0.045, 0.07, 22]} /></mesh>
      <mesh position={[0, -0.002, 0.117]} scale={[1, 0.86, 1]} material={CUFF}><torusGeometry args={[0.045, 0.0042, 8, 22]} /></mesh>
      <mesh position={[0, 0.0185, 0.062]} material={SEAM} geometry={geo.strap} />
      <mesh position={[0.03, 0.0195, 0.062]} material={PADM} geometry={geo.tab} />
      {/* palma: corpo boleado, transicao para o punho, couro sintetico embaixo e base do polegar */}
      <mesh material={FAB} geometry={geo.palm} />
      <mesh position={[0, -0.001, 0.047]} scale={[1.05, 0.5, 0.6]} material={FAB}><sphereGeometry args={[0.042, 16, 10]} /></mesh>
      <mesh position={[0.002, -0.0135, -0.002]} material={GRIP} geometry={geo.grip} />
      <mesh position={[-0.03, -0.01, 0.018]} scale={[0.95, 0.72, 1.35]} material={GRIP}><sphereGeometry args={[0.021, 14, 10]} /></mesh>
      {/* protecoes do dorso: tres nervuras e a barra dos nos dos dedos */}
      {[-0.025, 0, 0.025].map((x, i) => <mesh key={x} position={[x, 0.0175, 0.006 - (i === 1 ? 0.003 : 0)]} material={PADM} geometry={geo.rib} />)}
      {FINGERS.map((f, i) => (
        <group key={i} position={[f.x, 0, f.z]} rotation={[0, f.yaw, 0]}>
          <mesh position={[0, f.r * 0.62, 0.002]} scale={[1.18, 0.6, 1.35]} material={PADM}><sphereGeometry args={[f.r, 12, 8]} /></mesh>
          <mesh scale={[1, 0.9, 1]} material={SEAM}><sphereGeometry args={[f.r * 1.03, 12, 8]} /></mesh>
          <group ref={el => { if (el) j1.current[i] = el }}>
            <Phalanx len={PH[0] * f.k} r={f.r} />
            <group position={[0, 0, -PH[0] * f.k]} ref={el => { if (el) j2.current[i] = el }}>
              <mesh scale={[1, 0.9, 1]} material={SEAM}><sphereGeometry args={[f.r * 0.99, 12, 8]} /></mesh>
              <Phalanx len={PH[1] * f.k} r={f.r * 0.95} />
              <group position={[0, 0, -PH[1] * f.k]} ref={el => { if (el) j3.current[i] = el }}>
                <mesh scale={[1, 0.9, 1]} material={SEAM}><sphereGeometry args={[f.r * 0.93, 12, 8]} /></mesh>
                <Phalanx len={PH[2] * f.k} r={f.r * 0.9} tip />
              </group>
            </group>
          </group>
        </group>
      ))}
      {/* polegar do lado de dentro (voltado para a outra mao): duas falanges que fecham sobre os dedos */}
      <group position={[-0.043, -0.008, 0.02]} rotation={[0.1, 0.8, 0.35]}>
        <group ref={th1}>
          <mesh scale={[1, 0.9, 1]} material={SEAM}><sphereGeometry args={[0.0128, 12, 8]} /></mesh>
          <Phalanx len={0.03} r={0.0122} />
          <group position={[0, 0, -0.03]} ref={th2}>
            <mesh scale={[1, 0.9, 1]} material={SEAM}><sphereGeometry args={[0.0118, 12, 8]} /></mesh>
            <Phalanx len={0.026} r={0.0114} tip />
          </group>
        </group>
      </group>
    </group>
    </>
  )
}

/** Maos em primeira pessoa: acompanham a camera. */
export function Hands() {
  const rig = useRef<THREE.Group>(null!)
  const wire = useRef<THREE.Mesh>(null!)
  const plt = useRef<THREE.Group>(null!), pjm = useRef<THREE.Group>(null!), knob = useRef<THREE.Group>(null!), trg = useRef<THREE.Group>(null!), btn = useRef<THREE.Group>(null!)
  const { camera } = useThree()
  useFrame(() => {
    rig.current.visible = !RS.fora && !RS.view && !BL.view && !A.view && !TW.view && !LD.view && LD.desc < 0 && !RB.ext && M.tpK < 0.5 && ZOOM.z < 1.15      // com zoom as maos saem da frente
    rig.current.position.copy(camera.position); rig.current.quaternion.copy(camera.quaternion)
    const w = wire.current
    w.visible = M.gesture === 'pull'
    if (w.visible) w.position.set(0, -0.3 + M.pullK * 0.13, -1.52)
    // lanca-retinida em punho: recua no disparo; o projetil some do tubo ate recarregar
    plt.current.visible = TW.plt
    if (TW.plt) { plt.current.position.set(DEV.p[0], DEV.p[1], DEV.p[2] + TW.trig * 0.07); plt.current.rotation.set(DEV.r[0] + TW.trig * 0.1, DEV.r[1], DEV.r[2]); pjm.current.visible = TW.loaded && !TW.pj.on; knob.current.rotation.x = -TW.pvA * 2.2; trg.current.rotation.x = -0.3 + TW.trig * 0.3; btn.current.position.z = -0.317 + (TW.safe ? 0.012 : 0) }
  })
  return (
    <group ref={rig}>
      <Hand side={1} /><Hand side={-1} />
      <mesh ref={wire} rotation={[Math.PI / 2 - 0.08, 0, 0]}><cylinderGeometry args={[0.004, 0.004, 2.2, 6]} /><meshStandardMaterial color="#8f969c" /></mesh>
      {/* lanca-retinida Restech PLT em punho (frente = -z): ampola azul, corpo e tubo vermelhos, projetil PL T 150 branco
          de ponta de borracha, punho superior com o botao preto na frente e o gatilho atras, valvula preta no lado esquerdo */}
      <group ref={plt} visible={false}>
        {/* ampola azul, com o fundo arredondado e o gargalo atras */}
        <Cyl r={0.05} h={0.4} p={[0, 0, 0.13]} rot={[Math.PI / 2, 0, 0]} c="#1e6fd8" seg={18} rough={0.35} />
        <mesh position={[0, 0, 0.33]} scale={[1, 1, 0.7]}><sphereGeometry args={[0.05, 16, 10]} /><meshStandardMaterial color="#1e6fd8" roughness={0.35} /></mesh>
        <Cyl r={0.026} h={0.05} p={[0, 0, 0.385]} rot={[Math.PI / 2, 0, 0]} c="#1e6fd8" seg={12} rough={0.35} />
        {/* corpo vermelho, com o furo lateral, e a transicao para o tubo */}
        <Cyl r={0.048} h={0.2} p={[0, 0, -0.17]} rot={[Math.PI / 2, 0, 0]} c="#d0402a" seg={18} rough={0.4} />
        <Cyl r={0.05} h={0.03} p={[0, 0, -0.262]} rot={[Math.PI / 2, 0, 0]} c="#b9382a" seg={18} rough={0.4} />
        <Cyl r={0.008} h={0.004} p={[-0.047, 0.005, -0.12]} rot={[0, 0, Math.PI / 2]} c="#2a1512" seg={8} />
        {/* tubo de lancamento: colar roscado mais grosso na base */}
        <Cyl r={0.031} h={0.11} p={[0, 0, -0.33]} rot={[Math.PI / 2, 0, 0]} c="#c8321e" seg={14} rough={0.45} />
        <Cyl r={0.025} h={0.4} p={[0, 0, -0.585]} rot={[Math.PI / 2, 0, 0]} c="#c8321e" seg={14} rough={0.45} />
        {/* projetil PL T 150: haste branca dentro do tubo, corpo branco mais grosso e ponta de borracha preta */}
        <group ref={pjm}>
          <Cyl r={0.021} h={0.05} p={[0, 0, -0.805]} rot={[Math.PI / 2, 0, 0]} c="#f6f6f2" seg={12} />
          <Cyl r={0.03} h={0.17} p={[0, 0, -0.91]} rot={[Math.PI / 2, 0, 0]} c="#f6f6f2" seg={14} />
          <mesh position={[0, 0, -1.03]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.031, 0.07, 14]} /><meshStandardMaterial color="#15181c" roughness={0.9} /></mesh>
          <Cyl r={0.005} h={0.12} p={[0.02, -0.05, -0.8]} c="#ff7a1a" seg={5} />
        </group>
        {/* punho superior vermelho, com a ponta preta (botao) na frente; cinta de fixacao prateada na frente do corpo;
            chapa vermelha furada e gatilho prateado atras */}
        <Cyl r={0.014} h={0.47} p={[0, 0.1, -0.165]} rot={[Math.PI / 2, 0, 0]} c="#d0402a" seg={10} rough={0.4} />
        <Box s={[0.012, 0.12, 0.028]} p={[0, 0.05, -0.3]} c="#c9cdd1" /><Cyl r={0.052} h={0.022} p={[0, 0, -0.3]} rot={[Math.PI / 2, 0, 0]} c="#c9cdd1" seg={18} />
        <Box s={[0.008, 0.07, 0.022]} p={[0, 0.072, -0.1]} c="#c8321e" />
        <group ref={btn} position={[0, 0.1, -0.317]}><Cyl r={0.012} h={0.035} p={[0, 0, -0.1]} rot={[Math.PI / 2, 0, 0]} c="#15181c" seg={10} /></group>
        <group ref={trg} position={[0, 0.084, -0.09]}><Box s={[0.03, 0.007, 0.15]} p={[0, 0, 0.075]} c="#dfe2e4" /></group>
        {/* valvula preta: botao estrelado na lateral esquerda, na juncao da ampola com o corpo */}
        <group ref={knob} position={[-0.058, 0.0, -0.06]}><Cyl r={0.022} h={0.024} p={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} c="#15181c" seg={7} /><Cyl r={0.007} h={0.03} p={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} c="#c9cdd1" seg={8} /></group>
      </group>
    </group>
  )
}
