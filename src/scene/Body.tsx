import { BL } from '../sim/baleeiras'
import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { A } from '../sim/anchor'
import { T as TW } from '../sim/tow'
import { L as LD } from '../sim/ladder'
import { B as RB } from '../sim/raft'
import { M, R } from '../sim/state'
import { G as FG } from '../sim/fire'
import { AB } from '../sim/muster'
import { RS } from '../sim/rescue'
import { coleteMonta, coleteTrabMonta } from './colete'

// Corpo do executante em primeira pessoa: tronco, pernas e botas, vistos ao olhar para baixo.
// Mesmas cores do macacao e das botas dos tripulantes (Crew.tsx).
const MAC = '#e2541c', MAC2 = '#cf4a17', FAIXA = '#d9dcdc', BOTA = '#1b1d20'
export const EYE = 1.7
const HIP = 0.93, THIGH = 0.44, SHIN = 0.4
const dir = new THREE.Vector3()
// Materiais compartilhados: trocam de cor quando o executante veste a roupa de bombeiro (Gilney, 09/12/2026). Indices em
// PECAS (fire.ts): calca 0, bota 1, capa 2, cinto 3.
const mt = (c: string, r = 0.85, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m })
const TOR = mt(MAC), TOR2 = mt(MAC2), PER = mt(MAC), PER2 = mt(MAC2), FX_T = mt(FAIXA, 0.35, 0.3), FX_P = mt(FAIXA, 0.35, 0.3), BOT = mt(BOTA, 0.6), SOL = mt('#0b0c0d', 0.9)
const NAVY = '#1b2236', NAVY2 = '#161c2d', AMAR = '#e9f02a'

function Leg({ side, hip, knee }: { side: 1 | -1; hip: React.RefObject<THREE.Group>; knee: React.RefObject<THREE.Group> }) {
  return (
    <group ref={hip} position={[side * 0.11, HIP, -0.1]}>
      <mesh position={[0, -THIGH / 2, 0]}><capsuleGeometry args={[0.088, THIGH - 0.1, 6, 14]} /><primitive object={PER2} attach="material" /></mesh>
      <group ref={knee} position={[0, -THIGH, 0]}>
        <mesh><sphereGeometry args={[0.082, 14, 10]} /><primitive object={PER} attach="material" /></mesh>
        <mesh position={[0, -SHIN / 2, 0]}><capsuleGeometry args={[0.066, SHIN - 0.1, 6, 14]} /><primitive object={PER} attach="material" /></mesh>
        <mesh position={[0, -0.24, 0]}><cylinderGeometry args={[0.07, 0.07, 0.04, 16]} /><primitive object={FX_P} attach="material" /></mesh>
        {/* bota: cano, peito do pe e solado */}
        <mesh position={[0, -SHIN + 0.02, 0]}><capsuleGeometry args={[0.064, 0.08, 6, 14]} /><primitive object={BOT} attach="material" /></mesh>
        <mesh position={[0, -SHIN - 0.045, 0.075]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]}><capsuleGeometry args={[0.058, 0.15, 6, 14]} /><primitive object={BOT} attach="material" /></mesh>
        {/* solado e biqueira arredondados (Gilney, 09/12/2026: nada de ponta quadrada) */}
        <mesh position={[0, -SHIN - 0.088, 0.07]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.2]}><capsuleGeometry args={[0.062, 0.17, 6, 16]} /><primitive object={SOL} attach="material" /></mesh>
        <mesh position={[0, -SHIN - 0.06, 0.165]} scale={[1, 0.62, 1.05]}><sphereGeometry args={[0.06, 16, 12]} /><primitive object={BOT} attach="material" /></mesh>
        {/* bota de bombeiro: cano alto preto, com faixa amarela no topo (so com as botas vestidas) */}
        <group userData={{ bombeiro: 'bota' }} visible={false}>
          <mesh position={[0, -SHIN + 0.13, 0]}><cylinderGeometry args={[0.078, 0.072, 0.3, 16]} /><primitive object={BOT} attach="material" /></mesh>
          <mesh position={[0, -SHIN + 0.27, 0]}><cylinderGeometry args={[0.08, 0.08, 0.035, 16]} /><meshStandardMaterial color={AMAR} roughness={0.5} /></mesh>
        </group>
      </group>
    </group>
  )
}

export function Body() {
  const g = useRef<THREE.Group>(null!)
  const hipL = useRef<THREE.Group>(null!), hipR = useRef<THREE.Group>(null!), kneeL = useRef<THREE.Group>(null!), kneeR = useRef<THREE.Group>(null!)
  const seat = useRef(0)
  const ctr = useMemo(coleteTrabMonta, [])
  const col = useMemo(coleteMonta, [])                              // colete salva-vidas vestido (rotina do ponto de encontro)
  const { camera } = useThree()
  useFrame((_, dt) => {
    camera.getWorldDirection(dir)
    const calca = FG.on[0], bota = FG.on[1], capa = FG.on[2], cinto = FG.on[3]
    PER.color.set(calca ? NAVY : MAC); PER2.color.set(calca ? NAVY2 : MAC2); FX_P.color.set(calca ? AMAR : FAIXA)
    TOR.color.set(capa ? NAVY : MAC); TOR2.color.set(capa ? NAVY2 : MAC2); FX_T.color.set(capa ? AMAR : FAIXA); SOL.color.set(bota ? '#e8c21c' : '#0b0c0d')
    g.current.traverse(o => { const k = o.userData.bombeiro; if (k) o.visible = k === 'bota' ? bota : k === 'cinto' ? cinto : capa })
    col.g.visible = AB.colete >= 2 || BL.colete === 3; col.estado(AB.colete >= 2 ? AB.colete : 4); ctr.g.visible = RS.ct >= 2; ctr.estado(RS.ct)
    const yaw = Math.atan2(dir.z, dir.x)
    // os pes ficam no piso; o balanco da cabeca nao leva o corpo junto
    g.current.visible = !RS.view && !BL.view && !A.view && !TW.view && !LD.view && LD.desc < 0 && !RB.busy && M.tpK < 0.5
    g.current.position.set(camera.position.x, camera.position.y - M.bob - EYE + M.crouch, camera.position.z); g.current.scale.y = (EYE - M.crouch) / EYE   // abaixado: os pes ficam no piso
    g.current.rotation.y = Math.PI / 2 - yaw
    // sentado dentro da baleeira; em pe e andando no conves
    seat.current += ((R.step?.cam.frame === 'boat' ? 1 : 0) - seat.current) * Math.min(1, dt * 6)
    const s = seat.current, a = M.walkAmp * (1 - s), ph = M.walkPhase
    hipL.current.rotation.x = -1.5 * s - 0.5 * a * Math.sin(ph)
    hipR.current.rotation.x = -1.5 * s + 0.5 * a * Math.sin(ph)
    kneeL.current.rotation.x = 1.5 * s + 0.75 * a * Math.max(0, -Math.cos(ph))
    kneeR.current.rotation.x = 1.5 * s + 0.75 * a * Math.max(0, Math.cos(ph))
  })
  return (
    <group ref={g}>
      {/* tronco e quadril, um pouco atras dos olhos */}
      <mesh position={[0, 1.15, -0.2]} scale={[1.45, 1, 0.78]}><capsuleGeometry args={[0.13, 0.22, 8, 18]} /><primitive object={TOR} attach="material" /></mesh>
      <mesh position={[0, 1.17, -0.2]} scale={[1.45, 1, 0.78]}><cylinderGeometry args={[0.134, 0.134, 0.04, 22]} /><primitive object={FX_T} attach="material" /></mesh>
      {/* cinto laranja do bombeiro e saia do sobretudo (so com as pecas vestidas) */}
      <mesh userData={{ bombeiro: 'cinto' }} visible={false} position={[0, 1.08, -0.2]} scale={[1.45, 1, 0.78]}><cylinderGeometry args={[0.142, 0.142, 0.055, 22]} /><meshStandardMaterial color="#e2701c" roughness={0.6} /></mesh>
      <mesh userData={{ bombeiro: 'capa' }} visible={false} position={[0, 0.86, -0.17]} scale={[1.45, 1, 0.82]}><cylinderGeometry args={[0.15, 0.165, 0.3, 22, 1, true]} /><meshStandardMaterial color={NAVY} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.96, -0.15]} scale={[1.5, 0.75, 0.85]}><sphereGeometry args={[0.135, 18, 12]} /><primitive object={TOR2} attach="material" /></mesh>
      <primitive object={col.g} position={[0, 0.84, -0.2]} scale={[1.04, 1, 1.0]} />
      <primitive object={ctr.g} position={[0, 0.84, -0.2]} scale={[1.04, 1, 1.0]} />
      <Leg side={-1} hip={hipL} knee={kneeL} /><Leg side={1} hip={hipR} knee={kneeR} />
    </group>
  )
}
