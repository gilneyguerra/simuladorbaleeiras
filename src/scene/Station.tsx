import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT, DAVIT, WATER_Y } from '../sim/dims'
import { S, M, pose } from '../sim/state'
import { Box, Cyl, Rope } from './util'

const WHITE = '#e7e2d4', YEL = '#f2c20a', DECK = '#b8b1a2'
const TX = DAVIT.towerX, FZ = DAVIT.foundationZ

function Sea() {
  const ref = useRef<THREE.Mesh>(null!)
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(900, 900, 90, 90); g.rotateX(-Math.PI / 2); return g }, [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo])
  const acc = useRef(0)
  useFrame((_, dt) => {
    acc.current += dt
    if (acc.current < 0.05) return
    acc.current = 0
    const a = geo.attributes.position.array as Float32Array, t = M.time
    for (let i = 0; i < a.length; i += 3) {
      const x = base[i], z = base[i + 2]
      a[i + 1] = 0.22 * Math.sin(x * 0.11 + t * 0.9) + 0.16 * Math.sin(z * 0.17 - t * 0.7) + 0.08 * Math.sin((x + z) * 0.31 + t * 1.4)
    }
    geo.attributes.position.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <mesh ref={ref} geometry={geo} position={[0, WATER_Y, 300]} receiveShadow>
      <meshStandardMaterial color="#1d4a66" roughness={0.28} metalness={0.25} />
    </mesh>
  )
}

function Rail({ x0, x1 }: { x0: number; x1: number }) {
  const n = Math.round((x1 - x0) / 1.5), posts = []
  for (let i = 0; i <= n; i++) posts.push(x0 + ((x1 - x0) * i) / n)
  return (
    <group>
      {posts.map(x => <Cyl key={x} r={0.03} h={1.1} p={[x, 0.55, -0.2]} c={YEL} seg={8} />)}
      {[1.1, 0.6].map(y => <Cyl key={y} r={0.028} h={x1 - x0} p={[(x0 + x1) / 2, y, -0.2]} rot={[0, 0, Math.PI / 2]} c={YEL} seg={8} />)}
    </group>
  )
}

function Tower({ sx }: { sx: number }) {
  const arm = useRef<THREE.Group>(null!)
  const pin = useRef<THREE.Group>(null!)
  const lash = useRef<THREE.Group>(null!)
  useFrame(() => {
    arm.current.rotation.x = pose().ang
    pin.current.position.z = -4.12 - (1 - S.pin) * 0.5
    pin.current.visible = S.pin > 0.02
    const l = sx > 0 ? S.lashF : S.lashA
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

function Winch() {
  const lever = useRef<THREE.Group>(null!)
  const pump = useRef<THREE.Group>(null!)
  const drum = useRef<THREE.Mesh>(null!)
  useFrame(() => {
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
    </group>
  )
}

function Platform() {
  const steps = []
  for (let i = 0; i < 12; i++) steps.push(<Box key={i} s={[0.26, 0.04, 0.85]} p={[-3.25 + i * 0.24, 0.26 + i * 0.25, -4.7]} c="#3f6f57" />)
  return (
    <group>
      <Box s={[2.5, 0.08, 2.2]} p={[0.75, 3.1, -4.1]} c={YEL} />
      <Box s={[2.3, 0.02, 2.0]} p={[0.75, 3.15, -4.1]} c="#3f6f57" />
      {[[-0.4, -5.1], [1.9, -5.1], [-0.4, -3.1], [1.9, -3.1]].map(([x, z]) => <Cyl key={`${x}${z}`} r={0.06} h={3.1} p={[x, 1.55, z]} c={YEL} seg={8} />)}
      {steps}
      <Box s={[3.1, 0.06, 0.06]} p={[-1.9, 1.55, -5.13]} r={[0, 0, 0.805]} c={YEL} />
      <Box s={[3.1, 0.06, 0.06]} p={[-1.9, 1.55, -4.27]} r={[0, 0, 0.805]} c={YEL} />
      <Box s={[3.1, 0.05, 0.05]} p={[-1.9, 2.6, -5.13]} r={[0, 0, 0.805]} c={YEL} />
      {[-0.45, 1.95].map(x => <Cyl key={x} r={0.03} h={1.1} p={[x, 3.7, -5.15]} c={YEL} seg={8} />)}
      <Cyl r={0.03} h={2.4} p={[0.75, 4.25, -5.15]} rot={[0, 0, Math.PI / 2]} c={YEL} seg={8} />
      <Cyl r={0.03} h={2.4} p={[0.75, 3.7, -5.15]} rot={[0, 0, Math.PI / 2]} c={YEL} seg={8} />
    </group>
  )
}

export function Station() {
  const keelStowed = DAVIT.pivotY + DAVIT.armLen * Math.cos((DAVIT.angStowed * Math.PI) / 180) - DAVIT.fall0 - BOAT.hookY
  const zStowed = FZ + DAVIT.armLen * Math.sin((DAVIT.angStowed * Math.PI) / 180)
  return (
    <group>
      <Sea />
      {/* costado e conves das baleeiras: DECK (29700), FD p. 18 */}
      <Box s={[160, 24, 46]} p={[0, -12, -23]} c="#d5d7d8" rough={0.85} />
      <Box s={[160, 0.04, 9]} p={[0, 0.02, -4.5]} c={DECK} rough={0.95} />
      <Box s={[160, 1.4, 0.05]} p={[0, WATER_Y + 0.5, 0.03]} c="#7a2a20" />
      <Box s={[160, 8, 1]} p={[0, 4, -8.2]} c="#eceae4" />
      <Rail x0={-40} x1={-6.6} /><Rail x0={6.6} x1={40} />
      <Box s={[13.2, 0.12, 0.1]} p={[0, 0.08, -0.15]} c={YEL} />
      {/* caixa da botoeira e tomada do cabo de energia, na antepara */}
      <Box s={[0.5, 0.7, 0.2]} p={[-8.2, 1.5, -7.6]} c="#f3f1ea" />
      <Box s={[0.3, 0.3, 0.22]} p={[-6.2, 1.0, -4.3]} c="#f3f1ea" />
      <Cyl r={0.04} h={1.0} p={[-6.2, 0.5, -4.3]} c="#8b8f93" seg={8} />
      <Box s={[0.9, 1.05, 0.7]} p={[6.9, 0.52, -3.9]} c={YEL} />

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
        b={v => { const p = pose(); v.set(-3.12 + p.x, p.keelY + BOAT.hoa, p.z + 0.02) }} />
      {/* ramal do cabo remoto para o comando do conves */}
      <Rope r={0.006} color="#8f969c" a={v => v.set(-2.68, 1.3 + M.pullK * 0.3, -3.4)} b={v => v.set(-5.6, 0.5, -2.6)} />
      <Rope r={0.006} color="#8f969c" a={v => v.set(-5.6, 0.5, -2.6)} b={v => v.set(-7.75, 1.2, -1.15)} />
      {/* cabo de energia */}
      <Rope r={0.02} color="#16181a" show={() => S.cable > 0.5}
        a={v => v.set(-6.2, 1.0, -4.2)} b={v => v.set(-4.5, keelStowed + 1.25, zStowed - 1.2)} />
      {/* boca, amarrada bem a vante (FD p. 111) */}
      <Rope r={0.02} color="#cfc7b2" show={() => S.painter > 0.5}
        a={v => v.set(16, 0.9, -0.2)} b={v => { const p = pose(); v.set(5.25 + p.x, p.keelY + 1.9, p.z) }} />
    </group>
  )
}
