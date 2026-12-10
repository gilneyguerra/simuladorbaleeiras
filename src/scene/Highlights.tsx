import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EQ, EQUIP } from '../sim/equip'
import { M, R } from '../sim/state'
import { A } from '../sim/anchor'
import { T as TW } from '../sim/tow'
import { B as RB } from '../sim/raft'
import { L as LD } from '../sim/ladder'

const COR = '#31d8ff'
/** Realce dos equipamentos simulaveis: casca e aro azul-claros acendem quando o executante chega a cerca de
 *  1,5 m. Tambem posiciona na tela os botoes "Foto real" (elementos HTML registrados em EQ.els). */
export function Highlights() {
  const refs = useRef<(THREE.Group | null)[]>([])
  const shell = useMemo(() => new THREE.MeshBasicMaterial({ color: COR, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }), [])
  const ring = useMemo(() => new THREE.MeshBasicMaterial({ color: COR, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  const { camera, size } = useThree()
  useFrame(() => {
    const free = R.step?.kind === 'free', cut = !!A.view || !!TW.view || !!LD.view || LD.desc >= 0 || RB.busy
    shell.opacity = 0.13 + 0.09 * Math.sin(M.time * 4); ring.opacity = 0.65 + 0.3 * Math.sin(M.time * 4)
    let best = '', bd = 2.5
    EQUIP.forEach((e, i) => {
      const d = Math.hypot(M.px - e.c[0], M.pz - e.c[1]), same = Math.abs(M.py - e.deck) < 0.5 && free && !cut
      const g = refs.current[i]; if (g) g.visible = same && e.hl && d < 1.5 + e.r && (!e.on || e.on())
      const el = EQ.els[e.id]; if (!el) return
      let on = same && e.fotos.length > 0 && d < 9
      if (on) { v.set(e.c[0], e.deck + e.tag, -e.c[1]).project(camera); on = v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.92
        if (on) { const k = `translate(-50%, -100%) translate(${Math.round((v.x * 0.5 + 0.5) * size.width)}px, ${Math.round((-v.y * 0.5 + 0.5) * size.height)}px)`; if (el.dataset.k !== k) { el.dataset.k = k; el.style.transform = k } if (d - e.r < bd) { bd = d - e.r; best = e.id } } }
      const dsp = on ? '' : 'none'; if (el.style.display !== dsp) el.style.display = dsp
    })
    if (best !== EQ.near) { for (const e of EQUIP) EQ.els[e.id]?.classList.toggle('perto', e.id === best); EQ.near = best }
  })
  return (
    <group>
      {EQUIP.map((e, i) => (
        <group key={e.id} ref={el => { refs.current[i] = el }} visible={false} position={[e.c[0], e.deck, e.c[1]]} userData={{ dyn: true }}>
          <mesh position={[0, e.h / 2 + 0.02, 0]} material={shell} renderOrder={5}><cylinderGeometry args={[e.r, e.r, e.h, 36, 1, true]} /></mesh>
          <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ring} renderOrder={5}><ringGeometry args={[e.r, e.r + 0.07, 48]} /></mesh>
          <mesh position={[0, e.h + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ring} renderOrder={5}><ringGeometry args={[e.r, e.r + 0.03, 48]} /></mesh>
        </group>
      ))}
    </group>
  )
}
