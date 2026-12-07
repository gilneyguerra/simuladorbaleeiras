import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Box, Cyl, RailSeg } from './util'
import { Lane } from './Route'
import { A } from '../sim/anchor'
import { BEAM, BOW, BOW_LEN, DECK_B, XFB, bowHalf } from '../sim/nav'
import { CHAIN, SEABED, ferro } from '../sim/anchor'
import { M } from '../sim/state'
import { HawseWash, Tow } from './Tow'
import { WATER_Y } from '../sim/dims'

// Castelo de proa (nivel do Deck B) com o guincho de ancora, o mordente, a amarra e a caixa das botoeiras.
// Posicao do guincho e do mordente: planta do castelo, OY-01 p. 7 (navio irmao, casco 1907). Formas: gravacoes
// do tour 3D (dez/2026), simplificadas. Medidas PROVISORIAS. Nao modelados: estrutura tubular e conves acima do
// castelo, guinchos auxiliares em detalhe, buzinas e demais acessorios de amarracao.

const B = DECK_B, CL = -BEAM / 2
const DARK = '#3d4856', IRON = '#5a5f64', RUST = '#6e3d27', YEL = '#f2c20a', WHITE = '#ecebe6', GREY = '#b4b7b6'
const ZC = BOW.wz + 0.05           // plano da amarra
const GY = 1.35, GR = 0.6          // altura do eixo e raio do barbotin
const PITCH = 0.444                // passo da amarra de 111 mm (4 d)

/** Casco e conves do castelo, em planta afilada ate o bico. */
function Deck() {
  const { hull, wall } = useMemo(() => {
    const n = 28, port: [number, number][] = []
    for (let i = 0; i <= n; i++) { const x = XFB + (BOW_LEN * i) / n; port.push([x, CL + bowHalf(x)]) }
    const sh = new THREE.Shape()
    sh.moveTo(XFB, 0); port.forEach(([x, z]) => sh.lineTo(x, z)); port.slice().reverse().forEach(([x, z]) => sh.lineTo(x, 2 * CL - z)); sh.closePath()
    const hull = new THREE.ExtrudeGeometry(sh, { depth: 24 + B, bevelEnabled: false }); hull.rotateX(Math.PI / 2)
    const wall: { p: [number, number, number]; len: number; ang: number }[] = []
    for (const sg of [1, -1]) for (let i = 0; i < n; i++) {
      const [x0, z0] = port[i], [x1, z1] = port[i + 1], za = sg > 0 ? z0 : 2 * CL - z0, zb = sg > 0 ? z1 : 2 * CL - z1
      wall.push({ p: [(x0 + x1) / 2, B + 0.6, (za + zb) / 2], len: Math.hypot(x1 - x0, zb - za) + 0.04, ang: -Math.atan2(zb - za, x1 - x0) })
    }
    return { hull, wall }
  }, [])
  return (
    <group>
      <mesh geometry={hull} position={[0, B, 0]}><meshStandardMaterial color="#c6c8c6" roughness={0.9} /></mesh>
      {wall.map((w, i) => (
        <group key={i} position={w.p} rotation={[0, w.ang, 0]}>
          <mesh><boxGeometry args={[w.len, 1.2, 0.07]} /><meshStandardMaterial color={GREY} roughness={0.8} /></mesh>
          <mesh position={[0, 0.62, 0]}><boxGeometry args={[w.len, 0.06, 0.16]} /><meshStandardMaterial color={GREY} roughness={0.8} /></mesh>
        </group>
      ))}
    </group>
  )
}

const CR = new THREE.Color(RUST), CY = new THREE.Color('#ffd400')
/** Elos pintados que marcam cada quartel: os dois elos a cada 27,5 m, contados a partir do ferro. */
const mark = (dist: number) => dist > 10 && dist % CHAIN.shot < PITCH * 2

/** Pontos da amarra: do escovem, pelo mordente, por cima do barbotin e para baixo, no tubo do paiol. */
function chainPath() {
  const pts: THREE.Vector3[] = []
  const add = (x: number, y: number) => pts.push(new THREE.Vector3(x, B + y, ZC))
  add(BOW.hawseX + 1.1, -1.9); add(BOW.hawseX + 0.25, -0.35); add(BOW.hawseX - 0.35, 0.3); add(BOW.stopX, 0.72)
  for (let a = 55; a <= 180; a += 12.5) add(BOW.wx + GR * Math.cos((a * Math.PI) / 180), GY + GR * Math.sin((a * Math.PI) / 180))
  add(BOW.wx - GR, 0.4); add(BOW.wx - GR, -1.2)
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.12)
}

function Chain() {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const { curve, len, n } = useMemo(() => { const curve = chainPath(), len = curve.getLength(); return { curve, len, n: Math.floor(len / PITCH) } }, [])
  const geo = useMemo(() => { const g = new THREE.TorusGeometry(0.145, 0.055, 8, 14); g.scale(1.75, 1, 1); return g }, [])
  const o = useMemo(() => new THREE.Object3D(), []), p = useMemo(() => new THREE.Vector3(), []), t = useMemo(() => new THREE.Vector3(), [])
  const last = useRef(-1)
  useFrame(() => {
    if (last.current === A.out) return
    last.current = A.out
    const off = PITCH - (A.out % PITCH), k0 = Math.floor(A.out / PITCH)
    const col = ref.current      // pagar leva os elos para o escovem (inicio da curva)
    for (let i = 0; i < n; i++) {
      const u = Math.min(1, (off + i * PITCH) / len)
      curve.getPointAt(u, p); curve.getTangentAt(u, t)
      o.position.copy(p); o.quaternion.setFromUnitVectors(o.up.set(1, 0, 0), t); o.rotateX(((i + k0) % 2) * Math.PI / 2)
      o.updateMatrix(); ref.current.setMatrixAt(i, o.matrix)
      col.setColorAt(i, mark(A.out + 0.3 + off + i * PITCH) ? CY : CR)
    }
    ref.current.instanceMatrix.needsUpdate = true; if (col.instanceColor) col.instanceColor.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geo, undefined, n]} frustumCulled={false}><meshStandardMaterial roughness={0.95} /></instancedMesh>
}

/** Volante da valvula verde de lavagem do escovem: abre no sentido anti-horario e fecha no horario (visto de cima). */
function WashWheel() {
  const g = useRef<THREE.Group>(null!), k = useRef(0)
  useFrame((_, dt) => { const t = A.wash ? 1 : 0; k.current += Math.sign(t - k.current) * Math.min(Math.abs(t - k.current), dt * 1.2); g.current.rotation.y = -k.current * Math.PI * 3 })
  return (
    <group ref={g} userData={{ dyn: true }} position={[BOW.wash[0], B + 0.56, BOW.wash[1]]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.13, 0.02, 8, 18]} /><meshStandardMaterial color="#2e9b4f" /></mesh>
      <Box s={[0.26, 0.018, 0.026]} p={[0, 0, 0]} c="#2e9b4f" /><Box s={[0.026, 0.018, 0.26]} p={[0, 0, 0]} c="#2e9b4f" />
      <mesh position={[0.13, 0.02, 0]}><sphereGeometry args={[0.022, 8, 6]} /><meshStandardMaterial color="#f2c20a" /></mesh>
    </group>
  )
}

function Windlass() {
  const gypsy = useRef<THREE.Group>(null!), wheel = useRef<THREE.Group>(null!), lever = useRef<THREE.Group>(null!)
  const lv = useRef(0)
  useFrame((_, dt) => {
    gypsy.current.rotation.z = A.out / GR
    // Padrao de todo o simulador (Gilney, 07/12/2026): volante no sentido anti-horario abre ou libera; horario fecha ou atua.
    // A cena e espelhada em z, entao giro local positivo aparece horario visto de cima: atuar o freio (brake subindo) = horario.
    wheel.current.rotation.y = A.brake * Math.PI * 6            // tres voltas do aberto ao atuado (PROVISORIO)
    lv.current += (A.lever - lv.current) * Math.min(1, dt * 10)
    lever.current.rotation.z = -lv.current * 0.55
  })
  const [wxl, wzl] = [BOW.wheel[0] - BOW.wx, BOW.wheel[1] - BOW.wz], [lxl, lzl] = [BOW.lever[0] - BOW.wx, BOW.lever[1] - BOW.wz]
  return (
    <group position={[BOW.wx, B, BOW.wz]}>
      <Box s={[3.0, 0.22, 2.7]} p={[0, 0.11, -0.3]} c={DARK} />
      {[0.42, -0.34].map(z => (
        <group key={z}>
          <Box s={[1.9, 0.5, 0.1]} p={[0, 0.45, z]} c={DARK} />
          <Box s={[1.5, 0.1, 0.1]} p={[0.45, 0.95, z]} r={[0, 0, -0.75]} c={DARK} /><Box s={[1.5, 0.1, 0.1]} p={[-0.45, 0.95, z]} r={[0, 0, 0.75]} c={DARK} />
          <Cyl r={0.2} h={0.14} p={[0, GY, z]} rot={[Math.PI / 2, 0, 0]} c={DARK} />
        </group>
      ))}
      <Cyl r={0.11} h={3.0} p={[0, GY, -0.45]} rot={[Math.PI / 2, 0, 0]} c={IRON} />
      {/* barbotin (coroa da amarra): gira com a amarra */}
      <group ref={gypsy} userData={{ dyn: true }} position={[0, GY, 0.05]}>
        <Cyl r={GR - 0.12} h={0.5} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c={IRON} seg={20} />
        {[-0.21, 0.21].map(z => <Cyl key={z} r={GR + 0.1} h={0.07} p={[0, 0, z]} rot={[Math.PI / 2, 0, 0]} c={IRON} seg={24} />)}
        {[0, 1, 2, 3, 4].map(i => <Box key={i} s={[0.16, 0.24, 0.34]} p={[(GR - 0.06) * Math.cos((i * 2 * Math.PI) / 5), (GR - 0.06) * Math.sin((i * 2 * Math.PI) / 5), 0]} r={[0, 0, (i * 2 * Math.PI) / 5]} c="#4b5055" />)}
      </group>
      {/* tambor do freio, cinta com lonas e protecao laranja */}
      <Cyl r={0.66} h={0.2} p={[0, GY, 0.68]} rot={[Math.PI / 2, 0, 0]} c="#8a8f93" seg={28} />
      <mesh position={[0, GY, 0.68]}><torusGeometry args={[0.68, 0.035, 8, 30, Math.PI * 1.75]} /><meshStandardMaterial color="#2c3036" roughness={0.8} /></mesh>
      <mesh position={[0, GY, 0.83]} rotation={[Math.PI / 2, 0.5, 0]}><cylinderGeometry args={[0.76, 0.76, 0.05, 5, 1, false, 0, Math.PI * 1.1]} /><meshStandardMaterial color="#d9682c" roughness={0.7} side={THREE.DoubleSide} /></mesh>
      {/* volante do freio em haste vertical, ligado a cinta por tirante */}
      <Cyl r={0.04} h={1.4} p={[wxl, 0.7, wzl]} c={IRON} seg={10} />
      <Box s={[0.3, 0.3, 0.3]} p={[wxl, 0.2, wzl]} c={DARK} />
      <Box s={[Math.hypot(wxl, 0.5) + 0.2, 0.09, 0.09]} p={[wxl / 2, 0.55, (wzl + 0.68) / 2]} r={[0, Math.atan2(wzl - 0.68, -wxl), 0.25]} c={DARK} />
      <group ref={wheel} userData={{ dyn: true }} position={[wxl, 1.42, wzl]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.42, 0.026, 10, 36]} /><meshStandardMaterial color={YEL} roughness={0.5} /></mesh>
        {[0, 1, 2].map(i => <Cyl key={i} r={0.018} h={0.84} p={[0, 0, 0]} rot={[Math.PI / 2, 0, (i * Math.PI) / 3]} c={YEL} seg={8} />)}
        <Cyl r={0.05} h={0.08} p={[0, 0, 0]} c={IRON} seg={10} />
      </group>
      {/* caixa de engrenagens, motor hidraulico e bloco de valvulas com a manete */}
      <Box s={[0.9, 1.5, 0.75]} p={[0.1, 0.95, -1.05]} c="#4a4f55" />
      <Cyl r={0.27} h={0.8} p={[-0.75, 1.25, -1.05]} rot={[0, 0, Math.PI / 2]} c="#33373c" />
      <Box s={[0.5, 0.55, 0.5]} p={[lxl, 0.78, lzl + 0.35]} c="#33373c" />
      {[0.12, -0.12].map(x => <Cyl key={x} r={0.03} h={0.6} p={[lxl + x, 0.3, lzl + 0.35]} c="#c9ccd0" seg={8} />)}
      <group ref={lever} userData={{ dyn: true }} position={[lxl, 1.06, lzl + 0.1]}>
        <Cyl r={0.016} h={0.34} p={[0, 0.17, 0]} c={YEL} seg={8} />
        <mesh position={[0, 0.36, 0]}><sphereGeometry args={[0.035, 12, 8]} /><meshStandardMaterial color={YEL} roughness={0.5} /></mesh>
      </group>
      <Box s={[1.3, 0.05, 0.75]} p={[lxl, 0.03, lzl - 0.45]} c={YEL} />
      {[-0.4, 0, 0.4].map(x => <Box key={x} s={[0.16, 0.052, 0.75]} p={[lxl + x, 0.031, lzl - 0.45]} c="#22262b" />)}
    </group>
  )
}

/** Mordente: quadro com rolete, lingueta e alavanca com contrapeso (parte amarela = onde se segura). */
function Stopper() {
  const arm = useRef<THREE.Group>(null!), dog = useRef<THREE.Group>(null!)
  useFrame(() => { arm.current.rotation.z = -(1 - A.stopper) * 0.85; dog.current.rotation.z = -(1 - A.stopper) * 1.1 })
  return (
    <group position={[BOW.stopX, B, ZC]}>
      <Box s={[1.5, 0.12, 1.1]} p={[0, 0.06, 0]} c={DARK} />
      {[0.38, -0.38].map(z => (
        <group key={z}>
          <Box s={[1.3, 0.75, 0.09]} p={[0, 0.45, z]} c={DARK} />
          {[-0.45, 0, 0.45].map(x => <Box key={x} s={[0.07, 0.6, 0.2]} p={[x, 0.38, z + Math.sign(z) * 0.14]} c={DARK} />)}
        </group>
      ))}
      <Cyl r={0.22} h={0.62} p={[0.25, 0.42, 0]} rot={[Math.PI / 2, 0, 0]} c={IRON} seg={18} />
      {/* lingueta que cai sobre o elo */}
      <group ref={dog} userData={{ dyn: true }} position={[-0.5, 0.98, 0]}>
        <Box s={[0.62, 0.13, 0.3]} p={[0.3, -0.03, 0]} c="#2f3944" />
      </group>
      <Cyl r={0.045} h={1.15} p={[-0.5, 0.98, 0.1]} rot={[Math.PI / 2, 0, 0]} c={IRON} seg={10} />
      {/* alavanca: contrapeso cilindrico e pega amarela */}
      <group ref={arm} userData={{ dyn: true }} position={[-0.5, 0.98, 0.62]}>
        <Box s={[0.5, 0.1, 0.09]} p={[-0.2, 0, 0]} c={DARK} />
        <Cyl r={0.25} h={0.9} p={[-0.6, 0.12, 0]} rot={[0, 0, Math.PI / 2]} c="#7c8186" seg={22} />
        <Cyl r={0.024} h={1.15} p={[-0.75, 0.42, 0]} rot={[0, 0, Math.PI / 2]} c={YEL} seg={10} />
        <Cyl r={0.02} h={0.2} p={[-0.2, 0.3, 0]} c={YEL} seg={8} />
      </group>
    </group>
  )
}

/** Caixa metalica de porta branca, em coluna, com a botoeira do guincho. */
function ButtonBox() {
  const door = useRef<THREE.Group>(null!), lamp = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(() => { door.current.rotation.y = -A.door * 1.9; lamp.current.emissiveIntensity = A.power ? 1.6 : 0 })
  const [x, z] = BOW.box
  return (
    <group position={[x, B, z]}>
      <Box s={[0.5, 4.2, 0.28]} p={[0, 2.1, -0.32]} c={WHITE} />
      <Box s={[0.44, 0.58, 0.02]} p={[0, 1.45, -0.17]} c="#dcdbd4" />
      {[-0.21, 0.21].map(dx => <Box key={dx} s={[0.02, 0.58, 0.2]} p={[dx, 1.45, -0.08]} c="#e9e8e2" />)}
      {[1.16, 1.74].map(y => <Box key={y} s={[0.44, 0.02, 0.2]} p={[0, y, -0.08]} c="#e9e8e2" />)}
      <Box s={[0.36, 0.5, 0.01]} p={[0, 1.45, -0.15]} c="#3a3f45" />
      <Cyl r={0.032} h={0.03} p={[-0.07, 1.5, -0.135]} rot={[Math.PI / 2, 0, 0]} c="#2e9b4f" seg={14} />
      <Cyl r={0.032} h={0.03} p={[0.07, 1.5, -0.135]} rot={[Math.PI / 2, 0, 0]} c="#c0201c" seg={14} />
      <mesh position={[0, 1.62, -0.14]}><sphereGeometry args={[0.02, 10, 8]} /><meshStandardMaterial ref={lamp} color="#1f5f33" emissive="#39ff7a" emissiveIntensity={0} /></mesh>
      <group ref={door} userData={{ dyn: true }} position={[-0.22, 1.45, 0.02]}>
        <Box s={[0.44, 0.58, 0.018]} p={[0.22, 0, 0]} c="#f1f0ea" />
        <Box s={[0.02, 0.07, 0.03]} p={[0.4, 0, 0.02]} c="#8b8f93" />
      </group>
      <Cyl r={0.012} h={1.0} p={[0, 0.66, -0.16]} c="#2a2d30" seg={6} />
    </group>
  )
}

/** Posicao do ferro no costado (referencial do simulador). Estivado, fica logo abaixo da gola do escovem. */
export const AX = 26.6, AZ = CL - bowHalf(26.6) - 0.45
export const LOCKER = { x0: 14.6, x1: 20.2, z0: BOW.wz - 2.7, z1: BOW.wz + 2.7, y0: B - 7.4, y1: B - 0.9 }

/** Ancora sem cepo (tipo patente) e a amarra por fora do costado, ate o fundo: desce, toca o leito, deita,
 *  e arrastada e unha (sim/anchor.ts, ferro()). Inclui o volume de agua e o leito para os cortes submersos. */
function Anchor() {
  const g = useRef<THREE.Group>(null!), ch = useRef<THREE.InstancedMesh>(null!), dust = useRef<THREE.InstancedMesh>(null!)
  const geo = useMemo(() => { const t = new THREE.TorusGeometry(0.145, 0.055, 6, 10); t.scale(1.75, 1, 1); return t }, [])
  const o = useMemo(() => new THREE.Object3D(), []), N = 360, ND = 26, tHit = useRef(-1), ux = useMemo(() => new THREE.Vector3(1, 0, 0), []), tg = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const f = ferro(), P = f.pts
    g.current.position.set(f.ring[0], f.ring[1], AZ); g.current.rotation.z = f.rot + (f.rot ? 0 : 0.05 * Math.sin(A.out * 0.9))
    // elos ao longo da linha, contados a partir do ferro
    let seg = P.length - 1, acc = 0, i = 0
    const frac = (A.out / PITCH) % 1
    for (let d = frac * PITCH; i < N && seg > 0; i++, d += PITCH) {
      let L = Math.hypot(P[seg][0] - P[seg - 1][0], P[seg][1] - P[seg - 1][1])
      while (seg > 1 && d - acc > L) { acc += L; seg--; L = Math.hypot(P[seg][0] - P[seg - 1][0], P[seg][1] - P[seg - 1][1]) }
      if (d - acc > L) break
      const u = (d - acc) / (L || 1), x = P[seg][0] + (P[seg - 1][0] - P[seg][0]) * u, y = P[seg][1] + (P[seg - 1][1] - P[seg][1]) * u
      o.position.set(x, y, AZ); tg.set(P[seg - 1][0] - P[seg][0], P[seg - 1][1] - P[seg][1], 0).normalize(); o.quaternion.setFromUnitVectors(ux, tg); o.rotateX((i % 2) * Math.PI / 2); o.scale.setScalar(1)
      o.updateMatrix(); ch.current.setMatrixAt(i, o.matrix); ch.current.setColorAt(i, mark(d + 0.3) ? CY : CR)
    }
    for (; i < N; i++) { o.scale.setScalar(0.0001); o.updateMatrix(); ch.current.setMatrixAt(i, o.matrix) }
    ch.current.instanceMatrix.needsUpdate = true; if (ch.current.instanceColor) ch.current.instanceColor.needsUpdate = true
    // suspensao levantada do fundo: no toque e enquanto o ferro arrasta
    if (f.fase === 'tocou o fundo' && tHit.current < 0) tHit.current = M.time
    if (A.out < 1) tHit.current = -1
    const sHit = tHit.current < 0 ? 9 : M.time - tHit.current, I = Math.max(sHit < 5 ? 1 - sHit / 5 : 0, f.p > 0 && f.p < 0.9 ? 1 - Math.abs(f.p - 0.4) / 0.5 : 0)
    for (let k = 0; k < ND; k++) { const ph = (M.time * 0.35 + k / ND) % 1, a = k * 2.4
      o.position.set(f.ring[0] + 1.6 + Math.cos(a) * (0.6 + ph * 2.6), SEABED + 0.3 + ph * 2.6, AZ + Math.sin(a) * (0.6 + ph * 2.6)); o.quaternion.identity(); o.scale.setScalar(Math.max(0.0001, I * (0.5 + ph * 1.6) * (1 - ph * 0.5))); o.updateMatrix(); dust.current.setMatrixAt(k, o.matrix) }
    dust.current.instanceMatrix.needsUpdate = true
  })
  const W = { x0: AX - 70, x1: AX + 200, z0: AZ - 130, z1: AZ + 40, y0: SEABED - 0.3, y1: WATER_Y - 0.6 }
  return (
    <group>
      <instancedMesh ref={ch} args={[geo, undefined, N]} frustumCulled={false}><meshStandardMaterial roughness={0.95} /></instancedMesh>
      <group ref={g} userData={{ dyn: true }}>
        <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.07, 8, 16]} /><meshStandardMaterial color="#1b1d20" /></mesh>
        <Box s={[0.34, 2.9, 0.3]} p={[0, -1.55, 0]} c="#1b1d20" />
        <Box s={[0.9, 0.6, 2.6]} p={[0, -3.1, 0]} c="#1b1d20" />
        {[-1, 1].map(k => <group key={k} position={[0, -2.95, k * 0.95]} rotation={[0, 0, 0.5]}><Box s={[0.3, 2.0, 0.62]} p={[0, 1.0, 0]} c="#1b1d20" /><Box s={[0.24, 0.5, 0.4]} p={[0, 2.15, 0]} c="#1b1d20" /></group>)}
      </group>
      <instancedMesh ref={dust} args={[undefined, undefined, ND]} frustumCulled={false}><sphereGeometry args={[0.8, 8, 6]} /><meshBasicMaterial color="#b9a57c" transparent opacity={0.32} depthWrite={false} /></instancedMesh>
      {/* gola do escovem no costado */}
      <mesh position={[AX - 0.25, B - 1.75, AZ + 0.2]} rotation={[0.2, 0, 0.6]}><torusGeometry args={[0.55, 0.16, 8, 20]} /><meshStandardMaterial color={GREY} roughness={0.8} /></mesh>
      {/* volume de agua (visto por dentro) e leito de areia, para os cortes submersos */}
      <mesh position={[(W.x0 + W.x1) / 2, (W.y0 + W.y1) / 2, (W.z0 + W.z1) / 2]}><boxGeometry args={[W.x1 - W.x0, W.y1 - W.y0, W.z1 - W.z0]} /><meshBasicMaterial color="#1c6a7e" side={THREE.BackSide} /></mesh>
      <mesh position={[(W.x0 + W.x1) / 2, SEABED, (W.z0 + W.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W.x1 - W.x0, W.z1 - W.z0]} /><meshStandardMaterial color="#c9b98a" roughness={1} side={THREE.DoubleSide} /></mesh>
    </group>
  )
}

/** Paiol da amarra, sob o guincho: a amarra desce pela buzina e repousa em voltas; o chicote do ultimo
 *  quartel passa pela paixao (arganeu no fundo) e fica preso pela braga, com pino, junto ao teto
 *  (Arte Naval, art. 10.27). Forma e medidas PROVISORIAS; altura util de cerca de 5 m no OY-01 p. 8. */
function ChainLocker() {
  const L = LOCKER, cx = (L.x0 + L.x1) / 2, cz = (L.z0 + L.z1) / 2, w = L.x1 - L.x0, d = L.z1 - L.z0, h = L.y1 - L.y0
  const pile = useRef<THREE.InstancedMesh>(null!), rise = useRef<THREE.InstancedMesh>(null!)
  const geo = useMemo(() => { const t = new THREE.TorusGeometry(0.145, 0.055, 6, 10); t.scale(1.75, 1, 1); return t }, [])
  const NP = 420, NR = 16
  const o = useMemo(() => new THREE.Object3D(), [])
  const last = useRef(-1)
  // voltas da amarra: espirais empilhadas, do fundo para cima
  const coil = useMemo(() => Array.from({ length: NP }, (_, i) => { const layer = Math.floor(i / 60), k = i % 60, r = 0.45 + (k / 60) * 0.95, a = k * 0.62 + layer; return [cx + r * Math.cos(a), L.y0 + 0.16 + layer * 0.2 + (k % 2) * 0.05, cz + r * Math.sin(a), a] as const }), [cx, cz, L.y0])
  useFrame(() => {
    if (last.current === A.out) return
    last.current = A.out
    const n = Math.round(NP * (1 - A.out / CHAIN.total)), topY = L.y0 + 0.3 + Math.floor(n / 60) * 0.2
    coil.forEach(([x, y, z, a], i) => { o.position.set(x, y, z); o.rotation.set(i % 2 ? 0.5 : 0, -a + Math.PI / 2, 0); o.scale.setScalar(i < n ? 1 : 0.0001); o.updateMatrix(); pile.current.setMatrixAt(i, o.matrix) })
    pile.current.instanceMatrix.needsUpdate = true
    const len = L.y1 - topY, m = Math.min(NR, Math.floor(len / PITCH))
    for (let i = 0; i < NR; i++) { o.position.set(BOW.wx - GR, L.y1 - (i + ((A.out / PITCH) % 1)) * PITCH, ZC); o.rotation.set(0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2); o.scale.setScalar(i < m ? 1 : 0.0001); o.updateMatrix(); rise.current.setMatrixAt(i, o.matrix) }
    rise.current.instanceMatrix.needsUpdate = true
  })
  const bx = L.x0 + 0.12, by = L.y1 - 0.7, bz = cz - 0.9
  return (
    <group>
      <mesh position={[cx, L.y0 + h / 2, cz]}><boxGeometry args={[w, h, d]} /><meshStandardMaterial color="#a9a294" roughness={0.95} side={THREE.BackSide} /></mesh>
      <mesh position={[cx, L.y0 + 0.02, cz]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><meshStandardMaterial color="#5d564b" roughness={1} side={THREE.DoubleSide} /></mesh>
      {/* gola da buzina no teto */}
      <mesh position={[BOW.wx - GR, L.y1 - 0.15, ZC]}><cylinderGeometry args={[0.42, 0.5, 0.3, 18, 1, true]} /><meshStandardMaterial color="#8d8a80" side={THREE.DoubleSide} /></mesh>
      <instancedMesh ref={pile} args={[geo, undefined, NP]} frustumCulled={false}><meshStandardMaterial color={RUST} roughness={0.95} /></instancedMesh>
      <instancedMesh ref={rise} args={[geo, undefined, NR]} frustumCulled={false}><meshStandardMaterial color={RUST} roughness={0.95} /></instancedMesh>
      {/* paixao (arganeu no fundo), chicote do ultimo quartel subindo pela antepara e braga com pino (em amarelo) */}
      <mesh position={[bx + 0.25, L.y0 + 0.2, bz]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.22, 0.05, 8, 16]} /><meshStandardMaterial color="#3a3d40" side={THREE.DoubleSide} /></mesh>
      {/* os elos sobem da paixao ate a braga; o ultimo elo (o mais alto) abraca o pino */}
      {Array.from({ length: Math.ceil((by - 0.1 - L.y0 - 0.3) / PITCH) }, (_, i) => <mesh key={i} geometry={geo} position={[bx + 0.2, by - 0.1 - 0.2 - i * PITCH, bz]} rotation={[0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2]}><meshStandardMaterial color="#b3261e" roughness={0.9} side={THREE.DoubleSide} /></mesh>)}
      <mesh position={[bx + 0.06, by + 0.05, bz]}><boxGeometry args={[0.12, 0.7, 0.9]} /><meshStandardMaterial color="#3a3d40" side={THREE.DoubleSide} /></mesh>
      {[-0.3, 0.3].map(dz => <mesh key={dz} position={[bx + 0.2, by - 0.1, bz + dz]}><boxGeometry args={[0.3, 0.3, 0.06]} /><meshStandardMaterial color="#3a3d40" side={THREE.DoubleSide} /></mesh>)}
      <mesh position={[bx + 0.2, by - 0.1, bz]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.95, 10]} /><meshStandardMaterial color={YEL} emissive="#5a4700" side={THREE.DoubleSide} /></mesh>
    </group>
  )
}

export function Bow() {
  const hx = BOW.hawseX, r = 0.75
  return (
    <group>
      <Deck />
      <Windlass />
      <Stopper />
      <Chain />
      <ButtonBox />
      <Anchor />
      <ChainLocker />
      <Tow />
      <HawseWash />
      {/* valvula verde da lavagem do escovem, no conves junto ao guincho */}
      <Box s={[0.5, 0.04, 0.3]} p={[BOW.wash[0], B + 0.02, BOW.wash[1]]} c="#2e9b4f" />
      <Cyl r={0.07} h={0.5} p={[BOW.wash[0], B + 0.27, BOW.wash[1]]} c="#2e9b4f" seg={10} />
      <Cyl r={0.06} h={0.4} p={[BOW.wash[0] + 0.2, B + 0.22, BOW.wash[1]]} rot={[0, 0, Math.PI / 2]} c="#2e9b4f" seg={10} />
      <WashWheel />
      {/* boca do escovem com guarda-corpo amarelo */}
      <mesh position={[hx, B + 0.02, ZC]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.55, 24]} /><meshStandardMaterial color="#1a1c1e" /></mesh>
      <mesh position={[hx, B + 0.04, ZC]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.55, 0.78, 24]} /><meshStandardMaterial color="#a8663c" roughness={0.9} /></mesh>
      <RailSeg a={[hx - r, ZC + r]} b={[hx + r, ZC + r]} y={B} /><RailSeg a={[hx + r, ZC + r]} b={[hx + r, ZC - r]} y={B} /><RailSeg a={[hx + r, ZC - r]} b={[hx - r, ZC - r]} y={B} />
      {/* guincho de amarracao (so o volume, com as capas laranja vistas a bordo) */}
      <Box s={[2.6, 0.2, 3.8]} p={[12.6, B + 0.1, -25.5]} c={DARK} />
      {[-26.4, -24.6].map(z => <Cyl key={z} r={0.55} h={1.2} p={[12.6, B + 1.0, z]} rot={[Math.PI / 2, 0, 0]} c="#b5683d" seg={20} />)}
      {[-27.2, -25.5, -23.8].map(z => <Box key={z} s={[1.2, 1.3, 0.14]} p={[12.6, B + 0.75, z]} c={DARK} />)}
      {/* cabecos de bombordo, junto a porta */}
      <Box s={[1.5, 0.02, 1.0]} p={[12.7, B + 0.012, -3.85]} c={YEL} />
      {[12.4, 13.0].map(x => <Cyl key={x} r={0.2} h={0.75} p={[x, B + 0.375, -3.85]} c="#2c3440" seg={16} />)}
      <Box s={[1.1, 0.18, 0.5]} p={[12.7, B + 0.09, -3.85]} c="#2c3440" />
      {/* faixa verde da porta estanque ate a linha de centro */}
      <Lane x0={XFB + 0.5} x1={XFB + 2.2} z0={-3.9} z1={-2.4} y={B} />
      <Lane x0={XFB + 0.8} x1={XFB + 2.2} z0={-19} z1={-3.9} y={B} arrows={[[XFB + 1.5, -8], [XFB + 1.5, -14]]} dir={Math.PI / 2} alongZ />
    </group>
  )
}
