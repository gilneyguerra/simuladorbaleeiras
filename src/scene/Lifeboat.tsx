import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT } from '../sim/dims'
import { S, M, pose } from '../sim/state'
import { Box, Cyl } from './util'
import { Crew } from './Crew'

const HALF = BOAT.loa / 2
const HB = BOAT.boa / 2
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
// Formas ao longo do comprimento (u = -1 popa ... +1 proa). PROVISORIO: desenhadas a partir do video.
const fw = (u: number) => u > 0.5 ? 0.04 + 0.96 * Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.5) ** 2)) : u < -0.7 ? 1 - 0.32 * ((-u - 0.7) / 0.3) ** 2 : 1
const keel = (u: number) => u > 0.55 ? 1.0 * ((u - 0.55) / 0.45) ** 2 : u < -0.8 ? 0.4 * ((-u - 0.8) / 0.2) ** 2 : 0
const top = (u: number) => BOAT.roofY - 0.3 * smooth((Math.abs(u) - 0.7) / 0.28)
// Meia secao: [altura, meia-boca]
const PROFILE: [number, number][] = [[0, 0.06], [0.22, 0.72], [0.65, 1.18], [1.15, HB - 0.02], [1.32, HB - 0.03], [1.36, HB - 0.06], [1.9, 1.2], [2.18, 0.95], [BOAT.roofY, 0.72]]
const GUNWALE = 4
export const TOWER = { x0: -4.25, x1: -3.0, hw: 0.72 }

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

  const body = useMemo(() => loft(PROFILE, k => (k <= GUNWALE ? HULL : ORANGE), true), [])
  const belt = useMemo(() => loft([[1.13, HB], [1.36, HB]], () => '#15181b', false, 0.035, true), [])
  const tex1 = useMemo(() => label([fixed?.name ?? 'NO.2  LAGUNA STAR', '90 PERSONS   LOA 10.790   BOA 2.910   HOA 2.920'], !fixed?.sb), [fixed?.name, fixed?.sb])

  useFrame(() => {
    if (fixed) {   // baleeira estivada, sem manobra: tudo na condicao de repouso
      grp.current.position.set(fixed.x, fixed.y, fixed.z)
      hatch.current.rotation.x = 0.37; ling.current.visible = false
      handle.current.position.y = 2.72
      return
    }
    const p = pose()
    grp.current.position.set(p.x, p.keelY, p.z)
    grp.current.rotation.x = p.roll
    hatch.current.rotation.x = 0.37 + S.hatch * 1.75
    fpd.current.visible = S.fpd > 0.5
    pend.current.visible = S.pend > 0.5
    handle.current.position.y = 2.72 - M.pullK * 0.2
    rel.current.rotation.z = (1 - S.hooks) * 1.2
    ling.current.visible = S.lingueta > 0.5
    hookF.current.rotation.z = (1 - S.hooks) * 0.9
    hookA.current.rotation.z = -(1 - S.hooks) * 0.9
    if (M.engine) prop.current.rotation.x += 0.5
  })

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

      {/* marcacao do costado, nos dois bordos: a re da escotilha lateral, em faixa livre de vigias */}
      {[-1, 1].map(s => (
        <mesh key={s} position={[-2.15, 1.63, s * 1.345]} rotation={[s * -0.38, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[3.9, 0.4875]} />
          <meshBasicMaterial map={tex1} transparent polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      ))}
      {/* vigias na parte alta da cobertura e fitas refletivas no teto */}
      {[-1, 1].map(s => [-2.8, -1.1, 0.6, 2.3, 3.6].map(x => (
        <group key={`${s}${x}`}>
          <Box s={[0.34, 0.2, 0.02]} p={[x, 2.04, s * 1.09]} r={[s * -0.73, 0, 0]} c="#1b2228" rough={0.2} />
          <Box s={[0.4, 0.012, 0.05]} p={[x + 0.6, BOAT.roofY + 0.008, s * 0.5]} c="#dfe3e6" rough={0.3} />
        </group>
      )))}

      {/* escotilha lateral de embarque, no bordo de dentro (FD p. 6: so uma instalada) */}
      <Box s={[0.92, 0.74, 0.02]} p={[0.6, 1.61, -1.3]} r={[0.37, 0, 0]} c="#1a1410" />
      <group ref={hatch} position={[0.6, 1.97, -1.2]}>
        <Box s={[0.98, 0.8, 0.045]} p={[0, -0.4, -0.03]} c={ORANGE} rough={0.45} />
        <Box s={[0.3, 0.05, 0.03]} p={[0, -0.7, -0.07]} c="#c9ccd0" metal={0.6} rough={0.4} />
      </group>

      {/* torre de governo, a re (FD p. 100) */}
      <group position={[(TOWER.x0 + TOWER.x1) / 2, 0, 0]}>
        <Box s={[1.3, 0.06, 1.5]} p={[0, BOAT.hoa - 0.03, 0]} c={ORANGE} rough={0.45} />
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => (
          <Box key={`${a}${b}`} s={[0.09, 0.66, 0.09]} p={[a * 0.6, 2.56, b * 0.68]} c={ORANGE} rough={0.45} />
        ))}
        <Box s={[1.3, 0.12, 0.06]} p={[0, 2.26, -0.7]} c={ORANGE} /><Box s={[1.3, 0.12, 0.06]} p={[0, 2.26, 0.7]} c={ORANGE} />
        <Box s={[0.06, 0.12, 1.46]} p={[-0.62, 2.26, 0]} c={ORANGE} /><Box s={[0.06, 0.12, 1.46]} p={[0.62, 2.26, 0]} c={ORANGE} />
        {[[0.63, 0, 0.02, 1.36], [-0.63, 0, 0.02, 1.36]].map(([x, z, sx, sz], i) => (
          <mesh key={i} position={[x, 2.58, z]}><boxGeometry args={[sx, 0.56, sz]} /><meshStandardMaterial color="#9fc4d6" transparent opacity={0.16} roughness={0.05} /></mesh>
        ))}
        {[-0.7, 0.7].map(z => (
          <mesh key={z} position={[0, 2.58, z]}><boxGeometry args={[1.12, 0.56, 0.02]} /><meshStandardMaterial color="#9fc4d6" transparent opacity={0.16} roughness={0.05} /></mesh>
        ))}
      </group>

      {/* gatos de vante e de re, com trava de seguranca e manilha de manutencao */}
      {[1, -1].map(s => (
        <group key={s} position={[s * BOAT.hookDist / 2, BOAT.hookY - 0.18, 0]}>
          <Box s={[0.3, 0.14, 0.34]} p={[0, -0.04, 0]} c="#c8ccd0" metal={0.5} rough={0.4} />
          <group ref={s > 0 ? hookF : hookA} position={[0, 0.05, 0]}>
            <Box s={[0.07, 0.24, 0.16]} p={[0, 0.1, 0]} c="#aeb3b8" metal={0.6} rough={0.35} />
          </group>
        </group>
      ))}
      <group ref={fpd}>
        {[1, -1].map(s => (
          <group key={s} position={[s * BOAT.hookDist / 2, BOAT.hookY - 0.06, 0.13]}>
            <Cyl r={0.014} h={0.2} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#d9dde0" />
            <Box s={[0.07, 0.1, 0.005]} p={[0, -0.07, 0.1]} c="#f5c400" />
          </group>
        ))}
      </group>
      <group ref={pend}>
        {[1, -1].map(s => (
          <group key={s} position={[s * (BOAT.hookDist / 2 - 0.22), BOAT.hookY - 0.02, -0.12]}>
            <mesh rotation={[0, 0.4, 0]}><torusGeometry args={[0.07, 0.016, 8, 16]} /><meshStandardMaterial color="#f0b400" metalness={0.5} roughness={0.4} /></mesh>
            <Cyl r={0.018} h={0.5} p={[0, 0.3, 0]} c="#555b61" />
          </group>
        ))}
      </group>

      {/* tubulao do helice */}
      <group ref={prop} position={[-HALF + 0.25, 0.42, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.34, 0.06, 10, 24]} /><meshStandardMaterial color="#b9bcbf" metalness={0.4} roughness={0.5} /></mesh>
        <Box s={[0.05, 0.6, 0.08]} p={[0, 0, 0]} c="#8a6a2c" metal={0.6} />
      </group>

      {/* interior (formas aproximadas) */}
      <Box s={[8.8, 0.06, 2.05]} p={[-0.2, 0.55, 0]} c="#c9cbc8" rough={0.9} />
      <Box s={[6.4, 0.42, 0.42]} p={[0.45, 0.78, -0.92]} c="#f3f1ec" />
      <Box s={[6.4, 0.42, 0.42]} p={[0.45, 0.78, 0.92]} c="#f3f1ec" />
      <Box s={[5.6, 0.42, 0.7]} p={[0.9, 0.78, 0]} c="#f3f1ec" />
      <Box s={[0.5, 0.95, 0.5]} p={[-3.75, 1.3, 0]} c="#2a2f35" />
      <Box s={[0.1, 0.5, 0.5]} p={[-4.0, 2.0, 0]} c="#2a2f35" />
      <Box s={[0.34, 0.26, 0.9]} p={[-3.05, 2.12, 0]} c="#30363c" />
      <Box s={[0.03, 0.12, 0.03]} p={[-3.05, 2.3, -0.3]} c="#c41e1e" />
      <mesh position={[-3.08, 2.3, 0.12]} rotation={[0, 0, 0.4]}><cylinderGeometry args={[0.07, 0.07, 0.03, 20]} /><meshStandardMaterial color="#e9e9e2" /></mesh>
      {/* tripulantes com EPI e cintos de seguranca */}
      {!fixed && <Crew />}
      {/* encostos: do banco central e dos bancos laterais */}
      <Box s={[5.6, 0.75, 0.06]} p={[0.9, 1.38, 0]} c="#f3f1ec" />
      <Box s={[6.4, 0.75, 0.05]} p={[0.45, 1.38, -1.125]} c="#f3f1ec" />
      <Box s={[6.4, 0.75, 0.05]} p={[0.45, 1.38, 1.125]} c="#f3f1ec" />
      {!fixed && <pointLight position={[0.3, 2.1, 0]} intensity={3.4} distance={8} color="#fff0e0" />}

      {/* punho do cabo de controle remoto: posicao PROVISORIA (o arquivo so mostra a passagem pelo teto) */}
      <group ref={handle} position={[-3.12, 2.72, 0.02]}>
        <Cyl r={0.006} h={0.7} p={[0, 0.38, 0]} c="#9aa0a6" />
        <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.055, 0.012, 8, 18]} /><meshStandardMaterial color="#f5c400" roughness={0.5} /></mesh>
      </group>
      {/* punho de liberacao dos gatos, a direita do timoneiro (FD p. 108, 143). Com a cena espelhada, a direita e z negativo */}
      <group ref={rel} position={[-3.3, 1.75, -0.62]}>
        <Box s={[0.34, 0.05, 0.05]} p={[0.17, 0, 0]} c="#c41e1e" />
        <Box s={[0.06, 0.1, 0.1]} p={[0.34, 0, 0]} c="#1c1f22" />
      </group>
      <Box s={[0.2, 0.22, 0.12]} p={[-3.42, 1.72, -0.66]} c="#3a4047" />
      <mesh ref={ling} position={[-3.42, 1.87, -0.66]}><boxGeometry args={[0.05, 0.09, 0.04]} /><meshStandardMaterial color="#ff2a1a" emissive="#a01208" /></mesh>
    </group>
  )
}
