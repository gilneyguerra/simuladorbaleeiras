import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BEAM, DECK_B } from '../sim/nav'
import { M } from '../sim/state'
import { AB } from '../sim/muster'
import { operarioCompacta, operarioMonta, operarioPose } from './operario'

// Tripulantes que andam sozinhos pelo navio (pedido de Gilney, 07/12/2026): o mesmo operador do Laguna Twin.
// Cada um faz uma ronda fixa, ida e volta, com paradas nas pontas. PROVISORIO: rondas, velocidade e paradas;
// eles ainda nao desviam do executante nem interagem com ele (proxima etapa).
type Pt = [number, number]                                         // x, z no referencial do simulador
const mz = (z: number) => -BEAM - z
/** Rondas: conves (altura do piso) e pontos, em corredores livres de obstaculos. */
const RONDAS: { y: number; pts: Pt[]; t0: number }[] = [
  { y: 0, pts: [[-11.5, -6.3], [5.5, -6.3]], t0: 0 },                                  // Deck C, bombordo: ao longo das baleeiras
  { y: 0, pts: [[5.5, mz(-6.3)], [-11.5, mz(-6.3)]], t0: 7 },                          // Deck C, boreste
  { y: DECK_B, pts: [[-5.9, -3.15], [7.2, -3.15]], t0: 3 },                              // Deck B, bombordo: corredor das balsas
  { y: DECK_B, pts: [[7.2, mz(-3.15)], [-5.9, mz(-3.15)]], t0: 11 },                     // Deck B, boreste
  { y: DECK_B, pts: [[10.5, -10], [15.3, -10], [15.3, -32], [10.5, -32]], t0: 5 },     // castelo de proa: ronda a re dos guinchos
]
const V = 1.25, PARA = 3.5                                         // m/s e segundos parado em cada ponta

/** Posicao ao longo da ronda no instante t: vai ate o fim, para, volta e para. */
function onde(pts: Pt[], t: number): Pt {
  let L = 0; const seg = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += d; return d })
  const T = L / V + PARA, u = t % (2 * T), ida = u < T, v = Math.min(L, (ida ? u : u - T) * V), d0 = ida ? v : L - v
  let d = d0
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = Math.min(1, d / seg[i]); return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k] } d -= seg[i] }
  return pts[0]
}

export function Walkers() {
  const ops = useMemo(() => RONDAS.map((_, i) => { const o = new THREE.Group(); operarioMonta(o, i % 2 === 1); operarioCompacta(o); return o }), [])   // homens e mulheres alternados
  const parado = useRef(new URLSearchParams(location.search).get('npc') === 'parado')
  useFrame(() => {
    ops.forEach((o, i) => { o.visible = AB.al < 0; if (!o.visible) return   // com alarme soando, ninguem faz ronda: todos estao no ponto de encontro
      const r = RONDAS[i], [x, z] = onde(r.pts, parado.current ? 0 : M.time + r.t0)
      o.position.set(x, r.y, -z)                                   // a cena e espelhada em z; os bonecos ficam fora do espelho
      operarioPose(o, 0) })
  })
  return <>{ops.map((o, i) => <primitive key={i} object={o} />)}</>
}
