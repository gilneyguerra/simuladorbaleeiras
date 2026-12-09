import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT, BP } from '../sim/dims'
import { S, M, pose } from '../sim/state'
import { Box, Cyl } from './util'
import { Crew } from './Crew'

const HALF = BOAT.loa / 2
const HB = BOAT.boa / 2
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
// Formas ao longo do comprimento (u = -1 popa ... +1 proa), lidas por escala no NB5680 (Final Drawings p. 6):
// popa em espelho, quase na boca toda; proa arredondada em planta no ultimo metro e meio; a capota termina antes
// das extremidades, onde ficam os gatos (a 225 mm de cada ponta). PROVISORIO: sem cota para as secoes.
const fw = (u: number) => u > 0.7 ? 0.05 + 0.95 * Math.sqrt(Math.max(0, 1 - ((u - 0.7) / 0.3) ** 2)) : u < -0.85 ? 1 - 0.1 * ((-u - 0.85) / 0.15) ** 2 : 1
const keel = (u: number) => u > 0.6 ? 0.85 * ((u - 0.6) / 0.4) ** 2 : u < -0.82 ? 0.3 * ((-u - 0.82) / 0.18) ** 2 : 0
const END = BOAT.hookY - 0.12
const top = (u: number) => BOAT.roofY - (BOAT.roofY - END) * Math.max(smooth((u - 0.62) / 0.34), smooth((-u - 0.9) / 0.055))
// Meia secao: [altura, meia-boca]. Verdugo a 947 mm da quilha (p. 6)
const PROFILE: [number, number][] = [[0, 0.07], [0.2, 0.7], [0.55, 1.15], [0.9, HB - 0.03], [1.14, HB - 0.03], [1.2, HB - 0.09], [1.9, 1.17], [2.2, 0.98], [2.36, 0.74], [BOAT.roofY, BP.tower.hw]]
const GUNWALE = 4
export const TOWER = BP.tower
const HR0 = 0.33   // inclinacao do costado da capota na escotilha

function loft(profile: [number, number][], colorOf: (k: number) => string, openTop: boolean, grow = 0, sidesOnly = false) {
  const N = 56, m = profile.length, ring = 2 * m
  const pos: number[] = [], col: number[] = [], idx: number[] = []
  const c = new THREE.Color()
  for (let i = 0; i <= N; i++) {
    const u = -1 + (2 * i) / N, x = u * HALF, f = fw(u), k0 = keel(u), tp = top(u)
    for (let j = 0; j < ring; j++) {
      const k = j < m ? j : ring - 1 - j, side = j < m ? 1 : -1
      const y = k0 + (profile[k][0] / BOAT.roofY) * (tp - k0)
      pos.push(x, y, side * (profile[k][1] * f + grow))
      c.set(colorOf(k)); col.push(c.r, c.g, c.b)
    }
  }
  for (let i = 0; i < N; i++) {
    const xm = (-1 + (2 * i + 1) / N) * HALF
    for (let j = 0; j < ring; j++) {
      if (openTop && j === m - 1 && xm > TOWER.x0 && xm < TOWER.x1) continue
      if (sidesOnly && (j === m - 1 || j === ring - 1)) continue   // faixa lateral: sem fechar por dentro do casco
      const a = i * ring + j, b = i * ring + ((j + 1) % ring), d = (i + 1) * ring + j, e = (i + 1) * ring + ((j + 1) % ring)
      idx.push(a, d, b, b, d, e)
    }
  }
  // espelho de popa
  const base = pos.length / 3
  pos.push(-HALF, keel(-1) + 0.9, 0); c.set(colorOf(0)); col.push(c.r, c.g, c.b)
  if (!sidesOnly) for (let j = 0; j < ring; j++) idx.push(base, j, (j + 1) % ring)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx); g.computeVertexNormals()
  return g
}

function label(lines: string[], flip = true, w = 2048, h = 256) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h
  const x = cv.getContext('2d')!
  x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.textBaseline = 'middle'
  lines.forEach((l, i) => {
    // reduz a fonte ate a linha caber na largura
    let px = i === 0 ? 112 : 84
    do { x.font = `bold ${px}px Arial, Helvetica, sans-serif`; px -= 2 } while (x.measureText(l).width > w - 24 && px > 20)
    x.fillText(l, 12, (h / lines.length) * (i + 0.5))
  })
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 8
  // a cena e espelhada em z (bombordo): o texto e invertido aqui para aparecer legivel
  t.wrapS = THREE.RepeatWrapping; t.repeat.x = flip ? -1 : 1
  return t
}

const ORANGE = '#f26a2a', HULL = '#ea5a20'

export function Lifeboat({ fixed }: { fixed?: { x: number; y: number; z: number; name: string; sb?: boolean } } = {}) {
  const grp = useRef<THREE.Group>(null!)
  const hatch = useRef<THREE.Group>(null!)
  const fpd = useRef<THREE.Group>(null!)
  const pend = useRef<THREE.Group>(null!)
  const handle = useRef<THREE.Group>(null!)
  const rel = useRef<THREE.Group>(null!)
  const ling = useRef<THREE.Mesh>(null!)
  const hookF = useRef<THREE.Group>(null!), hookA = useRef<THREE.Group>(null!)
  const prop = useRef<THREE.Group>(null!)
  const plug = useRef<THREE.Group>(null!)

  const body = useMemo(() => loft(PROFILE, k => (k <= GUNWALE ? HULL : ORANGE), true), [])
  const belt = useMemo(() => loft([[0.9, HB], [1.14, HB]], () => '#15181b', false, 0.035, true), [])
  const tex1 = useMemo(() => label([fixed?.name ?? 'NO.2  LAGUNA STAR', '90 PERSONS   LOA 10.790   BOA 2.910   HOA 2.920'], !fixed?.sb), [fixed?.name, fixed?.sb])

  useFrame(() => {
    if (fixed) {   // baleeira estivada, sem manobra: tudo na condicao de repouso
      grp.current.position.set(fixed.x, fixed.y, fixed.z)
      hatch.current.rotation.x = HR0; ling.current.visible = false
      handle.current.position.y = BP.handle[1]; fpd.current.visible = true; pend.current.visible = false; plug.current.visible = true
      return
    }
    const p = pose()
    grp.current.position.set(p.x, p.keelY, p.z)
    grp.current.rotation.x = p.roll
    hatch.current.rotation.x = HR0 + S.hatch * 1.75
    fpd.current.visible = S.fpd > 0.5
    pend.current.visible = S.pend > 0.5
    plug.current.visible = S.cable > 0.5
    handle.current.position.y = BP.handle[1] - M.pullK * 0.2
    rel.current.rotation.z = (1 - S.hooks) * 1.2
    ling.current.visible = S.lingueta > 0.5
    hookF.current.rotation.z = (1 - S.hooks) * 0.9
    hookA.current.rotation.z = -(1 - S.hooks) * 0.9
    if (M.engine) prop.current.rotation.x += 0.5
  })

  const TW = BP.tower, TXc = (TW.x0 + TW.x1) / 2, TL = TW.x1 - TW.x0, RY = BOAT.roofY, HY = BOAT.hookY
  const HX = BOAT.hookDist / 2
  const loops: number[] = []; for (let x = -4.6; x < 4.0; x += 0.62) loops.push(x)
  return (
    <group ref={grp}>
      <mesh geometry={body} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.42} metalness={0.02} />
      </mesh>
      {/* interior branco (foto de referencia do interior) */}
      <mesh geometry={body}>
        <meshStandardMaterial color="#f1efe9" side={THREE.BackSide} roughness={0.55} />
      </mesh>
      <mesh geometry={belt}><meshStandardMaterial vertexColors roughness={0.9} side={THREE.DoubleSide} /></mesh>

      {/* marcacao do costado, nos dois bordos, a re da escotilha lateral */}
      {[-1, 1].map(s => (
        <mesh key={s} position={[-2.75, 1.55, s * 1.3]} rotation={[s * -0.27, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[3.6, 0.45]} />
          <meshBasicMaterial map={tex1} transparent polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      ))}
      {/* fitas refletivas ("Reflex", FD p. 6): duas fiadas no costado da capota e uma no teto */}
      {[-1, 1].map(s => [-3.9, -3.0, -2.1, -1.2, 0.9, 1.8, 2.7, 3.5].map(x => (
        <group key={`${s}${x}`}>
          <Box s={[0.3, 0.05, 0.012]} p={[x, 1.24, s * (HB - 0.1)]} r={[s * -0.27, 0, 0]} c="#e6eaed" rough={0.25} />
          <Box s={[0.3, 0.05, 0.012]} p={[x, 2.1, s * 1.045]} r={[s * -0.6, 0, 0]} c="#e6eaed" rough={0.25} />
        </group>
      )))}
      {/* cabo salva-vidas em seios, ao longo do verdugo (FD p. 6: "Lifeline") */}
      {[-1, 1].map(s => loops.map(x => (
        <mesh key={`${s}${x}`} position={[x, BOAT.beltY - 0.06, s * (HB + 0.04)]} rotation={[Math.PI, 0, 0]}>
          <torusGeometry args={[0.29, 0.012, 5, 10, Math.PI]} /><meshStandardMaterial color="#e9e4d4" roughness={0.9} />
        </mesh>
      )))}
      {/* patins de protecao para a descida, no bordo do costado do navio (FD p. 5: 4 patins; posicoes do NB5680) */}
      {BP.skates.map(x => <Box key={x} s={[0.26, 0.9, 0.09]} p={[x, 0.72, -(HB + 0.02)]} c="#2a2d30" rough={0.9} />)}

      {/* escotilha lateral de embarque, articulada em cima (FD p. 6 e p. 104): so no bordo de embarque */}
      <Box s={[BP.hatch.w, 0.98, 0.02]} p={[BP.hatch.x, 1.76, -1.262]} r={[HR0, 0, 0]} c="#1a1410" />
      <group ref={hatch} position={[BP.hatch.x, 2.24, -1.1]}>
        <Box s={[BP.hatch.w + 0.08, 1.04, 0.045]} p={[0, -0.52, -0.03]} c={ORANGE} rough={0.45} />
        <Box s={[0.3, 0.05, 0.03]} p={[0, -0.92, -0.07]} c="#c9ccd0" metal={0.6} rough={0.4} />
        <Box s={[0.5, 0.012, 0.01]} p={[0, -0.3, -0.056]} c="#e6eaed" />
      </group>
      {/* tomada de carga das baterias, 150 mm a re da escotilha (FD p. 6: "charging plug"; 42 V CA, p. 5) */}
      <Box s={[0.12, 0.14, 0.06]} p={[BP.plug[0], BP.plug[1], BP.plug[2] - 0.02]} r={[HR0 + 0.25, 0, 0]} c="#30363c" />
      <group ref={plug} position={[BP.plug[0], BP.plug[1], BP.plug[2] - 0.07]}>
        <Cyl r={0.035} h={0.1} p={[0, 0, 0]} rot={[Math.PI / 2 + 0.6, 0, 0]} c="#f5c400" seg={10} />
      </group>

      {/* torre do timoneiro, a re, com vidros em toda a volta (FD p. 6 e p. 100) */}
      <group position={[TXc, 0, 0]}>
        <Box s={[TL + 0.1, 0.07, TW.hw * 2 + 0.1]} p={[0, BOAT.hoa - 0.035, 0]} c={ORANGE} rough={0.45} />
        <Cyl r={0.05} h={0.09} p={[0.1, BOAT.hoa + 0.045, 0]} c="#e9e9e2" seg={10} />
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => (
          <Box key={`${a}${b}`} s={[0.07, BOAT.hoa - RY, 0.07]} p={[a * (TL / 2 - 0.02), (BOAT.hoa + RY) / 2, b * (TW.hw - 0.02)]} c={ORANGE} rough={0.45} />
        ))}
        {[-1, 1].map(b => <Box key={b} s={[TL, 0.1, 0.05]} p={[0, RY + 0.05, b * (TW.hw - 0.01)]} c={ORANGE} />)}
        {[-1, 1].map(a => <Box key={a} s={[0.05, 0.1, TW.hw * 2]} p={[a * (TL / 2 - 0.01), RY + 0.05, 0]} c={ORANGE} />)}
        {[-1, 1].map(a => (
          <mesh key={a} position={[a * (TL / 2 - 0.01), (BOAT.hoa + RY) / 2 + 0.03, 0]}><boxGeometry args={[0.02, BOAT.hoa - RY - 0.16, TW.hw * 2 - 0.1]} /><meshStandardMaterial color="#9fc4d6" transparent opacity={0.16} roughness={0.05} /></mesh>
        ))}
        {[-1, 1].map(b => (
          <mesh key={b} position={[0, (BOAT.hoa + RY) / 2 + 0.03, b * (TW.hw - 0.01)]}><boxGeometry args={[TL - 0.1, BOAT.hoa - RY - 0.16, 0.02]} /><meshStandardMaterial color="#9fc4d6" transparent opacity={0.16} roughness={0.05} /></mesh>
        ))}
      </group>
      {/* corrimaos de aluminio e tubo do aspersor ao longo do teto (FD p. 5 e p. 6) */}
      {[-1, 1].map(s => (
        <group key={s}>
          <Cyl r={0.016} h={7.4} p={[0.1, RY + 0.14, s * 0.62]} rot={[0, 0, Math.PI / 2]} c="#c9ccd0" seg={6} />
          {[-3.5, -2.3, -1.1, 0.1, 1.3, 2.5, 3.7].map(x => <Cyl key={x} r={0.012} h={0.2} p={[x, RY + 0.05, s * 0.62]} c="#c9ccd0" seg={6} />)}
        </group>
      ))}
      <Cyl r={0.02} h={7.6} p={[0.2, RY + 0.2, 0]} rot={[0, 0, Math.PI / 2]} c="#b0b4b8" seg={6} />
      {[-3.2, -1.6, 0, 1.6, 3.2].map(x => <Cyl key={x} r={0.03} h={0.05} p={[x, RY + 0.2, 0]} c="#8a6a2c" seg={8} />)}
      {/* escotilha de vante, na descida da capota, e as duas escotilhas de re para manutencao (FD p. 6) */}
      <Box s={[0.6, 0.03, 0.6]} p={[4.25, 2.12, 0]} r={[0, 0, -0.42]} c="#d95a1c" rough={0.5} />
      {[-1, 1].map(s => <Box key={s} s={[0.03, 0.62, 0.5]} p={[-4.99, 2.03, s * 0.55]} r={[0, 0, 0.35]} c="#d95a1c" rough={0.5} />)}

      {/* gatos de vante e de re, a 225 mm de cada extremidade (FD p. 6), com trava de seguranca e eslinga de manutencao */}
      {[1, -1].map(s => (
        <group key={s} position={[s * HX, HY - 0.18, 0]}>
          <Box s={[0.3, 0.14, 0.34]} p={[0, -0.04, 0]} c="#c8ccd0" metal={0.5} rough={0.4} />
          {[-1, 1].map(b => <Box key={b} s={[0.26, 0.3, 0.02]} p={[0, 0.1, b * 0.1]} c="#c8ccd0" metal={0.5} rough={0.4} />)}
          <group ref={s > 0 ? hookF : hookA} position={[0, 0.05, 0]}>
            <Box s={[0.07, 0.24, 0.16]} p={[0, 0.1, 0]} c="#aeb3b8" metal={0.6} rough={0.35} />
          </group>
          {/* olhal do conjunto do gato para a eslinga de manutencao */}
          <mesh position={[-s * 0.2, 0.12, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.04, 0.014, 6, 12]} /><meshStandardMaterial color="#aeb3b8" metalness={0.6} roughness={0.4} /></mesh>
        </group>
      ))}
      <group ref={fpd}>
        {[1, -1].map(s => (
          <group key={s} position={[s * HX, HY - 0.06, 0.13]}>
            <Cyl r={0.014} h={0.2} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#d9dde0" />
            <Box s={[0.07, 0.1, 0.005]} p={[0, -0.07, 0.1]} c="#f5c400" />
          </group>
        ))}
      </group>
      {/* eslinga de manutencao (hanging-off, FD p. 33; descricao de Gilney): esticador de barra com uma manilha em cada
          ponta, do olhal do conjunto do gato ao olhal do braco superior do turco */}
      <group ref={pend}>
        {[1, -1].map(s => (
          <group key={s} position={[s * (HX - 0.2), HY - 0.06, 0]}>
            <mesh><torusGeometry args={[0.055, 0.016, 6, 12]} /><meshStandardMaterial color="#f0b400" metalness={0.5} roughness={0.4} /></mesh>
            <Cyl r={0.022} h={0.16} p={[0, 0.16, 0]} c="#555b61" seg={8} />
            <Box s={[0.07, 0.42, 0.05]} p={[0, 0.45, 0]} c="#6a7077" metal={0.5} rough={0.5} />
            <Cyl r={0.022} h={0.16} p={[0, 0.74, 0]} c="#555b61" seg={8} />
            <mesh position={[0, 0.88, 0]}><torusGeometry args={[0.055, 0.016, 6, 12]} /><meshStandardMaterial color="#f0b400" metalness={0.5} roughness={0.4} /></mesh>
          </group>
        ))}
      </group>

      {/* helice em tubulao, com protecao (FD p. 6, item 12) */}
      <group ref={prop} position={[-HALF + 0.22, 0.42, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.34, 0.06, 10, 24]} /><meshStandardMaterial color="#b9bcbf" metalness={0.4} roughness={0.5} /></mesh>
        <Box s={[0.05, 0.6, 0.08]} p={[0, 0, 0]} c="#8a6a2c" metal={0.6} />
      </group>
      {[0, 1, 2, 3].map(k => <Cyl key={k} r={0.012} h={0.7} p={[-HALF + 0.08, 0.42, 0]} rot={[k * Math.PI / 4, 0, 0]} c="#b9bcbf" seg={5} />)}

      {/* interior (FD p. 8, N13067): bancos laterais e central, capo do motor a re sob o timoneiro */}
      <Box s={[8.8, 0.06, 2.05]} p={[-0.2, 0.55, 0]} c="#c9cbc8" rough={0.9} />
      <Box s={[6.4, 0.42, 0.42]} p={[0.45, 0.78, -0.92]} c="#f3f1ec" />
      <Box s={[6.4, 0.42, 0.42]} p={[0.45, 0.78, 0.92]} c="#f3f1ec" />
      <Box s={[5.6, 0.42, 0.7]} p={[0.9, 0.78, 0]} c="#f3f1ec" />
      <Box s={[2.1, 0.62, 0.8]} p={[-3.45, 0.88, 0]} c="#e4e2db" />
      <Box s={[1.5, 0.4, 0.5]} p={[-3.5, 0.82, 0]} c="#3d6b4a" />
      {/* chave das baterias, na face de vante do compartimento do motor, a boreste (DOC-26924 2.6) */}
      <Box s={[0.03, 0.16, 0.16]} p={[BP.battery[0] + 0.01, BP.battery[1], BP.battery[2]]} c="#30363c" />
      <Cyl r={0.045} h={0.04} p={[BP.battery[0] + 0.04, BP.battery[1], BP.battery[2]]} rot={[0, 0, Math.PI / 2]} c="#c41e1e" seg={10} />
      {/* assento e posto do timoneiro, com a cabeca na torre (FD p. 108): painel, partida, agulha, manete e cana do leme */}
      <Box s={[0.5, 0.5, 0.5]} p={[BP.helmX - 0.2, 1.43, 0]} c="#2a2f35" />
      <Box s={[0.1, 0.5, 0.5]} p={[BP.helmX - 0.42, 1.95, 0]} c="#2a2f35" />
      <Box s={[0.05, 0.18, 0.6]} p={[TW.x1 - 0.06, 2.3, 0]} c="#30363c" />
      <Box s={[0.03, 0.05, 0.05]} p={[TW.x1 - 0.1, 2.34, -0.2]} c="#c41e1e" />
      <mesh position={[TW.x1 - 0.1, 2.33, 0.08]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.03, 20]} /><meshStandardMaterial color="#e9e9e2" /></mesh>
      <Box s={[0.03, 0.2, 0.03]} p={[BP.helmX + 0.1, 1.95, 0.32]} r={[0, 0, -0.4]} c="#1c1f22" />
      <Box s={[0.6, 0.035, 0.035]} p={[BP.helmX - 0.05, 1.8, 0.12]} c="#8b8f93" />
      {/* tripulantes com EPI e cintos de seguranca */}
      {!fixed && <Crew />}
      {/* encostos: do banco central e dos bancos laterais */}
      <Box s={[5.6, 0.75, 0.06]} p={[0.9, 1.38, 0]} c="#f3f1ec" />
      <Box s={[6.4, 0.75, 0.05]} p={[0.45, 1.38, -1.125]} c="#f3f1ec" />
      <Box s={[6.4, 0.75, 0.05]} p={[0.45, 1.38, 1.125]} c="#f3f1ec" />
      {!fixed && <pointLight position={[0.3, 2.1, 0]} intensity={3.4} distance={8} color="#fff0e0" />}

      {/* punho do cabo de controle remoto: desce pelo furo do teto, a direita do assento do timoneiro (Gilney, 08/12/2026);
          8 pesos e alca na ponta (FD p. 25) */}
      <group ref={handle} position={BP.handle}>
        <Cyl r={0.006} h={0.6} p={[0, 0.36, 0]} c="#9aa0a6" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map(k => <Cyl key={k} r={0.014} h={0.016} p={[0, 0.07 + k * 0.021, 0]} c="#6a7077" seg={8} />)}
        <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.055, 0.012, 8, 18]} /><meshStandardMaterial color="#f5c400" roughness={0.5} /></mesh>
      </group>
      {/* unidade de liberacao dos gatos, a direita do timoneiro (FD p. 108, 143): braco, cinta e pino hidrostatico */}
      <group ref={rel} position={[BP.release[0] + 0.1, BP.release[1], BP.release[2]]}>
        <Box s={[0.34, 0.05, 0.05]} p={[0.17, 0, 0]} c="#c41e1e" />
        <Box s={[0.06, 0.1, 0.1]} p={[0.34, 0, 0]} c="#1c1f22" />
      </group>
      <Box s={[0.2, 0.22, 0.12]} p={[BP.release[0], BP.release[1] - 0.03, BP.release[2] - 0.04]} c="#3a4047" />
      <mesh ref={ling} position={[BP.release[0], BP.release[1] + 0.12, BP.release[2] - 0.04]}><boxGeometry args={[0.05, 0.09, 0.04]} /><meshStandardMaterial color="#ff2a1a" emissive="#a01208" /></mesh>
    </group>
  )
}
