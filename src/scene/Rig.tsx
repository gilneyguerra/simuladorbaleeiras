import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { R, pose, stepSim } from '../sim/state'

const want = new THREE.Vector3(), wantT = new THREE.Vector3(), dir = new THREE.Vector3(), right = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)

// ---- andar pelo conves (WASD) ----
const EYE = 1.7
// obstaculos ao nivel do conves: [x0, x1, z0, z1]
const BLOCKS: [number, number, number, number][] = [
  [-5.75, -4.6, -4.4, -2.5], [4.6, 5.75, -4.4, -2.5],   // torres do turco
  [-4.6, -1.9, -3.4, -2.1],                             // guincho
  [6.4, 7.4, -4.3, -3.5],                               // degrau de acesso a peia de vante
  [-6.45, -5.95, -4.55, -4.05],                         // tomada do cabo de energia
]
const STAIR = { x0: -3.3, x1: -0.5, z0: -5.25, z1: -4.2, top: 3.15 }
const PLAT = { x0: -0.5, x1: 1.95, z0: -5.25, z1: -3.0 }

/** Altura do piso em (x, z) para quem esta no nivel "cur"; null = passagem bloqueada. */
function floorAt(x: number, z: number, cur: number): number | null {
  let h = 0
  if (x >= PLAT.x0 && x <= PLAT.x1 && z >= PLAT.z0 && z <= PLAT.z1) h = STAIR.top
  else if (x >= STAIR.x0 && x <= STAIR.x1 && z >= STAIR.z0 && z <= STAIR.z1) h = ((x - STAIR.x0) / (STAIR.x1 - STAIR.x0)) * STAIR.top
  if (Math.abs(h - cur) <= 0.6) return h
  if (cur > 0.6) return null          // em cima da escada ou da plataforma: guarda-corpo
  return 0                            // no conves: passa por baixo
}
function blocked(x: number, z: number, level: number) {
  if (x < -38 || x > 38 || z < -7.5 || z > -0.5) return true
  if (level > 0.6) return false
  return BLOCKS.some(([x0, x1, z0, z1]) => x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3)
}

/** Avanca a simulacao e leva a camera ao ponto de vista do passo atual, ou ao andar livre. */
export function Rig() {
  const { camera } = useThree()
  const pos = useRef(new THREE.Vector3(-9.5, 1.7, -7.2)), tgt = useRef(new THREE.Vector3(-1, 3.3, -1.6))
  const lastFrame = useRef<string>('world')
  const free = useRef({ on: false, yaw: 0, pitch: 0, floor: 0, step: '' })
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1)
    stepSim(dt)
    const st = R.step, cam = st?.cam, f = free.current, k = R.keys
    // troca de passo, pedido de volta ou passo dentro da baleeira: sai do andar livre
    if (f.on && (!st || st.id !== f.step || R.home || cam?.frame === 'boat')) { f.on = false; tgt.current.copy(pos.current).add(dir) }
    R.home = false
    // primeira tecla de movimento: assume o controle a partir de onde a camera esta
    if (!f.on && cam && cam.frame === 'world' && (k.w || k.a || k.s || k.d)) {
      camera.getWorldDirection(dir)
      f.on = true; f.step = st!.id; f.yaw = Math.atan2(dir.z, dir.x); f.pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)))
      f.floor = Math.max(0, pos.current.y - EYE) < 0.6 ? 0 : pos.current.y - EYE
      R.look.yaw = 0; R.look.pitch = 0
    }
    if (f.on) {
      f.yaw += R.look.yaw; f.pitch = Math.max(-1.3, Math.min(1.3, f.pitch + R.look.pitch)); R.look.yaw = 0; R.look.pitch = 0
      const fx = Math.cos(f.yaw), fz = Math.sin(f.yaw)
      let mx = 0, mz = 0
      if (k.w) { mx += fx; mz += fz } if (k.s) { mx -= fx; mz -= fz }
      if (k.d) { mx -= fz; mz += fx } if (k.a) { mx += fz; mz -= fx }
      const len = Math.hypot(mx, mz)
      if (len > 0) {
        const v = ((k.run ? 4.2 : 2.3) * dt) / len, p = pos.current
        // tenta o movimento inteiro; se bater, desliza em um eixo de cada vez
        for (const [dx, dz] of [[mx * v, mz * v], [mx * v, 0], [0, mz * v]]) {
          const nx = p.x + dx, nz = p.z + dz, h = floorAt(nx, nz, f.floor)
          if (h === null || blocked(nx, nz, h)) continue
          p.x = nx; p.z = nz; f.floor = h; break
        }
      }
      pos.current.y += (f.floor + EYE - pos.current.y) * Math.min(1, dt * 10)
      camera.position.copy(pos.current)
      dir.set(Math.cos(f.pitch) * fx, Math.sin(f.pitch), Math.cos(f.pitch) * fz)
      camera.lookAt(dir.add(camera.position))
      dir.sub(camera.position)
      return
    }
    if (cam) {
      const b = pose()
      if (cam.frame === 'boat') { want.set(cam.p[0] + b.x, cam.p[1] + b.keelY, cam.p[2] + b.z); wantT.set(cam.t[0] + b.x, cam.t[1] + b.keelY, cam.t[2] + b.z) }
      else { want.set(...cam.p); if (cam.follow) wantT.set(b.x - 1.5, b.keelY + 1.3, b.z); else wantT.set(...cam.t) }
      // dentro do barco a camera acompanha sem atraso depois de chegar
      const near = cam.frame === 'boat' && lastFrame.current === cam.id && pos.current.distanceTo(want) < 0.6
      const kk = R.snap || near ? 1 : 1 - Math.exp(-dt * 3.2)
      pos.current.lerp(want, kk); tgt.current.lerp(wantT, R.snap || near ? 1 : 1 - Math.exp(-dt * 4))
      lastFrame.current = cam.id ?? ''
      R.snap = false
    }
    R.look.yaw = Math.max(-1.3, Math.min(1.3, R.look.yaw)); R.look.pitch = Math.max(-0.8, Math.min(0.8, R.look.pitch))
    camera.position.copy(pos.current)
    dir.subVectors(tgt.current, pos.current).normalize()
    right.crossVectors(dir, UP).normalize()
    dir.applyAxisAngle(UP, -R.look.yaw).applyAxisAngle(right, R.look.pitch)
    camera.lookAt(dir.add(camera.position))
    dir.sub(camera.position)
  })
  return null
}

/** Marcador do ponto de interesse do passo atual. */
export function Marker() {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const poi = R.step?.poi, m = ref.current
    m.visible = !!poi
    if (!poi) return
    const b = pose()
    m.position.set(poi.p[0] + (poi.f === 'boat' ? b.x : 0), poi.p[1] + (poi.f === 'boat' ? b.keelY : 0) + 0.03 * Math.sin(clock.elapsedTime * 4), poi.p[2] + (poi.f === 'boat' ? b.z : 0))
    m.rotation.y = clock.elapsedTime * 2
  })
  return (
    <mesh ref={ref} renderOrder={10}>
      <octahedronGeometry args={[0.055, 0]} />
      <meshBasicMaterial color="#ffe14a" depthTest={false} transparent opacity={0.95} />
    </mesh>
  )
}
