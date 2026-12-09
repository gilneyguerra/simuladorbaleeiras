import { Stinger, STG } from './Rescue'
import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { B as RB, C, HZ, RAFTS, RZ, base, hookAnim, hx, inflate, launched, pinOut, raftPos, shk, tugPoint, type Raft as RaftSt } from '../sim/raft'
import { LADS, LADX, LADZ, LEN } from '../sim/ladder'
import { M } from '../sim/state'
import { WATER_Y } from '../sim/dims'
import * as THREE from 'three'
import { Box, Cyl, RailSeg } from './util'
import { UP, LAT_Z, XFB, BEAM, BOAT_ST, CARTS, DECK_A, DECK_B, RISE, ST, XAFT, XC, XLANE, XS, ZE, ZR_IN, mz } from '../sim/nav'

// Rota de fuga das baleeiras ate a estacao da balsa (Deck B) e a do bote de resgate (Deck A).
// Disposicao: gravacoes do tour Matterport do Laguna Star (dez/2026); ver sim/nav.ts. Medidas PROVISORIAS.
// As estacoes da balsa e do bote estao so esbocadas; os detalhes de manobra vem depois.

const DECK = '#b8b1a2', WHITE = '#ecebe6', YEL = '#f2c20a', GREEN = '#2f6b4a', TREAD = '#2f6b4a'
const ZW = -7.7        // face da antepara de bombordo do casario
const B = DECK_B, A = DECK_A

function Slab({ x0, x1, z0, z1, y, c = DECK }: { x0: number; x1: number; z0: number; z1: number; y: number; c?: string }) {
  return (
    <group>
      <Box s={[x1 - x0, 0.14, z1 - z0]} p={[(x0 + x1) / 2, y - 0.07, (z0 + z1) / 2]} c={c} rough={0.95} />
      <Box s={[x1 - x0, 0.02, z1 - z0]} p={[(x0 + x1) / 2, y - 0.15, (z0 + z1) / 2]} c={WHITE} />
    </group>
  )
}

/** Escada reta ao longo de x: do topo (x1, y) ate o pe (x0, y - RISE), entre z0 e z1. */
function Stair({ xTop, xFoot, yTop, rise, z0, z1 }: { xTop: number; xFoot: number; yTop: number; rise: number; z0: number; z1: number }) {
  const run = xFoot - xTop, len = Math.hypot(run, rise), ang = Math.atan2(-rise, run)   // inclinacao no plano x-y
  const n = Math.round(rise / 0.235), zc = (z0 + z1) / 2, w = z1 - z0
  const mid: [number, number] = [(xTop + xFoot) / 2, yTop - rise / 2]
  const treads = []
  for (let i = 1; i < n; i++) {
    const x = xTop + (run * i) / n, y = yTop - (rise * i) / n
    treads.push(<Box key={i} s={[0.27, 0.035, w - 0.12]} p={[x, y, zc]} c={TREAD} rough={0.9} />)
    treads.push(<Box key={`n${i}`} s={[0.04, 0.037, w - 0.12]} p={[x - Math.sign(run) * 0.13, y, zc]} c="#e9e7df" />)
  }
  return (
    <group>
      {treads}
      <Box s={[0.3, 0.04, w - 0.12]} p={[xFoot - Math.sign(run) * 0.02, yTop - rise + 0.03, zc]} c={YEL} />
      {[z0 + 0.04, z1 - 0.04].map(z => (
        <group key={z}>
          <Box s={[len, 0.2, 0.05]} p={[mid[0], mid[1] - 0.06, z]} r={[0, 0, ang]} c={YEL} />
          <Box s={[len, 0.045, 0.045]} p={[mid[0], mid[1] + 0.95, z]} r={[0, 0, ang]} c={YEL} />
          <Box s={[len, 0.035, 0.035]} p={[mid[0], mid[1] + 0.5, z]} r={[0, 0, ang]} c={YEL} />
          {[0.08, 0.5, 0.92].map(t => <Cyl key={t} r={0.022} h={1.0} p={[xTop + run * t, yTop - rise * t + 0.47, z]} c={YEL} seg={8} />)}
        </group>
      ))}
    </group>
  )
}

/** Lance transversal da torre de escadas: topo a bombordo (ST.zTop), pe a boreste (ST.zFoot). */
function StairZ({ yTop }: { yTop: number }) {
  return (
    <group rotation={[0, Math.PI / 2, 0]}>
      <Stair xTop={-ST.zTop} xFoot={-ST.zFoot} yTop={yTop} rise={RISE} z0={ST.x0} z1={ST.x1} />
    </group>
  )
}

/** Passadico da face de re num conves: faixa de re e os dois patamares, deixando o vao da escada. */
function Walkway({ y }: { y: number }) {
  return (
    <group>
      <Slab x0={XS} x1={XLANE} z0={ZE} z1={ZW} y={y} />
      <Slab x0={XLANE} x1={XC} z0={ST.zTop} z1={ZW} y={y} />
      <Slab x0={XLANE} x1={XC} z0={ZE} z1={ST.zFoot} y={y} />
      <RailSeg a={[XLANE, ST.zFoot]} b={[XLANE, ST.zTop]} y={y} />
    </group>
  )
}

/** Gaiola de tela branca junto a antepara (vista nos Decks B e A). */
function Cage({ y }: { y: number }) {
  return (
    <group>
      <mesh position={[-16.78, y + 1.1, -4.45]}><boxGeometry args={[0.5, 2.2, 1.1]} /><meshStandardMaterial color="#f1f0ea" transparent opacity={0.55} /></mesh>
      {[-5.0, -3.9].map(z => <Box key={z} s={[0.05, 2.2, 0.05]} p={[-17.03, y + 1.1, z]} c={WHITE} />)}
      <Box s={[0.05, 0.05, 1.1]} p={[-17.03, y + 2.2, -4.45]} c={WHITE} />
    </group>
  )
}

function arrowTex() {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128
  const x = cv.getContext('2d')!
  x.fillStyle = '#f2f1ea'; x.beginPath()
  x.moveTo(64, 10); x.lineTo(112, 62); x.lineTo(82, 62); x.lineTo(82, 118); x.lineTo(46, 118); x.lineTo(46, 62); x.lineTo(16, 62); x.closePath(); x.fill()
  return new THREE.CanvasTexture(cv)
}

/** Faixa verde da rota de fuga com setas brancas. dir: angulo da seta no piso (0 = aponta para vante). */
/** Ponto de encontro pintado no piso (Gilney, 09/12/2026): colunas separadas por listras laranja e, em cada posicao, um
 *  circulo preto com o numero em branco, de 1 a cols x rows. Sem alongZ, as colunas se sucedem ao longo de x (listras
 *  atravessadas) e os numeros se leem de frente para bombordo; com alongZ, sucedem-se ao longo de z e leem-se de frente
 *  para vante. flip: bordo espelhado. PROVISORIO: numero de colunas, espacamento e sentido da numeracao. */
export function Muster({ x0, x1, z0, z1, y, cols, rows, alongZ, flip }: { x0: number; x1: number; z0: number; z1: number; y: number; cols: number; rows: number; alongZ?: boolean; flip?: boolean }) {
  const tex = useMemo(() => { const k = 110, W = Math.round((x1 - x0) * k), H = Math.round((z1 - z0) * k), c = document.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d')!; g.clearRect(0, 0, W, H)
    const cw = (alongZ ? H : W) / cols, rh = (alongZ ? W : H) / rows, r = Math.min(cw, rh, 0.5 * k) * 0.42
    g.fillStyle = '#f08a24'
    for (let i = 0; i <= cols; i++) { const p = Math.min((alongZ ? H : W) - 4, Math.max(0, i * cw - 2)); if (alongZ) g.fillRect(0, p, W, 5); else g.fillRect(p, 0, 5, H) }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(r * 1.05)}px Arial, Helvetica, sans-serif`
    for (let ci = 0; ci < cols; ci++) for (let ri = 0; ri < rows; ri++) {
      const px = alongZ ? (ri + 0.5) * rh : (ci + 0.5) * cw, py = alongZ ? (ci + 0.5) * cw : (ri + 0.5) * rh
      g.save(); g.translate(px, py); g.fillStyle = '#111'; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill()
      g.rotate(alongZ ? Math.PI / 2 : 0); if (flip) g.scale(-1, 1)
      g.fillStyle = '#fff'; g.fillText(String(ci * rows + ri + 1), 0, r * 0.06); g.restore() }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }, [x0, x1, z0, z1, cols, rows, alongZ, flip])
  return <mesh position={[(x0 + x1) / 2, y + 0.03, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, -1, 1]}><planeGeometry args={[x1 - x0, z1 - z0]} /><meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} /></mesh>
}

export function Lane({ x0, x1, z0, z1, y, arrows = [], dir = 0, alongZ }: { x0: number; x1: number; z0: number; z1: number; y: number; arrows?: [number, number][]; dir?: number; alongZ?: boolean }) {
  const tex = useMemo(arrowTex, [])
  return (
    <group>
      {/* duas camadas (Gilney, 09/12/2026): contorno branco por baixo, em toda a volta, e o verde por cima. Onde duas faixas se
          encostam ou se cruzam, o verde de uma cobre o contorno da outra: a pintura fica continua nas curvas e o branco so
          aparece no contorno de fora do conjunto. */}
      <Box s={[x1 - x0 + 0.14, 0.01, z1 - z0 + 0.14]} p={[(x0 + x1) / 2, y + 0.01, (z0 + z1) / 2]} c="#e9e7df" />
      <Box s={[x1 - x0, 0.012, z1 - z0]} p={[(x0 + x1) / 2, y + 0.014, (z0 + z1) / 2]} c={GREEN} rough={0.9} />
      {arrows.map(([ax, az], i) => (
        <mesh key={i} position={[ax, y + 0.022, az]} rotation={[-Math.PI / 2, 0, -Math.PI / 2 + dir]}>
          <planeGeometry args={[0.55, 0.8]} /><meshBasicMaterial map={tex} transparent />
        </mesh>
      ))}
    </group>
  )
}

/** Balsa salva-vidas no casulo, deitada ao longo de x. */
function Raft({ p }: { p: [number, number, number] }) {
  return (
    <group position={p}>
      <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.36, 0.75, 8, 20]} /><meshStandardMaterial color="#f1f0ea" roughness={0.5} /></mesh>
      {[-0.28, 0.28].map(x => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.368, 0.368, 0.05, 20]} /><meshStandardMaterial color="#d9d7cf" /></mesh>)}
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.372, 0.372, 0.03, 20]} /><meshStandardMaterial color="#8d8f8c" /></mesh>
    </group>
  )
}

/** Uma balsa no berco. Enquanto ninguem mexe nela, e desenhada simples (casulo, cinta e rampa de pe); quando vira
 *  a balsa do ponto de manobra, ganha as pecas moveis (sim/raft.ts). Tudo no referencial local do bordo. */
function RaftSlot({ r }: { r: RaftSt }) {
  const [live, setLive] = useState(false)
  useFrame(() => { if (!live && ((r === C && RB.near) || r.check >= 0)) setLive(true) })
  const by = base(r)
  if (live) return <LiveRaft r={r} />
  return (
    <group userData={{ dyn: true }}>
      <mesh position={[r.x, r.y, RZ]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.36, 0.75, 6, 16]} /><meshStandardMaterial color="#f1f0ea" roughness={0.5} /></mesh>
      <mesh position={[hx(r), r.y, RZ]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 5]}><torusGeometry args={[0.378, 0.008, 6, 28]} /><meshStandardMaterial color="#cdbf9f" roughness={0.9} /></mesh>
      <Box s={[1.5, 1.35, 0.06]} p={[r.x, by + 1.1, RZ + 0.56]} c={WHITE} />
    </group>
  )
}

/** Pecas moveis da balsa da manobra (sim/raft.ts): pino trava, alavanca, rampa, cinta com gato de escape,
 *  casulo que rola e cai, cabo vermelho e balsa inflando. Formas e posicoes aproximadas das fotos. */
function LiveRaft({ r }: { r: RaftSt }) {
  const RX = r.x, RY = r.y, B = base(r), HX = hx(r), SHK = shk(r)
  const top = useRef<THREE.Group>(null!), strap = useRef<THREE.Group>(null!), infl = useRef<THREE.Group>(null!)
  const ramp = useRef<THREE.Group>(null!), lever = useRef<THREE.Group>(null!), pin = useRef<THREE.Group>(null!), shA = useRef<THREE.Group>(null!), shB = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.Mesh>(null!), tongue = useRef<THREE.Group>(null!), l1 = useRef<THREE.Mesh>(null!), l2 = useRef<THREE.Mesh>(null!), l3 = useRef<THREE.Mesh>(null!)
  const half = useMemo(() => new THREE.SphereGeometry(0.4, 16, 10, 0, Math.PI), [])
  const band = useMemo(() => { const g = new THREE.TorusGeometry(0.378, 0.008, 6, 40); g.scale(1, 1, 5); return g }, [])     // fita chata em volta do casulo
  const v = useMemo(() => new THREE.Vector3(), []), UPV = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const s = (t: number) => (t < 0 ? -1 : M.time - t), e = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }
  const seg = (m: THREE.Mesh, a: number[], b: number[]) => { v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = v.length() || 0.001
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(UPV, v.divideScalar(L)) }
  useFrame(() => {
    const p = raftPos(r), k = inflate(r), hk = hookAnim(r)
    top.current.position.set(RX, p.y, p.z); top.current.rotation.x = p.rot; top.current.visible = k < 0.08
    const po = pinOut(r); pin.current.position.x = po * 0.4; pin.current.rotation.z = -e((s(r.pin) - 1.6) / 0.5) * 1.2; pin.current.visible = s(r.pin) < 2.35
    lever.current.position.z = e(s(r.lever) / 0.9) * 0.3
    ramp.current.rotation.x = e((s(r.lever) - 0.9) / 1.8) * Math.PI / 2
    // gato de escape: o anel sobe, a lingueta abre e a cinta escapa por cima do casulo
    ring.current.position.y = 0.02 + 0.09 * hk.ring; tongue.current.rotation.z = -hk.open * 2.1
    strap.current.rotation.x = -hk.strap * 2.4; strap.current.visible = hk.strap < 0.98
    // casulo abrindo em duas metades e balsa crescendo
    for (const [h, sg] of [[shA, 1], [shB, -1]] as const) { h.current.visible = k > 0.02 && k < 0.6; h.current.position.set(RX + sg * (0.3 + k * 4), p.y - k * 0.3, p.z); h.current.rotation.set(0, sg > 0 ? -Math.PI / 2 : Math.PI / 2, k * 2 * sg) }
    infl.current.visible = k > 0.02; infl.current.scale.set(0.15 + 0.85 * k, 0.1 + 0.9 * e((k - 0.25) / 0.75), 0.15 + 0.85 * k)
    infl.current.position.set(RX, WATER_Y + 0.25 + 0.08 * Math.sin(M.time * 1.3 + r.n), p.z)
    // boca (cabo vermelho): da manilha no berco para dentro do casulo; depois do lancamento, ate a balsa na agua
    const out = launched(r), g = tugPoint(r), edge = [RX, B + 0.47, RZ + 1.95]
    l2.current.visible = l3.current.visible = out
    if (!out) seg(l1.current, SHK, [HX - 0.06, RY - 0.33, RZ - 0.12])
    else { seg(l1.current, SHK, g); seg(l2.current, g, edge); seg(l3.current, edge, [RX, p.y + 0.2 + 0.25 * k, p.z - 1.55 * k]) }   // inflada: a boca chega na borda da balsa, ao lado da entrada
  })
  const INOX = '#c9ccd0', RED = '#c8202a', FITA = '#cdbf9f'
  const ix = (c = INOX) => <meshStandardMaterial color={c} roughness={0.35} metalness={0.6} />
  return (
    <group userData={{ dyn: true }}>
      <group ref={top}><Raft p={[0, 0, 0]} /></group>
      {/* cinta de fita em volta do casulo, com a argola e o gato de escape de inox (foto de Gilney, 07/12/2026) */}
      <group ref={strap} position={[HX, RY, RZ]}>
        <mesh rotation={[0, Math.PI / 2, 0]} geometry={band}><meshStandardMaterial color={FITA} roughness={0.9} /></mesh>
        <group position={[0, 0, HZ - RZ]}>
          <mesh position={[0, 0.19, 0.03]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.028, 0.006, 8, 16]} />{ix()}</mesh>
          {/* haste com olhal em cima e pe em gancho, lingueta articulada embaixo e anel de trava que corre na haste */}
          <mesh position={[0, 0.145, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.018, 0.005, 8, 14]} />{ix()}</mesh>
          <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.26, 8]} />{ix()}</mesh>
          <group ref={tongue} position={[0, -0.13, 0]}>
            <mesh position={[0.022, 0.085, 0]} rotation={[0, 0, -0.12]}><cylinderGeometry args={[0.006, 0.006, 0.18, 8]} />{ix()}</mesh>
            <mesh position={[0.036, 0.185, 0]} rotation={[0, 0, -0.5]}><coneGeometry args={[0.012, 0.04, 8]} />{ix()}</mesh>
            <mesh position={[0.011, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.03, 8]} />{ix()}</mesh>
          </group>
          <mesh ref={ring} position={[0.012, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.024, 0.0045, 8, 16]} />{ix('#e8eaec')}</mesh>
        </group>
      </group>
      {/* no pe do gato: argola e unidade hidrostatica (preta e amarela), cabo branco do elo fraco, manilha vermelha e boca */}
      <mesh position={[HX + 0.011, RY - 0.15, HZ]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.02, 0.005, 8, 14]} />{ix()}</mesh>
      <Cyl r={0.042} h={0.07} p={[HX, RY - 0.225, HZ]} c="#17191b" seg={16} />
      <Cyl r={0.0435} h={0.03} p={[HX, RY - 0.215, HZ]} c="#f2c20a" seg={16} />
      <Cyl r={0.008} h={0.09} p={[HX + 0.03, RY - 0.29, HZ]} c="#f1f0ea" seg={6} />
      <Box s={[0.05, 0.07, 0.035]} p={[SHK[0], SHK[1] + 0.02, SHK[2] + 0.04]} c={RED} />
      <Cyl r={0.008} h={0.12} p={[SHK[0], SHK[1] - 0.03, SHK[2] + 0.04]} c={INOX} seg={6} />
      {[l1, l2, l3].map((m, i) => <mesh key={i} ref={m} visible={i === 0}><cylinderGeometry args={[0.013, 0.013, 1, 6]} /><meshStandardMaterial color={RED} roughness={0.8} /></mesh>)}
      {/* alavanca branca em T sob o berco, com o pino trava em destaque (vermelho, com argola e fiel amarelo) */}
      <Box s={[0.035, 0.2, 0.08]} p={[RX - 0.06, B + 0.34, RZ - 0.5]} c={WHITE} /><Box s={[0.035, 0.2, 0.08]} p={[RX + 0.06, B + 0.34, RZ - 0.5]} c={WHITE} />
      <group ref={lever}>
        <Cyl r={0.022} h={1.5} p={[RX, B + 0.27, RZ - 0.35]} rot={[Math.PI / 2 - 0.22, 0, 0]} c={WHITE} seg={8} />
        <Cyl r={0.03} h={0.42} p={[RX, B + 0.1, RZ - 1.08]} rot={[0, 0, Math.PI / 2]} c={WHITE} seg={8} />
      </group>
      <group ref={pin}>
        <Cyl r={0.016} h={0.34} p={[RX + 0.02, B + 0.36, RZ - 0.5]} rot={[0, 0, Math.PI / 2]} c={RED} seg={10} />
        <mesh position={[RX + 0.235, B + 0.36, RZ - 0.5]}><torusGeometry args={[0.05, 0.01, 8, 18]} /><meshStandardMaterial color={RED} roughness={0.5} /></mesh>
        <Cyl r={0.005} h={0.16} p={[RX + 0.235, B + 0.25, RZ - 0.5]} c="#f2c20a" seg={6} />
      </group>
      {/* rampa: fica na vertical, do lado do mar, e desce para a horizontal (foto 2) */}
      <group ref={ramp} position={[RX, B + 0.44, RZ + 0.56]}>
        {[-0.72, 0.72].map(x => <Box key={x} s={[0.07, 1.35, 0.06]} p={[x, 0.675, 0]} c={WHITE} />)}
        {[0.03, 0.675, 1.32].map(y => <Box key={y} s={[1.5, 0.07, 0.06]} p={[0, y, 0]} c={WHITE} />)}
      </group>
      <group ref={shA} visible={false}><mesh geometry={half} scale={[1, 1, 1.9]}><meshStandardMaterial color="#f1f0ea" side={THREE.DoubleSide} /></mesh></group>
      <group ref={shB} visible={false}><mesh geometry={half} scale={[1, 1, 1.9]}><meshStandardMaterial color="#f1f0ea" side={THREE.DoubleSide} /></mesh></group>
      {/* balsa inflada: flutuadores pretos e cobertura laranja */}
      <group ref={infl} visible={false}>
        {[0, 0.34].map(y => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.5, 0.2, 10, 8]} /><meshStandardMaterial color="#1b1d20" roughness={0.8} /></mesh>)}
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.45, 1.45, 0.08, 8]} /><meshStandardMaterial color="#2a2d30" /></mesh>
        {/* cobertura vista tambem por dentro, com a entrada aberta do lado do navio */}
        <mesh position={[0, 1.15, 0]}><coneGeometry args={[1.55, 1.3, 8, 1, true, Math.PI + Math.PI / 8, Math.PI * 2 - Math.PI / 4]} /><meshStandardMaterial color="#f2622a" roughness={0.7} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[1.55, 1.5, 0.1, 8, 1, true]} /><meshStandardMaterial color="#f2622a" side={THREE.DoubleSide} /></mesh>
        {/* por dentro: piso, arco inflavel da entrada, cabo de seguranca interno e bolsa de palamenta */}
        <mesh position={[0, 0.245, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.42, 8]} /><meshStandardMaterial color="#3a3d42" roughness={0.9} /></mesh>
        {[0, 1, 2, 3].map(i => <mesh key={i} position={[0, 0.5, 0]} rotation={[0, (i * Math.PI) / 4, 0]} scale={[1, 1.02, 0.03]}><torusGeometry args={[1.28, 0.06, 6, 20, Math.PI]} /><meshStandardMaterial color="#1b1d20" roughness={0.8} /></mesh>)}
        <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.3, 0.012, 5, 24]} /><meshStandardMaterial color="#e9e7e1" /></mesh>
        <mesh position={[0.75, 0.36, 0.7]}><boxGeometry args={[0.5, 0.2, 0.35]} /><meshStandardMaterial color="#d9682c" roughness={0.9} /></mesh>
      </group>
    </group>
  )
}

/** Berco com duas balsas, uma sobre a outra (foto 6 do guia). As duas sao lancaveis (sim/raft.ts). */
export function RaftRack({ x, sb }: { x: number; sb?: boolean }) {
  const z = RZ
  return (
    <group>
      {[[-0.75, -0.5], [0.75, -0.5], [-0.75, 0.5], [0.75, 0.5]].map(([dx, dz]) => <Box key={`${dx}${dz}`} s={[0.08, 2.35, 0.08]} p={[x + dx, B + 1.17, z + dz]} c={WHITE} />)}
      {[0.5, 1.5].map(h => (
        <group key={h}>
          <Box s={[1.6, 0.06, 0.08]} p={[x, B + h - 0.08, z - 0.5]} c={WHITE} /><Box s={[1.6, 0.06, 0.08]} p={[x, B + h - 0.08, z + 0.5]} c={WHITE} />
          <Box s={[0.08, 0.06, 1.0]} p={[x - 0.75, B + h - 0.08, z]} c={WHITE} /><Box s={[0.08, 0.06, 1.0]} p={[x + 0.75, B + h - 0.08, z]} c={WHITE} />
        </group>
      ))}
      {RAFTS.filter(r => r.x === x && r.sb === !!sb).map(r => <RaftSlot key={r.n} r={r} />)}
    </group>
  )
}

/** Escada quebra-peito de um bordo (sim/ladder.ts): pilha dobrada sob a lona laranja, duas manilhas na borda e,
 *  arriada, os degraus pendurados no costado ate perto da agua. Referencial local do bordo. */
export function Ladder({ sb }: { sb?: boolean }) {
  const l = LADS[sb ? 1 : 0], N = Math.round(LEN / 0.31)
  const tarp = useRef<THREE.Group>(null!), pile = useRef<THREE.Mesh>(null!), steps = useRef<THREE.InstancedMesh>(null!), ropes = useRef<THREE.Group>(null!)
  const o = useMemo(() => new THREE.Object3D(), []), wood = useMemo(() => new THREE.Color('#b9853f'), []), rubber = useMemo(() => new THREE.Color('#1c1c1e'), [])
  const last = useRef(-1)
  const ZS = 0.13, YE = B - 0.02                               // prumo da escada no costado e altura da borda
  useFrame(() => {
    tarp.current.visible = l.tarp < 0.98; tarp.current.position.set(LADX + l.tarp * 0.9, B + l.tarp * 0.5, LADZ - l.tarp * 0.9); tarp.current.rotation.z = -l.tarp * 0.7
    const left = 1 - l.out / LEN; pile.current.visible = left > 0.02; pile.current.scale.y = Math.max(0.02, left); pile.current.position.y = B + 0.06 + 0.3 * left
    ropes.current.visible = l.out > 0.05; ropes.current.scale.y = Math.max(0.01, l.out); ropes.current.position.y = YE
    if (last.current === l.out) return
    last.current = l.out
    for (let j = 0; j < N; j++) {                              // j = 0 e o degrau de baixo, o primeiro a descer
      const d = l.out - j * 0.31, on = d > 0.05, wide = j >= 4 && (j - 4) % 9 === 0
      o.position.set(LADX, YE - d, ZS); o.scale.set(on ? (wide ? 3.4 : 1) : 0.0001, on ? 1 : 0.0001, on ? 1 : 0.0001); o.updateMatrix()
      steps.current.setMatrixAt(j, o.matrix); steps.current.setColorAt(j, j < 4 ? rubber : wood)
    }
    steps.current.instanceMatrix.needsUpdate = true; if (steps.current.instanceColor) steps.current.instanceColor.needsUpdate = true
  })
  return (
    <group userData={{ dyn: true }}>
      {/* lona laranja com a cinta preta (fotos de bordo de Gilney, 07/12/2026) */}
      <group ref={tarp}>
        <mesh position={[0, 0.48, 0]}><boxGeometry args={[1.05, 0.96, 0.9]} /><meshStandardMaterial color="#d9682c" roughness={0.85} /></mesh>
        <mesh position={[0.1, 0.2, 0.05]}><boxGeometry args={[0.95, 0.42, 1.0]} /><meshStandardMaterial color="#cf5f26" roughness={0.9} /></mesh>
        <mesh position={[0, 0.52, 0]}><boxGeometry args={[1.07, 0.04, 0.92]} /><meshStandardMaterial color="#17191b" /></mesh>
      </group>
      {/* escada dobrada: degraus uns sobre os outros */}
      <mesh ref={pile} position={[LADX, B + 0.36, LADZ]}><boxGeometry args={[0.62, 0.6, 0.5]} /><meshStandardMaterial color="#a9773a" roughness={0.9} /></mesh>
      {/* duas manilhas com pino e cavirao nos olhais da borda, e os cabos ate a pilha */}
      {[-0.2, 0.2].map(dx => (
        <group key={dx}>
          <Box s={[0.06, 0.1, 0.1]} p={[LADX + dx, B + 0.05, -0.12]} c="#8b8f93" />
          <mesh position={[LADX + dx, B + 0.14, -0.12]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.045, 0.012, 8, 14]} /><meshStandardMaterial color="#c9ccd0" metalness={0.6} roughness={0.4} /></mesh>
          <Cyl r={0.014} h={0.62} p={[LADX + dx, B + 0.16, -0.42]} rot={[Math.PI / 2 - 0.12, 0, 0]} c="#c9b27a" seg={6} />
          <Cyl r={0.014} h={0.3} p={[LADX + dx, B + 0.07, 0.0]} rot={[Math.PI / 2 + 0.5, 0, 0]} c="#c9b27a" seg={6} />
        </group>
      ))}
      <group ref={ropes} visible={false}>
        {[-0.2, 0.2].map(dx => <mesh key={dx} position={[LADX + dx, -0.5, ZS]}><cylinderGeometry args={[0.014, 0.014, 1, 6]} /><meshStandardMaterial color="#c9b27a" roughness={0.95} /></mesh>)}
      </group>
      <instancedMesh ref={steps} args={[undefined, undefined, N]} frustumCulled={false}><boxGeometry args={[0.52, 0.035, 0.115]} /><meshStandardMaterial roughness={0.85} /></instancedMesh>
    </group>
  )
}

/** Extintor sobre rodas (Deck A, junto ao recesso). */
function Cart({ p }: { p: [number, number, number] }) {
  return (
    <group position={p}>
      <mesh position={[0, 0.72, 0]}><capsuleGeometry args={[0.24, 0.62, 6, 16]} /><meshStandardMaterial color="#c0201c" roughness={0.45} /></mesh>
      <Cyl r={0.05} h={0.14} p={[0, 1.3, 0]} c="#8b8f93" />
      {[-0.3, 0.3].map(z => <Cyl key={z} r={0.17} h={0.07} p={[0.12, 0.17, z]} rot={[Math.PI / 2, 0, 0]} c="#141516" seg={16} />)}
      <Box s={[0.04, 1.1, 0.5]} p={[0.3, 0.75, 0]} r={[0, 0, -0.2]} c="#c0201c" />
    </group>
  )
}

/** Bote de resgate rapido pendurado no turco, fora do costado (fotos 10 e 11). Formas e medidas aproximadas. */
function RescueBoat() {
  const L = { stairX0: -29.6, stairX1: -31.6, platX1: -33.2 }      // coordenadas locais; o grupo e deslocado para a posicao de BOAT_ST
  const cx = (L.stairX0 - 0.4 + -36.3) / 2, cz = 1.45, ky = A + 0.75
  const px = L.platX1, sx0 = L.stairX0, sx1 = L.stairX1, h = BOAT_ST.h
  const steps = []
  for (let i = 1; i < 7; i++) steps.push(<Box key={i} s={[0.26, 0.035, 0.8]} p={[sx0 + ((sx1 - sx0) * i) / 7, A + (h * i) / 7, (BOAT_ST.z0 + BOAT_ST.z1) / 2]} c={TREAD} />)
  const sl = Math.hypot(sx1 - sx0, h), sa = Math.atan2(h, sx1 - sx0)
  return (
    <group position={[BOAT_ST.stairX0 - L.stairX0, 0, 0]}>
      {/* bote Stinger Jet (Final Drawings p. 48): proa a vante */}
      <group position={[cx, ky, cz]}><Stinger /></group>
      {/* cintas de peacao em volta do bote (p. 54, NB5717): duas, a 1 020 mm de cada lado do turco */}
      {[-1.02, 1.02].map(dx => (
        <group key={dx} position={[cx + STG.hookX + dx, ky, cz]}>
          <Box s={[0.05, 0.012, STG.boa + 0.1]} p={[0, STG.sheer + 0.08, 0]} c="#e8b90c" />
          <Box s={[0.05, 0.9, 0.012]} p={[0, STG.sheer - 0.36, -(STG.boa / 2 + 0.03)]} c="#e8b90c" />
          <Box s={[0.05, 0.9, 0.012]} p={[0, STG.sheer - 0.36, STG.boa / 2 + 0.03]} c="#e8b90c" />
        </group>
      ))}
      {/* turco SA3,5 de braco unico (p. 46, 48): fundacao, coluna, braco e cabeca com polia; cabo de queda Ø18 */}
      <Box s={[0.8, 0.5, 0.8]} p={[cx + STG.hookX, A + 0.25, -1.0]} c="#77726a" />
      <Box s={[0.5, 2.2, 0.5]} p={[cx + STG.hookX, A + 1.35, -1.0]} c={WHITE} />
      <Box s={[0.36, 4.3, 0.42]} p={[cx + STG.hookX, A + 3.72, 0.22]} r={[0.6, 0, 0]} c={WHITE} />
      <Box s={[0.4, 0.4, 0.5]} p={[cx + STG.hookX, A + 5.45, cz - 0.05]} c={WHITE} />
      <Cyl r={0.2} h={0.1} p={[cx + STG.hookX + 0.14, A + 5.45, cz]} rot={[0, 0, Math.PI / 2]} c="#3e444a" />
      <Cyl r={0.018} h={A + 5.3 - (ky + STG.hookY + 0.15)} p={[cx + STG.hookX, (A + 5.3 + ky + STG.hookY + 0.15) / 2, cz]} c="#2b2f33" seg={6} />
      {/* pino de trava do turco guardado na base: so para manutencao (p. 48) */}
      <Cyl r={0.02} h={0.3} p={[cx + STG.hookX + 0.3, A + 0.62, -1.3]} rot={[Math.PI / 2, 0, 0]} c="#c9ccd0" seg={8} />
      {/* cabo remoto Ø3 com punho triangular amarelo, pendurado da cabeca do turco ao alcance de quem esta no bote (p. 56, N73265) */}
      <Cyl r={0.005} h={A + 5.3 - (ky + 1.95)} p={[cx + STG.hookX - 0.35, (A + 5.3 + ky + 1.95) / 2, cz - 0.3]} c="#8f969c" seg={5} />
      <mesh position={[cx + STG.hookX - 0.35, ky + 1.88, cz - 0.3]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.07, 0.012, 6, 3]} /><meshStandardMaterial color={YEL} roughness={0.5} /></mesh>
      {/* guincho com protecao laranja e corrente de isolamento */}
      <Box s={[1.3, 0.2, 0.9]} p={[-30.0, A + 0.1, -1.0]} c="#77726a" />
      <mesh position={[-30.0, A + 0.62, -1.0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.4, 0.4, 0.8, 22, 1, true, -Math.PI / 2, Math.PI * 1.15]} /><meshStandardMaterial color="#e05a1a" side={THREE.DoubleSide} /></mesh>
      <Cyl r={0.42} h={0.06} p={[-30.42, A + 0.62, -1.0]} rot={[0, 0, Math.PI / 2]} c={WHITE} seg={22} />
      <Cyl r={0.19} h={0.6} p={[-29.75, A + 1.2, -1.0]} rot={[0, 0, Math.PI / 2]} c={WHITE} />
      {[[-29.2, -1.75], [-30.8, -1.75]].map(([x, z]) => <Cyl key={x} r={0.03} h={1.0} p={[x, A + 0.5, z]} c="#c0201c" seg={8} />)}
      <Cyl r={0.012} h={1.6} p={[-30.0, A + 0.85, -1.75]} rot={[0, 0, Math.PI / 2]} c="#c0201c" seg={6} />
      {/* plataforma amarela e escada de acesso ao bote */}
      <Box s={[sx1 - px, 0.08, BOAT_ST.zPlat - BOAT_ST.z0]} p={[(sx1 + px) / 2, A + h - 0.04, (BOAT_ST.z0 + BOAT_ST.zPlat) / 2]} c={YEL} />
      <Box s={[sx1 - px - 0.1, 0.02, BOAT_ST.zPlat - BOAT_ST.z0 - 0.1]} p={[(sx1 + px) / 2, A + h + 0.005, (BOAT_ST.z0 + BOAT_ST.zPlat) / 2]} c={TREAD} />
      {[[px + 0.08, BOAT_ST.z0 + 0.08], [sx1 - 0.08, BOAT_ST.z0 + 0.08], [px + 0.08, BOAT_ST.zPlat - 0.08], [sx1 - 0.08, BOAT_ST.zPlat - 0.08]].map(([x, z]) => <Cyl key={`${x}${z}`} r={0.05} h={h} p={[x, A + h / 2, z]} c={YEL} seg={8} />)}
      {steps}
      {[BOAT_ST.z0 + 0.03, BOAT_ST.z1 - 0.03].map(z => (
        <group key={z}>
          <Box s={[sl, 0.16, 0.05]} p={[(sx0 + sx1) / 2, A + h / 2 - 0.05, z]} r={[0, 0, sa]} c={YEL} />
          <Box s={[sl, 0.04, 0.04]} p={[(sx0 + sx1) / 2, A + h / 2 + 0.95, z]} r={[0, 0, sa]} c={YEL} />
          <Box s={[sl, 0.032, 0.032]} p={[(sx0 + sx1) / 2, A + h / 2 + 0.5, z]} r={[0, 0, sa]} c={YEL} />
          {[0.05, 0.5, 0.95].map(t => <Cyl key={t} r={0.022} h={1.0} p={[sx0 + (sx1 - sx0) * t, A + h * t + 0.47, z]} c={YEL} seg={8} />)}
        </group>
      ))}
      <RailSeg a={[sx1, BOAT_ST.z0]} b={[px, BOAT_ST.z0]} y={A + h} />
      <RailSeg a={[px, BOAT_ST.z0]} b={[px, BOAT_ST.zPlat]} y={A + h} />
    </group>
  )
}

function doorTex() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512
  const x = cv.getContext('2d')!
  x.fillStyle = '#f3f2ec'; x.fillRect(0, 0, 256, 512)
  x.fillStyle = '#1d1f21'; x.font = 'bold 30px Arial, Helvetica, sans-serif'; x.textAlign = 'center'
  x.fillText('ENFERMARIA', 128, 70); x.font = 'bold 24px Arial, Helvetica, sans-serif'; x.fillText('HOSPITAL', 128, 104)
  x.fillStyle = '#1f8f55'; x.fillRect(88, 130, 80, 80); x.fillStyle = '#fff'; x.fillRect(120, 142, 16, 56); x.fillRect(100, 162, 56, 16)
  return new THREE.CanvasTexture(cv)
}

/** Quina de re do casario em um bordo: bloco da quina, passadico e lances de escada nos Decks C, B e A.
 *  Desenhada para bombordo. Com sb, e a de boreste (espelhada pelo pai): sem balsa, sem extintores e sem
 *  bote de resgate; no Deck A, o recesso com a porta da enfermaria (visto na gravacao do Deck A). */
function Corner({ sb }: { sb?: boolean }) {
  const lx0 = XS + 0.3, lx1 = XLANE - 0.2          // faixa verde ao longo do passadico
  const arrows: [number, number][] = [[(lx0 + lx1) / 2, -12.6], [(lx0 + lx1) / 2, -10.3]]
  const enf = useMemo(doorTex, [])
  return (
    <group>
      {/* ---------- Deck C: quina de re do conves das baleeiras e passadico das escadas ---------- */}
      <Walkway y={0} />
      <RailSeg a={[XS, ZE]} b={[XS, -0.2]} y={0} />
      <RailSeg a={[XS, -0.2]} b={[-18.6, -0.2]} y={0} />
      <StairZ yTop={0} />
      <Lane x0={lx0} x1={lx1} z0={ZE + 0.3} z1={ZW} y={0} arrows={arrows} dir={-Math.PI / 2} alongZ />
      <Lane x0={lx0} x1={XC - 0.15} z0={ZW} z1={-6.5} y={0} arrows={[[-18.0, -7.1]]} dir={Math.PI} />
      <Lane x0={lx1} x1={XC - 0.15} z0={ST.zTop} z1={ZW} y={0} />
      {/* Deck D, Deck E e conves do passadico: passadico, faixa verde e lance de escada em cada um */}
      {/* NAV DECK: nao ha varanda a re do casario nem ligacao entre os bordos (Gilney, 09/12/2026). A escada do Deck E chega
          a um patamar e dele se passa direto para o NAV DECK */}
      <StairZ yTop={3 * RISE} />
      {/* patamar de chegada alargado para fora ate a borda do NAV DECK (Gilney, 09/12/2026): cerca de 2,6 m em vez de 0,7 m */}
      <Slab x0={XLANE} x1={XC} z0={ST.zTop} z1={LAT_Z} y={3 * RISE} />
      {/* guarda-corpo do patamar: continua o corrimao de re da escada (mesmo alinhamento, x = ST.x0) e fecha o lado de fora; nada
          fica solto sobre o vao da escada */}
      <RailSeg a={[ST.x0, ST.zTop]} b={[ST.x0, LAT_Z]} y={3 * RISE} /><RailSeg a={[ST.x0, LAT_Z]} b={[XC, LAT_Z]} y={3 * RISE} />
      <Lane x0={lx1} x1={XC - 0.15} z0={ST.zTop} z1={LAT_Z - 0.2} y={3 * RISE} />
      {[RISE, 2 * RISE].map(y => (
        <group key={y}>
          <Walkway y={y} />
          {/* no Deck E a passarela do Pipe Deck entra um pouco na quina: o guarda-corpo comeca depois dela */}
          <RailSeg a={[XS, y === 2 * RISE ? UP.cat.z1 + 0.05 : ZE]} b={[XS, ZW]} y={y} />
          <StairZ yTop={y} />
          <Lane x0={lx0} x1={lx1} z0={ZE + 0.3} z1={ZW} y={y} arrows={arrows} dir={-Math.PI / 2} alongZ />
          <Lane x0={lx1} x1={XC - 0.15} z0={ST.zTop} z1={ZW} y={y} />
          {/* rota de fuga lateral: extensao do piso para fora, seguindo para vante ao longo do casario (so Decks D e E) */}
          {y < 3 * RISE && <>
            <Slab x0={XS} x1={XFB} z0={ZW} z1={LAT_Z} y={y} />
            <Lane x0={lx0} x1={XFB - 0.3} z0={ZW} z1={LAT_Z - 0.25} y={y} arrows={[[-12, (ZW + LAT_Z) / 2], [-4, (ZW + LAT_Z) / 2], [4, (ZW + LAT_Z) / 2]]} />
            <RailSeg a={[XS, LAT_Z]} b={[XFB, LAT_Z]} y={y} />
            <RailSeg a={[XS, ZW]} b={[XS, LAT_Z]} y={y} />
            <RailSeg a={[XFB, ZW]} b={[XFB, LAT_Z]} y={y} />
          </>}
        </group>
      ))}
      {/* Deck C: ponto de encontro das baleeiras, em piso cinza junto a antepara do casario: 90 posicoes por bordo */}
      <Muster x0={XC + 0.6} x1={XFB - 1.2} z0={ZW + 0.15} z1={-5.35} y={0} cols={18} rows={5} flip={sb} />
      {/* Deck B: ponto de encontro em frente as balsas e a escada quebra-peito: 90 posicoes por bordo */}
      <Muster x0={-8.1} x1={6.3} z0={ZW + 0.2} z1={-4.3} y={B} cols={15} rows={6} flip={sb} />

      {/* ---------- Deck B: passadico e area coberta da quina ---------- */}
      <Slab x0={XS} x1={XC} z0={ZW} z1={0} y={B} />
      <Walkway y={B} />
      <RailSeg a={[XS, ZE]} b={[XS, -0.2]} y={B} />
      {sb ? <RailSeg a={[XS, -0.2]} b={[XC, -0.2]} y={B} /> : <><RailSeg a={[XS, -0.2]} b={[-19.0, -0.2]} y={B} /><RailSeg a={[-17.2, -0.2]} b={[XC, -0.2]} y={B} /></>}
      <StairZ yTop={B} />
      <Lane x0={lx0} x1={lx1} z0={ZE + 0.3} z1={-6.2} y={B} arrows={arrows} dir={-Math.PI / 2} alongZ />
      <Lane x0={lx1} x1={XC - 0.15} z0={ST.zTop} z1={ZW} y={B} />
      <RaftRack x={-18.1} sb={sb} />
      {!sb && <>
        {/* cartazes e gaiola na antepara de vante; ao lado, a entrada do corredor que leva a proa */}
        <Box s={[0.03, 0.7, 0.9]} p={[XC - 0.02, B + 1.6, -2.9]} c="#f6f5ef" /><Box s={[0.03, 0.3, 0.9]} p={[XC - 0.025, B + 2.15, -2.9]} c="#c0201c" />
        <Cage y={B} />
      </>}

      {/* ---------- Deck A: passadico e recesso coberto ---------- */}
      <Box s={[XC - XS, 0.008, -ZW]} p={[(XC + XS) / 2, A + 0.004, ZW / 2]} c={DECK} rough={0.95} />
      <Walkway y={A} />
      <RailSeg a={[XS, ZE]} b={[XS, sb ? -0.2 : CARTS.z0]} y={A} />
      {/* lance para o Upper Deck */}
      <StairZ yTop={A} />
      <Lane x0={lx0} x1={lx1} z0={ZE + 0.3} z1={-4.4} y={A} arrows={arrows} dir={-Math.PI / 2} alongZ />
      <Lane x0={lx1} x1={XC - 0.15} z0={ST.zTop} z1={ZW} y={A} />
      <Lane x0={lx1} x1={XC - 0.9} z0={-4.4} z1={-3.0} y={A} />
      <Box s={[XC - XS, B - A - 0.14, 0.1]} p={[(XC + XS) / 2, (A + B - 0.14) / 2, -0.25]} c={WHITE} />
      {[[XS + 0.15, -0.15], [XS + 0.15, ZW]].map(([x, z]) => <Box key={z} s={[0.3, -A, 0.3]} p={[x, A / 2, z]} c={WHITE} />)}
      {sb ? <>
        {/* porta da enfermaria na antepara de vante, porta dupla verde na antepara do costado e duas mesas */}
        <Box s={[0.05, 2.1, 1.1]} p={[XC - 0.03, A + 1.1, -4.6]} c="#e8c21a" />
        <mesh position={[XC - 0.065, A + 1.1, -4.6]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.92, 1.92]} /><meshBasicMaterial map={enf} /></mesh>
        <Box s={[1.5, 2.0, 0.06]} p={[-18.1, A + 1.0, -0.33]} c="#2e8f55" /><Box s={[0.03, 2.0, 0.07]} p={[-18.1, A + 1.0, -0.34]} c="#1d5e38" />
        {[-2.4, -6.3].map(z => <group key={z}><Box s={[0.8, 0.05, 1.6]} p={[-17.05, A + 0.85, z]} c="#e4e3dd" />{[[-0.35, -0.7], [0.35, -0.7], [-0.35, 0.7], [0.35, 0.7]].map(([dx, dz]) => <Box key={`${dx}${dz}`} s={[0.05, 0.85, 0.05]} p={[-17.05 + dx, A + 0.42, z + dz]} c="#e4e3dd" />)}</group>)}
      </> : <>
        <Box s={[XS - XAFT, 0.008, -ZR_IN]} p={[(XS + XAFT) / 2, A + 0.004, ZR_IN / 2]} c={DECK} rough={0.95} />
        <Slab x0={CARTS.x0} x1={XS} z0={CARTS.z0} z1={CARTS.z1} y={A} />
        <RailSeg a={[CARTS.x0, CARTS.z0]} b={[XS, CARTS.z0]} y={A} />
        <RailSeg a={[CARTS.x0, CARTS.z0]} b={[CARTS.x0, ZR_IN]} y={A} />
        <RailSeg a={[XAFT, ZR_IN]} b={[CARTS.x0, ZR_IN]} y={A} />
        <RailSeg a={[XAFT, ZR_IN]} b={[XAFT, -0.2]} y={A} />
        <RailSeg a={[XAFT, -0.2]} b={[-28.3, -0.2]} y={A} />
        <RailSeg a={[-20.8, -0.2]} b={[XS, -0.2]} y={A} />
        <Lane x0={XAFT + 0.4} x1={lx1} z0={-4.4} z1={-3.0} y={A} arrows={[[-30, -3.7], [-26, -3.7], [-21.5, -3.7]]} />
        {/* recesso: banco, gaiola e prateleiras (conteudo nao identificado nas imagens) */}
        <Box s={[0.45, 0.06, 1.6]} p={[-17.0, A + 0.45, -2.8]} c="#f4f3ee" /><Box s={[0.06, 0.5, 1.6]} p={[-16.75, A + 0.72, -2.8]} c="#f4f3ee" />
        {[-3.5, -2.1].map(z => <Box key={z} s={[0.4, 0.45, 0.05]} p={[-17.0, A + 0.22, z]} c="#f4f3ee" />)}
        <Cage y={A} />
        <Box s={[1.5, 1.7, 0.35]} p={[-18.15, A + 0.85, -0.55]} c="#9e1b1b" />
        {/* extintores sobre rodas, na area cinza ao lado da faixa */}
        {[[-20.8, -9.7], [-20.4, -9.0], [-20.8, -8.5], [-20.3, -9.8]].map(([x, z]) => <Cart key={`${x}${z}`} p={[x, A, z]} />)}
        <Box s={[1.4, 0.9, 0.6]} p={[-22.7, A + 0.45, -5.05]} c="#e8641f" />
        <RescueBoat />
      </>}
    </group>
  )
}

export function Route() {
  const z0 = mz(ZE), w = ZE - z0, zc = (ZE + z0) / 2      // passarela entre os bordos, ao longo da face de re do casario
  return (
    <group>
      <Corner />
      <group position={[0, 0, -BEAM]} scale={[1, 1, -1]}><Corner sb /></group>
      {/* passarelas que ligam bombordo e boreste nos Decks C, B e A (e a de cima, so desenhada) */}
      {[2 * RISE, RISE, 0, B, A].map(y => (
        <group key={y}>
          <Slab x0={XS} x1={XC} z0={z0} z1={ZE} y={y} />
          {/* no Deck E o guarda-corpo abre nas duas passarelas que vem do Pipe Deck */}
          {y === 2 * RISE ? <RailSeg a={[XS, mz(UP.cat.z0) + 0.05]} b={[XS, UP.cat.z0 - 0.05]} y={y} /> : <RailSeg a={[XS, z0]} b={[XS, ZE]} y={y} />}
        </group>
      ))}
      <Box s={[0.5, 1.0, 0.35]} p={[XS + 0.45, A + 0.6, zc + w * 0.2]} c="#c0201c" />
      {/* caixa de coletes no conves das baleeiras */}
      <Box s={[1.8, 0.9, 1.0]} p={[-8.6, 0.45, -1.6]} c="#e8641f" /><Box s={[1.84, 0.06, 1.04]} p={[-8.6, 0.92, -1.6]} c="#d95a1a" />
    </group>
  )
}
