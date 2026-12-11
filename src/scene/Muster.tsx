import { BL } from '../sim/baleeiras'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { AB, COLS, EST, NPE, ROWS, ativas, cliqueOsc, pegaCartao, pegaColete } from '../sim/muster'
import { PICK } from '../sim/fire'
import { M } from '../sim/state'
import { Box, Cyl } from './util'
import { coleteMonta, coleteTrabMonta } from './colete'
import { RS } from '../sim/rescue'
import { operarioCompacta, operarioJunta, operarioMonta, operarioPose } from './operario'

// Ponto de encontro (Gilney, 10/12/2026): caixas laranja de coletes, escaninhos dos cartoes T, coordenadores e os demais
// tripulantes fazendo a mesma rotina. REFERENCIA do escaninho: cinco fotos de bordo (estacao da baleeira n. 2): porta verde
// com janela de borda preta e a tarja PRINCIPAL; dentro, quadro bege com tres colunas de ranhuras e os cartoes T; ao lado,
// as placas verdes do ponto de encontro e do numero da baleeira; embaixo, corrimao amarelo.
// PROVISORIO: medidas (a olho, pelas fotos), o texto da caixa de coletes, a placa do ponto da sala de briefing (sem numero).
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2()
const VERDE = '#17a04a'
function tela(w: number, h: number, fn: (g: CanvasRenderingContext2D) => void) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
const boneco = (g: CanvasRenderingContext2D, x: number, y: number, k: number) => { g.beginPath(); g.arc(x, y, 9 * k, 0, 7); g.fill(); g.lineWidth = 3 * k; g.strokeStyle = '#19a24c'; g.stroke()
  g.beginPath(); g.moveTo(x - 26 * k, y + 16 * k); g.lineTo(x + 26 * k, y + 16 * k); g.lineTo(x + 30 * k, y + 62 * k); g.lineTo(x + 19 * k, y + 62 * k); g.lineTo(x + 17 * k, y + 34 * k); g.lineTo(x + 15 * k, y + 110 * k); g.lineTo(x + 2 * k, y + 110 * k); g.lineTo(x, y + 66 * k); g.lineTo(x - 2 * k, y + 110 * k); g.lineTo(x - 15 * k, y + 110 * k); g.lineTo(x - 17 * k, y + 34 * k); g.lineTo(x - 19 * k, y + 62 * k); g.lineTo(x - 30 * k, y + 62 * k); g.closePath(); g.fill() }
const placaPonto = () => tela(256, 256, g => { g.fillStyle = '#19a24c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; boneco(g, 92, 40, 0.75); boneco(g, 164, 40, 0.75); boneco(g, 56, 96, 1.05); boneco(g, 128, 104, 1.05); boneco(g, 200, 96, 1.05) })
const placaNum = (n: number) => tela(256, 256, g => { g.fillStyle = '#19a24c'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.font = '700 190px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 128, 140) })
const tarja = () => tela(256, 60, g => { g.fillStyle = '#141414'; g.fillRect(0, 0, 256, 60); g.fillStyle = '#e0322c'; g.font = 'italic 700 40px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PRINCIPAL', 128, 32) })
const nomeNavio = () => tela(256, 48, g => { g.fillStyle = '#f3f2ee'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#3b4250'; g.font = '600 30px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Laguna Star', 128, 26) })
const rotCaixa = () => tela(512, 96, g => { g.fillStyle = '#e8641f'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.font = '700 42px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('COLETES SALVA-VIDAS', 256, 50) })
/** Frente do objeto (lado -x do grupo) voltada para n. */
const giro = (n: [number, number]) => Math.atan2(n[1], -n[0])
const face = (map: THREE.Texture, w: number, h: number, p: [number, number, number]) => <mesh position={p} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={map} side={THREE.DoubleSide} /></mesh>

/** Caixa laranja de coletes: tampa com dobradica atras; dentro, os coletes empilhados. */
function Caixa({ e }: { e: number }) {
  const E = EST[e], { camera } = useThree(), rot = useMemo(rotCaixa, [])
  const tampa = useRef<THREE.Group>(null!), alvo = useRef<THREE.Mesh>(null!), ang = useRef(0)
  useFrame((_, dt) => {
    ang.current += ((AB.caixa[e] ? 1.9 : 0) - ang.current) * Math.min(1, dt * 5); tampa.current.rotation.z = -ang.current
    if (AB.nc !== e || !PICK.req || !AB.caixa[e] || ang.current < 1) return
    v2.set(PICK.req[0], PICK.req[1]); ray.setFromCamera(v2, camera)
    if (ray.intersectObject(alvo.current, false).length) { PICK.req = null; pegaColete() }
  })
  const C = '#e8641f', C2 = '#d95a1a'
  return <group position={[E.caixa[0], E.y, E.caixa[1]]} rotation={[0, giro(E.caixaN), 0]} userData={{ dyn: true }}>
    <Box s={[0.04, 0.86, 1.8]} p={[-0.48, 0.45, 0]} c={C} /><Box s={[0.04, 0.86, 1.8]} p={[0.48, 0.45, 0]} c={C} />
    {[-0.88, 0.88].map(z => <Box key={z} s={[1.0, 0.86, 0.04]} p={[0, 0.45, z]} c={C} />)}
    <Box s={[1.0, 0.05, 1.8]} p={[0, 0.045, 0]} c={C2} />
    {face(rot, 1.3, 0.24, [-0.502, 0.55, 0])}
    <group ref={tampa} position={[0.5, 0.89, 0]}><Box s={[1.04, 0.05, 1.84]} p={[-0.5, 0.025, 0]} c={C2} /><Box s={[0.03, 0.05, 0.3]} p={[-1.03, 0.0, 0]} c="#3a3f45" /></group>
    {/* coletes dobrados, em pilhas */}
    {[-0.58, 0, 0.58].flatMap(z => [0, 1, 2, 3, 4].map(k => <group key={`${z}-${k}`} position={[(k % 2) * 0.03 - 0.02, 0.12 + k * 0.105, z]}>
      <Box s={[0.78, 0.09, 0.5]} p={[0, 0, 0]} c={k % 2 ? '#f2691c' : '#e96218'} /><Box s={[0.79, 0.02, 0.04]} p={[0, 0.036, 0.1]} c="#2b2f36" /></group>))}
    <mesh ref={alvo} visible={false} position={[0, 0.5, 0]}><boxGeometry args={[0.9, 0.5, 1.7]} /></mesh>
  </group>
}

const BW = 648, BH = 1032, TOP = 21, RH = 33
function pinta(c: HTMLCanvasElement, e: number, hover: number) {
  const g = c.getContext('2d')!, cw = BW / COLS
  g.fillStyle = '#e9dfc4'; g.fillRect(0, 0, BW, BH)
  for (let ci = 0; ci < COLS; ci++) { g.fillStyle = '#efe6cd'; g.fillRect(ci * cw + 5, 6, cw - 10, BH - 12)
    for (let ri = 0; ri < ROWS; ri++) { const k = ci * ROWS + ri, sl = AB.slots[e][k], x = ci * cw + 8, y = TOP + ri * RH
      g.fillStyle = '#cfc4a4'; g.fillRect(x, y + RH - 5, cw - 16, 3); g.fillStyle = '#f6efd9'; g.fillRect(x, y + RH - 8, cw - 16, 2)
      if (sl?.on) { g.fillStyle = '#fbfbf8'; g.fillRect(x + 3, y + 1, cw - 22, RH - 8); g.fillStyle = sl.cor === 1 ? '#f4d21f' : sl.cor === 2 ? '#16181b' : '#fbfbf8'; g.fillRect(x + 14, y + 3, cw - 44, RH - 12)
        g.fillStyle = sl.cor === 2 ? '#fff' : '#0e1014'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 12px Arial, Helvetica, sans-serif'; g.fillText(sl.nome, x + (cw - 16) / 2, y + 9, cw - 48)
        g.font = '700 8px Arial, Helvetica, sans-serif'; g.fillText(sl.fun, x + (cw - 16) / 2, y + 19, cw - 50) }
      if (k === hover) { g.strokeStyle = '#31d8ff'; g.lineWidth = 3; g.strokeRect(x + 2, y, cw - 20, RH - 6) } } }
}
/** Escaninho dos cartoes T. */
function Escaninho({ e }: { e: number }) {
  const E = EST[e], { camera } = useThree()
  const tx = useMemo(() => ({ ponto: placaPonto(), num: E.bal ? placaNum(E.bal) : null, tarja: tarja(), navio: nomeNavio() }), [E.bal])
  const { cv, quadro } = useMemo(() => { const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH; pinta(cv, e, -1); const quadro = new THREE.CanvasTexture(cv); quadro.colorSpace = THREE.SRGBColorSpace; quadro.anisotropy = 16; return { cv, quadro } }, [e])
  const porta = useRef<THREE.Group>(null!), plano = useRef<THREE.Mesh>(null!), ang = useRef(0), visto = useRef({ v: -1, h: -1 })
  useFrame((_, dt) => {
    ang.current += ((AB.esc[e] ? 1.95 : 0) - ang.current) * Math.min(1, dt * 5); porta.current.rotation.y = ang.current
    let h = -1
    if (AB.ne === e && AB.esc[e] && ang.current > 1.2) {
      const alvo = (q: [number, number]) => { v2.set(q[0], q[1]); ray.setFromCamera(v2, camera); const uv = ray.intersectObject(plano.current, false)[0]?.uv; if (!uv) return -1
        const ci = Math.min(COLS - 1, Math.floor(uv.x * COLS)), ri = Math.floor(((1 - uv.y) * BH - TOP) / RH); return ri < 0 || ri >= ROWS ? -1 : ci * ROWS + ri }
      h = alvo(PICK.mouse ?? [0, 0]); AB.hover = h
      if (PICK.req) { const k = alvo(PICK.req); if (k >= 0) { PICK.req = null; pegaCartao(e, k) } }
    }
    if (visto.current.v !== AB.ver[e] || visto.current.h !== h) { visto.current = { v: AB.ver[e], h }; pinta(cv, e, h); quadro.needsUpdate = true }
  })
  const zc = 0.31
  return <group position={[E.esc[0], E.y, E.esc[1]]} rotation={[0, giro(E.escN), 0]} userData={{ dyn: true }}>
    <Box s={[0.02, 1.34, 1.32]} p={[-0.012, 1.62, 0]} c="#f3f2ee" />
    {face(tx.navio, 0.42, 0.08, [-0.024, 2.2, -zc - 0.02])}
    {/* quadro bege com as ranhuras e os cartoes */}
    <Box s={[0.06, 0.98, 0.66]} p={[-0.05, 1.56, zc]} c="#e6dcc0" />
    <mesh ref={plano} position={[-0.083, 1.56, zc]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}><planeGeometry args={[0.54, 0.86]} /><meshBasicMaterial map={quadro} side={THREE.DoubleSide} /></mesh>
    {/* porta verde com janela de borda preta, dobradica do lado de fora */}
    <group ref={porta} position={[-0.1, 1.56, zc + 0.35]}>
      <Box s={[0.025, 0.13, 0.7]} p={[0, 0.455, -0.35]} c={VERDE} /><Box s={[0.025, 0.13, 0.7]} p={[0, -0.455, -0.35]} c={VERDE} />
      <Box s={[0.025, 0.78, 0.1]} p={[0, 0, -0.05]} c={VERDE} /><Box s={[0.025, 0.78, 0.1]} p={[0, 0, -0.65]} c={VERDE} />
      <Box s={[0.032, 0.03, 0.53]} p={[0, 0.38, -0.35]} c="#1b1d20" /><Box s={[0.032, 0.03, 0.53]} p={[0, -0.38, -0.35]} c="#1b1d20" />
      <Box s={[0.032, 0.79, 0.03]} p={[0, 0, -0.1]} c="#1b1d20" /><Box s={[0.032, 0.79, 0.03]} p={[0, 0, -0.6]} c="#1b1d20" />
      <mesh position={[0, 0, -0.35]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.5, 0.76]} /><meshBasicMaterial color="#cfe3ea" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {face(tx.tarja, 0.36, 0.085, [-0.004, 0.31, -0.35])}
    </group>
    {/* placas verdes: ponto de encontro e numero da baleeira */}
    {face(tx.ponto, 0.44, 0.44, [-0.026, 1.82, -zc - 0.02])}
    {tx.num && face(tx.num, 0.44, 0.44, [-0.026, 1.34, -zc - 0.02])}
    {/* corrimao amarelo */}
    <Cyl r={0.026} h={0.86} p={[-0.14, 0.88, 0]} rot={[Math.PI / 2, 0, 0]} c="#f2c20a" />
    {[-0.36, 0.36].map(z => <Box key={z} s={[0.13, 0.03, 0.03]} p={[-0.075, 0.87, z]} c="#f2c20a" />)}
  </group>
}
/** Caixas de coletes e escaninhos das quatro estacoes (dentro da cena espelhada). */
export function MusterFix() { return <group>{EST.map((_, e) => <group key={e}><Caixa e={e} /><Escaninho e={e} /></group>)}</group> }

// ---------- fora do espelho: tripulantes simulados, coordenadores e o que o executante leva nas maos ----------
const cartaoTex = (nome: string, fun: string) => tela(300, 460, g => { g.clearRect(0, 0, 300, 460)
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 300, 74); g.fillStyle = '#20242b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 22px Arial, Helvetica, sans-serif'; g.fillText(nome, 150, 28, 280); g.font = '600 15px Arial, Helvetica, sans-serif'; g.fillText(fun, 150, 54, 280)
  g.fillStyle = '#2330a8'; g.fillRect(34, 74, 232, 386); g.fillStyle = '#fff'; g.font = '700 22px Arial, Helvetica, sans-serif'
  ;['Nome / Name', 'Função / Discipline', 'Empresa / Company'].forEach((t, i) => { g.fillRect(34, 86 + i * 62, 232, 2); g.fillText(t, 150, 120 + i * 62, 220) })
  g.font = '600 15px Arial, Helvetica, sans-serif'; ['Quando chegar ao ponto', 'de encontro seguir a instrução', 'do coordenador.', '', 'When you arrive at the', 'meeting point, follow the', "coordinator's instruction."].forEach((t, i) => g.fillText(t, 150, 300 + i * 21, 220)) })
const Z0 = new THREE.Matrix4().makeScale(0, 0, 0)
export function MusterCrew() {
  const { camera } = useThree()
  const N = 2 * NPE
  // Demais tripulantes (Gilney, 10/12/2026): o MESMO operador que anda pelo navio (rosto e EPI completo), homens e mulheres,
  // com o colete salva-vidas. Sao ate 180: um molde de cada e posado para cada tripulante e as suas malhas sao desenhadas por
  // instancias (uma chamada de desenho por malha do molde, e nao por pessoa).
  const P = useMemo(() => [false, true].map(fem => {
    const o = new THREE.Group(); operarioMonta(o, fem, true); operarioCompacta(o)      // grade leve: sao ate 180
    const c = coleteMonta(); [...c.g.children].filter(k => !k.visible).forEach(k => c.g.remove(k))
    const col = new THREE.Group(); (operarioJunta(c.g) as [THREE.BufferGeometry, THREE.Material][]).forEach(([g, m]) => col.add(new THREE.Mesh(g, m))); col.userData.col = true; o.userData.J.P.add(col)
    const ms: { k: THREE.Mesh; col: boolean; inst: THREE.InstancedMesh }[] = []
    o.traverse(k => { const m = k as THREE.Mesh; if (!m.isMesh) return; const inst = new THREE.InstancedMesh(m.geometry, m.material, N); inst.frustumCulled = false; inst.visible = false
      for (let q = 0; q < N; q++) inst.setMatrixAt(q, Z0); ms.push({ k: m, col: !!m.parent?.userData.col, inst }) })
    return { o, ms }
  }), [N])
  const fixo = useRef<boolean[]>([]), vaga = useRef<number[]>([]), usados = useRef([0, 0])   // vaga: instancia de cada tripulante no seu molde (so as usadas sao desenhadas)
  // coordenadores: o mesmo operador dos tripulantes, de colete
  const osc = useMemo(() => [false, true].map(fem => { const o = new THREE.Group(); operarioMonta(o, fem); operarioCompacta(o); const c = coleteMonta(); o.userData.J.P.add(c.g); o.visible = false; return o }), [])
  // nas maos do executante: o colete (antes de vestir) e o cartao T
  const mao = useMemo(() => { const g = new THREE.Group(), c = coleteMonta(); c.estado(2); c.g.position.set(0, -0.62, -0.62); c.g.rotation.set(-1.05, 0, 0); g.add(c.g)
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.153), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide })); card.position.set(0.15, -0.17, -0.4); card.rotation.set(-0.25, -0.3, 0.08); g.add(card)
    const t = coleteTrabMonta(); t.estado(2); t.g.position.set(0, -0.62, -0.62); t.g.rotation.set(-1.05, 0, 0); g.add(t.g)
    const mv = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: '#3e444a', roughness: 0.5 }), cl = (r: number, h: number) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 8), mm)
    const h1 = cl(0.018, 0.3), h2 = cl(0.022, 0.18); h2.rotation.x = Math.PI / 2; h2.position.set(0, 0.15, -0.08); mv.add(h1, h2); mv.position.set(0.2, -0.24, -0.45); mv.rotation.set(0.3, 0, -0.5); g.add(mv)
    // pino de seguranca do turco na mao (baleeiras)
    const pino = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: '#f2c20a', roughness: 0.5 }), p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.5, 10), pm), p2 = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 14), pm); p2.position.y = 0.29; pino.add(p1, p2); pino.position.set(0.2, -0.26, -0.45); pino.rotation.set(0.25, 0, -0.35); pino.visible = false; g.add(pino)
    return { g, col: c.g, trab: t.g, manivela: mv, pino, card, nome: '' } }, [])
  useFrame(() => {
    const on = AB.al >= 0, ats = ativas()
    P.forEach(t => t.ms.forEach(q => { q.inst.visible = on })); if (!on || AB.t < 0.2) { fixo.current = []; vaga.current = []; usados.current = [0, 0]; P.forEach(t => t.ms.forEach(q => { q.inst.count = 0 })) }
    osc.forEach((o, k) => { o.visible = on; if (!on) return; const E = EST[ats[k]]; o.position.set(E.osc[0], E.y, -E.osc[1]); o.rotation.y = Math.atan2(E.oscYaw[0], -E.oscYaw[1]); operarioPose(o, 0) })
    // clique no coordenador
    AB.hoverOsc = false
    if (on && AB.no >= 0) { const o = osc[ats.indexOf(AB.no)], t = (q: [number, number]) => { v2.set(q[0], q[1]); ray.setFromCamera(v2, camera); return ray.intersectObject(o, true).length > 0 }
      AB.hoverOsc = t(PICK.mouse ?? [0, 0]); if (PICK.req && t(PICK.req)) { PICK.req = null; cliqueOsc() } }
    // o que o executante leva nas maos (so na primeira pessoa)
    mao.g.position.copy(camera.position); mao.g.quaternion.copy(camera.quaternion); mao.g.visible = M.tpK < 0.5
    mao.manivela.visible = RS.mao || BL.mao === 'manivela'; mao.pino.visible = BL.mao === 'pinF' || BL.mao === 'pinA'; mao.trab.visible = RS.ct === 1; mao.col.visible = AB.colete === 1 || BL.colete === 2; mao.card.visible = AB.cartao === 1
    if (AB.cartao === 1 && mao.nome !== AB.nome) { mao.nome = AB.nome; const mm = mao.card.material as THREE.MeshBasicMaterial; mm.map?.dispose(); mm.map = cartaoTex(AB.nome, AB.fun); mm.needsUpdate = true }
    if (!on) return
    // tripulantes simulados: quem ja esta parado na bola nao e recalculado
    let mudou = false
    for (let i = 0; i < N; i++) { const n = AB.npc[i]; if (!n || !n.on || fixo.current[i]) continue
      const g = i % 3 === 1 ? 1 : 0, t = P[g], o = t.o, v = vaga.current[i] ?? (vaga.current[i] = usados.current[g]++), J = o.userData.J, yaw = Math.atan2(n.dx, -n.dz)
      o.position.set(n.x, EST[n.e].y, -n.z); o.rotation.y = yaw; J.amp = n.mov; J.fase = n.ph; J.t = performance.now(); J.px = n.x; J.pz = -n.z; J.yaw = yaw
      operarioPose(o, 0); o.updateMatrixWorld(true)
      for (const q of t.ms) q.inst.setMatrixAt(v, q.col && !n.jk ? Z0 : q.k.matrixWorld)
      mudou = true; if (n.fase === 2 && n.mov < 0.01) fixo.current[i] = true }
    if (mudou) P.forEach((t, g) => t.ms.forEach(q => { q.inst.count = usados.current[g]; q.inst.instanceMatrix.needsUpdate = true }))
  })
  return <>{P.flatMap((t, a) => t.ms.map((q, i) => <primitive key={`${a}-${i}`} object={q.inst} />))}{osc.map((o, i) => <primitive key={`o${i}`} object={o} />)}<primitive object={mao.g} /></>
}
