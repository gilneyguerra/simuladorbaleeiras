import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const UP = new THREE.Vector3(0, 1, 0)
const va = new THREE.Vector3(), vb = new THREE.Vector3(), vd = new THREE.Vector3()

/** Cabo reto entre dois pontos que mudam a cada quadro (coordenadas do pai). */
export function Rope({ a, b, r = 0.012, color = '#2b2f33', show }: {
  a: (v: THREE.Vector3) => void; b: (v: THREE.Vector3) => void; r?: number; color?: string; show?: () => boolean
}) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const m = ref.current
    m.visible = show ? show() : true
    if (!m.visible) return
    a(va); b(vb); vd.subVectors(vb, va)
    const len = vd.length() || 1e-4
    m.position.copy(va).addScaledVector(vd, 0.5)
    m.quaternion.setFromUnitVectors(UP, vd.divideScalar(len))
    m.scale.set(1, len, 1)
  })
  return (
    <mesh ref={ref}>
      <cylinderGeometry args={[r, r, 1, 6]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

export function Box({ s, p, c, r, rough = 0.75, metal = 0 }: {
  s: [number, number, number]; p: [number, number, number]; c: string; r?: [number, number, number]; rough?: number; metal?: number
}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={rough} metalness={metal} />
    </mesh>
  )
}

export function Cyl({ r, h, p, c, rot, seg = 16, rough = 0.7 }: {
  r: number; h: number; p: [number, number, number]; c: string; rot?: [number, number, number]; seg?: number; rough?: number
}) {
  return (
    <mesh position={p} rotation={rot} castShadow>
      <cylinderGeometry args={[r, r, h, seg]} />
      <meshStandardMaterial color={c} roughness={rough} />
    </mesh>
  )
}
