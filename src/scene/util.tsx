import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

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

/** Guarda-corpo amarelo entre dois pontos [x, z], com o pe na altura y. */
const RAILCHECK = typeof location !== 'undefined' && location.search.includes('railcheck')
export function RailSeg({ a, b, y, h = 1.1, c = '#f2c20a' }: { a: [number, number]; b: [number, number]; y: number; h?: number; c?: string }) {
  // auxilio de teste (?railcheck): registra cada trecho de guarda-corpo em coordenadas do simulador
  const reg = useRef<THREE.Group>(null)
  useEffect(() => { if (!RAILCHECK || !reg.current) return; const g = reg.current; g.updateWorldMatrix(true, false)
    const A = g.localToWorld(new THREE.Vector3(a[0], y, a[1])), B = g.localToWorld(new THREE.Vector3(b[0], y, b[1]))
    ;((window as unknown as { __rails?: number[][] }).__rails ??= []).push([A.x, A.y, -A.z, B.x, -B.z]) }, [])
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz), n = Math.max(1, Math.round(len / 1.5))
  const ang = -Math.atan2(dz, dx)
  const posts = []
  for (let i = 0; i <= n; i++) posts.push(<Cyl key={i} r={0.03} h={h} p={[a[0] + (dx * i) / n, y + h / 2, a[1] + (dz * i) / n]} c={c} seg={8} />)
  return (
    <group ref={reg}>
      {posts}
      {[h, h * 0.55].map(t => (
        <mesh key={t} position={[(a[0] + b[0]) / 2, y + t, (a[1] + b[1]) / 2]} rotation={[0, ang, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, len, 8]} /><meshStandardMaterial color={c} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

/** Junta em uma unica malha, com cor por vertice, todas as pecas fixas desenhadas dentro dele.
 *  Cada caixa ou cilindro solto e uma chamada de desenho; com milhares deles o quadro fica pesado.
 *  A juncao e feita depois dos primeiros quadros, quando as pecas ja estao na posicao final.
 *  Ficam de fora: pecas que se movem (grupos com userData.dyn), malhas instanciadas e materiais com
 *  textura, transparencia, brilho proprio ou duas faces. */
export function Static({ children }: { children: React.ReactNode }) {
  const src = useRef<THREE.Group>(null!), out = useRef<THREE.Mesh>(null!)
  const n = useRef(0)
  useFrame(() => {
    if (n.current < 0 || ++n.current < 4) return
    n.current = -1
    const root = src.current
    root.updateWorldMatrix(true, true)
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), mx = new THREE.Matrix4()
    const geos: THREE.BufferGeometry[] = [], done: THREE.Mesh[] = []
    root.traverse(o => {
      const m = o as THREE.Mesh
      if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || !m.visible) return
      for (let a: THREE.Object3D | null = m; a && a !== root; a = a.parent) if (a.userData.dyn || !a.visible) return
      const mat = m.material as THREE.MeshStandardMaterial
      if (Array.isArray(mat) || !mat.isMeshStandardMaterial || mat.map || mat.transparent || mat.side !== THREE.FrontSide || mat.emissive.getHex() !== 0) return
      const base = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      mx.multiplyMatrices(inv, m.matrixWorld); base.applyMatrix4(mx)
      const pos = base.attributes.position.array as Float32Array, nor = base.attributes.normal.array as Float32Array, cnt = pos.length / 3
      if (mx.determinant() < 0) for (let i = 0; i < cnt; i += 3) for (const arr of [pos, nor]) for (let k = 0; k < 3; k++) { const a = (i + 1) * 3 + k, b = (i + 2) * 3 + k, t = arr[a]; arr[a] = arr[b]; arr[b] = t }   // espelho: inverte o sentido das faces
      const col = new Float32Array(cnt * 3), vc = mat.vertexColors ? (base.attributes.color?.array as Float32Array | undefined) : undefined, c = mat.color
      for (let i = 0; i < cnt; i++) { col[i * 3] = c.r * (vc ? vc[i * 3] : 1); col[i * 3 + 1] = c.g * (vc ? vc[i * 3 + 1] : 1); col[i * 3 + 2] = c.b * (vc ? vc[i * 3 + 2] : 1) }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3))
      geos.push(g); done.push(m)
    })
    if (!geos.length) return
    out.current.geometry.dispose(); out.current.geometry = mergeGeometries(geos)
    geos.forEach(g => g.dispose()); done.forEach(m => { m.visible = false })
  })
  return (
    <group>
      <group ref={src}>{children}</group>
      <mesh ref={out} frustumCulled={false}><bufferGeometry /><meshStandardMaterial vertexColors roughness={0.82} /></mesh>
    </group>
  )
}
