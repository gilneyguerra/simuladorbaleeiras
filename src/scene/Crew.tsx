import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { M } from '../sim/state'
import { operarioJunta, operarioMonta, operarioSenta } from './operario'

// Cores do EPI: iguais as das maos em primeira pessoa (Hands.tsx)
const C = {
  macacao: '#e2541c', macacao2: '#cf4a17', faixa: '#d9dcdc', luva: '#4a5040', palma: '#b9c832',
  capacete: '#f1efe8', aba: '#dedbd2', bota: '#1b1d20', cinto: '#16181b', fivela: '#b8bdc2', botao: '#c41e1e',
}

type Part = THREE.BufferGeometry
function colorize(g: THREE.BufferGeometry, color: string) {
  const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  g.deleteAttribute('uv')
  return g
}
/** Caixa com tamanho, posicao, rotacao (x, y, z) e cor. */
function box(s: [number, number, number], p: [number, number, number], color: string, r: [number, number, number] = [0, 0, 0]): Part {
  const g = new THREE.BoxGeometry(...s).toNonIndexed()
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(1, 1, 1)))
  return colorize(g, color)
}
function ball(rad: number, p: [number, number, number], color: string, scale: [number, number, number] = [1, 1, 1], half = false): Part {
  const g = new THREE.SphereGeometry(rad, 14, half ? 6 : 10, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI).toNonIndexed()
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(...scale)))
  return colorize(g, color)
}
function disc(rad: number, h: number, p: [number, number, number], color: string): Part {
  const g = new THREE.CylinderGeometry(rad, rad, h, 18).toNonIndexed(); g.translate(...p)
  return colorize(g, color)
}

/** Elipsoide liso: raios (rx, ry, rz) em torno de p. */
function ell(r: [number, number, number], p: [number, number, number], color: string, rot: [number, number, number] = [0, 0, 0]): Part {
  // poucos segmentos: sao 44 tripulantes, e o sombreamento suave disfarca as facetas
  const g = new THREE.SphereGeometry(1, Math.max(r[0], r[1], r[2]) > 0.06 ? 14 : 8, Math.max(r[0], r[1], r[2]) > 0.06 ? 10 : 6).toNonIndexed()
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...r)))
  return colorize(g, color)
}
/** Membro arredondado (capsula) de a ate b, com raio r; sq achata a secao (x, z) antes de orientar. */
function limb(a: [number, number, number], b: [number, number, number], r: number, color: string, sq: [number, number] = [1, 1]): Part {
  const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), len = d.length()
  const g = new THREE.CapsuleGeometry(r, len, r > 0.03 ? 4 : 2, r > 0.03 ? 10 : 6).toNonIndexed()
  g.scale(sq[0], 1, sq[1])
  g.applyMatrix4(new THREE.Matrix4().compose(va.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)))
  return colorize(g, color)
}
/** Anel (faixa refletiva) em torno de um membro vertical ou do tronco. */
function ring(r: number, h: number, p: [number, number, number], color: string, sq: [number, number] = [1, 1]): Part {
  const g = new THREE.CylinderGeometry(r, r, h, 12, 1, true).toNonIndexed(); g.scale(sq[0], 1, sq[1]); g.translate(...p)
  return colorize(g, color)
}

const UP = new THREE.Vector3(0, 1, 0)
type V = [number, number, number]
/** Tira de cadarco entre dois pontos. */
function strap(a: V, b: V, color = '#ffffff', w = 0.045, th = 0.01): Part {
  const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), len = d.length()
  const g = new THREE.BoxGeometry(w, len, th).toNonIndexed()
  g.applyMatrix4(new THREE.Matrix4().compose(va.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1)))
  return colorize(g, color)
}

// Cinto conforme a foto de referencia enviada por Gilney: cadarco de uma cor por assento (azul e
// laranja alternados), preso em dois ganchos altos no costado e em dois pontos junto ao assento.
// As tiras sao brancas na geometria e recebem a cor por instancia.
const AL: V = [-0.19, 0.62, -0.125], AR: V = [0.19, 0.62, -0.125]      // ganchos altos
const HL: V = [-0.21, 0.03, -0.12], HR: V = [0.21, 0.03, -0.12]        // fixacoes junto ao assento
const FIV: V = [0, 0.2, 0.126]                                         // fecho, na frente do tronco

/** Cinto guardado: recolhido e amarrado em no, pendurado nos ganchos altos. */
function beltStowed(): Part[] {
  const K: V = [0, 0.47, -0.1]
  return [
    strap(AL, K), strap(AR, K), box([0.075, 0.07, 0.045], K, '#ffffff'),
    strap(K, [-0.075, 0.035, -0.1]), strap(K, [0.075, 0.035, -0.1]),
    strap([-0.02, 0.44, -0.085], [-0.15, 0.06, -0.09]), strap([0.02, 0.44, -0.085], [0.15, 0.06, -0.09]),
    strap([-0.075, 0.035, -0.1], HL), strap([0.075, 0.035, -0.1], HR),
  ]
}
/** Cinto em uso: tiras sobre os ombros e pelos quadris, fechadas na frente do tronco. */
function beltWorn(): Part[] {
  return [
    strap(AL, [-0.115, 0.612, -0.03]), strap([-0.115, 0.612, -0.03], [-0.112, 0.572, 0.088]), strap([-0.112, 0.572, 0.088], [-0.06, 0.4, 0.122]), strap([-0.06, 0.4, 0.122], FIV),
    strap(AR, [0.115, 0.612, -0.03]), strap([0.115, 0.612, -0.03], [0.112, 0.572, 0.088]), strap([0.112, 0.572, 0.088], [0.06, 0.4, 0.122]), strap([0.06, 0.4, 0.122], FIV),
    strap(HL, [-0.2, 0.13, 0.05]), strap([-0.2, 0.13, 0.05], [-0.11, 0.17, 0.118]), strap([-0.11, 0.17, 0.118], FIV),
    strap(HR, [0.2, 0.13, 0.05]), strap([0.2, 0.13, 0.05], [0.11, 0.17, 0.118]), strap([0.11, 0.17, 0.118], FIV),
  ]
}
/** Ferragens fixas de cada assento e a marca escura do assento. */
function fittings(): Part[] {
  const g = new THREE.CylinderGeometry(0.115, 0.115, 0.004, 20).toNonIndexed(); g.scale(1, 1, 0.62); g.translate(0, 0.003, 0.03)
  return [
    ...[AL, AR].map(p => box([0.03, 0.05, 0.03], [p[0], p[1] + 0.02, p[2] - 0.005], C.fivela)),
    ...[HL, HR].map(p => box([0.035, 0.03, 0.03], [p[0], p[1] - 0.015, p[2]], C.fivela)),
    colorize(g, '#22252b'),
  ]
}

/** Assentos: [x, y, z, rotacao] no referencial da baleeira. */
export function seatList(): [number, number, number, number][] {
  const out: [number, number, number, number][] = []
  for (let i = 0; i < 12; i++) { const x = -2.42 + i * 0.52; out.push([x, 0.99, -0.99, 0], [x, 0.99, 0.99, Math.PI]) }
  for (let i = 0; i < 10; i++) { const x = -2.16 + i * 0.52; out.push([x, 0.99, -0.16, Math.PI], [x, 0.99, 0.16, 0]) }
  return out
}

const AZUL = new THREE.Color('#1c5fd6'), LARANJA = new THREE.Color('#f2622a')
const merged = (parts: Part[]) => { const g = mergeGeometries(parts)!; g.computeVertexNormals(); return g }

export function Crew({ empty }: { empty?: boolean } = {}) {
  const seats = useMemo(seatList, [])
  // tripulante: o operador do Laguna Twin, sentado, com as malhas juntas por material (uma instancia por assento).
  // A baleeira e desenhada espelhada em z; a geometria e espelhada em x para o boneco sair direito (cracha legivel).
  const ops = useMemo(() => [false, true].flatMap(fem => { const o = new THREE.Group(); operarioMonta(o, fem, true); operarioSenta(o); return (operarioJunta(o) as [THREE.BufferGeometry, THREE.Material][]).map(([g, m]) => { g.scale(-1, 1, 1); return [g, m, fem] as const }) }), [])
  const gStowed = useMemo(() => merged(beltStowed()), [])
  const gWorn = useMemo(() => merged(beltWorn()), [])
  const gFit = useMemo(() => merged(fittings()), [])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }), [])
  const refs = useRef<(THREE.InstancedMesh | null)[]>([])
  const stowed = useRef<THREE.InstancedMesh>(null!), worn = useRef<THREE.InstancedMesh>(null!), fit = useRef<THREE.InstancedMesh>(null!)
  const grp = useRef<THREE.Group>(null!)

  useLayoutEffect(() => {
    const d = new THREE.Object3D()
    const put = (m: THREE.InstancedMesh, list: [number, number, number, number][], tint = false) => {
      list.forEach(([x, y, z, ry], i) => {
        d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix)
        // cores alternadas ao longo de cada fileira (a lista traz 2 fileiras intercaladas)
        if (tint) m.setColorAt(i, Math.floor(i / 2) % 2 ? LARANJA : AZUL)
      })
      m.count = list.length; m.instanceMatrix.needsUpdate = true
      if (m.instanceColor) m.instanceColor.needsUpdate = true
    }
    refs.current.forEach((m, k) => { if (m) put(m, seats.filter((_, i) => (i % 3 === 1) === ops[k][2])) })      // um em cada tres assentos e de uma mulher
    put(stowed.current, seats, true); put(worn.current, seats, true); put(fit.current, seats)
  }, [seats, ops])

  useFrame(() => { const c = M.crew && !empty; grp.current.visible = c; worn.current.visible = c; stowed.current.visible = !c })

  return (
    <group>
      <group ref={grp}>
        {ops.map(([g, m], k) => <instancedMesh key={k} ref={el => { refs.current[k] = el }} args={[g, m, seats.length]} frustumCulled={false} />)}
      </group>
      <instancedMesh ref={worn} args={[gWorn, mat, seats.length]} frustumCulled={false} />
      <instancedMesh ref={stowed} args={[gStowed, mat, seats.length]} frustumCulled={false} />
      <instancedMesh ref={fit} args={[gFit, mat, seats.length]} frustumCulled={false} />
    </group>
  )
}
