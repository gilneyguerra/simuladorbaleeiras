import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { A } from '../sim/anchor'
import { T as TW } from '../sim/tow'
import { L as LD } from '../sim/ladder'
import { B as RB } from '../sim/raft'
import { M, R } from '../sim/state'

// Corpo do executante em primeira pessoa: tronco, pernas e botas, vistos ao olhar para baixo.
// Mesmas cores do macacao e das botas dos tripulantes (Crew.tsx).
const MAC = '#e2541c', MAC2 = '#cf4a17', FAIXA = '#d9dcdc', BOTA = '#1b1d20'
export const EYE = 1.7
const HIP = 0.93, THIGH = 0.44, SHIN = 0.4
const dir = new THREE.Vector3()

function Leg({ side, hip, knee }: { side: 1 | -1; hip: React.RefObject<THREE.Group>; knee: React.RefObject<THREE.Group> }) {
  return (
    <group ref={hip} position={[side * 0.11, HIP, -0.1]}>
      <mesh position={[0, -THIGH / 2, 0]}><capsuleGeometry args={[0.088, THIGH - 0.1, 6, 14]} /><meshStandardMaterial color={MAC2} roughness={0.85} /></mesh>
      <group ref={knee} position={[0, -THIGH, 0]}>
        <mesh><sphereGeometry args={[0.082, 14, 10]} /><meshStandardMaterial color={MAC} roughness={0.85} /></mesh>
        <mesh position={[0, -SHIN / 2, 0]}><capsuleGeometry args={[0.066, SHIN - 0.1, 6, 14]} /><meshStandardMaterial color={MAC} roughness={0.85} /></mesh>
        <mesh position={[0, -0.24, 0]}><cylinderGeometry args={[0.07, 0.07, 0.04, 16]} /><meshStandardMaterial color={FAIXA} roughness={0.35} metalness={0.3} /></mesh>
        {/* bota: cano, peito do pe e solado */}
        <mesh position={[0, -SHIN + 0.02, 0]}><capsuleGeometry args={[0.064, 0.08, 6, 14]} /><meshStandardMaterial color={BOTA} roughness={0.6} /></mesh>
        <mesh position={[0, -SHIN - 0.045, 0.075]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.8]}><capsuleGeometry args={[0.058, 0.15, 6, 14]} /><meshStandardMaterial color={BOTA} roughness={0.6} /></mesh>
        <mesh position={[0, -SHIN - 0.088, 0.07]}><boxGeometry args={[0.12, 0.022, 0.29]} /><meshStandardMaterial color="#0b0c0d" roughness={0.9} /></mesh>
      </group>
    </group>
  )
}

export function Body() {
  const g = useRef<THREE.Group>(null!)
  const hipL = useRef<THREE.Group>(null!), hipR = useRef<THREE.Group>(null!), kneeL = useRef<THREE.Group>(null!), kneeR = useRef<THREE.Group>(null!)
  const seat = useRef(0)
  const { camera } = useThree()
  useFrame((_, dt) => {
    camera.getWorldDirection(dir)
    const yaw = Math.atan2(dir.z, dir.x)
    // os pes ficam no piso; o balanco da cabeca nao leva o corpo junto
    g.current.visible = !A.view && !TW.view && !LD.view && LD.desc < 0 && !RB.busy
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
      <mesh position={[0, 1.15, -0.2]} scale={[1.45, 1, 0.78]}><capsuleGeometry args={[0.13, 0.22, 8, 18]} /><meshStandardMaterial color={MAC} roughness={0.85} /></mesh>
      <mesh position={[0, 1.17, -0.2]} scale={[1.45, 1, 0.78]}><cylinderGeometry args={[0.134, 0.134, 0.04, 22]} /><meshStandardMaterial color={FAIXA} roughness={0.35} metalness={0.3} /></mesh>
      <mesh position={[0, 0.96, -0.15]} scale={[1.5, 0.75, 0.85]}><sphereGeometry args={[0.135, 18, 12]} /><meshStandardMaterial color={MAC2} roughness={0.85} /></mesh>
      <Leg side={-1} hip={hipL} knee={kneeL} /><Leg side={1} hip={hipR} knee={kneeR} />
    </group>
  )
}
