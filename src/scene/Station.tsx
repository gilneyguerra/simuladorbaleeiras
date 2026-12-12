import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT, BP, DAVIT, PLAT_Y, VIP, W80, WATER_Y } from '../sim/dims'
import { onda } from '../sim/mar'
import { S, M, R, pose, quatroBarras, FALL0 } from '../sim/state'
import { ARM, BL, EB, PUNHO, poseEst, type Est } from '../sim/baleeiras'
import { Box, Cyl, Rope, RailSeg, Static } from './util'
import { MusterFix } from './Muster'
import { ShipAft } from './Ship'
import { Upper } from './Upper'
import { Lifeboat } from './Lifeboat'
import { modelo } from './modelos'
import { Route } from './Route'
import { B4_X, BEAM, BOW_LEN, DECK_A, DECK_B, PASS, RISE, XC, XFB, XS, ZR_IN } from '../sim/nav'
import { Bow } from './Bow'
import { Ladder, RaftRack } from './Route'

const WHITE = '#e7e2d4', YEL = '#f2c20a', DECK = '#b8b1a2'
const TX = DAVIT.towerX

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

/** Turco VIP1000 (modelo CAD src/modelos/turco-vip1000.glb, tools/cad/turco_vip1000.py): torre, braco principal, braco
 *  superior e tirantes movidos pelo mecanismo de 4 barras (quatroBarras), pino de seguranca e peia. A torre de vante e a do
 *  modelo; a de re e o espelho dela (a face do pe da torre e das polias da para o meio da estacao).
 *  Os nos do GLB usam os eixos do CAD (X = x, Y = -z, Z = y), em mm: rotacao em x e a mesma do simulador. */
function Tower({ sx, q }: { sx: number; q: Est }) {
  const t = useMemo(() => {
    const m = modelo('turco'), g = new THREE.Group()
    g.add(m.raiz); g.position.set(sx * TX, 0, DAVIT.pivotZ); g.scale.set(sx, 1, 1)
    const up = m.no('BRACO_SUPERIOR'), pin = m.no('PINO_SEGURANCA')
    const bat = m.no('BATENTE'); if (sx < 0) bat.position.y += 220      // na popa o costado e mais largo: a sapata encosta 0,22 m mais para dentro
    const tri = m.no('TRIANGULO_DA_PEIA')
    return { g, main: m.no('BRACO_PRINCIPAL'), up, up0: up.position.clone(), stay: m.no('TIRANTE'), pin, pin0: pin.position.clone(), lash: m.no('PEIA'), tri, triZ: tri.position.z }
  }, [sx])
  useFrame(() => {
    const fb = poseEst(q).fb
    t.main.rotation.x = fb.rotMain
    t.up.position.set(t.up0.x, -fb.C[0] * 1000, fb.C[1] * 1000)
    t.up.rotation.x = fb.rotUpper
    t.stay.rotation.x = fb.rotStay
    // pino de seguranca (fotos de bordo): na vertical, pelos 3 olhais da lateral da torre; fora, fica pendurado no suporte
    // da mesma chapa, 0,6 m abaixo e 0,21 m para dentro
    const k = sx > 0 ? q.kPinF : q.kPinA      // 1 = nos 3 olhais; 0 = guardado no suporte; na mao do executante, some da torre
    t.pin.visible = BL.mao !== (sx > 0 ? 'pinF' : 'pinA') || EB[BL.est] !== q
    t.pin.position.y = t.pin0.y + (1 - k) * 210
    t.pin.position.z = t.pin0.z - (1 - k) * 601
    // peia (trapa lateral): corrente do olhal da torre ao gato de escape no verdugo; solta, cai pendurada na torre
    const l = sx > 0 ? q.kLF : q.kLA
    t.lash.rotation.y = -(1 - l) * 1.38
    t.tri.visible = l > 0.5
    // o triangulo amarelo desce com a puxada, no passo de soltar a trapa deste lado (eixo Z do CAD = para cima, em mm)
    t.tri.position.z = t.triZ - (sx > 0 ? q.triF : q.triA) * 1000
  })
  return <primitive object={t.g} />
}
const FB_EST = quatroBarras((VIP.angStowed * Math.PI) / 180)
/** Gato da baleeira estivada e ponto de saida do cabo na polia de cabeca (referencial do simulador). */
const KEEL_EST = DAVIT.hookStowedY - BOAT.hookY, Z_EST = DAVIT.pivotZ + FB_EST.H[0] + VIP.rSheave

/** Punho do cabo de acionamento externo: no corrimao do guarda-corpo da borda (posicao ao longo do convés estimada pelo video). */
export const PUNHO_CONVES: [number, number, number] = PUNHO      // 1 m a vante da torre de vante (item 6 do NB5694), no corrimao (video)
const ROLD_BORDA: [number, number, number] = [6.2, 0, -0.34], ROLD_GUINCHO: [number, number, number] = [W80.x + W80.lever[0], 0, W80.z + W80.lever[2] - 0.232]      // sob a ponta de dentro do braco do freio
function CaboExterno({ q }: { q: Est }) {
  const pu = useMemo(() => modelo('punho').raiz, [])
  const r1 = useMemo(() => { const m = modelo('roldana').raiz; m.position.set(...ROLD_BORDA); return m }, [])
  const r2 = useMemo(() => { const m = modelo('roldana').raiz; m.position.set(...ROLD_GUINCHO); return m }, [])
  // Gilney, 11/12/2026: a puxada e igual a do bote de resgate: o triangulo sobe (o cabo desce do triangulo a roldana do piso,
  // entra no tubo e vai ate o contrapeso). PROVISORIO: o curso (16 cm na leve, 32 cm na forte).
  const k = () => q.pullK
  useFrame(() => { pu.position.set(PUNHO_CONVES[0], PUNHO_CONVES[1] + k() * 0.16, PUNHO_CONVES[2] - k() * 0.04) })
  const zt = ROLD_BORDA[2], x0 = ROLD_BORDA[0] - 0.12, x1 = ROLD_GUINCHO[0], z1 = ROLD_GUINCHO[2] + 0.1
  return (
    <group>
      <primitive object={pu} /><primitive object={r1} /><primitive object={r2} />
      <Rope r={0.003} color="#8f969c" a={v => v.set(PUNHO_CONVES[0], PUNHO_CONVES[1] - 0.2 + k() * 0.16, PUNHO_CONVES[2] - k() * 0.04)} b={v => v.set(ROLD_BORDA[0], 0.052, ROLD_BORDA[2])} />
      {/* tubo do conves, sobre calcos: ao longo da borda e depois para dentro, ate o guincho */}
      <Cyl r={0.017} h={Math.abs(x1 - x0)} p={[(x0 + x1) / 2, 0.05, zt]} rot={[0, 0, Math.PI / 2]} c="#d9d9d4" seg={8} />
      <Cyl r={0.017} h={Math.abs(z1 - zt)} p={[x1, 0.05, (z1 + zt) / 2]} rot={[Math.PI / 2, 0, 0]} c="#d9d9d4" seg={8} />
      {[0.1, 0.4, 0.7, 0.95].map(k => <Box key={k} s={[0.06, 0.035, 0.06]} p={[x0 + (x1 - x0) * k, 0.0175, zt]} c="#c9c7bd" />)}
      <Rope r={0.003} color="#8f969c" a={v => v.set(ROLD_GUINCHO[0], 0.052, ROLD_GUINCHO[2])} b={v => v.set(W80.x + W80.lever[0], W80.lever[1] - 0.04 - Math.sin(k() * 0.35) * 0.232, W80.z + W80.lever[2] - 0.232)} />
    </group>
  )
}

/** Armario da botoeira de icamento (modelo CAD pelo video de bordo): na antepara, com a porta que abre quando o executante chega
 *  perto ou no passo do teste eletrico. Dentro, a botoeira (parada de emergencia e botao verde SUBIR) e o cabo enrolado. */
// Gilney, 11/12/2026: ha um armario com botoeira para CADA baleeira, todos na antepara, cada um junto da sua baleeira.
// PROVISORIO: a distancia ao longo da antepara (2 m a re do meio de cada estacao).
export const ARMARIO: [number, number, number] = ARM
function Armario({ q }: { q: Est }) {
  const a = useMemo(() => { const m = modelo('armario'); m.raiz.position.set(...ARMARIO); return { raiz: m.raiz, porta: m.no('PORTA'), k: 0 } }, [])
  useFrame((_, dt) => {
    const perto = (EB[BL.est] === q && BL.near === 'botoeira') || (q === EB[0] && (R.step?.id === 'm1-eletrico' || R.step?.id === 'm1-recolhe' || R.step?.id === 'm1-sobe'))
    a.k += ((perto ? 1 : 0) - a.k) * Math.min(1, dt * 4)
    a.porta.rotation.z = -a.k * 1.9      // dobradicas na borda esquerda; abre para fora
  })
  return <primitive object={a.raiz} />
}

/** Moitao flutuante (N73769) no gato da baleeira: o cabo de queda (soquete de cunha) sai do topo, a 0,62 m do gato. */
const BLOCK_TOP = 0.62
function Block({ s, q }: { s: number; q?: Est }) {
  const raiz = useMemo(() => modelo('moitao').raiz, [])
  useFrame(() => {
    if (q) { const e = poseEst(q), lig = s > 0 ? q.hF : q.hA      // gato aberto: o moitao fica pendurado na cabeca do turco, perto da agua
      if (lig && !q.livre) raiz.position.set(s * TX, e.keelY + BOAT.hookY, e.z); else raiz.position.set(s * TX, WATER_Y + 1.6 - BLOCK_TOP, e.headZ); return }
    raiz.visible = R.step?.kind !== 'free'
    const p = pose()
    if (S.hooks > 0.5) raiz.position.set(s * TX + p.x, p.keelY + BOAT.hookY, p.z)
    else raiz.position.set(s * TX, WATER_Y + 1.6 - BLOCK_TOP, p.headZ)
  })
  return <primitive object={raiz} />
}

/** Guincho W 80 LLD (modelo CAD src/modelos/guincho-w80.glb), junto a torre de vante, com o eixo dos tambores atravessado
 *  e o bloco do freio para o costado (NB5694). Movem-se o tambor, o braco do freio (com contrapeso) e a bomba manual. */
function Winch({ q }: { q: Est }) {
  const w = useMemo(() => {
    const m = modelo('guincho'); m.raiz.position.set(W80.x, 0, W80.z)
    const man = ['ESTRUTURAmanivela_haste', 'ESTRUTURAmanivela_braco', 'ESTRUTURAmanivela_punho'].map(n => m.no(n))
    // manivela encaixada no adaptador amarelo do motor: soquete na ponta do eixo, braco e punho voltado para quem opera
    const enc = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#c8102e', roughness: 0.5 }), pr = new THREE.MeshStandardMaterial({ color: '#15171a', roughness: 0.8 })
    const cil = (r: number, h: number, mat: THREE.Material, x: number, y: number, z: number, rx: number) => { const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), mat); k.position.set(x, y, z); k.rotation.x = rx; enc.add(k) }
    cil(0.03, 0.12, red, 0, 0, 0.02, Math.PI / 2); cil(0.018, 0.3, red, 0, 0.14, -0.03, 0); cil(0.024, 0.13, pr, 0, 0.28, -0.1, Math.PI / 2)
    enc.position.set(W80.x - 0.04, 1.02, W80.z - 0.42); enc.visible = false
    return { raiz: m.raiz, lever: m.no('ALAVANCA_DO_FREIO'), pump: m.no('ALAVANCA_DA_BOMBA'), drum: m.no('TAMBOR'), man, enc }
  }, [])
  useFrame(() => {
    w.man.forEach(o => { o.visible = q.crank === 0 })      // a manivela some do suporte quando esta na mao ou encaixada
    w.enc.visible = q.crank === 2
    w.enc.rotation.z = -q.crankA      // sentido horario para quem opera, de frente para a ponta do eixo (a cena e espelhada em z)
    w.lever.rotation.x = -q.pullK * 0.35      // puxar o cabo abaixa a ponta de dentro, levanta o contrapeso (lado do mar) e solta o freio
    w.pump.rotation.x = q.bombA
    w.drum.rotation.y = -q.drop * 4.3
  })
  return <><primitive object={w.raiz} /><primitive object={w.enc} /></>
}

/** Cabos de queda pelo conves (NB5694): o de vante sai do tambor de fora e vai a casa de polias junto a torre de vante; o de
 *  re sai do tambor de dentro, corre pelo conves, passa pela polia ajustavel e pela casa de polias junto a torre de re.
 *  Das casas de polias o cabo entra na polia do pe de cada torre e sobe por dentro dela (parte do modelo da torre). */
const DY0 = W80.axisY - 0.26, ZF = W80.z + 0.055, ZA = W80.z - 0.6, ZPE = DAVIT.pivotZ - 0.73
// Com o guincho junto a torre de RE (Gilney, 11/12/2026), o caminho dos cabos fica espelhado: a casa de polias de re e a de perto.
const POLIAS_X = { vante: TX - 0.49, re: -TX + 0.57, ajust: TX - 1.25 }
function DeckRig() {
  const pv = useMemo(() => { const m = modelo('polias').raiz; m.position.set(POLIAS_X.vante, 0, ZA); return m }, [])
  const pr = useMemo(() => { const m = modelo('polias').raiz; m.position.set(POLIAS_X.re, 0, ZF); return m }, [])
  const pa = useMemo(() => { const m = modelo('poliaAj').raiz; m.position.set(POLIAS_X.ajust, 0, ZA + 0.06); return m }, [])
  const fio = (a: [number, number, number], b: [number, number, number], k: string) => <Rope key={k} r={0.0095} a={v => v.set(...a)} b={v => v.set(...b)} />
  return (
    <group>
      <primitive object={pv} /><primitive object={pr} /><primitive object={pa} />
      {fio([W80.x, DY0, ZF], [POLIAS_X.re + 0.12, 0.27, ZF], 'v1')}
      {fio([POLIAS_X.re - 0.12, 0.27, ZF], [-TX + 0.224, 0.45, ZPE], 'v2')}
      {fio([W80.x, DY0, ZA], [POLIAS_X.ajust - 0.06, 0.12, ZA - 0.06], 'r1')}
      {fio([POLIAS_X.ajust - 0.06, 0.12, ZA - 0.06], [POLIAS_X.vante - 0.12, 0.27, ZA], 'r2')}
      {fio([POLIAS_X.vante + 0.12, 0.27, ZA], [TX - 0.224, 0.45, ZPE], 'r3')}
    </group>
  )
}

/** Plataforma de embarque e sua escada (fotos do tour, 07/12/2026): escada com as duas longarinas laterais,
 *  degraus verdes de borda clara, corrimao com travessa e montantes dos dois lados; plataforma sobre quatro pes,
 *  com rodape e guarda-corpo em todo o contorno, menos na chegada da escada e no lado da escotilha da baleeira. */
const ZPF = -3.75      // linha dos pes da plataforma do lado do mar
function Platform() {
  const X0 = -3.45, X1 = -0.5, H = PLAT_Y - 0.05, Z0 = -5.13, Z1 = -4.27, run = X1 - X0, len = Math.hypot(run, H), ang = Math.atan2(H, run), N = 13
  const steps = []
  for (let i = 1; i < N; i++) { const x = X0 + (run * i) / N, y = (H * i) / N
    steps.push(<Box key={i} s={[0.27, 0.04, Z1 - Z0 - 0.06]} p={[x, y, (Z0 + Z1) / 2]} c="#3f6f57" />)
    steps.push(<Box key={`b${i}`} s={[0.04, 0.042, Z1 - Z0 - 0.06]} p={[x - 0.13, y, (Z0 + Z1) / 2]} c="#e9e7df" />) }
  return (
    <group>
      {/* plataforma: chapa, piso verde, travessas de baixo e quatro pes com sapatas */}
      <Box s={[2.5, 0.08, 2.2]} p={[0.75, H, -4.1]} c={YEL} />
      <Box s={[2.3, 0.02, 2.0]} p={[0.75, H + 0.05, -4.1]} c="#3f6f57" />
      {/* Gilney, 11/12/2026: os pes do lado do mar ficam recuados (z = -3,75): o cabo de queda corre pelo conves por baixo da
          baleeira, por fora dos pes e afastado deles; o piso da plataforma avanca em balanco ate a escotilha. PROVISORIO: o recuo. */}
      {[[-0.4, -5.1], [1.9, -5.1], [-0.4, ZPF], [1.9, ZPF]].map(([x, z]) => <group key={`${x}${z}`}><Cyl r={0.06} h={H - 0.04} p={[x, (H - 0.04) / 2, z]} c={YEL} seg={8} /><Box s={[0.22, 0.03, 0.22]} p={[x, 0.015, z]} c="#8b8f93" /></group>)}
      {[-5.1, ZPF].map(z => <Box key={z} s={[2.3, 0.1, 0.06]} p={[0.75, H - 0.12, z]} c={YEL} />)}
      {[-0.4, 1.9].map(x => <Box key={x} s={[0.06, 0.1, 2.0]} p={[x, H - 0.12, -4.1]} c={YEL} />)}
      {[-0.4, 1.9].map(x => <Box key={`d${x}`} s={[0.05, 0.05, 1.85]} p={[x, H * 0.7, (-5.1 + ZPF) / 2]} r={[0.75, 0, 0]} c={YEL} />)}
      {/* guarda-corpo da plataforma: lado de dentro, fundo e trecho ao lado da chegada da escada; rodape */}
      <RailSeg a={[-0.45, -5.15]} b={[1.95, -5.15]} y={H + 0.04} />
      <RailSeg a={[1.95, -5.15]} b={[1.95, -3.05]} y={H + 0.04} />
      <RailSeg a={[-0.45, -4.2]} b={[-0.45, -3.05]} y={H + 0.04} />
      <Box s={[2.4, 0.1, 0.02]} p={[0.75, H + 0.09, -5.17]} c={YEL} /><Box s={[0.02, 0.1, 2.1]} p={[1.97, H + 0.09, -4.1]} c={YEL} />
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

/** Partes que se movem de uma estacao de baleeira (as quatro sao iguais): torres, guincho, moitoes, cabos de queda, cabo de
 *  acionamento externo, armario da botoeira e, menos na n. 2 (desenhada a parte, com tripulantes), a propria baleeira.
 *  Desenhada no referencial de bombordo; as de boreste entram no grupo espelhado. */
/** Cabo de energia da baleeira (42 V, carga das baterias): caixa de inox no montante do guarda-corpo da plataforma, cabos
 *  presos com fita no tubo de cima e a extensao com o plugue, ligada na tomada ao lado da escotilha ou pendurada no
 *  guarda-corpo (tools/cad/cabo_de_energia.py, pelas fotos de bordo de 11/12/2026). O modelo esta no referencial da baleeira estivada. */
function CaboDeEnergia({ q }: { q: Est }) {
  const m = useMemo(() => { const k = modelo('cabo'); k.raiz.position.set(0, KEEL_EST, Z_EST); k.no('TEXTO_42V').visible = q.sb; k.no('TEXTO_42V_ESPELHADO').visible = !q.sb      // bombordo e desenhado espelhado
    return { raiz: k.raiz, on: k.no('PLUGUE_LIGADO'), off: k.no('PLUGUE_SOLTO') } }, [])
  useFrame(() => { const lig = q.cabo > 0.5; m.on.visible = lig; m.off.visible = !lig })
  return <primitive object={m.raiz} />
}
function Estacao({ q, name, so }: { q: Est; name?: string; so?: 'livre' }) {
  const k0 = KEEL_EST, z0 = Z_EST, tampa = useRef<THREE.Group>(null!), mov = useRef<THREE.Group>(null!)
  useFrame((_, dt) => { tampa.current.rotation.x += ((EB[BL.cxa] === q ? -1.9 : 0) - tampa.current.rotation.x) * Math.min(1, dt * 5); if (so) mov.current.visible = R.step?.kind === 'free' })
  return (
    <group>
      <group position={[q.x, 0, 0]}>
        <Tower sx={1} q={q} /><Tower sx={-1} q={q} />
        <Winch q={q} />
        <CaboExterno q={q} />
        <Armario q={q} />
        <CaboDeEnergia q={q} />
        <group ref={mov}>
        {name && [1, -1].map(sg => <Block key={`m${sg}`} s={sg} q={q} />)}
        {name && [1, -1].map(sg => <Rope key={`f${sg}`} r={0.0095 * 2} a={v => { const e = poseEst(q); v.set(sg * TX, e.headY, e.headZ) }} b={v => { const e = poseEst(q); if ((sg > 0 ? q.hF : q.hA) && !q.livre) v.set(sg * TX, e.keelY + BOAT.hookY + BLOCK_TOP, e.z); else v.set(sg * TX, WATER_Y + 1.6, e.headZ) }} />)}
        </group>
        {[1, -1].map(s => <Rope key={`c${s}`} r={0.0095} a={v => v.set(s * TX, 2.36 + 0.14, DAVIT.pivotZ - 0.565)} b={v => { const fb = poseEst(q).fb; v.set(s * TX, fb.C[1] + 0.15, DAVIT.pivotZ + fb.C[0]) }} />)}
      </group>
      {name && <Lifeboat fixed={{ name, sb: q.sb, so, k0, z0, pos: () => { const e = poseEst(q); return [q.x + e.x, e.keelY, e.z, e.roll, e.yaw, e.pitch] },
        hatch: () => q.kHatch, bow: () => q.bow, luz: () => EB[BL.dentro] === q, pull: () => (EB[BL.dentro] === q ? q.pullK : 0), hooks: () => (q.hF && q.hA ? 1 : 0), agua: () => q.afloat, cinta: () => q.cinta > 0.5 }} />}
      {/* caixa de coletes de abandono sob o patamar da escada (uma por baleeira; Gilney, 11/12/2026) e patamares amarelos soldados
          no piso, de onde o MCB reencaixa o gato das trapas (PROVISORIO: tamanho e lugar exato dos patamares) */}
      <group position={[q.x + 0.75, 0, -4.42]}>
        <Box s={[1.8, 0.9, 1.0]} p={[0, 0.45, 0]} c="#e8641f" />
        <group ref={tampa} position={[0, 0.9, -0.5]}><Box s={[1.84, 0.06, 1.04]} p={[0, 0.03, 0.5]} c="#d95a1a" /></group>
        <Box s={[1.5, 0.3, 0.8]} p={[0, 0.72, 0]} c="#ff7a1a" />
      </group>
      {[[TX - 1.3, -3.9], [-2.7, -3.3]].map(([x, z]) => <group key={x} position={[q.x + x, 0, z]}><Box s={[0.7, 0.36, 0.42]} p={[0, 0.18, 0]} c={YEL} /><Box s={[0.6, 0.02, 0.34]} p={[0, 0.37, 0]} c="#3f6f57" /></group>)}
    </group>
  )
}
/** Partes fixas de uma estacao de baleeira: plataforma de embarque, polias e cabos do conves, borda amarela e o pequeno
 *  guarda-corpo do triangulo (nas de re ele e mais curto, para nao entrar na area de descida da baleeira vizinha). */
function FixedStation({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0]}>
      <Platform />
      <DeckRig />
      {x !== 0 && <RailSeg a={[5.85, -0.2]} b={[6.55, -0.2]} y={0} />}
      <Box s={[13.2, 0.12, 0.1]} p={[0, 0.08, -0.15]} c={YEL} />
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
      {/* o trecho de 5,75 a 6,6 e o pequeno guarda-corpo em que fica pendurado o triangulo vermelho do cabo de acionamento
          externo (Gilney, 11/12/2026); fica a vante da proa da baleeira, fora da area de descida */}
      <Rail x0={5.75} x1={XFB} />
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
  const keelStowed = KEEL_EST, zStowed = Z_EST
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
      <FixedStation x={0} /><FixedStation x={B4_X} />
      {/* boreste: espelho de bombordo, com as baleeiras n. 1 (a vante) e n. 3 (a re) estivadas */}
      <group position={[0, 0, -BEAM]} scale={[1, 1, -1]}>
        <Side sb />
        <FixedStation x={0} /><FixedStation x={B4_X} />
      </group>
      <Route />
      <Bow />
      </Static>

      {/* partes moveis das quatro estacoes. A caixa branca da tomada e o cabo de energia foram retirados (Gilney, 11/12/2026) */}
      <Estacao q={EB[0]} name="NO.2  LAGUNA STAR" so="livre" />
      <Estacao q={EB[1]} name="NO.4  LAGUNA STAR" />
      <group position={[0, 0, -BEAM]} scale={[1, 1, -1]}>
        <Estacao q={EB[2]} name="NO.1  LAGUNA STAR" />
        <Estacao q={EB[3]} name="NO.3  LAGUNA STAR" />
      </group>
      <Block s={1} /><Block s={-1} />

      {/* cabos de queda: da cabeca do turco ao gato */}
      {[1, -1].map(s => (
        <group key={s}>
          <Rope r={0.0095 * 2} show={() => S.hooks > 0.5 && R.step?.kind !== 'free'}
            a={v => { const p = pose(); v.set(s * TX, p.headY, p.headZ) }}
            b={v => { const p = pose(); v.set(s * TX + p.x, p.keelY + BOAT.hookY + BLOCK_TOP, p.z) }} />
          <Rope r={0.0095 * 2} show={() => S.hooks <= 0.5 && R.step?.kind !== 'free'}
            a={v => { const p = pose(); v.set(s * TX, p.headY, p.headZ) }}
            b={v => { const p = pose(); v.set(s * TX, WATER_Y + 1.6, p.headZ) }} />
        </group>
      ))}
      {/* cabo de controle remoto, Ø3 mm (N73770, p. 25): no bombordo vai do guincho (a vante) pelo conves ate a torre de RE,
          sobe a torre, passa pelos moitoes da cabeca do turco de re e desce pela passagem no teto da baleeira */}
      <Rope r={0.004} color="#8f969c" a={v => v.set(W80.x - 0.3, 0.25, W80.z - 0.95)} b={v => v.set(-TX + 0.35, 0.25, DAVIT.pivotZ - 0.9)} />
      <Rope r={0.004} color="#8f969c" a={v => v.set(-TX + 0.35, 0.25, DAVIT.pivotZ - 0.9)} b={v => v.set(-TX + 0.2, 2.3, DAVIT.pivotZ - 0.6)} />
      <Rope r={0.004} color="#8f969c" a={v => v.set(-TX + 0.2, 2.3, DAVIT.pivotZ - 0.6)}
        b={v => { const fb = pose().fb; v.set(-TX + 0.16, fb.H[1] + 0.17 + (fb.C[1] - fb.H[1]) * 0.25, DAVIT.pivotZ + fb.H[0] + (fb.C[0] - fb.H[0]) * 0.25) }} />
      <Rope r={0.004} color="#8f969c" show={() => S.hooks > 0.5}
        a={v => { const fb = pose().fb; v.set(-TX + 0.16, fb.H[1] + 0.17 + (fb.C[1] - fb.H[1]) * 0.25, DAVIT.pivotZ + fb.H[0] + (fb.C[0] - fb.H[0]) * 0.25) }}
        b={v => { const p = pose(); v.set(BP.handle[0] + p.x, p.keelY + BOAT.hoa - 0.5, p.z + BP.handle[2]) }} />
      {/* boca, amarrada bem a vante (FD p. 111) */}
      <Rope r={0.02} color="#cfc7b2" show={() => S.painter > 0.5}
        a={v => v.set(13, DECK_B + 1.15, -1.55)} b={v => { const p = pose(); v.set(5.25 + p.x, p.keelY + 1.9, p.z) }} />
    </group>
  )
}
