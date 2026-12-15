import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Box, Cyl, RailSeg } from './util'
import { MB, inHeli, PLATS, PLAT_H, PROA, ARMARIOS, BEAM, BRF, FWD, HACC, PAT, DECK_B, HELI, HL, LATW, NAV, NAV_Z, PCUT, PIPE, ST, UP, XC, XFB, XS, mz } from '../sim/nav'
import { Lane, Muster } from './Route'
import { BICO, CAIXAS, F, TIL, V0, bico } from '../sim/heli'
import { G as FG, PECAS, PICK, PRAT, fireWear } from '../sim/fire'
import { M } from '../sim/state'
import { modelo } from './modelos'

// Conveses de cima: passarelas do Deck E para o Pipe Deck, NAV DECK, conves da sala de briefing e helideck.
// FONTE: descricao de Gilney e 14 imagens do tour do Laguna Star (08/12/2026). Formas e posicoes estimadas pelas
// imagens (ver nav.ts): PROVISORIO. Equipamentos reconhecidos nas imagens: casa de maquinas do elevador com escada de
// marinheiro, armario verde de H2S, radomes, hidrantes de incendio, cabine de hidrante de espuma, canhoes de espuma e a
// caixa de partida dos canhoes, rede de protecao do helideck, guindaste de re.
const CL = -BEAM / 2, YEL = '#f2c20a', WHITE = '#eef0f1', GREEN = '#2e8f5a', RED = '#c8281e', GRAT = '#8a9096'
const [HX0, HX1, HZ0, HZ1] = UP.house, [WX0, , WZ0, WZ1] = UP.wh, [RX0, RX1, RZ0, RZ1] = UP.room

/** Escada ao longo de x: degraus, longarinas e corrimaos. */
function Stair({ x0, x1, y0, y1, zc, w }: { x0: number; x1: number; y0: number; y1: number; zc: number; w: number }) {
  const n = Math.round((y1 - y0) / 0.2), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0)
  return (
    <group>
      {Array.from({ length: n }, (_, i) => <Box key={i} s={[Math.abs(x1 - x0) / n + 0.04, 0.04, w]} p={[x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + ((i + 1) * (y1 - y0)) / n - 0.02, zc]} c="#3f8a63" />)}
      {[-1, 1].map(s => <group key={s}>
        <Box s={[L, 0.22, 0.05]} p={[(x0 + x1) / 2, (y0 + y1) / 2 - 0.08, zc + s * (w / 2 + 0.03)]} r={[0, 0, a]} c={YEL} />
        <Box s={[L, 0.05, 0.05]} p={[(x0 + x1) / 2, (y0 + y1) / 2 + 1.0, zc + s * (w / 2 + 0.03)]} r={[0, 0, a]} c={YEL} />
        <Box s={[L, 0.04, 0.04]} p={[(x0 + x1) / 2, (y0 + y1) / 2 + 0.55, zc + s * (w / 2 + 0.03)]} r={[0, 0, a]} c={YEL} />
        {[0, 0.5, 1].map(k => <Box key={k} s={[0.05, 1.05, 0.05]} p={[x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + 0.5, zc + s * (w / 2 + 0.03)]} c={YEL} />)}
      </group>)}
    </group>
  )
}
/** Radome: pedestal e cupula branca. */
const Radome = ({ p, r }: { p: [number, number, number]; r: number }) => <group position={p}>
  <Cyl r={r * 0.3} h={r * 1.2} p={[0, r * 0.6, 0]} c={WHITE} seg={12} />
  <mesh position={[0, r * 1.2 + r * 0.9, 0]} scale={[1, 1.12, 1]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color="#f7f8f8" roughness={0.5} /></mesh>
</group>
/** Hidrante de incendio: caixa vermelha e piso vermelho. */
const Hydrant = ({ p, rot = 0 }: { p: [number, number, number]; rot?: number }) => <group position={p} rotation={[0, rot, 0]}>
  <Box s={[1.4, 0.02, 1.4]} p={[0, 0.012, 0]} c="#d4281c" /><Box s={[0.9, 0.75, 0.3]} p={[0, 0.75, 0]} c={RED} /><Cyl r={0.06} h={0.5} p={[0.55, 0.45, 0]} c={RED} seg={10} />
</group>
/** Caixa de partida dos canhoes: s = 1 patamar de bombordo, -1 de boreste. A face dos botoes (+x local) aponta para dentro do
 *  patamar, para quem esta de pe nele. Linhas de cima para baixo: canhao de proa, de BB e de BE (indices 0, 2 e 1 de CANHOES). */
const LINHAS: [string, number][] = [['CANHÃO DE PROA', 0], ['CANHÃO DE BB', 2], ['CANHÃO DE BE', 1]]
let rotTex: THREE.CanvasTexture[] | null = null
function rotulos() {
  return rotTex ??= LINHAS.map(([t]) => { const c = document.createElement('canvas'); c.width = 256; c.height = 48; const x = c.getContext('2d')!
    x.fillStyle = '#f2f0e6'; x.fillRect(0, 0, 256, 48); x.fillStyle = '#1b1d20'; x.font = '700 24px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 26, 240)
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx })
}
function StarterBox({ p, rot }: { p: [number, number, number]; rot: number }) {
  const tex = useMemo(rotulos, [])
  const verdes = useMemo(() => LINHAS.map(() => new THREE.MeshStandardMaterial({ color: '#1f9d45', emissive: '#39ff7a', emissiveIntensity: 0, roughness: 0.4 })), [])
  useFrame(() => { LINHAS.forEach(([, i], k) => { verdes[k].emissiveIntensity = F.open[i] ? 1.1 : 0; verdes[k].color.set(F.open[i] ? '#5dff8f' : '#1f9d45') }) })
  return <group position={p} rotation={[0, rot, 0]}>
    <Cyl r={0.05} h={1.1} p={[0, 0.55, 0]} c={WHITE} seg={8} />
    <Box s={[0.16, 0.74, 0.5]} p={[0, 1.45, 0]} c="#6b4e33" />
    {LINHAS.map(([, i], k) => { const yl = 1.75 - k * 0.22, yb = yl - 0.085
      return <group key={k}>
        <mesh position={[0.082, yl, 0]} rotation={[0, Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.42, 0.075]} /><meshBasicMaterial map={tex[k]} side={THREE.DoubleSide} /></mesh>
        {[-1, 1].map(sd => <group key={sd} position={[0.09, yb, sd * 0.1]}>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.02, 16]} /><meshStandardMaterial color="#d8d6cc" /></mesh>
          <mesh position={[0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sd < 0 ? verdes[k] : undefined}><cylinderGeometry args={[0.036, 0.036, 0.035, 16]} />{sd > 0 && <meshStandardMaterial color="#c81e1e" roughness={0.4} />}</mesh>
        </group>)}
        <mesh visible={false} userData={{ canhao: i }} />
      </group> })}
  </group>
}
/** Armario das palamentas (Gilney, 09/12/2026): portas de duas folhas que abrem (E) e, dentro, as pecas nas prateleiras.
 *  Com a porta aberta, um clique na peca a veste (fire.ts). Referencial: x para o fundo do armario, portas em x = -0,35. */
const NAVY = '#1b2236', FX = '#e9f02a'
function Peca({ id }: { id: string }) {
  const m = (c: string) => <meshStandardMaterial color={c} roughness={0.7} side={THREE.DoubleSide} />
  if (id === 'capacete') return <group>
    <mesh position={[0, 0.02, 0]}><sphereGeometry args={[0.13, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{m('#f2d21a')}</mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.155, 0.155, 0.015, 20]} />{m('#f2d21a')}</mesh>
    <mesh position={[-0.12, 0.0, 0]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.02, 0.1, 0.22]} /><meshStandardMaterial color="#cfe3ea" transparent opacity={0.5} side={THREE.DoubleSide} /></mesh></group>
  if (id === 'luva') return <group>{[-0.07, 0.07].map(z => <group key={z} position={[0, 0.02, z]}><mesh><boxGeometry args={[0.2, 0.04, 0.1]} />{m('#17181a')}</mesh><mesh position={[0, 0.022, 0]}><boxGeometry args={[0.12, 0.006, 0.07]} />{m('#f2d21a')}</mesh></group>)}</group>
  if (id === 'bala') return <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.2, 0.06, 0.2]} />{m('#121315')}</mesh>
  if (id === 'capa') return <group><mesh position={[0, 0.11, 0]}><boxGeometry args={[0.42, 0.22, 0.5]} />{m(NAVY)}</mesh>
    {[0.07, 0.16].map(y => <mesh key={y} position={[-0.212, y, 0]}><boxGeometry args={[0.005, 0.03, 0.5]} />{m(FX)}</mesh>)}</group>
  if (id === 'calca') return <group><mesh position={[0, 0.08, 0]}><boxGeometry args={[0.4, 0.16, 0.42]} />{m(NAVY)}</mesh>
    <mesh position={[-0.202, 0.08, 0]}><boxGeometry args={[0.005, 0.03, 0.42]} />{m(FX)}</mesh></group>
  if (id === 'cinto') return <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.1, 0.028, 8, 22]} />{m('#e2701c')}</mesh>
  if (id === 'bota') return <group>{[-0.1, 0.1].map(z => <group key={z} position={[0, 0, z]}>
    <mesh position={[0.03, 0.2, 0]}><cylinderGeometry args={[0.07, 0.072, 0.32, 14]} />{m('#17181a')}</mesh>
    <mesh position={[-0.04, 0.05, 0]}><boxGeometry args={[0.26, 0.1, 0.11]} />{m('#17181a')}</mesh>
    <mesh position={[-0.04, 0.008, 0]}><boxGeometry args={[0.27, 0.016, 0.12]} />{m('#f2d21a')}</mesh>
    <mesh position={[0.03, 0.34, 0]}><cylinderGeometry args={[0.074, 0.074, 0.03, 14]} />{m('#f2d21a')}</mesh></group>)}</group>
  return null
}
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2()
function Locker({ i, p, placa }: { i: number; p: [number, number, number]; placa: THREE.Texture }) {
  const { camera } = useThree()
  const fol = useRef<(THREE.Group | null)[]>([]), itens = useRef<(THREE.Group | null)[]>([]), grp = useRef<THREE.Group>(null!)
  const ang = useRef(0)
  useFrame((_, dt) => {
    const abre = FG.aberta[i]; ang.current += ((abre ? 1.75 : 0) - ang.current) * Math.min(1, dt * 5)
    fol.current.forEach((f, k) => { if (f) f.rotation.y = (k ? -1 : 1) * ang.current })
    PECAS.forEach((q, j) => { const g = itens.current[j]; if (g) { g.visible = !FG.on[j]; g.scale.setScalar(FG.near === i && FG.hover === j ? 1.12 : 1) } })
    if (FG.near !== i) return
    if (!abre || ang.current < 1.2) { FG.hover = -1; if (PICK.req) PICK.req = null; return }
    const alvo = (q: [number, number]) => { v2.set(q[0], q[1]); ray.setFromCamera(v2, camera); const hit = ray.intersectObjects(itens.current.filter(g => g && g.visible) as THREE.Object3D[], true)[0]
      let o: THREE.Object3D | null = hit?.object ?? null; while (o && o.userData.peca === undefined) o = o.parent; return o ? (o.userData.peca as number) : -1 }
    FG.hover = alvo(PICK.mouse ?? [0, 0])
    if (PICK.req) { const j = alvo(PICK.req); PICK.req = null; if (j >= 0) fireWear(j) }
  })
  return <group position={p} ref={grp} userData={{ dyn: true }}>
    {/* corpo oco: fundo, laterais, teto, piso, prateleiras e a faixa de cima com a placa */}
    <Box s={[0.04, 1.9, 1.6]} p={[0.33, 0.95, 0]} c="#c8281e" />
    {[-0.78, 0.78].map(z => <Box key={z} s={[0.7, 1.9, 0.04]} p={[0, 0.95, z]} c="#c8281e" />)}
    <Box s={[0.7, 0.04, 1.6]} p={[0, 1.88, 0]} c="#c8281e" /><Box s={[0.7, 0.06, 1.6]} p={[0, 0.03, 0]} c="#b3201a" />
    {[0.8, 1.36].map(y => <Box key={y} s={[0.64, 0.025, 1.52]} p={[0, y, 0]} c="#d6d8da" />)}
    <Box s={[0.66, 0.01, 1.5]} p={[0, 0.065, 0]} c="#3a3f45" />
    <Box s={[0.04, 0.22, 1.6]} p={[-0.33, 1.77, 0]} c="#c8281e" />
    <mesh position={[-0.356, 1.77, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[1.2, 0.18]} /><meshBasicMaterial map={placa} side={THREE.DoubleSide} /></mesh>
    {/* duas folhas da porta, com dobradica nas laterais */}
    {[0.78, -0.78].map((zh, k) => <group key={k} ref={el => { fol.current[k] = el }} position={[-0.35, 0, zh]}>
      <Box s={[0.03, 1.6, 0.78]} p={[0, 0.86, -Math.sign(zh) * 0.39]} c="#c8281e" />
      <Box s={[0.03, 0.22, 0.04]} p={[-0.025, 0.95, -Math.sign(zh) * 0.7]} c="#d9dcde" />
    </group>)}
    {/* palamentas nas prateleiras */}
    {PECAS.map((q, j) => <group key={q.id} ref={el => { itens.current[j] = el }} position={PRAT[q.id]} userData={{ peca: j }}><Peca id={q.id} />
      {/* caixa invisivel de clique, cobrindo o par (botas, luvas) */}
      {q.id === 'bota' && <mesh visible={false} position={[0, 0.2, 0]}><boxGeometry args={[0.3, 0.4, 0.34]} /></mesh>}
      {q.id === 'luva' && <mesh visible={false} position={[0, 0.03, 0]}><boxGeometry args={[0.22, 0.08, 0.26]} /></mesh>}</group>)}
  </group>
}
function ProaStation() {
  const placaFoam = useMemo(placaFoamTex, []), P = (q: [number, number]) => PROA.at(...q)
  const [cx0, cz0] = P(PROA.cab), [mx, mz0] = P(PROA.mat), [tx, tz] = P(PROA.tank), [kx, kz] = P(PROA.case)
  return <group>
    <group position={[cx0, HL, cz0]} rotation={[0, -Math.PI / 2, 0]}>
      <Box s={[0.45, 1.95, 1.1]} p={[0, 0.975, 0]} c="#d22a3a" rough={0.5} />
      <Box s={[0.02, 1.75, 0.02]} p={[-0.235, 0.95, 0]} c="#7d1712" />
      {[-0.12, 0.12].map(d => <Box key={d} s={[0.03, 0.14, 0.05]} p={[-0.24, 0.95, d]} c="#d9dcde" />)}
      <mesh position={[-0.231, 1.55, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.9, 0.3]} /><meshBasicMaterial map={placaFoam} side={THREE.DoubleSide} /></mesh>
    </group>
    <Box s={[0.85, 0.012, 0.7]} p={[mx, HL + 0.008, mz0]} c="#b3233a" />
    <group position={[tx, HL, tz]} rotation={[0, Math.PI / 2, 0]}>
      <Box s={[0.8, 0.25, 0.6]} p={[0, 0.125, 0]} c={YEL} /><Box s={[0.75, 0.6, 0.55]} p={[0, 0.55, 0]} c="#d22a3a" />
      <Cyl r={0.12} h={0.12} p={[0.15, 0.9, 0]} c="#b3233a" seg={14} />
    </group>
    <group position={[kx, HL, kz]} rotation={[0, Math.PI / 2, 0]}>
      <Box s={[0.55, 1.15, 0.22]} p={[0, 0.85, 0]} c="#c8281e" /><Box s={[0.4, 0.95, 0.24]} p={[0, 0.85, 0]} c="#1c1e21" />
    </group>
  </group>
}
/** Jatos dos canhoes (Gilney, 09/12/2026): jato solido continuo, visivel o tempo todo, do bico ate onde a agua bate (piso do
 *  helideck, o proprio executante ou, passando da borda, ate cair abaixo do piso); no ponto de impacto, borrifo e respingos;
 *  sobre o helideck, uma lamina d'agua azul-clara e transparente que se forma com os canhoes abertos e escoa quando fecham.
 *  PROVISORIO: diametros do jato e do borrifo, tempo de formacao e de escoamento da lamina. */
const NS = 48, NR = 12, NP = 60
function tubo() {
  const g = new THREE.BufferGeometry(), pos = new Float32Array((NS + 1) * NR * 3), idx: number[] = []
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * NR + j, b = i * NR + (j + 1) % NR, c = a + NR, d = b + NR; idx.push(a, c, b, b, c, d) }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); return g
}
const _t = new THREE.Vector3(), _n = new THREE.Vector3(), _b = new THREE.Vector3(), _u = new THREE.Vector3(0, 1, 0)
function enche(g: THREE.BufferGeometry, pts: THREE.Vector3[], r0: number, r1: number, wob: number, tm: number) {
  const pos = g.attributes.position.array as Float32Array
  for (let i = 0; i <= NS; i++) {
    const p = pts[i], q = pts[Math.min(NS, i + 1)], o = pts[Math.max(0, i - 1)]; _t.subVectors(q, o).normalize()
    _n.crossVectors(_t, _u); if (_n.lengthSq() < 1e-6) _n.set(1, 0, 0); _n.normalize(); _b.crossVectors(_n, _t).normalize()
    const u = i / NS, r = (r0 + (r1 - r0) * u * u) * (1 + wob * Math.sin(tm * 17 + i * 1.7))
    for (let j = 0; j < NR; j++) { const a = (j / NR) * Math.PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r, k = (i * NR + j) * 3
      pos[k] = p.x + _n.x * c + _b.x * s; pos[k + 1] = p.y + _n.y * c + _b.y * s; pos[k + 2] = p.z + _n.z * c + _b.z * s }
  }
  g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere()
}
function Jatos() {
  const { cx, r } = UP.heli
  const geo = useMemo(() => [0, 1, 2].map(() => [tubo(), tubo()]), [])
  const pts = useMemo(() => Array.from({ length: NS + 1 }, () => new THREE.Vector3()), [])
  const mesh = useRef<(THREE.Mesh | null)[]>([]), borr = useRef<THREE.InstancedMesh>(null!), marca = useRef<(THREE.Mesh | null)[]>([])
  const lam = useRef<THREE.Mesh>(null!), molh = useRef(0), o = useMemo(() => new THREE.Object3D(), [])
  const lamMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8fd3ff', transparent: true, opacity: 0, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }), [])
  useFrame((_, dt) => {
    const g = 9.81, tm = M.time
    let aberto = 0
    for (let i = 0; i < 3; i++) {
      const k = F.k[i], on = k > 0.03
      mesh.current[2 * i]!.visible = on; mesh.current[2 * i + 1]!.visible = on
      const mk = marca.current[i]; if (mk) mk.visible = false
      for (let j = 0; j < NP; j++) { o.scale.setScalar(0.0001); o.updateMatrix(); borr.current.setMatrixAt(i * NP + j, o.matrix) }
      F.hit[i] = null
      if (!on) continue
      aberto = Math.max(aberto, k)
      const p0 = bico(i), a = F.aim[i], v = V0 * Math.max(0.25, k), ce = Math.cos(a.elev)
      const vx = v * ce * Math.cos(a.yaw), vy = v * Math.sin(a.elev), vz = v * ce * Math.sin(a.yaw)
      const P = (t: number, out: THREE.Vector3) => out.set(p0[0] + vx * t, p0[1] + vy * t - 0.5 * g * t * t, p0[2] + vz * t)
      // ate onde vai o jato: piso do helideck, o executante ou 8 m abaixo do piso
      let T = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, p0[1] - (HELI - 8)))) / g, alvo: 'piso' | 'boneco' | 'ar' = 'ar'
      const tH = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, p0[1] - HELI))) / g
      if (inHeli(p0[0] + vx * tH, p0[2] + vz * tH)) { T = tH; alvo = 'piso' }
      const w = new THREE.Vector3()
      for (let s = 1; s <= 80; s++) { const t = (s / 80) * T; P(t, w)
        if (Math.hypot(w.x - M.px, w.z - M.pz) < 0.32 && w.y > M.py + 0.1 && w.y < M.py + 1.9 && t > 0.08) { T = t; alvo = 'boneco'; break } }
      for (let s = 0; s <= NS; s++) P((s / NS) * T, pts[s])
      enche(geo[i][0], pts, 0.045, 0.16, 0.05, tm + i)
      enche(geo[i][1], pts, 0.09, 0.5, 0.05, tm * 1.3 + i)
      const e = pts[NS]
      if (alvo === 'piso') { F.hit[i] = [e.x, e.z]; if (mk) { mk.visible = true; mk.position.set(e.x, HELI + 0.03, e.z) } }
      // borrifo no ponto de impacto: gotas que sobem e se abrem em volta e voltam a cair
      for (let j = 0; j < NP; j++) { const ph = (tm * 1.6 + j / NP) % 1, an = j * 2.399 + i
        if (alvo === 'boneco') { const rr = 0.12 + ph * 0.5; o.position.set(e.x + Math.cos(an) * rr, e.y - ph * 1.1, e.z + Math.sin(an) * rr) }   // escorre pelo corpo e respinga para os lados
        else { const rr = 0.15 + ph * (alvo === 'ar' ? 0.5 : 1.4); o.position.set(e.x + Math.cos(an) * rr, e.y + 0.04 + Math.sin(ph * Math.PI) * 0.35, e.z + Math.sin(an) * rr) }
        o.scale.setScalar((0.6 + (1 - ph) * 0.8) * k); o.updateMatrix(); borr.current.setMatrixAt(i * NP + j, o.matrix) }
    }
    borr.current.instanceMatrix.needsUpdate = true
    // lamina d'agua: forma em cerca de 15 s com canhao aberto; escoa em cerca de 60 s depois de fechados
    molh.current = aberto > 0.3 ? Math.min(1, molh.current + dt / 15) : Math.max(0, molh.current - dt / 60)
    lam.current.visible = molh.current > 0.01; lamMat.opacity = molh.current * (0.42 + 0.05 * Math.sin(tm * 2.1))
  })
  const RO = r / Math.cos(Math.PI / 8)
  return <group userData={{ dyn: true }}>
    {[0, 1, 2].flatMap(i => [0, 1].map(c => <mesh key={`${i}${c}`} ref={el => { mesh.current[2 * i + c] = el }} geometry={geo[i][c]} visible={false} frustumCulled={false}>
      <meshStandardMaterial color={c ? '#e9f6ff' : '#cfeeff'} transparent opacity={c ? 0.2 : 0.85} roughness={0.15} emissive="#5aa9d6" emissiveIntensity={0.15} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>))}
    <instancedMesh ref={borr} args={[undefined, undefined, NP * 3]} frustumCulled={false}><sphereGeometry args={[0.06, 8, 6]} /><meshStandardMaterial color="#f2f9ff" transparent opacity={0.55} depthWrite={false} /></instancedMesh>
    {[0, 1, 2].map(i => <mesh key={i} ref={el => { marca.current[i] = el }} rotation={[-Math.PI / 2, 0, 0]} visible={false}><ringGeometry args={[0.9, 1.25, 32]} /><meshBasicMaterial color="#5fd0ff" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} /></mesh>)}
    <mesh ref={lam} position={[cx, HELI + 0.018, CL]} rotation={[-Math.PI / 2, 0, Math.PI / 8]} material={lamMat} visible={false}><circleGeometry args={[RO - 0.05, 8]} /></mesh>
  </group>
}
/** Haste entre dois pontos (coordenadas locais). */
const UPY = new THREE.Vector3(0, 1, 0)
function Rod({ a, b, r, c }: { a: [number, number, number]; b: [number, number, number]; r: number; c: string }) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(UPY, d.normalize())
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[r, r, L, 14]} /><meshStandardMaterial color={c} roughness={0.45} /></mesh>
}
/** Canhao de espuma autoscilante SILVANI MSS08-AU (catalogo Silvani "Monitors", 19/02/2015, p. 5 / pagina 8 do PDF enviado
 *  por Gilney em 09/12/2026): flange de base de 4" ANSI 150 RF; caixa do mecanismo de oscilacao (vermelha, tampa amarela)
 *  junto a base; tubo vertical ate a cabeca em pescoco de ganso, a 943 mm da flange; bocal a frente (553 mm do eixo) e
 *  contrapeso atras (220 mm); vermelho RAL 3000. Pela gravacao de bordo: pedestal branco com a valvula e o atuador vermelho
 *  embaixo, e a alavanca amarela na cabeca. Local: +x aponta para o centro do helideck. PROVISORIO: pedestal, valvula,
 *  atuador e alavanca (sem cota); bocal desenhado com 25 graus de elevacao. */
const RAL3000 = '#a51e22'
function Mss08({ i }: { i: number }) {
  const F0 = 0.85, Hd = F0 + 0.8, P2: [number, number, number] = [0.06, Hd + 0.2, 0]
  const head = useRef<THREE.Group>(null!), noz = useRef<THREE.Group>(null!)
  useFrame(() => { const a = F.aim[i]; head.current.rotation.y = -Math.atan2(Math.sin(a.yaw - F.base[i]), Math.cos(a.yaw - F.base[i])); noz.current.rotation.z = a.elev })
  return <group>
    {/* base, pedestal branco, valvula com atuador */}
    <Box s={[0.42, 0.03, 0.42]} p={[0, 0.015, 0]} c="#8a9096" />
    <Cyl r={0.085} h={0.58} p={[0, 0.32, 0]} c="#e6e6e1" seg={16} />
    {[0.62, 0.83].map(y => <Cyl key={y} r={0.14} h={0.035} p={[0, y, 0]} c={RAL3000} seg={18} />)}
    <Cyl r={0.1} h={0.2} p={[0, 0.725, 0]} c={RAL3000} seg={16} />
    <Rod a={[0, 0.725, 0]} b={[0, 0.725, 0.2]} r={0.035} c={RAL3000} />
    <mesh position={[0, 0.74, 0.33]} scale={[1, 0.85, 1]}><sphereGeometry args={[0.15, 16, 12]} /><meshStandardMaterial color={RAL3000} roughness={0.5} /></mesh>
    <Box s={[0.14, 0.1, 0.12]} p={[0, 0.9, 0.33]} c={RAL3000} />
    {/* flange de base 4", caixa do mecanismo de oscilacao, tubo vertical */}
    <Cyl r={0.115} h={0.04} p={[0, F0 + 0.02, 0]} c={RAL3000} seg={18} />
    <Box s={[0.34, 0.27, 0.38]} p={[-0.12, F0 + 0.18, 0]} c={RAL3000} rough={0.4} />
    <Box s={[0.34, 0.025, 0.38]} p={[-0.12, F0 + 0.325, 0]} c="#e8c21c" />
    <Cyl r={0.062} h={Hd - F0} p={[0, (F0 + Hd) / 2, 0]} c={RAL3000} seg={16} />
    <Cyl r={0.085} h={0.05} p={[0, F0 + 0.45, 0]} c={RAL3000} seg={16} />
    {/* cabeca giratoria (pescoco de ganso, contrapeso, manopla) e bocal que inclina: seguem a manopla (F.aim) */}
    <group ref={head} userData={{ dyn: true }}>
      <mesh position={[0, Hd, 0]}><sphereGeometry args={[0.08, 14, 10]} /><meshStandardMaterial color={RAL3000} roughness={0.45} /></mesh>
      <Rod a={[0, Hd, 0]} b={[0, Hd + 0.12, 0.13]} r={0.062} c={RAL3000} />
      <mesh position={[0, Hd + 0.12, 0.13]}><sphereGeometry args={[0.075, 14, 10]} /><meshStandardMaterial color={RAL3000} roughness={0.45} /></mesh>
      <Rod a={[0, Hd + 0.12, 0.13]} b={P2} r={0.062} c={RAL3000} />
      <mesh position={P2}><sphereGeometry args={[0.078, 14, 10]} /><meshStandardMaterial color={RAL3000} roughness={0.45} /></mesh>
      <Rod a={P2} b={[-0.2, P2[1] - 0.02, 0]} r={0.05} c={RAL3000} />
      <Box s={[0.1, 0.14, 0.14]} p={[-0.22, P2[1] - 0.02, 0]} c={RAL3000} />
      <group ref={noz} position={P2}>
        <Rod a={[0, 0, 0]} b={[0.5, 0, 0]} r={0.05} c={RAL3000} />
        <mesh position={[0.57, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.04, 0.058, 0.14, 14]} /><meshStandardMaterial color="#b9bec2" roughness={0.35} /></mesh>
        {/* manopla amarela: sai do bocal para tras e para baixo, com a empunhadura na altura da mao de quem esta no estrado */}
        <Rod a={[0.1, 0, 0]} b={[-0.22, -0.06, 0]} r={0.018} c="#f2c20a" />
        <Rod a={[-0.22, -0.06, 0]} b={[TIL[0], TIL[1], 0]} r={0.018} c="#f2c20a" />
        <mesh position={[TIL[0], TIL[1], 0]} rotation={[0, 0, 0.9]}><cylinderGeometry args={[0.026, 0.026, 0.13, 10]} /><meshStandardMaterial color="#1c1e21" /></mesh>
      </group>
    </group>
  </group>
}

/** Rotas de fuga do Pipe Deck, pela planta enviada por Gilney em 09/12/2026: contorno do conves pelos dois bordos e por
 *  vante, sempre em direcao as saidas para a acomodacao; a re, do eixo para cada bordo; a vante-boreste o contorno desvia da
 *  area de manuseio de materiais. Faixa verde com setas brancas, como as demais rotas do simulador. */
function PipeDeckRoutes() {
  const { x0, x1, hw } = UP.pipe, W = 0.6, zp = CL + hw - 1.7, zs = CL - hw + 1.7, xa = x0 + 2.2, xf = x1 - 1.6, xm = PCUT.x - 0.6, zm = PCUT.z + 0.6
  const F = 0, P = -Math.PI / 2, S = Math.PI / 2   // F: para vante; P: para bombordo; S: para boreste
  return <group>
    {/* bombordo e boreste, para vante */}
    <Lane x0={xa - W} x1={xf + W} z0={zp - W} z1={zp + W} y={PIPE} arrows={[-64, -58, -52, -45, -38, -31].map(x => [x, zp])} dir={F} />
    <Lane x0={xa - W} x1={xm + W} z0={zs - W} z1={zs + W} y={PIPE} arrows={[-64, -58, -52, -45, -40].map(x => [x, zs])} dir={F} />
    {/* a re: do eixo para cada bordo */}
    <Lane x0={xa - W} x1={xa + W} z0={CL} z1={zp - W} y={PIPE} arrows={[[xa, CL + 5], [xa, CL + 12]]} dir={P} alongZ />
    <Lane x0={xa - W} x1={xa + W} z0={zs + W} z1={CL} y={PIPE} arrows={[[xa, CL - 5], [xa, CL - 12]]} dir={S} alongZ />
    {/* a vante: de bombordo ate as saidas das passarelas para a acomodacao; desvio da area de manuseio de materiais */}
    <Lane x0={xf - W} x1={xf + W} z0={zm} z1={zp - W} y={PIPE} arrows={[[xf, CL + 16], [xf, CL + 10], [xf, CL + 2], [xf, CL - 6]]} dir={S} alongZ />
    <Lane x0={xm - W} x1={xf + W} z0={zm - W} z1={zm + W} y={PIPE} arrows={[[(xm + xf) / 2, zm]]} dir={F} />
    <Lane x0={xm - W} x1={xm + W} z0={zs + W} z1={zm - W} y={PIPE} arrows={[[xm, (zs + zm) / 2]]} dir={P} alongZ />
    {/* saidas "to accommodation": ligacao as passarelas do Deck E */}
    {[UP.cat.z0, mz(UP.cat.z1)].map(z => <Lane key={z} x0={xf + W} x1={x1} z0={z + 0.1} z1={z + UP.cat.z1 - UP.cat.z0 - 0.1} y={PIPE} arrows={[[x1 - 0.5, z + (UP.cat.z1 - UP.cat.z0) / 2]]} dir={F} />)}
    <Box s={[3.2, 2.2, 2.2]} p={[-41, PIPE + 1.1, CL + 15.2]} c="#f2c20a" />
  </group>
}

/** Guindaste do Pipe Deck (s = 1: n. 2, bombordo; s = -1: n. 1, boreste): pedestal na borda lateral, escada caracol ate a
 *  plataforma da cabine, casa de maquinas, cabine e lanca estivada para vante, levemente para dentro (vista de cima da planta). */
function DeckCrane({ s }: { s: number }) {
  const c = UP.crane, zc = CL + s * c.zo, top = PIPE + c.H, N = 30, R = (c.r + c.rs) / 2
  const g = useMemo(() => { const m = modelo('guindaste'); m.no('PEDESTAL').visible = false; return m.raiz }, [])
  return <group position={[c.x, 0, zc]}>
    <Cyl r={c.r} h={c.H + 4} p={[0, PIPE + c.H / 2 - 2, 0]} c={WHITE} seg={22} />
    <Cyl r={c.rp} h={0.1} p={[0, top - 0.05, 0]} c={GRAT} seg={26} />
    {Array.from({ length: 16 }, (_, i) => <Cyl key={i} r={0.025} h={1.1} p={[Math.cos(i * Math.PI / 8) * (c.rp - 0.05), top + 0.55, Math.sin(i * Math.PI / 8) * (c.rp - 0.05)]} c={YEL} seg={6} />)}
    <mesh position={[0, top + 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[c.rp - 0.05, 0.025, 6, 30]} /><meshStandardMaterial color={YEL} /></mesh>
    {/* escada caracol: degraus e balaustres */}
    {Array.from({ length: N }, (_, i) => { const a = c.flat + ((i + 0.5) / N) * (c.arc - c.flat), y = PIPE + ((i + 1) / N) * c.H, px = Math.sin(a), pz = -s * Math.cos(a)
      return <group key={i}>
        <Box s={[c.rs - c.r, 0.04, 0.42]} p={[px * R, y - 0.02, pz * R]} r={[0, Math.atan2(s * Math.cos(a), Math.sin(a)), 0]} c="#3f8a63" />
        <Cyl r={0.02} h={1.0} p={[px * c.rs, y + 0.5, pz * c.rs]} c={YEL} seg={5} />
      </group> })}
    {/* a rota de fuga chega ao pe da escada: faixa em torno do pedestal ate o primeiro degrau, com a seta para vante */}
    <Lane x0={-0.6} x1={1.5} z0={s > 0 ? -c.rs : c.r} z1={s > 0 ? -c.r : c.rs} y={PIPE} arrows={[[0.6, -s * (c.r + c.rs) / 2]]} dir={0} />
    {/* guindaste NOV OC3932KCE (tools/cad/guindastes.py, arranjo geral iQ0400418-G0001): o ponto de referencia (rolamento de giro) fica
        0,5 m acima da plataforma de acesso; estivado para vante, com o jib dobrado por baixo e apoiado no
        descanso a 20,3 m. O pedestal e a escada caracol continuam os do simulador. PROVISORIO: para que lado fica a cabine. */}
    <Cyl r={2.1} h={0.5} p={[0, top + 0.25, 0]} c="#3e444a" seg={24} />
    {/* estivado reto para vante, sobre a rota de fuga: o descanso e um portico por baixo do qual se passa (Gilney, 13/12/2026) */}
    <group position={[0, top + 0.5, 0]}><primitive object={g} /></group>
  </group>
}

/** Acesso ao helideck num bordo (videos de Gilney, 09/12/2026): rampa e escada na diagonal a partir do conves da sala de
 *  briefing, patamar do canhao de espuma (armario "FOAM HYDRANT CABINET", tanque de 200 L, banco amarelo, piso vermelho) e
 *  escada curta ate o piso verde. Referencial local: x ao longo da face diagonal do helideck (t), z * s para fora dela (n). */
let foamTex: THREE.CanvasTexture | null = null
function placaFoamTex() {
  if (foamTex) return foamTex
  const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d')!
  x.fillStyle = '#d22a3a'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#f4f4f1'; x.font = '700 26px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'
  x.fillText('FOAM HYDRANT', 128, 32); x.fillText('CABINET', 128, 66); foamTex = new THREE.CanvasTexture(c); foamTex.colorSpace = THREE.SRGBColorSpace; return foamTex
}
/** Rede de protecao do helideck: faixa em volta do octogono, a 0,35 m abaixo do piso, com aberturas onde passam as tres
 *  escadas curtas que sobem dos patamares dos canhoes (Gilney, 09/12/2026). cut: [x, z, meia-largura] de cada abertura. */
function redeGeo(cx: number, cz: number, r: number, w0: number, w1: number, cut: [number, number, number][]) {
  const RO = r / Math.cos(Math.PI / 8), N = 40, pos: number[] = []
  for (let k = 0; k < 8; k++) {
    const a0 = (k - 0.5) * (Math.PI / 4), a1 = (k + 0.5) * (Math.PI / 4)
    const V = (a: number, f: number) => [cx + Math.cos(a) * RO * f, cz + Math.sin(a) * RO * f]
    for (let i = 0; i < N; i++) {
      const u0 = i / N, u1 = (i + 1) / N
      // pontos na borda de dentro (no octogono) e de fora, ao longo da face
      const P = (u: number, f: number) => { const A = V(a0, f), B = V(a1, f); return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u] }
      const m = P((u0 + u1) / 2, 1)
      if (cut.some(([x, z, hw]) => Math.hypot(m[0] - x, m[1] - z) < hw)) continue
      const f0 = (RO + w0) / RO, f1 = (RO + w1) / RO, p00 = P(u0, f0), p10 = P(u1, f0), p01 = P(u0, f1), p11 = P(u1, f1)
      pos.push(p00[0], 0, p00[1], p10[0], 0, p10[1], p11[0], 0, p11[1], p00[0], 0, p00[1], p11[0], 0, p11[1], p01[0], 0, p01[1])
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g
}
function HeliAccess({ s }: { s: number }) {
  const placaFoam = useMemo(placaFoamTex, [])
  const h = HACC(s), D = h.D, xa = h.a0 - h.stair - h.ramp, xb = h.a0 - h.stair, ang = Math.atan2(h.rise, h.ramp), L = Math.hypot(h.rise, h.ramp)
  return <group position={[h.F[0], 0, h.F[1]]} rotation={[0, -s * Math.PI / 4, 0]}>
    {/* rampa com guarda-corpo */}
    <Box s={[L, 0.06, 1.1]} p={[(xa + xb) / 2, BRF + h.rise / 2 - 0.03, s * D]} r={[0, 0, ang]} c={GRAT} />
    {/* guarda-corpo da rampa. Do lado de fora ele comeca 0,27 m adiante, no ponto em que a sua linha encontra o guarda-corpo da
        passarela lateral: assim nada sobra para dentro de onde se caminha (Gilney, 13/12/2026). Sem a faixa amarela no piso. */}
    {[-1, 1].map(k => { const tr = k === s ? 0.27 : 0, f = tr / h.ramp, xm = (xa + tr + xb) / 2, ym = BRF + h.rise * (1 + f) / 2, Lk = L * (1 - f)
      return <group key={k}><Box s={[Lk, 0.05, 0.05]} p={[xm, ym + 1.0, s * D + k * 0.58]} r={[0, 0, ang]} c={YEL} /><Box s={[Lk, 0.04, 0.04]} p={[xm, ym + 0.55, s * D + k * 0.58]} r={[0, 0, ang]} c={YEL} />
        {[0, 1].map(e => <Box key={e} s={[0.05, 1.05, 0.05]} p={[e ? xb : xa + tr, BRF + (e ? 1 : f) * h.rise + 0.5, s * D + k * 0.58]} c={YEL} />)}</group> })}
    {/* escada diagonal ate o patamar */}
    <Stair x0={xb} x1={h.a0} y0={BRF + h.rise} y1={HL} zc={s * D} w={1.1} />
    {/* patamar do canhao (arrumacao pelos videos: ver PAT em nav.ts): piso, guarda-corpo por fora, nas pontas e do lado do
        helideck, aberto so na escada curta */}
    <Box s={[3.7, 0.08, 1.9]} p={[0, HL - 0.04, s * D]} c={GRAT} />
    <RailSeg a={[-1.85, s * (D + 0.95)]} b={[1.85, s * (D + 0.95)]} y={HL} /><RailSeg a={[1.85, s * (D - 0.95)]} b={[1.85, s * (D + 0.95)]} y={HL} />
    <RailSeg a={[-1.85, s * (D - 0.95)]} b={[h.sa - 0.6, s * (D - 0.95)]} y={HL} /><RailSeg a={[h.sa + 0.6, s * (D - 0.95)]} b={[1.85, s * (D - 0.95)]} y={HL} />
    {/* armario "FOAM HYDRANT CABINET" ao fundo, de portas para quem chega, com o piso vermelho na frente */}
    <group position={[PAT.cab[1], HL, s * PAT.cab[0]]}>
      <Box s={[0.45, 1.95, 1.1]} p={[0, 0.975, 0]} c="#d22a3a" rough={0.5} />
      <Box s={[0.02, 1.75, 0.02]} p={[-0.235, 0.95, 0]} c="#7d1712" />
      {[-0.12, 0.12].map(d => <Box key={d} s={[0.03, 0.14, 0.05]} p={[-0.24, 0.95, d]} c="#d9dcde" />)}
      <mesh position={[-0.231, 1.55, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.9, 0.3]} /><meshBasicMaterial map={placaFoam} side={THREE.DoubleSide} /></mesh>
    </group>
    <Box s={[0.85, 0.012, 0.85]} p={[PAT.mat[1], HL + 0.008, s * PAT.mat[0]]} c="#b3233a" />
    {/* tanque de 200 L (vermelho, sobre base amarela, com o bocal em cima) */}
    <group position={[PAT.tank[1], HL, s * PAT.tank[0]]}>
      <Box s={[0.8, 0.25, 0.6]} p={[0, 0.125, 0]} c={YEL} /><Box s={[0.75, 0.6, 0.55]} p={[0, 0.55, 0]} c="#d22a3a" />
      <Cyl r={0.12} h={0.12} p={[0.15, 0.9, 0]} c="#b3233a" seg={14} />
    </group>
    {/* caixa vermelha e preta presa ao guarda-corpo de fora (conteudo NAO IDENTIFICADO nos videos) */}
    <group position={[PAT.case[1], HL, s * PAT.case[0]]}>
      <Box s={[0.55, 1.15, 0.22]} p={[0, 0.85, 0]} c="#c8281e" /><Box s={[0.4, 0.95, 0.24]} p={[0, 0.85, 0]} c="#1c1e21" />
    </group>
    {/* escada curta do patamar para o piso verde: logo a direita de quem chega */}
    <group position={[h.sa, 0, s * h.top]} rotation={[0, s * Math.PI / 2, 0]}><Stair x0={0} x1={h.top} y0={HL} y1={HELI} zc={0} w={1.0} /></group>
    {/* luz de status a bombordo, presa ao guarda-corpo do patamar (a biruta fica no teto da sala de briefing) */}
    {s > 0 && <><Cyl r={0.05} h={2.4} p={[1.8, HL + 1.2, s * (D + 0.95)]} c={WHITE} seg={8} /><Box s={[0.3, 0.4, 0.3]} p={[1.8, HL + 2.6, s * (D + 0.95)]} c="#c41e1e" /></>}
  </group>
}

export function Upper() {
  const gHeli = useMemo(() => modelo('guindHeli').raiz, [])
  const gDeck = useMemo(() => modelo('helideck').raiz, [])
  const gMastro = useMemo(() => modelo('mastro').raiz, [])
  // abertura do guarda-corpo de vante do conves da sala de briefing, onde entra a rampa de cada acesso ao helideck: sai da
  // posicao da rampa (que acompanha o centro do helideck), e nao de um numero fixo
  const gapR: [number, number] = [LATW.z - LATW.hw, LATW.z + LATW.hw]      // abertura do guarda-corpo de vante em cada passarela lateral
  const z1 = UP.navZ1, z0 = UP.navZ0, { cx, r } = UP.heli, RO = r / Math.cos(Math.PI / 8)
  const rede = useMemo(() => { const cut: [number, number, number][] = [...[1, -1].map((sd): [number, number, number] => { const [x, z] = HACC(sd).at(0, PAT.sa); return [x, z, 0.75] }), [FWD.xf, CL + FWD.zc, 0.7]]
    return [redeGeo(cx, CL, r, 0, 1.39, cut), redeGeo(cx, CL, r, 1.33, 1.45, cut)] }, [cx, r])
  const placaArm = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d')!
    x.fillStyle = '#f4f4f1'; x.fillRect(0, 0, 512, 112); x.fillStyle = '#b3201a'; x.font = '700 44px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText("FIREMAN'S EQUIPMENT", 256, 58)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }, [])
  const placa = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')!
    x.fillStyle = '#2d7f79'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#e9f3f0'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 240); x.fillStyle = '#f3f8f6'; x.textAlign = 'center'
    x.font = '700 44px Arial, system-ui'; x.fillText('SL DE EMBARQUE', 256, 70); x.fillText('/ DESEMBARQUE', 256, 122)
    x.font = '500 26px Arial, system-ui'; x.fillText('HELICOPTER', 256, 172); x.fillText('RECEPTION WAITING ROOM', 256, 208)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }, [])
  // marcacao do helideck (Helideck.pdf, 10112-0002): verde escuro RAL 6002, linha branca de 300 mm no perimetro, circulo
  // amarelo de Ø11,1 m (0,5 D), H branco de 3,0 x 1,8 m, nome do navio a re em letras de 1,2 m, "12.8t", marcas "22" do
  // valor D em tres faces, chevron preto a re e rede de pouso de 15 x 15 m. No desenho o nome e AMARALINA STAR (casco 1907);
  // aqui LAGUNA STAR (casco 1908): PROVISORIO ate confirmar a pintura real.
  const hTex = useMemo(() => { const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d')!, k = N / 22.2, R8 = 11.1 / Math.cos(Math.PI / 8)
    x.translate(N / 2, N / 2); x.scale(k, k)   // metros: +x = vante, +y = boreste
    const oct = (rr: number) => { x.beginPath(); for (let i = 0; i < 8; i++) { const t = Math.PI / 8 + (i * Math.PI) / 4; x[i ? 'lineTo' : 'moveTo'](Math.cos(t) * rr, Math.sin(t) * rr) } x.closePath() }
    oct(R8); x.fillStyle = '#1f5b3c'; x.fill()
    x.strokeStyle = 'rgba(214,200,160,0.2)'; x.lineWidth = 0.03; for (let g = -7.5; g <= 7.501; g += 0.5) { x.beginPath(); x.moveTo(g, -7.5); x.lineTo(g, 7.5); x.moveTo(-7.5, g); x.lineTo(7.5, g); x.stroke() }
    oct(R8 - 0.5); x.strokeStyle = '#ffffff'; x.lineWidth = 0.3; x.stroke()
    x.strokeStyle = '#f2d21b'; x.lineWidth = 1.0; x.beginPath(); x.arc(0, 0, 5.05, 0, Math.PI * 2); x.stroke()
    x.fillStyle = '#ffffff'; x.fillRect(-0.9, -1.5, 0.4, 3); x.fillRect(0.5, -1.5, 0.4, 3); x.fillRect(-0.9, -0.2, 1.8, 0.4)
    const txt = (t: string, a: number, sb: number, h: number, w: number, rot: number) => { x.save(); x.translate(a, sb); x.rotate(rot); x.font = `700 ${h * 1.38}px Arial, Helvetica, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'
      const m = x.measureText(t).width; x.scale(w / m, 1); x.fillStyle = '#1f5b3c'; x.fillRect(-m / 2 - 0.2, -h * 0.7, m + 0.4, h * 1.4); x.fillStyle = '#ffffff'; x.fillText(t, 0, 0.04); x.restore() }
    txt('LAGUNA STAR', -7.4, 0, 1.2, 11, -Math.PI / 2); txt('12.8t', -4.0, 7.3, 1.5, 3.45, -Math.PI / 2)
    txt('22', 0, -10.55, 0.6, 0.9, 0); txt('22', 0, 10.55, 0.6, 0.9, Math.PI); txt('22', 10.55, 0, 0.6, 0.9, -Math.PI / 2)
    x.strokeStyle = '#0c0c0c'; x.lineWidth = 0.3; x.beginPath(); x.moveTo(-10.45, -0.8); x.lineTo(-10.1, 0); x.lineTo(-10.45, 0.8); x.stroke()
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }, [])
  return (
    <group>
      {/* ---- Deck E: passarelas para o Pipe Deck, com os degraus de descida a re ---- */}
      {[1, -1].map(s => { const za = s > 0 ? UP.cat.z0 : mz(UP.cat.z1), zb = za + (UP.cat.z1 - UP.cat.z0), zc = (za + zb) / 2, w = zb - za
        return <group key={s}>
          {/* saindo do Deck E: 4 degraus subindo, plato e 4 degraus descendo no Pipe Deck */}
          <Box s={[XS - UP.cat.x0 - 2 * UP.cat.run, 0.08, w]} p={[(XS + UP.cat.x0) / 2, 6.6 + UP.cat.up - 0.04, zc]} c={GRAT} />
          <RailSeg a={[UP.cat.x0 + UP.cat.run, za]} b={[XS - UP.cat.run, za]} y={6.6 + UP.cat.up} /><RailSeg a={[UP.cat.x0 + UP.cat.run, zb]} b={[XS - UP.cat.run, zb]} y={6.6 + UP.cat.up} />
          <Stair x0={UP.cat.x0} x1={UP.cat.x0 + UP.cat.run} y0={PIPE} y1={6.6 + UP.cat.up} zc={zc} w={w - 0.1} />
          <Stair x0={XS} x1={XS - UP.cat.run} y0={6.6} y1={6.6 + UP.cat.up} zc={zc} w={w - 0.1} />
        </group> })}
      {/* ---- Pipe Deck: piso, estaleiros de tubos (postes brancos) e conteineres ---- */}
      <Box s={[PCUT.x - UP.pipe.x0, 0.06, UP.pipe.hw * 2]} p={[(UP.pipe.x0 + PCUT.x) / 2, PIPE - 0.03, CL]} c="#9aa0a4" />
      <Box s={[UP.pipe.x1 - PCUT.x, 0.06, CL + UP.pipe.hw - PCUT.z]} p={[(UP.pipe.x1 + PCUT.x) / 2, PIPE - 0.03, (CL + UP.pipe.hw + PCUT.z) / 2]} c="#9aa0a4" />

      {[-52, -46, -40, -34].map(x => [-9, -3, 3, 9].map(z => <Box key={`${x}${z}`} s={[0.5, 3.2, 0.5]} p={[x, PIPE + 1.6, CL + z]} c={WHITE} />))}
      {[-6, 0, 6].map(z => <Box key={z} s={[22, 1.6, 4.6]} p={[-43, PIPE + 0.8, CL + z]} c="#7d6a55" rough={0.9} />)}
      {[-12.5, 12.5].map(z => <Box key={z} s={[24, 1.4, 4.6]} p={[-52, PIPE + 0.7, CL + z]} c="#7d6a55" rough={0.9} />)}
      {[-8, 8].map(z => <Box key={`r${z}`} s={[7, 1.5, 9]} p={[-61.5, PIPE + 0.75, CL + z]} c="#7d6a55" rough={0.9} />)}
      {/* pipe cat walk, no eixo, a re (planta do Pipe Deck) */}
      <Box s={[12, 0.5, 2.2]} p={[UP.pipe.x0 + 5, PIPE + 0.25, CL]} c="#6b737a" />
      <PipeDeckRoutes /><DeckCrane s={1} /><DeckCrane s={-1} />
      {[[-56.5, -7, '#2c5fa8'], [-56.5, 4, WHITE], [-32.5, 0, WHITE], [-32.5, 12, '#2c5fa8']].map(([x, z, c]) => <Box key={`${x}${z}`} s={[2.4, 2.6, 6]} p={[x as number, PIPE + 1.3, CL + (z as number)]} c={c as string} />)}
      {/* guarda-corpo em toda a volta do Pipe Deck, com aberturas so nas passarelas; a vante-boreste ele acompanha o recorte */}
      <RailSeg a={[UP.pipe.x1, PCUT.z]} b={[UP.pipe.x1, mz(UP.cat.z1) - 0.05]} y={PIPE} /><RailSeg a={[UP.pipe.x1, mz(UP.cat.z0) + 0.05]} b={[UP.pipe.x1, UP.cat.z0 - 0.05]} y={PIPE} /><RailSeg a={[UP.pipe.x1, UP.cat.z1 + 0.05]} b={[UP.pipe.x1, CL + UP.pipe.hw]} y={PIPE} />
      <RailSeg a={[PCUT.x, PCUT.z]} b={[UP.pipe.x1, PCUT.z]} y={PIPE} />
      <RailSeg a={[PCUT.x, CL - UP.pipe.hw]} b={[PCUT.x, PCUT.z]} y={PIPE} />
      <RailSeg a={[UP.pipe.x0, CL + UP.pipe.hw]} b={[UP.pipe.x1, CL + UP.pipe.hw]} y={PIPE} /><RailSeg a={[UP.pipe.x0, CL - UP.pipe.hw]} b={[PCUT.x, CL - UP.pipe.hw]} y={PIPE} />
      <RailSeg a={[UP.pipe.x0, CL - UP.pipe.hw]} b={[UP.pipe.x0, CL + UP.pipe.hw]} y={PIPE} />
      {/* ---- NAV DECK: varandas dos dois bordos, guarda-corpos e o passadico ---- */}
      {[1, -1].map(s => { const zo = s > 0 ? NAV_Z : mz(NAV_Z), ze = s > 0 ? 0 : -BEAM, W = UP.wing, o = s > 0 ? 1 : -1
        return <group key={s}>
          {/* borda do NAV DECK na face do casario (sem varanda lateral), aberta na asa do passadico */}
          <RailSeg a={[XC, zo]} b={[W.x0, zo]} y={NAV} /><RailSeg a={[W.x1, zo]} b={[XFB + 0.6, zo]} y={NAV} />
          {/* asa do passadico: patamar ate a boca toda, piso verde, borda-falsa branca por fora, a re e a vante */}
          <Box s={[W.x1 - W.x0, 0.1, Math.abs(ze - zo)]} p={[(W.x0 + W.x1) / 2, NAV - 0.05, (ze + zo) / 2]} c="#b9bdbf" />
          <Box s={[W.x1 - W.x0 - 0.3, 0.03, Math.abs(ze - zo) + 2.2]} p={[(W.x0 + W.x1) / 2, NAV + 0.015, (ze + zo) / 2 - o * 1.25]} c="#1f6b45" rough={0.95} />
          <Box s={[W.x1 - W.x0, 1.15, 0.1]} p={[(W.x0 + W.x1) / 2, NAV + 0.575, ze - o * 0.05]} c={WHITE} />
          {[W.x0, W.x1].map(x => <Box key={x} s={[0.1, 1.15, Math.abs(ze - zo)]} p={[x, NAV + 0.575, (ze + zo) / 2]} c={WHITE} />)}
          <Box s={[W.x1 - W.x0, 0.06, 0.16]} p={[(W.x0 + W.x1) / 2, NAV + 1.18, ze - o * 0.05]} c={YEL} />
        </group> })}
      <Box s={[0.7, 0.1, z1 - z0 + 0.3]} p={[XFB + 0.3, NAV - 0.05, (z0 + z1) / 2]} c="#b9bdbf" />
      <RailSeg a={[XFB + 0.6, z0 - 0.15]} b={[XFB + 0.6, z1 + 0.15]} y={NAV} />
      {/* borda de re do NAV DECK: guarda-corpo com abertura na chegada de cada escada do Deck E */}
      <RailSeg a={[XC, ST.zTop - 0.05]} b={[XC, mz(ST.zTop - 0.05)]} y={NAV} />
      {/* passadico: casa branca com a faixa de janelas a vante e nos bordos */}
      <Box s={[HX1 - WX0, BRF - NAV - 0.12, WZ1 - WZ0]} p={[(WX0 + HX1) / 2, (NAV + BRF - 0.12) / 2, CL]} c={WHITE} rough={0.6} />
      {/* rota de fuga nos dois bordos do passadico, da faixa de re ate a asa; a boreste passa entre a quina do passadico e o pedestal */}
      {[1, -1].map(sd => <Lane key={sd} x0={XC + 1.0} x1={UP.wing.x0} z0={CL + sd * 10.1 - 0.5} z1={CL + sd * 10.1 + 0.5} y={NAV} arrows={[[-13, CL + sd * 10.1], [-8.5, CL + sd * 10.1], [-5, CL + sd * 10.1]]} dir={0} />)}
      {/* teto do passadico (conves da sala de briefing): mais largo que as paredes, em balanco sobre a passagem dos bordos */}
      <Box s={[HX1 - HX0, 0.14, HZ1 - HZ0]} p={[(HX0 + HX1) / 2, BRF - 0.07, CL]} c="#c3c6c8" />
      <Box s={[0.08, 1.1, WZ1 - WZ0 - 1]} p={[HX1 + 0.02, NAV + 1.75, CL]} c="#1c3550" rough={0.25} />
      {[WZ0, WZ1].map(z => <Box key={z} s={[7, 1.1, 0.08]} p={[HX1 - 3.7, NAV + 1.75, z + (z < CL ? -0.02 : 0.02)]} c="#1c3550" rough={0.25} />)}
      {Array.from({ length: 9 }, (_, i) => <Box key={i} s={[0.1, 1.14, 0.14]} p={[HX1 + 0.04, NAV + 1.75, WZ0 + 1.5 + i * ((WZ1 - WZ0 - 3) / 8)]} c={WHITE} />)}
      {/* portas da face de re do passadico: para dentro do pe das escadas, com passagem livre (posicao PROVISORIA) */}
      <Box s={[0.06, 2.0, 0.9]} p={[WX0 - 0.02, NAV + 1.0, CL - 4.9]} c="#dfe2e3" /><Box s={[0.06, 2.0, 0.9]} p={[WX0 - 0.02, NAV + 1.0, CL + 4.9]} c="#dfe2e3" />
      {/* a casa de maquinas do elevador (bloco cinza com escada amarela) foi retirada: nao existe a bordo (Gilney, 13/12/2026) */}
      {/* hidrantes a vante e a faixa de rota de fuga a re, entre as escadas e o guarda-corpo que da para o Pipe Deck */}
      <Hydrant p={[XFB - 0.4, NAV, z1 - 2.2]} rot={Math.PI / 2} /><Hydrant p={[XFB - 0.4, NAV, z0 + 2.2]} rot={Math.PI / 2} />
      <Lane x0={XC + 0.08} x1={XC + 1.0} z0={CL} z1={CL + UP.st1.zl} y={NAV} arrows={[[XC + 0.54, CL + 3], [XC + 0.54, CL + 8]]} dir={-Math.PI / 2} alongZ />
      <Lane x0={XC + 0.08} x1={XC + 1.0} z0={CL - UP.st1.zl} z1={CL} y={NAV} arrows={[[XC + 0.54, CL - 3], [XC + 0.54, CL - 8]]} dir={Math.PI / 2} alongZ />
      {/* guindaste de servico do helideck / de provisoes (Helideck_Service_Crane, DF38160): SWL 10 t, raio de 5,2 a 23,5 m,
          modelo CAD tools/cad/guindastes.py pelo OY-21. No NAVI deck a boreste e a re: 4,83 m a vante da face de re do casario (3 130 mm no OY-21, mais 1,7 m por correcao de Gilney em 13/12/2026) e a
          12,4 m da linha de centro (planta, por escala); plataforma de giro a 8,3 m do conves e lanca a 10,9 m; estivado com a lanca atravessada
          para bombordo, 7,1 graus para re, apoiada no descanso do teto do passadico, a 6 240 mm da linha de centro. */}
      {/* lanca estivada 4 graus para re do traves (7,1 no OY-21): com o pedestal 1,7 m mais a vante, e este angulo que poe as
          quatro pernas do berco sobre o teto do passadico; com 7,1 graus as duas de re ficavam fora da borda (Gilney, 13/12/2026) */}
      <group position={[UP.hcrane[0], NAV, UP.hcrane[1]]} rotation={[0, -(Math.PI / 2 + 0.07), 0]}><primitive object={gHeli} /></group>
      {/* ---- escadas de re: do NAV DECK para o conves da sala de briefing ---- */}
      {[1, -1].map(s => { const t = UP.st1, xc = (t.x0 + t.x1) / 2, zt = CL + s * t.zb, ze = CL + s * t.zl
        return <group key={s}>
          <group position={[xc, 0, CL]} rotation={[0, -s * Math.PI / 2, 0]}><Stair x0={t.za} x1={t.zb} y0={NAV} y1={BRF} zc={0} w={1.1} /></group>
          {/* patamar no topo, com guarda-corpo a re e por fora; a saida e para vante, para o conves */}
          <Box s={[t.x1 - t.x0 + 0.2, 0.1, Math.abs(ze - zt)]} p={[xc, BRF - 0.05, (zt + ze) / 2]} c="#c3c6c8" />
          <RailSeg a={[t.x0 - 0.1, zt]} b={[t.x0 - 0.1, ze]} y={BRF} /><RailSeg a={[t.x0 - 0.1, ze]} b={[t.x1, ze]} y={BRF} />
        </group> })}
      {/* ---- conves da sala de briefing (teto do passadico) ---- */}
      <Box s={[HX1 - HX0 + 0.3, 0.12, HZ1 - HZ0 + 0.3]} p={[(HX0 + HX1) / 2, BRF - 0.06, CL]} c="#c3c6c8" />
      <RailSeg a={[HX0, HZ0]} b={[HX1, HZ0]} y={BRF} /><RailSeg a={[HX0, HZ1]} b={[HX1, HZ1]} y={BRF} />
      <RailSeg a={[HX0, CL - UP.st1.zb]} b={[HX0, CL + UP.st1.zb]} y={BRF} />
      {[[HZ0, CL - gapR[1]], [CL - gapR[0], CL - FWD.hw - 0.05], [CL + FWD.hw + 0.05, CL + gapR[0]], [CL + gapR[1], HZ1]].map(([a, b]) => <RailSeg key={a} a={[HX1, a]} b={[HX1, b]} y={BRF} />)}
      {/* sala de briefing: porta a re, placa e janelas */}
      <Box s={[RX1 - RX0, 2.7, RZ1 - RZ0]} p={[(RX0 + RX1) / 2, BRF + 1.35, CL]} c={WHITE} rough={0.6} />
      <Box s={[0.05, 2.0, 0.95]} p={[RX0 - 0.02, BRF + 1.0, CL]} c="#dfe2e3" />
      {[RZ0, RZ1].map(z => <Box key={z} s={[4, 0.9, 0.06]} p={[(RX0 + RX1) / 2, BRF + 1.6, z + (z < CL ? -0.02 : 0.02)]} c="#1c3550" rough={0.25} />)}
      <mesh position={[RX0 - 0.04, BRF + 1.7, CL + 2.4]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[1.8, 0.9]} /><meshBasicMaterial map={placa} side={THREE.DoubleSide} /></mesh>
      {/* biruta: no teto da sala de briefing, do lado de bombordo (Gilney, 09/12/2026). Altura do mastro: PROVISORIO */}
      <Cyl r={0.05} h={3.2} p={[(RX0 + RX1) / 2, BRF + 2.7 + 1.6, RZ1 - 0.5]} c={WHITE} seg={8} />
      <Box s={[0.4, 0.1, 0.4]} p={[(RX0 + RX1) / 2, BRF + 2.75, RZ1 - 0.5]} c={WHITE} />
      <mesh position={[(RX0 + RX1) / 2 - 0.7, BRF + 2.7 + 3.05, RZ1 - 0.5]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.3, 1.5, 10, 1, true]} /><meshStandardMaterial color="#f08a1c" side={THREE.DoubleSide} /></mesh>
      {/* mastro, radomes e a caixa vermelha */}
      {/* mastro do navio sobre o teto da sala de briefing, no eixo (Gilney, 13/12/2026), pelo desenho Samsung EF38150 rev. C
          (arranjo de antenas e agulha magnetica): tronco, plataformas a 3,15, 5,95 e 9,4 m do teto, radar banda X a boreste,
          torre do radar banda S a bombordo, mastro trelicado ate 15,25 m e antenas de topo (tools/cad/mastro.py).
          No desenho o centro do tronco fica na caverna 102,6 (x = -9,1); aqui fica em x = -8,0 para o tronco e a escada
          caberem no teto da sala, que no simulador termina em x = -9,4. PROVISORIO: medidas por escala, +-0,2 m */}
      <group position={[RX0 + 1.4, BRF + 2.7, CL]}><primitive object={gMastro} /></group>
      <Radome p={[-6.6, BRF, CL - 8.5]} r={1.6} /><Radome p={[-6.6, BRF, CL + 8.5]} r={1.6} /><Radome p={[-1.6, BRF, CL - 10.8]} r={1.0} /><Radome p={[-1.6, BRF, CL + 10.8]} r={1.0} />
      {/* ponto de encontro a vante da sala de briefing: colunas em laranja e posicoes 1 a 90 */}
      {/* contagem GLOBAL do POB (Gilney, 10/12/2026): 180 posicoes, 90 do lado de bombordo (1 a 90) e 90 do lado de boreste
          (91 a 180), separados por uma coluna em branco de 1,1 m no eixo, entre as listras laranjas dos dois blocos. Numeracao por bordo: PROVISORIA */}
      <Muster x0={MB.x0} x1={MB.x1} z0={CL + MB.zi} z1={CL + MB.zo} y={BRF} cols={MB.cols} rows={MB.rows} alongZ rev />
      <Muster x0={MB.x0} x1={MB.x1} z0={CL - MB.zo} z1={CL - MB.zi} y={BRF} cols={MB.cols} rows={MB.rows} alongZ start={91} rev />
      {/* passarelas laterais (13/12/2026): da borda de vante do conves ate o pe da rampa de cada acesso, com guarda-corpo dos
          dois lados e duas longarinas por baixo, da borda do conves a primeira viga da estrutura do helideck */}
      {[1, -1].map(sd => { const zc = CL + sd * LATW.z, L = LATW.x1 - HX1
        return <group key={sd}>
          <Box s={[L, 0.06, LATW.hw * 2]} p={[HX1 + L / 2, BRF - 0.03, zc]} c={GRAT} />
          {[-1, 1].map(k => <Box key={k} s={[XFB - HX1, 0.2, 0.1]} p={[(HX1 + XFB) / 2, BRF - 0.16, zc + k * (LATW.hw - 0.05)]} c={WHITE} />)}
          {/* os dois guarda-corpos terminam onde encontram a linha do guarda-corpo da rampa; do lado de dentro, um trecho curto
              na direcao da rampa fecha a quina */}
          <RailSeg a={[HX1, zc + sd * LATW.hw]} b={[LATW.px - 0.22, zc + sd * LATW.hw]} y={BRF} />
          <RailSeg a={[HX1, zc - sd * LATW.hw]} b={[LATW.px + 0.22, zc - sd * LATW.hw]} y={BRF} />
          <RailSeg a={[LATW.px + 0.22, zc - sd * LATW.hw]} b={[LATW.px + 0.41, zc - sd * 0.41]} y={BRF} />
        </group> })}
      {/* ---- escadas de vante: do conves da sala de briefing para o helideck ---- */}
      <HeliAccess s={1} /><HeliAccess s={-1} />
      {/* ---- helideck: octogono verde, circulo e H, rede de protecao, trelica de apoio e canhoes de espuma ---- */}
      <mesh position={[cx, HELI - 0.2, CL]} rotation={[0, Math.PI / 8, 0]}><cylinderGeometry args={[RO, RO, 0.4, 8]} /><meshStandardMaterial color={GREEN} roughness={0.9} /></mesh>
      <mesh position={[cx, HELI + 0.012, CL]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, -1, 1]}><planeGeometry args={[22.2, 22.2]} /><meshBasicMaterial map={hTex} transparent side={THREE.DoubleSide} /></mesh>
      {/* 26 luzes verdes de perimetro, 4 holofotes, biruta e luz de status (Helideck.pdf, 10112-0001, notas h e i) */}
      {Array.from({ length: 26 }, (_, i) => { const t = (i / 26) * Math.PI * 2, q = ((t + Math.PI / 8) % (Math.PI / 4)) - Math.PI / 8, rr = (r - 0.12) / Math.cos(q)
        return <mesh key={i} position={[cx + Math.cos(t) * rr, HELI + 0.09, CL + Math.sin(t) * rr]}><cylinderGeometry args={[0.07, 0.09, 0.16, 8]} /><meshStandardMaterial color="#2fe07a" emissive="#1c9a4c" /></mesh> })}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => <group key={`${a}${b}`} position={[cx + a * 3.5, HELI - 0.3, CL + b * (r + 0.55)]}><Cyl r={0.04} h={0.35} p={[0, 0.175, 0]} c={WHITE} seg={6} /><Box s={[0.3, 0.18, 0.26]} p={[0, 0.42, 0]} c="#3a4047" /><Box s={[0.02, 0.14, 0.22]} p={[0, 0.42, -b * 0.135]} r={[0, Math.PI / 2, 0]} c="#f4f1d8" /></group>)}
      {/* armarios vermelhos de fibra no conves da sala de briefing (Helideck.pdf p. 692-693): um "EMERGENCY EQUIPMENT" e dois
          "FIREMAN'S EQUIPMENT"; dois extintores de po de 25 kg e um de CO2 de 20 kg com lanca. Posicao: PROVISORIO */}
      {/* dois armarios das palamentas de combate a incendio, um ao lado de cada antena redonda de vante; o do meio foi retirado
          (Gilney, 09/12/2026). Portas para re, com a placa "FIREMAN'S EQUIPMENT" (nome do Helideck.pdf p. 692-693) */}
      {ARMARIOS.map(([x, z], i) => { const sd = i ? -1 : 1
        return <group key={i}>
          <Locker i={i} p={[x, BRF, z]} placa={placaArm} />
          {/* extintores sobre rodas, ao lado do armario (lado de fora): dois de po de 25 kg e um de CO2 de 20 kg com lanca */}
          <group position={[x + 0.3, BRF, z + sd * 0.95]}><mesh position={[0, 0.6, 0]}><capsuleGeometry args={[0.16, 0.55, 5, 12]} /><meshStandardMaterial color="#c0201c" roughness={0.45} /></mesh><Cyl r={0.12} h={0.05} p={[0, 0.12, 0.2]} rot={[Math.PI / 2, 0, 0]} c="#141516" seg={12} /></group>
          {sd > 0 && <group position={[x + 0.3, BRF, z + 1.45]}><mesh position={[0, 0.6, 0]}><capsuleGeometry args={[0.13, 0.7, 5, 12]} /><meshStandardMaterial color="#c0201c" roughness={0.45} /></mesh><Cyl r={0.02} h={1.1} p={[0.2, 0.7, 0]} c="#1c1f22" seg={6} /></group>}
        </group> })}
      {/* ---- terceiro caminho: passarela sob o helideck, escada para bombordo, patamar do canhao de proa e lance curto ---- */}
      <Box s={[FWD.x1 - HX1, 0.06, FWD.hw * 2]} p={[(HX1 + FWD.x1) / 2, BRF - 0.03, CL]} c={GRAT} />
      {[-1, 1].map(sd => <Box key={sd} s={[FWD.x1 - HX1, 0.2, 0.08]} p={[(HX1 + FWD.x1) / 2, BRF - 0.16, CL + sd * FWD.hw]} c={WHITE} />)}
      <RailSeg a={[HX1, CL - FWD.hw]} b={[FWD.x1, CL - FWD.hw]} y={BRF} /><RailSeg a={[HX1, CL + FWD.hw]} b={[FWD.x0, CL + FWD.hw]} y={BRF} /><RailSeg a={[FWD.x1, CL - FWD.hw]} b={[FWD.x1, CL + FWD.hw]} y={BRF} />
      <group position={[(FWD.x0 + FWD.x1) / 2, 0, CL]} rotation={[0, -Math.PI / 2, 0]}><Stair x0={FWD.hw} x1={FWD.zs} y0={BRF} y1={HL} zc={0} w={1.1} /></group>
      <Box s={[FWD.x1 - FWD.xf - FWD.top, 0.08, FWD.zl - FWD.zs]} p={[(FWD.xf + FWD.top + FWD.x1) / 2, HL - 0.04, CL + (FWD.zs + FWD.zl) / 2]} c={GRAT} />
      {/* estacao do canhao de proa, no mesmo padrao das de re: armario de espuma com o piso vermelho, tanque de 200 L e a caixa
          vermelha e preta (o canhao, o estrado e a caixa de botoeiras sao desenhados com os das outras estacoes) */}
      <ProaStation />
      <RailSeg a={[FWD.x1, CL + FWD.zs]} b={[FWD.x1, CL + FWD.zl]} y={HL} /><RailSeg a={[FWD.xf + FWD.top, CL + FWD.zl]} b={[FWD.x1, CL + FWD.zl]} y={HL} />
      <RailSeg a={[FWD.xf + FWD.top, CL + FWD.zc + 0.6]} b={[FWD.xf + FWD.top, CL + FWD.zl]} y={HL} /><RailSeg a={[FWD.xf + FWD.top, CL + FWD.zs]} b={[FWD.x0, CL + FWD.zs]} y={HL} />
      <Stair x0={FWD.xf + FWD.top + 0.05} x1={FWD.xf + 0.05} y0={HL} y1={HELI} zc={CL + FWD.zc} w={1.0} />
      {/* sustentacao da passarela, da escada e do patamar do canhao de proa (Gilney, 09/12/2026: nada solto no ar). PROVISORIO:
          o arranjo real NAO FOI ENCONTRADO. Sob o helideck, quadros de suspensao (dois tirantes, travessa embaixo da passarela e
          travessa em cima, encostada na viga longitudinal do eixo). Na borda de vante, uma viga de borda; dela saem tres consoles
          para vante, por baixo do patamar e no eixo; do console do eixo pendem os dois ultimos quadros, junto ao pe da escada. */}
      <Box s={[0.4, 0.5, 2 * r * Math.tan(Math.PI / 8)]} p={[cx + r - 0.25, HELI - 0.75, CL]} c={WHITE} />
      {[0, FWD.zs + 0.2, FWD.zl - 0.2].map(z => <Box key={z} s={[FWD.x1 - (cx + r - 0.45), 0.3, 0.2]} p={[(cx + r - 0.45 + FWD.x1) / 2, HL - 0.15, CL + z]} c={WHITE} />)}
      {[...Array.from({ length: 6 }, (_, i) => [9.5 + i * 4, HELI - 1.0]), [FWD.xf + 0.8, HL - 0.3], [FWD.x0 - 0.3, HL - 0.3]].map(([x, yt]) => <group key={x}>
        {[-1, 1].map(sd => <Cyl key={sd} r={0.03} h={yt - BRF + 0.2} p={[x, (yt + BRF - 0.2) / 2, CL + sd * (FWD.hw + 0.05)]} c={WHITE} seg={6} />)}
        <Box s={[0.12, 0.12, 2 * FWD.hw + 0.25]} p={[x, BRF - 0.26, CL]} c={WHITE} />
        <Box s={[0.14, 0.16, 2 * FWD.hw + 0.25]} p={[x, yt + 0.08, CL]} c={WHITE} />
      </group>)}
      {/* rede de protecao, com aberturas nas tres escadas curtas dos patamares dos canhoes */}
      <mesh geometry={rede[0]} position={[0, HELI - 0.35, 0]}><meshBasicMaterial color="#6f7f8c" transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={rede[1]} position={[0, HELI - 0.35, 0]}><meshBasicMaterial color="#e9eef1" side={THREE.DoubleSide} /></mesh>
      {/* estrutura de apoio em aco (4 colunas H800x300, quadros de tubos em +36600 e +31615, trelica entre +43250 e +46800) e
          armacao de aluminio I470, pelo AY-06 da Bayards (tools/cad/helideck.py). Origem do modelo: centro, no topo do piso. */}
      <group position={[cx, HELI, CL]}><primitive object={gDeck} /></group>
      {/* tres canhoes: proa, boreste e bombordo do helideck, cada um em sua plataforma, apontados para o centro */}
      {/* estrados atras dos canhoes, um degrau acima do patamar, para alcancar a manopla */}
      {PLATS.map((q, i) => <group key={i} position={[q.c[0], HL, q.c[1]]} rotation={[0, -Math.atan2(q.u[1], q.u[0]), 0]}>
        <Box s={[q.len, PLAT_H, 2 * q.hw]} p={[0, PLAT_H / 2, 0]} c={GRAT} />
        {[-1, 1].map(sd => <Box key={sd} s={[q.len, 0.03, 0.06]} p={[0, PLAT_H + 0.005, sd * (q.hw - 0.03)]} c={YEL} />)}
        {[-1, 1].map(sd => <Box key={`e${sd}`} s={[0.06, 0.03, 2 * q.hw]} p={[sd * (q.len / 2 - 0.03), PLAT_H + 0.005, 0]} c={YEL} />)}
      </group>)}
      {BICO.map(([bx, bz], i) => <group key={i} position={[bx, HL, bz]} rotation={[0, Math.atan2(-(CL - bz), cx - bx), 0]}><Mss08 i={i} /></group>)}
      <Jatos />
      {/* caixas de partida dos canhoes ("FOAM MONITORS STARTER BOX"), viradas para dentro do patamar; por par: verde ABRE (a
          esquerda de quem olha, acende com o canhao aberto) e vermelho FECHA (a direita). Linhas: proa, BB e BE (Gilney, 09/12/2026) */}
      {CAIXAS.map(([x, z], k) => <StarterBox key={k} p={[x, HL, z]} rot={k === 2 ? Math.PI : (k ? 1 : -1) * Math.PI / 4} />)}
    </group>
  )
}
