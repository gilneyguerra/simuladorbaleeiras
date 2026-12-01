import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { M } from '../sim/state'

interface HP { p: [number, number, number]; r: [number, number, number]; curl: number; index?: boolean }
const IDLE = (s: number): HP => ({ p: [s * 0.25, -0.25, -0.5], r: [0.35, s * -0.2, 0], curl: 0.3 })
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const cl = (x: number) => Math.min(1, Math.max(0, x))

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
    case 'pull': return { p: [s * 0.04, -0.2 - (s > 0 ? 0 : 0.05), -0.52 + (s > 0 ? 0 : 0.12) + k * 0.16], r: [0.35, 0, s * -1.35], curl: 1 }
    case 'handle': return { p: [s * 0.045, 0.1 + (s > 0 ? 0 : 0.07) - k * 0.2, -0.46], r: [1.25, 0, s * -0.4], curl: 1 }
    default: return { ...IDLE(s), p: [s * 0.25, -0.25 + 0.006 * Math.sin(t * 1.6 + s), -0.5] }
  }
}

const GLOVE = '#4a5040', PAD = '#b9c832'

function Hand({ side }: { side: 1 | -1 }) {
  const g = useRef<THREE.Group>(null!)
  const fingers = useRef<THREE.Group[]>([])
  const tips = useRef<THREE.Group[]>([])
  const cur = useRef<HP>(IDLE(side))
  useFrame((_, dt) => {
    const tg = target(side, M.time - M.gestureT0), c = cur.current, a = Math.min(1, dt * 9)
    for (let i = 0; i < 3; i++) { c.p[i] = mix(c.p[i], tg.p[i], a); c.r[i] = mix(c.r[i], tg.r[i], a) }
    c.curl = mix(c.curl, tg.curl, a)
    g.current.position.set(c.p[0], c.p[1], c.p[2]); g.current.rotation.set(c.r[0], c.r[1], c.r[2])
    fingers.current.forEach((f, i) => { const cu = tg.index && i === 0 ? 0.05 : c.curl; f.rotation.x = -cu * 1.25; tips.current[i].rotation.x = -cu * 1.35 })
  })
  return (
    <group ref={g} scale={[side, 1, 1]}>
      {/* manga do macacao com faixa refletiva, punho e luva */}
      <mesh position={[0, -0.005, 0.27]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.046, 0.06, 0.4, 14]} /><meshStandardMaterial color="#e2541c" roughness={0.9} /></mesh>
      <mesh position={[0, -0.005, 0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.052, 0.054, 0.05, 14]} /><meshStandardMaterial color="#d9dcdc" roughness={0.35} metalness={0.3} /></mesh>
      <mesh position={[0, -0.003, 0.085]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.045, 0.06, 12]} /><meshStandardMaterial color="#15171a" roughness={0.9} /></mesh>
      <mesh position={[0, 0, 0]}><boxGeometry args={[0.092, 0.036, 0.11]} /><meshStandardMaterial color={GLOVE} roughness={0.85} /></mesh>
      <mesh position={[0, 0.02, 0.005]}><boxGeometry args={[0.07, 0.012, 0.075]} /><meshStandardMaterial color={PAD} roughness={0.7} /></mesh>
      {[0, 1, 2, 3].map(i => (
        <group key={i} position={[-0.034 + i * 0.0228, 0, -0.055]} ref={el => { if (el) fingers.current[i] = el }}>
          <mesh position={[0, 0, -0.022]}><boxGeometry args={[0.02, 0.024, 0.046]} /><meshStandardMaterial color={GLOVE} roughness={0.85} /></mesh>
          <mesh position={[0, 0.014, -0.022]}><boxGeometry args={[0.016, 0.008, 0.034]} /><meshStandardMaterial color={PAD} roughness={0.7} /></mesh>
          <group position={[0, 0, -0.046]} ref={el => { if (el) tips.current[i] = el }}>
            <mesh position={[0, 0, -0.02]}><boxGeometry args={[0.019, 0.022, 0.04]} /><meshStandardMaterial color={GLOVE} roughness={0.85} /></mesh>
          </group>
        </group>
      ))}
      {/* polegar do lado de dentro (voltado para a outra mao) */}
      <group position={[-0.052, -0.006, 0.015]} rotation={[0, 0.7, 0]}>
        <mesh position={[0, 0, -0.028]}><boxGeometry args={[0.022, 0.024, 0.06]} /><meshStandardMaterial color={GLOVE} roughness={0.85} /></mesh>
      </group>
    </group>
  )
}

/** Maos em primeira pessoa: acompanham a camera. */
export function Hands() {
  const rig = useRef<THREE.Group>(null!)
  const wire = useRef<THREE.Mesh>(null!)
  const { camera } = useThree()
  useFrame(() => {
    rig.current.position.copy(camera.position); rig.current.quaternion.copy(camera.quaternion)
    const w = wire.current
    w.visible = M.gesture === 'pull'
    if (w.visible) w.position.set(0, -0.3, -1.52 + M.pullK * 0.16)
  })
  return (
    <group ref={rig}>
      <Hand side={1} /><Hand side={-1} />
      <mesh ref={wire} rotation={[Math.PI / 2 - 0.08, 0, 0]}><cylinderGeometry args={[0.004, 0.004, 2.2, 6]} /><meshStandardMaterial color="#8f969c" /></mesh>
    </group>
  )
}
