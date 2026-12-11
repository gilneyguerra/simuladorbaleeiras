import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT_ST, DECK_A, RSC } from '../sim/nav'
import { WATER_Y } from '../sim/dims'
import { CAMB, PI_, RS, VOL, bote, manopla, naAgua, poliaInt, poseBote, punho } from '../sim/rescue'
import { M } from '../sim/state'
import { Box, Cyl, RailSeg } from './util'
import { Stinger, STG } from './Rescue'
import { modelo } from './modelos'

// Estacao do bote de resgate no Deck A (Gilney, 10/12/2026, 15 fotos de bordo e um video). O bote fica estivado sobre calcos,
// DENTRO do navio, com a proa a vante; o turco SA 3,5 (SWL 3,5 t) de braco unico tem o pino de giro junto ao piso, do lado
// de dentro do bote, e passa por cima dele ate o gato. Guincho a vante, com a protecao laranja do tambor, o motor eletrico
// em cima (ponta amarela, onde entra a manivela) e a alavanca do contrapeso do freio. No guarda-corpo da plataforma: a
// botoeira (parada de emergencia, velocidade 1 e 2) na caixa amarela e o punho triangular do cabo de acionamento.
// PROVISORIO: medidas e posicoes (a olho, pelas fotos); o caminho do tubo do cabo; a forma do braco do turco.
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0)
const A = DECK_A, WHITE = '#ecebe6', YEL = '#f2c20a', TREAD = '#2f6b4a', GREY = '#8c9094'
function tela(w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
const txt = (w: number, h: number, bg: string, cor: string, linhas: string[], px: number) => tela(w, h, g => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${px}px Arial, Helvetica, sans-serif`; linhas.forEach((l, i) => g.fillText(l, w / 2, (h * (i + 0.5)) / linhas.length + 2, w - 8)) })
/** Cabo fino entre dois pontos. */
function Fio({ a, b, r = 0.004, c = '#6f6658' }: { a: [number, number, number]; b: [number, number, number]; r?: number; c?: string }) {
  const { p, q, L } = useMemo(() => { const A3 = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A3), L = d.length(); return { p: A3.addScaledVector(d, 0.5), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), L } }, [a, b])
  return <mesh position={p} quaternion={q}><cylinderGeometry args={[r, r, L, 5]} /><meshStandardMaterial color={c} roughness={0.6} /></mesh>
}
const POL = '#1b1d20'
/** Roldana do cabo de acionamento (eixo ao longo do navio). */
const Roldana = ({ p, r = 0.05 }: { p: [number, number, number]; r?: number }) => <group position={p}><Cyl r={r} h={0.025} p={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} c={POL} seg={12} /><Cyl r={r * 0.35} h={0.05} p={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} c="#c9ccd0" seg={8} /></group>
// ramal interno do cabo de acionamento (desenho N73265, "to boat"): da manopla sobe a roldana da cabeca do turco, desce por
// dentro do braco ate a roldana do pe, corre junto ao piso ate a roldana do guincho e sobe ao contrapeso. PROVISORIO: o trajeto.
const RI = { hy: PI_.y, hz: PI_.z, by: 0.32, bz: -0.3, x: PI_.x }
export function RescueStation() {
  const { stairX0: sx0, stairX1: sx1, platX1: px, z0, z1, zPlat, h } = BOAT_ST, { bx, bz, winch: [wx, wz], man: [mx, mzz] } = RSC
  const T = useMemo(() => ({ perigo: tela(256, 160, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#c8201c'; g.fillRect(8, 8, 240, 50); g.fillStyle = '#fff'; g.font = '700 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PERIGO', 128, 35); g.fillStyle = '#111'; g.font = '700 19px Arial'; ['NÃO OPERE SEM', 'AS GRADES DE', 'PROTEÇÃO'].forEach((l, i) => g.fillText(l, 128, 80 + i * 26)) }),
    cabo: txt(256, 96, '#f4f4f0', '#111', ['CABO DE', 'ACIONAMENTO', 'DO BOTE'], 26), bot: tela(128, 300, g => { g.fillStyle = '#7d8478'; g.fillRect(0, 0, 128, 300); g.fillStyle = '#f4f4f0'; g.fillRect(10, 8, 108, 22); g.fillRect(10, 128, 108, 20); g.fillRect(10, 206, 108, 20); g.fillStyle = '#111'; g.font = '700 10px Arial'; g.textAlign = 'center'; g.fillText('PARADA DE EMERGÊNCIA', 64, 23); g.font = '700 13px Arial'; g.fillText('VELOCIDADE 1', 64, 143); g.fillText('VELOCIDADE 2', 64, 221)
      g.fillStyle = '#d5342c'; g.beginPath(); g.arc(64, 80, 38, 0, 7); g.fill(); g.fillStyle = '#3fa34f'; g.beginPath(); g.arc(64, 176, 20, 0, 7); g.fill(); g.beginPath(); g.arc(64, 256, 20, 0, 7); g.fill() }),
    swl: txt(256, 64, '#ecebe6', '#111', ['SWL 3.5 T'], 44) }), [])
  // turco SA 3,5 e guincho W50RS: modelos CAD (tools/cad/bote_resgate.py; desenhos 64659, NB5715, NB5719). No guincho o eixo do
  // tambor e atravessado, o bloco do freio fica para fora e a ponta amarela do motor (manivela) para dentro, de frente para quem opera
  const mod = useMemo(() => {
    const t = modelo('sa35'), w = modelo('w50')
    t.raiz.position.set(RSC.px, RSC.py, RSC.pz); w.raiz.position.set(RSC.winch[0], A, RSC.winch[1])
    return { turco: t.raiz, braco: t.no('BRACO'), guincho: w.raiz, cw: w.no('CONTRAPESO'), tambor: w.no('TAMBOR') }
  }, [])
  const arm = useRef<THREE.Group>(null!), boat = useRef<THREE.Group>(null!), wire = useRef<THREE.Mesh>(null!), pino = useRef<THREE.Group>(null!), cinta = useRef<THREE.Group>(null!)
  const espuma = useRef<THREE.Mesh>(null!), resp = useRef<THREE.Group>(null!)
  const btn = useRef<THREE.Mesh>(null!), fum = useRef<THREE.Group>(null!), volante = useRef<THREE.Group>(null!), cambio = useRef<THREE.Group>(null!)
  const esteira = useRef<THREE.Mesh>(null!), anel = useRef<THREE.Mesh>(null!), man = useRef<THREE.Group>(null!), fio = useRef<THREE.Mesh>(null!), guard = useRef<THREE.Group>(null!), tampa = useRef<THREE.Group>(null!), tri = useRef<THREE.Group>(null!), crank = useRef<THREE.Group>(null!), led = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const b = bote()
    arm.current.rotation.x = RS.s * RSC.ang; mod.braco.rotation.x = RS.s * RSC.ang
    mod.tambor.rotation.y = -RS.drop * 3.2
    const q = poseBote(); boat.current.position.set(q[0], q[1], q[2]); boat.current.rotation.order = 'YZX'; boat.current.rotation.set(RS.livre ? RS.bal + RS.balx : 0, -q[3], RS.livre ? RS.arf : 0)
    { const k = RS.livre ? RS.spl : 0, kv = Math.min(1, Math.abs(RS.vel) / 9)      // respingo no casco e espuma na linha d'agua
      espuma.current.visible = RS.livre; (espuma.current.material as THREE.MeshBasicMaterial).opacity = 0.22 + 0.45 * k
      resp.current.visible = k > 0.1
      if (resp.current.visible) resp.current.children.forEach((m, i) => { const mm = m as THREE.Mesh, sd = i % 2 ? 1 : -1, rr = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1), a = (M.time * (1.3 + 0.5 * rr) + i * 0.173) % 1, tau = a * 0.75
        const x0 = 2.7 - (i % 9) * (0.3 + 0.35 * (1 - kv)), w = 1.02 * Math.max(0.05, x0 > 0.16 ? 1 - ((x0 / 3.175 - 0.05) / 0.95) ** 2.3 : 1)
        mm.position.set(x0 - tau * (0.4 + 0.5 * Math.abs(RS.vel)), 0.34 + (1.4 + 2.4 * rr) * k * tau - 4.9 * tau * tau, sd * (w + 0.12 + (0.7 + 1.6 * rr) * tau))
        const sc = (0.05 + 0.15 * a) * (0.5 + 0.8 * k); mm.scale.set(sc, sc, sc); (mm.material as THREE.MeshBasicMaterial).opacity = (1 - a) * 0.85 * k; mm.visible = mm.position.y > 0.2 }) }
    volante.current.rotation.z = RS.vol; cambio.current.rotation.z = -RS.cam * CAMB.curso
    ;(btn.current.material as THREE.MeshStandardMaterial).emissive.set(RS.motor === 2 ? '#1fae4a' : RS.motor === 1 ? '#c98a12' : '#000000')
    { const on = RS.motor > 0, forte = RS.motor === 1, t = M.time * (forte ? 1.5 : 1.0 + 0.6 * Math.min(1, Math.abs(RS.vel) / 8))      // fumaca do escapamento, a partir da partida
      fum.current.visible = on
      if (on) fum.current.children.forEach((m, i, arr) => { const a = (t + i / arr.length) % 1, mm = m as THREE.Mesh
        mm.position.set(-a * (0.9 + 0.25 * Math.abs(RS.vel)), a * a * 0.9 + 0.05 * Math.sin(i * 2.1 + a * 5), 0.14 * a * Math.sin(i * 2.4))
        const k = 0.07 + 0.3 * a; mm.scale.set(k, k, k); (mm.material as THREE.MeshBasicMaterial).opacity = (1 - a) * (forte ? 0.6 : 0.3 - 0.14 * Math.min(1, Math.abs(RS.vel) / 8)) }) }
    esteira.current.visible = RS.livre && Math.abs(RS.vel) > 0.6; esteira.current.scale.x = Math.min(1, Math.abs(RS.vel) / 9)
    wire.current.position.set(RSC.px, b.hy - b.fall / 2, b.hz); wire.current.scale.y = b.fall
    tampa.current.rotation.x += ((RS.cxa ? -1.9 : 0) - tampa.current.rotation.x) * 0.15
    pino.current.visible = RS.pino; cinta.current.visible = RS.cinta
    tri.current.position.y = RS.bordo ? A + 0.72 : punho()[1]
    { const mp = manopla(), pq = poliaInt()   // o cabo desce a prumo da roldana da cabeca do turco, ao lado do cabo principal
      man.current.visible = !RS.livre; man.current.position.set(mp[0], mp[1], mp[2]); fio.current.visible = !RS.livre
      v1.set(mp[0], mp[1] + 0.1, mp[2]); v2.set(pq[0], pq[1], pq[2]); const d = v2.clone().sub(v1), L = d.length()
      fio.current.position.copy(v1).addScaledVector(d, 0.5); fio.current.scale.y = L; fio.current.quaternion.setFromUnitVectors(UP, d.normalize()) }
    cinta.current.position.y = RSC.ky + STG.sheer + 0.14
    anel.current.visible = !RS.livre && naAgua(); if (anel.current.visible) { const k = 1 + ((M.time * 0.5) % 1) * 1.6; anel.current.position.set(bx, WATER_Y + 0.06, b.z); anel.current.scale.set(k, k, k); (anel.current.material as THREE.MeshBasicMaterial).opacity = 0.6 * (2.6 - k) / 1.6 }
    mod.cw.rotation.x = -RS.cw * 0.55      // o cabo de acionamento levanta o braco do contrapeso (eixo atravessado no CAD: x)
    crank.current.visible = RS.crank; if (RS.girando) crank.current.rotation.z = -M.time * 5      // sentido HORARIO para quem opera, de frente para a ponta do eixo (Gilney, 10/12/2026); a cena e espelhada em z
    guard.current.visible = !RS.crank && !RS.mao
    ;(led.current.material as THREE.MeshStandardMaterial).emissive.set(RS.ls ? '#c8201c' : '#000000')
  })
  const steps = []
  for (let i = 1; i < 7; i++) steps.push(<Box key={i} s={[0.26, 0.035, 0.8]} p={[sx0 + ((sx1 - sx0) * i) / 7, A + (h * i) / 7, (z0 + z1) / 2]} c={TREAD} />)
  const sl = Math.hypot(sx1 - sx0, h), sa = Math.atan2(h, sx1 - sx0)
  return (
    <group>
      {/* caixa laranja dos coletes de trabalho, junto a faixa verde (print de Gilney, 10/12/2026): tampa com dobradica atras */}
      <group position={[RSC.caixa[0], A, RSC.caixa[1]]} userData={{ dyn: true }}>
        {[-0.28, 0.28].map(z => <Box key={z} s={[1.4, 0.86, 0.04]} p={[0, 0.43, z]} c="#e8641f" />)}
        {[-0.68, 0.68].map(x => <Box key={x} s={[0.04, 0.86, 0.6]} p={[x, 0.43, 0]} c="#e8641f" />)}
        <Box s={[1.4, 0.05, 0.6]} p={[0, 0.03, 0]} c="#d95a1a" />
        {[-0.34, 0.34].flatMap(x => [0, 1, 2, 3].map(k => <group key={`${x}${k}`} position={[x, 0.12 + k * 0.11, 0]}><Box s={[0.6, 0.1, 0.46]} p={[0, 0, 0]} c={k % 2 ? '#f2691c' : '#e96218'} /><Box s={[0.61, 0.02, 0.04]} p={[0, 0.04, 0.08]} c="#2b2f36" /><Box s={[0.61, 0.02, 0.04]} p={[0, 0.04, -0.08]} c="#2b2f36" /></group>))}
        <group ref={tampa} position={[0, 0.87, -0.3]}><Box s={[1.44, 0.05, 0.64]} p={[0, 0.025, 0.3]} c="#d95a1a" /><Box s={[0.3, 0.05, 0.03]} p={[0, 0, 0.63]} c="#3a3f45" /></group>
      </group>
      {/* calcos do bote sobre o piso e a soleira junto ao costado */}
      {[-1.02, 1.02].map(dx => <group key={dx} position={[RSC.px + dx, A, bz]}><Box s={[0.16, 0.9, 0.16]} p={[0, 0.45, -0.75]} c={WHITE} /><Box s={[0.16, 0.9, 0.16]} p={[0, 0.45, 0.75]} c={WHITE} /><Box s={[0.2, 0.14, 1.7]} p={[0, 0.84, 0]} c={WHITE} /><Box s={[0.26, 0.1, 0.5]} p={[0, 0.94, 0]} c="#1b1d20" /><Box s={[0.5, 0.06, 2.0]} p={[0, 0.03, 0]} c={GREY} /></group>)}
      {/* bote (sobe, sai e desce com o turco) */}
      <group ref={boat} position={[bx, RSC.ky, bz]} userData={{ dyn: true }}><Stinger />
        {/* espuma na linha d'agua em volta do casco e respingo (Gilney, 10/12/2026) */}
        <mesh ref={espuma} visible={false} position={[-0.3, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[3.0, 1.3, 1]}><ringGeometry args={[0.93, 1.1, 40]} /><meshBasicMaterial color="#eef7fa" transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} /></mesh>
        <group ref={resp} visible={false}>{Array.from({ length: 36 }, (_, i) => <mesh key={i}><sphereGeometry args={[1, 6, 5]} /><meshBasicMaterial color="#f4fbfd" transparent opacity={0.6} depthWrite={false} /></mesh>)}</group>
        {/* volante (gira com a guinada) e cambio do acelerador no console (Gilney, 10/12/2026) */}
        <group position={[VOL.x, VOL.y, 0]} rotation={[0, Math.PI / 2, 0]}><group ref={volante}>
          <mesh><torusGeometry args={[VOL.r, 0.018, 8, 24]} /><meshStandardMaterial color="#22262a" roughness={0.6} /></mesh>
          {[0, 2.094, 4.189].map(a => <group key={a} rotation={[0, 0, a]}><Cyl r={0.011} h={VOL.r} p={[0, VOL.r / 2, 0]} c="#aeb3b8" seg={6} /></group>)}
          <Cyl r={0.035} h={0.03} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#22262a" seg={12} />
        </group></group>
        <Box s={[0.12, 0.05, 0.07]} p={[CAMB.x, CAMB.y - 0.01, CAMB.z]} c="#3a4047" />
        <group ref={cambio} position={[CAMB.x, CAMB.y, CAMB.z]}><Cyl r={0.012} h={CAMB.L} p={[0, CAMB.L / 2, 0]} c="#c9ccd0" seg={8} /><mesh position={[0, CAMB.L, 0]}><sphereGeometry args={[0.03, 12, 8]} /><meshStandardMaterial color="#111316" roughness={0.5} /></mesh></group>
        {/* botao de partida do motor, no painel do console, a frente do timoneiro (PROVISORIO: cor e lugar exato) */}
        <Cyl r={0.045} h={0.02} p={[-1.07, STG.deckY + 1.025, -0.12]} c="#1b1d20" seg={14} />
        <mesh ref={btn} position={[-1.07, STG.deckY + 1.045, -0.12]}><cylinderGeometry args={[0.03, 0.03, 0.025, 14]} /><meshStandardMaterial color="#2f9d4f" roughness={0.5} /></mesh>
        {/* escapamento no espelho de popa (PROVISORIO: o ponto de saida) e a fumaca */}
        <Cyl r={0.04} h={0.1} p={[-STG.loa / 2 - 0.04, 0.72, 0.42]} rot={[0, 0, Math.PI / 2]} c="#2a2d31" seg={10} />
        <group ref={fum} position={[-STG.loa / 2 - 0.12, 0.72, 0.42]} visible={false}>
          {Array.from({ length: 9 }, (_, i) => <mesh key={i}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#5f6266" transparent opacity={0.3} depthWrite={false} /></mesh>)}
        </group>
        <mesh ref={esteira} visible={false} position={[-STG.loa / 2 - 0.2, 0.33, 0]}><boxGeometry args={[9, 0.02, 1.7]} /><meshBasicMaterial color="#eaf4f7" transparent opacity={0.5} depthWrite={false} /></mesh></group>
      {/* ondas em volta do bote quando ele toca a agua (para quem acompanha de cima) */}
      <mesh ref={anel} visible={false} rotation={[-Math.PI / 2, 0, 0]} userData={{ dyn: true }}><ringGeometry args={[2.6, 3.0, 40]} /><meshBasicMaterial color="#f2fbff" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {/* cinta de peacao com catraca, do braco do turco ao bordo de fora do bote (fotos) */}
      <group ref={cinta} position={[RSC.px, RSC.ky + STG.sheer + 0.14, bz]} userData={{ dyn: true }}>
        {[-1.02, 1.02].map(dx => <group key={dx} position={[dx, 0, 0]}><Box s={[0.05, 0.012, 2.5]} p={[0, 0, 0]} c="#b9b39c" /><Box s={[0.09, 0.05, 0.2]} p={[0, 0.02, -0.75]} c="#9aa0a5" metal={0.6} rough={0.35} /><Box s={[0.05, 0.55, 0.012]} p={[0, -0.27, 1.24]} c="#b9b39c" /><Box s={[0.05, 0.55, 0.012]} p={[0, -0.27, -1.24]} c="#b9b39c" /></group>)}
      </group>
      {/* manopla interna amarela (foto de bordo, circulada por Gilney): pende da cabeca do turco, ao lado do assento do timoneiro */}
      <group ref={man} userData={{ dyn: true }}>
        <mesh rotation={[0, Math.PI / 2, Math.PI / 2]}><torusGeometry args={[0.105, 0.013, 8, 3]} /><meshStandardMaterial color="#f5c50f" roughness={0.45} /></mesh>
        <mesh position={[0, 0.115, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.018, 0.005, 6, 10]} /><meshStandardMaterial color="#c9ccd0" metalness={0.6} roughness={0.4} /></mesh>
      </group>
      <mesh ref={fio} userData={{ dyn: true }}><cylinderGeometry args={[0.004, 0.004, 1, 5]} /><meshStandardMaterial color="#6f6658" /></mesh>
      {/* turco SA 3,5 (modelo CAD): fundacao com o pino de giro e o braco em cotovelo, com as roldanas do cabo de acionamento */}
      <primitive object={mod.turco} />
      <group ref={pino} position={[RSC.px, RSC.py + 0.2, RSC.pz - 0.16]} userData={{ dyn: true }}>
        <Cyl r={0.025} h={0.62} p={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} c={YEL} seg={10} /><Cyl r={0.045} h={0.05} p={[-0.32, 0, 0]} rot={[0, 0, Math.PI / 2]} c={YEL} seg={10} />
        <mesh position={[0.3, -0.05, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.04, 0.006, 6, 12]} /><meshStandardMaterial color="#c9ccd0" metalness={0.6} roughness={0.4} /></mesh>
      </group>
      <group ref={arm} position={[RSC.px, RSC.py, RSC.pz]} userData={{ dyn: true }}>
        {/* ramal interno do cabo de acionamento entre as roldanas da cabeca e do pe do braco (as roldanas estao no modelo) */}
        <Fio a={[RI.x, RI.hy, RI.hz]} b={[RI.x, 2.0, -0.92]} /><Fio a={[RI.x, 2.0, -0.92]} b={[RI.x, RI.by, RI.bz]} />
        <mesh position={[-0.153, 2.86, 0.15]} rotation={[-0.82, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.7, 0.18]} /><meshBasicMaterial map={T.swl} side={THREE.DoubleSide} /></mesh>
      </group>
      {/* do pe do turco o cabo interno desce a roldana do piso, corre ate a roldana do guincho e sobe ao contrapeso */}
      <Fio a={[RSC.px + RI.x, RSC.py + RI.by, RSC.pz + RI.bz]} b={[RSC.px + RI.x, A + 0.07, RSC.pz - 0.55]} />
      <Roldana p={[RSC.px + RI.x, A + 0.07, RSC.pz - 0.55]} />
      {/* correcao de Gilney (10/12/2026): na roldana do pe o cabo ENTRA no tubo do piso e segue por dentro dele ate o guincho,
          onde sobe ao contrapeso; nao ha cabo atravessado por fora. A boca de entrada e uma derivacao do proprio tubo. */}
      <Cyl r={0.03} h={0.16} p={[RSC.px + RI.x, A + 0.04, RSC.pz - 0.55]} rot={[0, 0, Math.PI / 2]} c="#d9d9d4" seg={10} />
      <Cyl r={0.034} h={0.03} p={[RSC.px + RI.x - 0.08, A + 0.04, RSC.pz - 0.55]} rot={[0, 0, Math.PI / 2]} c="#9aa0a5" seg={10} />
      {/* no guincho o cabo sai do tubo na roldana do pe do bloco do freio (lado de fora) e sobe ao braco do contrapeso */}
      <Fio a={[wx - 0.28, A + 0.12, wz + 0.86]} b={[wx - 0.2, A + 1.18, wz + 0.88]} />
      {/* cabo de queda, da cabeca do turco ao gato do bote */}
      <mesh ref={wire} userData={{ dyn: true }}><cylinderGeometry args={[0.012, 0.012, 1, 6]} /><meshStandardMaterial color="#2b2f33" roughness={0.6} /></mesh>

      {/* guincho W50RS (modelo CAD), a vante do turco: tambor atravessado com a protecao laranja, bloco do freio para fora,
          motor em cima com a ponta amarela (manivela) para dentro, de frente para quem opera (correcao de Gilney, 10/12/2026) */}
      <primitive object={mod.guincho} />
      <mesh position={[wx, A + 0.62, wz - 0.3]} rotation={[-0.35, Math.PI, 0]}><planeGeometry args={[0.46, 0.29]} /><meshBasicMaterial map={T.perigo} side={THREE.DoubleSide} /></mesh>
      {/* manivela guardada no suporte do guincho */}
      <group ref={guard} position={[wx - 0.3, A + 0.92, wz - 0.8]} userData={{ dyn: true }}>
        <Cyl r={0.018} h={0.3} p={[0, -0.15, 0]} c="#3e444a" seg={8} /><Cyl r={0.022} h={0.18} p={[0, -0.3, -0.08]} rot={[Math.PI / 2, 0, 0]} c="#1b1d20" seg={8} /><Cyl r={0.026} h={0.06} p={[0, 0, 0.02]} rot={[Math.PI / 2, 0, 0]} c="#3e444a" seg={8} />
      </group>
      <mesh ref={led} position={[wx - 0.2, A + 1.27, wz + 0.56]}><cylinderGeometry args={[0.035, 0.035, 0.06, 10]} /><meshStandardMaterial color="#3a3f45" /></mesh>
      {/* manivela encaixada na ponta amarela do eixo do motor */}
      <group ref={crank} position={[wx, A + 0.9, wz - 0.7]} userData={{ dyn: true }} visible={false}>
        <Cyl r={0.018} h={0.3} p={[0, 0.15, 0]} c="#3e444a" seg={8} /><Cyl r={0.022} h={0.18} p={[0, 0.3, -0.08]} rot={[Math.PI / 2, 0, 0]} c="#1b1d20" seg={8} />
      </group>
      {[[wx - 0.8, wz - 0.85], [wx + 0.85, wz - 0.85]].map(([x, z]) => <Cyl key={x} r={0.03} h={1.0} p={[x, A + 0.5, z]} c="#c0201c" seg={8} />)}
      <Cyl r={0.012} h={1.65} p={[wx + 0.02, A + 0.85, wz - 0.85]} rot={[0, 0, Math.PI / 2]} c="#c0201c" seg={6} />

      {/* atras da popa do bote, no piso do Deck A (Gilney, 10/12/2026): guarda-corpo amarelo com o punho triangular do cabo de
          acionamento e a botoeira; o cabo desce ao piso, entra no tubo, passa pelas roldanas e sobe ate o contrapeso do guincho */}
      <RailSeg a={[mx, zPlat + 0.05]} b={[mx, -0.3]} y={A} />
      <group ref={tri} position={[mx - 0.05, A + 0.72, mzz + 0.25]} userData={{ dyn: true }}>
        <mesh rotation={[0, Math.PI / 2, Math.PI / 2]}><torusGeometry args={[0.085, 0.009, 6, 3]} /><meshStandardMaterial color="#f0a81a" roughness={0.5} /></mesh>
        <Cyl r={0.004} h={1.0} p={[0, -0.59, 0]} c="#6f6658" seg={5} />
      </group>
      <Cyl r={0.022} h={0.06} p={[mx - 0.05, A + 0.05, mzz + 0.25]} rot={[0, 0, Math.PI / 2]} c="#1b1d20" seg={10} />
      <Cyl r={0.02} h={Math.abs(mzz + 0.25 - (zPlat + 0.1))} p={[mx + 0.08, A + 0.03, (mzz + 0.25 + zPlat + 0.1) / 2]} rot={[Math.PI / 2, 0, 0]} c="#d9d9d4" seg={8} />
      {/* tubo do piso: ao longo da plataforma, contorna o guincho por vante e chega a roldana do pe do bloco do freio */}
      <Cyl r={0.02} h={Math.abs(mx + 0.08 - (wx + 0.55))} p={[(mx + 0.08 + wx + 0.55) / 2, A + 0.03, zPlat + 0.1]} rot={[0, 0, Math.PI / 2]} c="#d9d9d4" seg={8} />
      <Cyl r={0.02} h={Math.abs(wz + 0.86 - (zPlat + 0.1))} p={[wx + 0.55, A + 0.03, (wz + 0.86 + zPlat + 0.1) / 2]} rot={[Math.PI / 2, 0, 0]} c="#d9d9d4" seg={8} />
      <Cyl r={0.02} h={0.8} p={[wx + 0.15, A + 0.03, wz + 0.86]} rot={[0, 0, Math.PI / 2]} c="#d9d9d4" seg={8} />
      <mesh position={[mx - 0.035, A + 1.1, mzz + 0.55]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.22, 0.08]} /><meshBasicMaterial map={T.cabo} side={THREE.DoubleSide} /></mesh>
      <group position={[mx - 0.03, A + 0.74, mzz - 0.35]}>
        <Box s={[0.14, 0.42, 0.22]} p={[0, 0, 0]} c={YEL} />
        <mesh position={[-0.073, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.13, 0.3]} /><meshBasicMaterial map={T.bot} side={THREE.DoubleSide} /></mesh>
        <Cyl r={0.035} h={0.035} p={[-0.09, 0.07, 0]} rot={[0, 0, Math.PI / 2]} c="#d5342c" seg={14} />
      </group>

      {/* plataforma amarela e escada de acesso ao bote, do lado de dentro dele */}
      <Box s={[sx1 - px, 0.08, zPlat - z0]} p={[(sx1 + px) / 2, A + h - 0.04, (z0 + zPlat) / 2]} c={YEL} />
      <Box s={[sx1 - px - 0.1, 0.02, zPlat - z0 - 0.1]} p={[(sx1 + px) / 2, A + h + 0.005, (z0 + zPlat) / 2]} c={TREAD} />
      {[[px + 0.08, z0 + 0.08], [sx1 - 0.08, z0 + 0.08], [px + 0.08, zPlat - 0.08], [sx1 - 0.08, zPlat - 0.08]].map(([x, z]) => <Cyl key={`${x}${z}`} r={0.05} h={h} p={[x, A + h / 2, z]} c={YEL} seg={8} />)}
      {steps}
      {[z0 + 0.03, z1 - 0.03].map(z => (
        <group key={z}>
          <Box s={[sl, 0.16, 0.05]} p={[(sx0 + sx1) / 2, A + h / 2 - 0.05, z]} r={[0, 0, sa]} c={YEL} />
          <Box s={[sl, 0.04, 0.04]} p={[(sx0 + sx1) / 2, A + h / 2 + 0.95, z]} r={[0, 0, sa]} c={YEL} />
          <Box s={[sl, 0.032, 0.032]} p={[(sx0 + sx1) / 2, A + h / 2 + 0.5, z]} r={[0, 0, sa]} c={YEL} />
          {[0.05, 0.5, 0.95].map(t => <Cyl key={t} r={0.022} h={1.0} p={[sx0 + (sx1 - sx0) * t, A + h * t + 0.47, z]} c={YEL} seg={8} />)}
        </group>
      ))}
      <RailSeg a={[sx1, z0]} b={[px, z0]} y={A + h} />
      <RailSeg a={[px, z0]} b={[px, zPlat]} y={A + h} />
    </group>
  )
}
