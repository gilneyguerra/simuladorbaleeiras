import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT, BP, DAVIT, WATER_Y } from '../sim/dims'
import { onda } from '../sim/mar'
import { S, M, pose } from '../sim/state'
import { Box, Cyl, Rope, RailSeg, Static } from './util'
import { MusterFix } from './Muster'
import { ShipAft } from './Ship'
import { Upper } from './Upper'
import { Lifeboat } from './Lifeboat'
import { Route } from './Route'
import { B4_X, BEAM, BOW_LEN, DECK_A, DECK_B, PASS, RISE, XC, XFB, XS, ZR_IN } from '../sim/nav'
import { Bow } from './Bow'
import { Ladder, RaftRack } from './Route'

const WHITE = '#e7e2d4', YEL = '#f2c20a', DECK = '#b8b1a2'
const TX = DAVIT.towerX, FZ = DAVIT.foundationZ

function Sea() {
  const ref = useRef<THREE.Mesh>(null!)
  const geo = useMemo(() => { // malha mais fina perto do navio (cerca de 3 m) e mais aberta ao longe, para as ondas aparecerem onde o bote manobra
    const g = new THREE.PlaneGeometry(2, 2, 110, 110); g.rotateX(-Math.PI / 2)
    const p = g.attributes.position.array as Float32Array, w = (s: number) => s * (0.17 + 0.83 * s * s) * 900
    for (let i = 0; i < p.length; i += 3) { p[i] = w(p[i]); p[i + 2] = w(p[i + 2]) }
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.length).fill(1), 3))      // cristas mais claras e cavados mais escuros, para as ondas aparecerem
    return g }, [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo])
  const acc = useRef(0)
  useFrame((_, dt) => {
    acc.current += dt
    if (acc.current < 0.066) return
    acc.current = 0
    const a = geo.attributes.position.array as Float32Array, cor = geo.attributes.color.array as Float32Array, t = M.time
    for (let i = 0; i < a.length; i += 3) {
      const x = base[i], z = base[i + 2]
      const hh = onda(x - 25, z - BEAM / 2, t), k = Math.max(-1, Math.min(1, hh / 0.55)); a[i + 1] = hh
      cor[i] = 0.114 + 0.16 * k + (k > 0.75 ? (k - 0.75) * 1.6 : 0); cor[i + 1] = 0.29 + 0.2 * k + (k > 0.75 ? (k - 0.75) * 1.4 : 0); cor[i + 2] = 0.4 + 0.2 * k + (k > 0.75 ? (k - 0.75) * 1.2 : 0)
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <mesh ref={ref} geometry={geo} position={[-25, WATER_Y, -BEAM / 2]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.28} metalness={0.25} />
    </mesh>
  )
}

function Rail({ x0, x1 }: { x0: number; x1: number }) {
  return <RailSeg a={[x0, -0.2]} b={[x1, -0.2]} y={0} />
}

function Tower({ sx, fixed }: { sx: number; fixed?: boolean }) {
  const arm = useRef<THREE.Group>(null!)
  const pin = useRef<THREE.Group>(null!)
  const lash = useRef<THREE.Group>(null!)
  useFrame(() => {
    // estacao fixa (baleeira n. 4): sempre estivada, com peias e sem a trava de manutencao
    arm.current.rotation.x = fixed ? (DAVIT.angStowed * Math.PI) / 180 : pose().ang
    // pino de seguranca: guardado no suporte soldado no turco, logo abaixo do furo onde e instalado (Gilney, 08/12/2026)
    const k = fixed ? 0 : S.pin
    pin.current.position.y = 1.45 - (1 - k) * 0.34
    pin.current.position.z = -4.12 - (1 - k) * 0.06
    const l = fixed ? 1 : sx > 0 ? S.lashF : S.lashA
    lash.current.rotation.x = (1 - l) * -1.75
  })
  const keelY = DAVIT.pivotY + DAVIT.armLen * Math.cos((DAVIT.angStowed * Math.PI) / 180) - DAVIT.fall0 - BOAT.hookY
  return (
    <group position={[sx * TX, 0, 0]}>
      {/* fundacao e torre (formas aproximadas; fundacao a 3,217 m do costado, FD p. 24) */}
      <Box s={[1.0, 0.3, 1.5]} p={[0, 0.15, FZ - 0.25]} c="#6f6a60" />
      <Box s={[0.1, 3.7, 0.95]} p={[-0.27, 2.1, FZ - 0.4]} r={[0.06, 0, 0]} c={WHITE} />
      <Box s={[0.1, 3.7, 0.95]} p={[0.27, 2.1, FZ - 0.4]} r={[0.06, 0, 0]} c={WHITE} />
      <Box s={[0.5, 3.5, 0.08]} p={[0, 2.05, FZ - 0.88]} r={[0.06, 0, 0]} c={WHITE} />
      <Box s={[0.2, 0.26, 0.02]} p={[0, 2.25, FZ - 0.95]} r={[0.06, 0, 0]} c="#8d8f8c" metal={0.4} />
      <Box s={[0.3, 0.9, 0.02]} p={[0, 1.2, FZ - 0.9]} r={[0.06, 0, 0]} c="#bdb8aa" />
      {/* apoio do barco e berco */}
      <Box s={[0.22, 0.22, 0.75]} p={[0, keelY + 1.3, FZ + 0.35]} c={WHITE} />
      <Box s={[0.5, 0.42, 0.08]} p={[0, keelY + 1.3, FZ + 0.74]} c={WHITE} />
      {/* fim de curso do braco (FD p. 305) */}
      <Box s={[0.14, 0.2, 0.12]} p={[sx * 0.36, 2.55, FZ + 0.02]} c="#3e444a" />
      <Box s={[0.05, 0.05, 0.2]} p={[sx * 0.36, 2.62, FZ + 0.16]} c="#f0a020" />
      {/* suporte e trava de seguranca do turco */}
      <Box s={[0.16, 0.12, 0.08]} p={[0, 1.45, FZ - 0.93]} c={YEL} />
      <Box s={[0.2, 0.05, 0.1]} p={[0, 1.06, FZ - 0.95]} c={WHITE} />
      <Box s={[0.03, 0.12, 0.1]} p={[-0.09, 1.11, FZ - 0.95]} c={WHITE} /><Box s={[0.03, 0.12, 0.1]} p={[0.09, 1.11, FZ - 0.95]} c={WHITE} />
      <group ref={pin} position={[0, 1.45, -4.12]}>
        <Cyl r={0.022} h={0.5} p={[0, 0, 0.18]} rot={[Math.PI / 2, 0, 0]} c="#c9ccd0" />
        <mesh position={[0, 0, -0.1]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.085, 0.022, 8, 16]} /><meshStandardMaterial color={YEL} /></mesh>
      </group>
      {/* peia: corrente, esticador e gato (FD p. 28). Rebate para a torre quando solta */}
      <group ref={lash} position={[sx * -0.02, keelY + 1.62, FZ + 0.3]}>
        <Cyl r={0.022} h={0.62} p={[0, 0, 0.31]} rot={[Math.PI / 2, 0, 0]} c="#3b3d3f" seg={8} />
        <Cyl r={0.032} h={0.2} p={[0, 0, 0.3]} rot={[Math.PI / 2, 0, 0]} c="#8b8f93" seg={8} />
        <Box s={[0.05, 0.1, 0.12]} p={[0, 0, 0.64]} c={YEL} />
      </group>
      {/* braco pivotante com polias na cabeca */}
      <group ref={arm} position={[0, DAVIT.pivotY, FZ]}>
        <Box s={[0.3, DAVIT.armLen, 0.4]} p={[0, DAVIT.armLen / 2, 0]} c={WHITE} />
        <Box s={[0.34, 0.5, 0.5]} p={[0, 0.2, 0]} c="#cfcabb" />
        <Box s={[0.44, 0.5, 0.62]} p={[0, DAVIT.armLen - 0.1, 0]} c={WHITE} />
        <Cyl r={0.2} h={0.1} p={[0.12, DAVIT.armLen - 0.1, 0.05]} rot={[0, 0, Math.PI / 2]} c="#3e444a" />
        <Cyl r={0.011} h={DAVIT.armLen - 0.4} p={[0.19, DAVIT.armLen / 2, 0.12]} c="#2a2d30" seg={6} />
      </group>
    </group>
  )
}

function Winch({ fixed }: { fixed?: boolean }) {
  const lever = useRef<THREE.Group>(null!)
  const pump = useRef<THREE.Group>(null!)
  const drum = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    if (fixed) { lever.current.rotation.x = -0.15; return }
    lever.current.rotation.x = -0.15 - M.pullK * 0.55
    pump.current.rotation.x = M.gesture === 'pump' ? 0.5 * Math.sin((M.time - M.gestureT0) * 7) : 0
    drum.current.rotation.x = M.drop * 4.3
  })
  return (
    <group position={[-3.3, 0, -2.7]}>
      <Box s={[2.3, 0.22, 0.95]} p={[0, 0.11, 0]} c="#77726a" />
      <mesh ref={drum} position={[-0.25, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 1.1, 20]} /><meshStandardMaterial color="#5d6368" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[-0.25, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.44, 0.44, 1.14, 24, 1, true, -Math.PI / 2, Math.PI * 1.15]} />
        <meshStandardMaterial color="#e05a1a" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {[-0.84, 0.34].map(x => <Cyl key={x} r={0.46} h={0.06} p={[x, 0.72, 0]} rot={[0, 0, Math.PI / 2]} c={WHITE} seg={24} />)}
      <Box s={[0.5, 1.0, 0.75]} p={[0.62, 0.72, 0]} c={WHITE} />
      <Cyl r={0.2} h={0.55} p={[1.15, 0.8, 0]} rot={[0, 0, Math.PI / 2]} c={WHITE} />
      <Cyl r={0.05} h={0.12} p={[1.48, 0.8, 0]} rot={[0, 0, Math.PI / 2]} c="#8b8f93" />
      {/* alavanca do freio com contrapeso (FD p. 330, 336) */}
      <group ref={lever} position={[0.62, 1.28, 0.1]}>
        <Box s={[0.05, 0.05, 0.85]} p={[0, 0, -0.42]} c="#2a2d30" />
        <Box s={[0.14, 0.14, 0.14]} p={[0, 0, -0.85]} c="#8b8f93" />
      </group>
      {/* bomba manual do acumulador (FD p. 337, 343) */}
      <Box s={[0.16, 0.3, 0.16]} p={[0.2, 1.05, -0.42]} c={WHITE} />
      <group ref={pump} position={[0.2, 1.2, -0.42]}>
        <Box s={[0.035, 0.035, 0.75]} p={[0, 0.02, -0.36]} c="#1e2124" />
      </group>
      <Cyl r={0.012} h={1.6} p={[-0.25, 1.5, -0.1]} c="#2a2d30" seg={6} />
      {/* manivela (Hand Crank 83133, FD p. 30): encaixa na ponta livre do motor; aqui guardada na base do guincho */}
      <Cyl r={0.018} h={0.45} p={[1.3, 0.3, -0.52]} rot={[0, 0, Math.PI / 2]} c="#c41e1e" seg={8} />
      <Cyl r={0.018} h={0.3} p={[1.52, 0.45, -0.52]} c="#c41e1e" seg={8} />
      <Cyl r={0.024} h={0.14} p={[1.59, 0.6, -0.52]} rot={[0, 0, Math.PI / 2]} c="#1c1f22" seg={8} />
    </group>
  )
}

/** Plataforma de embarque e sua escada (fotos do tour, 07/12/2026): escada com as duas longarinas laterais,
 *  degraus verdes de borda clara, corrimao com travessa e montantes dos dois lados; plataforma sobre quatro pes,
 *  com rodape e guarda-corpo em todo o contorno, menos na chegada da escada e no lado da escotilha da baleeira. */
function Platform() {
  const X0 = -3.45, X1 = -0.5, H = 3.1, Z0 = -5.13, Z1 = -4.27, run = X1 - X0, len = Math.hypot(run, H), ang = Math.atan2(H, run), N = 13
  const steps = []
  for (let i = 1; i < N; i++) { const x = X0 + (run * i) / N, y = (H * i) / N
    steps.push(<Box key={i} s={[0.27, 0.04, Z1 - Z0 - 0.06]} p={[x, y, (Z0 + Z1) / 2]} c="#3f6f57" />)
    steps.push(<Box key={`b${i}`} s={[0.04, 0.042, Z1 - Z0 - 0.06]} p={[x - 0.13, y, (Z0 + Z1) / 2]} c="#e9e7df" />) }
  return (
    <group>
      {/* plataforma: chapa, piso verde, travessas de baixo e quatro pes com sapatas */}
      <Box s={[2.5, 0.08, 2.2]} p={[0.75, 3.1, -4.1]} c={YEL} />
      <Box s={[2.3, 0.02, 2.0]} p={[0.75, 3.15, -4.1]} c="#3f6f57" />
      {[[-0.4, -5.1], [1.9, -5.1], [-0.4, -3.1], [1.9, -3.1]].map(([x, z]) => <group key={`${x}${z}`}><Cyl r={0.06} h={3.06} p={[x, 1.53, z]} c={YEL} seg={8} /><Box s={[0.22, 0.03, 0.22]} p={[x, 0.015, z]} c="#8b8f93" /></group>)}
      {[-5.1, -3.1].map(z => <Box key={z} s={[2.3, 0.1, 0.06]} p={[0.75, 2.98, z]} c={YEL} />)}
      {[-0.4, 1.9].map(x => <Box key={x} s={[0.06, 0.1, 2.0]} p={[x, 2.98, -4.1]} c={YEL} />)}
      {[-0.4, 1.9].map(x => <Box key={`d${x}`} s={[0.05, 0.05, 2.6]} p={[x, 1.9, -4.1]} r={[0.75, 0, 0]} c={YEL} />)}
      {/* guarda-corpo da plataforma: lado de dentro, fundo e trecho ao lado da chegada da escada; rodape */}
      <RailSeg a={[-0.45, -5.15]} b={[1.95, -5.15]} y={3.14} />
      <RailSeg a={[1.95, -5.15]} b={[1.95, -3.05]} y={3.14} />
      <RailSeg a={[-0.45, -4.2]} b={[-0.45, -3.05]} y={3.14} />
      <Box s={[2.4, 0.1, 0.02]} p={[0.75, 3.19, -5.17]} c={YEL} /><Box s={[0.02, 0.1, 2.1]} p={[1.97, 3.19, -4.1]} c={YEL} />
      {/* escada: longarinas, degraus, corrimao, travessa e montantes dos dois lados */}
      {steps}
      <Box s={[0.3, 0.04, Z1 - Z0 - 0.06]} p={[X0 + 0.02, 0.03, (Z0 + Z1) / 2]} c={YEL} />
      {[Z0, Z1].map(z => (
        <group key={z}>
          <Box s={[len + 0.1, 0.2, 0.05]} p={[(X0 + X1) / 2, H / 2 - 0.05, z]} r={[0, 0, ang]} c={YEL} />
          <Box s={[len, 0.05, 0.05]} p={[(X0 + X1) / 2, H / 2 + 0.98, z]} r={[0, 0, ang]} c={YEL} />
          <Box s={[len, 0.035, 0.035]} p={[(X0 + X1) / 2, H / 2 + 0.52, z]} r={[0, 0, ang]} c={YEL} />
          {[0.03, 0.34, 0.66, 0.97].map(t => <Cyl key={t} r={0.024} h={1.02} p={[X0 + run * t, H * t + 0.48, z]} c={YEL} seg={8} />)}
          <Box s={[0.14, 0.03, 0.14]} p={[X0 + 0.06, 0.015, z]} c="#8b8f93" />
        </group>
      ))}
    </group>
  )
}

/** Estacao de baleeira estivada, sem manobra (n. 4 a bombordo; n. 1 e n. 3 a boreste). */
function FixedStation({ x, name, sb }: { x: number; name: string; sb?: boolean }) {
  const keelStowed = DAVIT.pivotY + DAVIT.armLen * Math.cos((DAVIT.angStowed * Math.PI) / 180) - DAVIT.fall0 - BOAT.hookY
  const zStowed = FZ + DAVIT.armLen * Math.sin((DAVIT.angStowed * Math.PI) / 180)
  return (
    <group>
      <group position={[x, 0, 0]}>
        <Tower sx={1} fixed /><Tower sx={-1} fixed />
        <Winch fixed />
        <Platform />
        {[1, -1].map(sg => <Cyl key={sg} r={0.019} h={DAVIT.fall0 - 0.12} p={[sg * TX, keelStowed + BOAT.hookY + 0.12 + (DAVIT.fall0 - 0.12) / 2, zStowed]} c="#2b2f33" seg={6} />)}
        <Box s={[13.2, 0.12, 0.1]} p={[0, 0.08, -0.15]} c={YEL} />
      {/* Gilney, 10/12/2026: o guarda-corpo continuo que havia aqui foi retirado. Ele cruzava a area de descida das baleeiras e,
          por estar dentro do grupo deslocado da estacao, sobrava no ar por cima do bote de resgate. Na frente da baleeira a borda
          fica aberta; o guarda-corpo do Deck C e so o dos trechos <Rail> entre as estacoes. */}
      </group>
      <Lifeboat fixed={{ x, y: keelStowed, z: zStowed, name, sb }} />
    </group>
  )
}

/** Um bordo do casario, de re para vante: conves das baleeiras (Deck C) e, por baixo, o corredor do Deck B
 *  ate a porta estanque da antepara de vante. Desenhado para bombordo; boreste e o espelho. */
function Side({ sb }: { sb?: boolean }) {
  const B = DECK_B, H = -B - 0.2
  return (
    <group>
      {/* casco sob o Deck B e chapa do Deck C */}
      <Box s={[XFB - XC, 24 + B, 7.7]} p={[(XFB + XC) / 2, (-24 + B) / 2, -3.85]} c="#d5d7d8" rough={0.85} />
      <Box s={[XFB - XS, 0.2, 7.7]} p={[(XFB + XS) / 2, -0.1, -3.85]} c={DECK} rough={0.95} />
      <Box s={[XFB - XC, 0.01, 7.7]} p={[(XFB + XC) / 2, B + 0.005, -3.85]} c="#c9c7c0" rough={0.9} />
      <Rail x0={6.6} x1={XFB} />
      <RailSeg a={[XFB, -0.2]} b={[XFB, -7.6]} y={0} />
      {/* compartimento por fora do corredor estreito, com venezianas e porta estanque (vistos nas gravacoes) */}
      <Box s={[PASS.xWide - XC, H, -PASS.zCasing]} p={[(PASS.xWide + XC) / 2, B + H / 2, PASS.zCasing / 2]} c="#e9e7e1" />
      <Box s={[3.2, 1.5, 0.05]} p={[-11.2, B + 1.55, PASS.zCasing - 0.03]} c="#6d6a5f" />
      <Box s={[0.8, 1.7, 0.05]} p={[-14.6, B + 0.95, PASS.zCasing - 0.03]} c="#dad8d0" /><Cyl r={0.14} h={0.03} p={[-14.6, B + 1.1, PASS.zCasing - 0.07]} rot={[Math.PI / 2, 0, 0]} c="#2e7d4f" seg={14} />
      {/* costado aberto no trecho largo: colunas e guarda-corpo */}
      {/* colunas fora do caminho da escada quebra-peito (x = -1) e das rampas das balsas (correcao de Gilney, 07/12/2026) */}
      {[PASS.xWide, -4.8, -2.2, 0.2, 2.4, 6].map(x => <Box key={x} s={[0.3, H, 0.3]} p={[x, B + H / 2, -0.15]} c="#ecebe6" />)}
      {/* guarda-corpo aberto na frente dos bercos das balsas e da escada quebra-peito */}
      {[[PASS.xWide, -4.2], [-2.4, -1.55], [-0.45, 0.4], [2.2, XFB]].map(([a, b]) => <RailSeg key={a} a={[a, -0.2]} b={[b, -0.2]} y={B} />)}
      <RaftRack x={-3.3} sb={sb} /><RaftRack x={1.3} sb={sb} />
      <Ladder sb={sb} />
      {/* antepara de vante com a porta estanque aberta */}
      <Box s={[0.14, H, 7.7 + PASS.doorZ0]} p={[XFB, B + H / 2, (-7.7 + PASS.doorZ0) / 2]} c="#ecebe6" />
      <Box s={[0.14, H, -PASS.doorZ1]} p={[XFB, B + H / 2, PASS.doorZ1 / 2]} c="#ecebe6" />
      <Box s={[0.14, H - 2.0, PASS.doorZ1 - PASS.doorZ0]} p={[XFB, B + 2.0 + (H - 2.0) / 2, (PASS.doorZ0 + PASS.doorZ1) / 2]} c="#ecebe6" />
      <Box s={[0.16, 0.12, PASS.doorZ1 - PASS.doorZ0]} p={[XFB, B + 0.06, (PASS.doorZ0 + PASS.doorZ1) / 2]} c="#e8c21a" />
      <group position={[XFB + 0.08, B, PASS.doorZ1]} rotation={[0, 1.9, 0]}>
        <Box s={[0.06, 1.9, PASS.doorZ1 - PASS.doorZ0]} p={[0, 1.02, -(PASS.doorZ1 - PASS.doorZ0) / 2]} c="#f1f0ea" />
        <mesh position={[0.05, 1.1, -(PASS.doorZ1 - PASS.doorZ0) / 2]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.13, 0.02, 8, 18]} /><meshStandardMaterial color="#2e7d4f" /></mesh>
      </group>
    </group>
  )
}

export function Station() {
  const keelStowed = DAVIT.pivotY + DAVIT.armLen * Math.cos((DAVIT.angStowed * Math.PI) / 180) - DAVIT.fall0 - BOAT.hookY
  const zStowed = FZ + DAVIT.armLen * Math.sin((DAVIT.angStowed * Math.PI) / 180)
  const CL = -BEAM / 2
  return (
    <group>
      <Sea />
      <Static>
      {/* casario (antepara de bombordo em z = -7,7; face de re em x = XC; antepara de vante em x = XFB) */}
      <Box s={[XFB - XC, 33.86, BEAM - 15.4]} p={[(XFB + XC) / 2, -7.07, CL]} c="#eceae4" />
      {/* a re do casario: conves abaixo do Deck A; faixa do costado e blocos das quinas sobem ate o Deck A */}
      <Box s={[80 + XC, 24 + DECK_A - RISE, BEAM]} p={[(XC - 80) / 2, (-24 + DECK_A - RISE) / 2, CL]} c="#c9cbc9" rough={0.9} />
      <ShipAft deckY={DECK_A - RISE} />
      <Upper />
      <MusterFix />
      <Box s={[80 + XS, 24 + DECK_A, -ZR_IN]} p={[(XS - 80) / 2, (-24 + DECK_A) / 2, ZR_IN / 2]} c="#d5d7d8" rough={0.85} />
      {[0, 1].map(k => <Box key={k} s={[XC - XS, 24 + DECK_A, 7.7]} p={[(XC + XS) / 2, (-24 + DECK_A) / 2, k ? -BEAM + 3.85 : -3.85]} c="#d5d7d8" rough={0.85} />)}
      <Box s={[XFB + BOW_LEN + 80, 1.4, 0.05]} p={[(XFB + BOW_LEN - 80) / 2 - 20, WATER_Y + 0.5, 0.03]} c="#7a2a20" />
      {/* bombordo: baleeira n. 4 estivada e corredor do Deck B com as balsas */}
      <Side />
      <Box s={[13.2, 0.12, 0.1]} p={[0, 0.08, -0.15]} c={YEL} />
      <FixedStation x={B4_X} name="NO.4  LAGUNA STAR" />
      {/* boreste: espelho de bombordo, com as baleeiras n. 1 (a vante) e n. 3 (a re) estivadas */}
      <group position={[0, 0, -BEAM]} scale={[1, 1, -1]}>
        <Side sb />
          <FixedStation x={0} name="NO.1  LAGUNA STAR" sb />
        <FixedStation x={B4_X} name="NO.3  LAGUNA STAR" sb />
      </group>
      <Route />
      <Bow />
      </Static>

      {/* caixa da botoeira e tomada do cabo de energia, na antepara */}
      <Box s={[0.5, 0.7, 0.2]} p={[-8.2, 1.5, -7.6]} c="#f3f1ea" />
      <Box s={[0.3, 0.3, 0.22]} p={[-6.2, 1.0, -4.3]} c="#f3f1ea" />
      <Cyl r={0.04} h={1.0} p={[-6.2, 0.5, -4.3]} c="#8b8f93" seg={8} />
      <Box s={[0.9, 1.05, 0.7]} p={[6.9, 0.52, -3.9]} c={YEL} />

      {/* botoeira de icamento no costado (FD p. 36, desenho 83101): EM.STOP vermelho em cima, UP verde embaixo */}
      <Cyl r={0.03} h={1.2} p={[-8.35, 0.6, -0.42]} c={YEL} seg={8} />
      <Box s={[0.075, 0.141, 0.059]} p={[-8.35, 1.25, -0.42]} c="#d9dbd6" />
      <Cyl r={0.02} h={0.02} p={[-8.35, 1.275, -0.46]} rot={[Math.PI / 2, 0, 0]} c="#c41e1e" seg={12} />
      <Cyl r={0.017} h={0.016} p={[-8.35, 1.235, -0.458]} rot={[Math.PI / 2, 0, 0]} c="#1f9d4d" seg={12} />
      <Tower sx={1} /><Tower sx={-1} />
      <Winch />
      <Platform />

      {/* cabos de queda: da cabeca do turco ao gato */}
      {[1, -1].map(s => (
        <group key={s}>
          <Rope r={0.0095 * 2} show={() => S.hooks > 0.5}
            a={v => { const p = pose(); v.set(s * TX, p.headY, p.headZ) }}
            b={v => { const p = pose(); v.set(s * TX + p.x, p.keelY + BOAT.hookY + 0.12, p.z) }} />
          <Rope r={0.0095 * 2} show={() => S.hooks <= 0.5}
            a={v => { const p = pose(); v.set(s * TX, p.headY, p.headZ) }}
            b={v => { const p = pose(); v.set(s * TX, WATER_Y + 1.6, p.headZ) }} />
        </group>
      ))}
      {/* cabo de controle remoto, Ø3 mm (FD p. 25): cabeca do turco de re ao teto da baleeira */}
      <Rope r={0.006} color="#8f969c" show={() => S.hooks > 0.5}
        a={v => { const p = pose(); v.set(-TX + 0.2, p.headY - 0.2, p.headZ) }}
        b={v => { const p = pose(); v.set(BP.handle[0] + p.x, p.keelY + BOAT.hoa, p.z + BP.handle[2]) }} />
      {/* ramal do cabo remoto para o comando do conves */}
      <Rope r={0.006} color="#8f969c" a={v => v.set(-2.68, 1.3 + M.pullK * 0.3, -3.4)} b={v => v.set(-5.6, 0.5, -2.6)} />
      <Rope r={0.006} color="#8f969c" a={v => v.set(-5.6, 0.5, -2.6)} b={v => v.set(-7.75, 1.2, -1.15)} />
      {/* cabo de energia */}
      <Rope r={0.02} color="#16181a" show={() => S.cable > 0.5}
        a={v => v.set(-6.2, 1.0, -4.2)} b={v => v.set(BP.plug[0], keelStowed + BP.plug[1], zStowed + BP.plug[2] - 0.1)} />
      {/* boca, amarrada bem a vante (FD p. 111) */}
      <Rope r={0.02} color="#cfc7b2" show={() => S.painter > 0.5}
        a={v => v.set(13, DECK_B + 1.15, -1.55)} b={v => { const p = pose(); v.set(5.25 + p.x, p.keelY + 1.9, p.z) }} />
    </group>
  )
}
