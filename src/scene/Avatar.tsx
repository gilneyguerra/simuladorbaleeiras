// @ts-nocheck
import { BL } from '../sim/baleeiras'
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { A } from '../sim/anchor'
import { T as TW } from '../sim/tow'
import { L as LD } from '../sim/ladder'
import { B as RB } from '../sim/raft'
import { G2, M, R } from '../sim/state'
import { operarioMonta, operarioPose } from './operario'
import { gearMonta } from './gear'
import { G as FG, PECAS } from '../sim/fire'
import { AB } from '../sim/muster'
import { RS } from '../sim/rescue'
import { coleteMonta, coleteTrabMonta } from './colete'
const IDS = PECAS.map(p => p.id)

// Executante visto de fora, na visao em terceira pessoa (pedido de Gilney, 08/12/2026): o mesmo operador dos
// tripulantes. Anda e corre conforme o deslocamento real, agacha o quanto o executante agacha (M.crouch), leva a mao
// direita ate a peca que esta sendo pega (M.grip) e segura o lanca-retinida com as duas maos.
const L1 = 0.29, L2 = 0.325, v = new THREE.Vector3(), e0 = new THREE.Vector3(), q = new THREE.Quaternion()
/** Leva o braco `B` ate o ponto `alvo` (coordenadas do tronco): ombro e cotovelo por dois segmentos. */
function alcanca(B, alvo, k) {
  const d = alvo.clone().sub(B.omb.position), dist = Math.max(0.15, Math.min(L1 + L2 - 0.004, d.length()))
  const phi = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2))))
  e0.set(0, -L1 - L2 * Math.cos(phi), L2 * Math.sin(phi)).normalize(); q.setFromUnitVectors(e0, d.normalize())
  B.omb.quaternion.slerp(q, k); B.cot.rotation.x += (-phi - B.cot.rotation.x) * k
}
export function Avatar() {
  const { o, plt, gear, col, ctr } = useMemo(() => {
    const o = new THREE.Group(); operarioMonta(o, false); const gear = gearMonta(o)
    // lanca-retinida nas maos (so volumes): ampola azul, corpo e tubo vermelhos, projetil branco
    const plt = new THREE.Group(), cyl = (r, h, c, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })); m.rotation.x = Math.PI / 2; m.position.z = z; plt.add(m); return m }
    cyl(0.05, 0.4, '#1e6fd8', -0.13); cyl(0.048, 0.2, '#d0402a', 0.17); cyl(0.025, 0.5, '#c8321e', 0.52); plt.userData.pj = cyl(0.03, 0.2, '#f6f6f2', 0.86)
    const bar = cyl(0.014, 0.47, '#d0402a', 0.165); bar.position.y = 0.1
    plt.position.set(0.02, 0.33, 0.3); plt.visible = false; o.userData.J.P.add(plt)
    const col = coleteMonta(); col.g.scale.set(1.06, 1, 1.12); col.g.visible = false; o.userData.J.P.add(col.g)
    const ctr = coleteTrabMonta(); ctr.g.scale.set(1.06, 1, 1.12); ctr.g.visible = false; o.userData.J.P.add(ctr.g)
    return { o, plt, gear, col, ctr }
  }, [])
  useFrame(() => {
    const k = M.tpK
    const lb = LD.body                                                           // embarque na balsa pela escada quebra-peito, visto de fora
    o.visible = !!lb || ((k > 0.03 || RS.view > 0 || BL.view > 0) && !A.view && !TW.view && !LD.view && LD.desc < 0 && !RB.ext && R.step?.cam.frame !== 'boat')
    if (!o.visible) return
    gear(IDS, FG.k, FG.visor)
    col.g.visible = AB.colete >= 2 || BL.colete === 3; col.estado(AB.colete >= 2 ? AB.colete : 4); ctr.g.visible = RS.ct >= 2; ctr.estado(RS.ct)
    if (lb) o.position.set(lb[0], lb[1], -lb[2]); else o.position.set(M.px, M.py + M.lift, -M.pz)                                  // a cena e espelhada em z; o boneco fica fora do espelho
    operarioPose(o, 0)
    const J = o.userData.J, my = lb ? lb[3] : M.yaw, yaw = Math.atan2(Math.cos(my), -Math.sin(my)); o.rotation.y = yaw; J.yaw = yaw      // olha para onde o executante olha
    // corrida: tronco inclinado, passada e bracos mais largos, cotovelos dobrados
    const corre = R.keys.run && M.walkAmp > 0.3 ? 1 : 0
    J.corre = (J.corre || 0) + (corre - (J.corre || 0)) * 0.15
    if (J.corre > 0.02) { const c = J.corre; J.P.rotation.x += 0.22 * c
      J.perna.forEach(L => { L.quad.rotation.x *= 1 + 0.6 * c; L.joel.rotation.x *= 1 + 0.5 * c })
      J.braco.forEach(B => { B.omb.rotation.x *= 1 + 0.9 * c; B.cot.rotation.x += (-1.2 - B.cot.rotation.x) * c }) }
    // agachado: o quanto a camera desce em primeira pessoa
    const c = Math.min(0.72, lb ? lb[4] : M.crouch)
    if (c > 0.01) { const a = Math.acos(1 - c / 0.82)
      J.P.position.y -= c; J.P.rotation.x += 0.55 * Math.min(1, c / 0.5); J.H.rotation.x -= 0.35 * Math.min(1, c / 0.5)
      J.perna.forEach(L => { L.quad.position.y -= c; L.quad.rotation.x = -a * 1.05; L.joel.rotation.x = 2 * a; L.torn.rotation.x = -a * 0.95 }) }
    // sentado ao volante do bote de resgate (camera em volta do bote)
    if (RS.bordo) { J.P.position.y -= 0.42; J.perna.forEach((L: { quad: THREE.Object3D; joel: THREE.Object3D; torn: THREE.Object3D }) => { L.quad.position.y -= 0.42; L.quad.rotation.x = -1.45; L.joel.rotation.x = 1.45; L.torn.rotation.x = 0 }) }
    // cabeca acompanha o olhar para cima e para baixo
    J.H.rotation.x += -M.pitch * 0.5
    o.updateMatrixWorld(true)
    // lanca-retinida: as duas maos no aparelho, apontado para onde o executante olha
    plt.visible = TW.plt
    if (TW.plt) { plt.rotation.x = -M.pitch - J.P.rotation.x; plt.userData.pj.visible = TW.loaded && !TW.pj.on
      J.braco.forEach(B => alcanca(B, v.set(B.sx * 0.03 + 0.02, 0.43, B.sx < 0 ? 0.28 : 0.5).clone(), 1)) }
    else if (M.grip) {                                                           // mao direita na peca
      const g = M.grip.p(), alvo = J.P.worldToLocal(v.set(g[0], g[1], -g[2]).clone())
      const B = J.braco.reduce((a, b) => (a.omb.position.distanceTo(alvo) < b.omb.position.distanceTo(alvo) ? a : b))
      alcanca(B, alvo, 1)
      B.ded.forEach(([f1, f2]) => { f1.rotation.z = -B.sx * 1.1; f2.rotation.z = -B.sx * 1.0 })
      if (G2.g) { const g2 = G2.g.p(), B2 = J.braco.find((b: unknown) => b !== B); if (B2) alcanca(B2, J.P.worldToLocal(v.set(g2[0], g2[1], -g2[2]).clone()), 1) } }
  })
  return <primitive object={o} />
}
