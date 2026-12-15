import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BEAM, DECK_B, blocked, floorAt } from '../sim/nav'
import { M } from '../sim/state'
import { AB } from '../sim/muster'
import { operarioCompacta, operarioMonta, operarioPose } from './operario'

// Tripulantes que andam sozinhos pelo navio (pedido de Gilney, 07/12/2026): o mesmo operador do Laguna Twin.
// Cada um faz uma ronda, ida e volta, com paradas nas pontas. PROVISORIO: pontos das rondas, velocidade e paradas.
// Desvio de obstaculos (Gilney, 13/12/2026): os pontos da ronda sao so destinos. O caminho entre eles e calculado sobre o
// mesmo mapa que barra o executante (pisos e obstaculos de nav.ts), com folga para o corpo; se um destino cair dentro de um
// obstaculo, vale o ponto livre mais proximo; se nao houver passagem, o tripulante vai ate onde da e volta. Diante do
// executante, o tripulante para e espera a passagem ficar livre.
type Pt = [number, number]                                         // x, z no referencial do simulador
const mz = (z: number) => -BEAM - z
/** Rondas: conves (altura do piso) e destinos. */
const RONDAS: { y: number; pts: Pt[]; t0: number }[] = [
  { y: 0, pts: [[-11.5, -6.8], [5.5, -6.8]], t0: 0 },                                 // Deck C, bombordo: ao longo das baleeiras
  { y: 0, pts: [[5.5, mz(-6.8)], [-11.5, mz(-6.8)]], t0: 7 },                          // Deck C, boreste
  { y: DECK_B, pts: [[-5.9, -3.15], [7.2, -3.15]], t0: 3 },                              // Deck B, bombordo: corredor das balsas
  { y: DECK_B, pts: [[7.2, mz(-3.15)], [-5.9, mz(-3.15)]], t0: 11 },                     // Deck B, boreste
  { y: DECK_B, pts: [[10.5, -10], [15.3, -10], [15.3, -32], [10.5, -32]], t0: 5 },     // castelo de proa: ronda a re dos guinchos
]
const V = 1.25, PARA = 3.5                                         // m/s e segundos parado em cada ponta
const PASSO = 0.25, FOLGA = 0.22                                   // malha do caminho e folga do corpo alem da dos obstaculos

/** O tripulante cabe em (x, z) no conves y? Tem piso nesse nivel e nenhum obstaculo a menos da folga. */
export function cabe(x: number, z: number, y: number) {
  for (const [dx, dz] of [[0, 0], [FOLGA, 0], [-FOLGA, 0], [0, FOLGA], [0, -FOLGA]]) {
    const f = floorAt(x + dx, z + dz, y); if (f === null || Math.abs(f - y) > 0.12) return false
    if (blocked(x + dx, z + dz, y, 1e9, 1e9)) return false
  }
  return true
}
const visada = (a: Pt, b: Pt, y: number) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1)); for (let k = 0; k <= n; k++) if (!cabe(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, y)) return false; return true }

/** Caminho livre de a ate b (A* em malha de 0,25 m, depois alisado por linha de visada). Sem passagem: ate o ponto mais perto. */
function caminho(a: Pt, b: Pt, y: number): Pt[] {
  const x0 = Math.min(a[0], b[0]) - 7, z0 = Math.min(a[1], b[1]) - 7, nx = Math.ceil((Math.abs(a[0] - b[0]) + 14) / PASSO) + 1, nz = Math.ceil((Math.abs(a[1] - b[1]) + 14) / PASSO) + 1
  const ok = new Int8Array(nx * nz), pos = (i: number): Pt => [x0 + (i % nx) * PASSO, z0 + Math.floor(i / nx) * PASSO]
  const livre = (i: number) => { if (!ok[i]) { const [x, z] = pos(i); ok[i] = cabe(x, z, y) ? 1 : 2 } return ok[i] === 1 }
  const perto = (p: Pt) => { const ci = Math.round((p[0] - x0) / PASSO), cj = Math.round((p[1] - z0) / PASSO)
    for (let r = 0; r < 24; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue
      const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue; if (livre(j * nx + i)) return j * nx + i }
    return -1 }
  const s = perto(a), g = perto(b); if (s < 0) return [a]
  const alvo = g < 0 ? b : pos(g), hh = (i: number) => { const [x, z] = pos(i); return Math.hypot(x - alvo[0], z - alvo[1]) }
  const gs = new Float32Array(nx * nz).fill(Infinity), de = new Int32Array(nx * nz).fill(-1), fechado = new Uint8Array(nx * nz), aberta: number[] = [s]; gs[s] = 0
  let melhor = s, mh = hh(s)
  while (aberta.length) {
    let bi = 0; for (let k = 1; k < aberta.length; k++) if (gs[aberta[k]] + hh(aberta[k]) < gs[aberta[bi]] + hh(aberta[bi])) bi = k
    const c = aberta.splice(bi, 1)[0]; if (fechado[c]) continue; fechado[c] = 1
    const h = hh(c); if (h < mh) { mh = h; melhor = c }
    if (c === g) break
    const ci = c % nx, cj = Math.floor(c / nx)
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue
      const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= nx || j >= nz) continue
      const n = j * nx + i; if (fechado[n] || !livre(n)) continue
      if (di && dj && (!livre(cj * nx + i) || !livre(j * nx + ci))) continue          // nao corta quina de obstaculo
      const d = gs[c] + PASSO * (di && dj ? Math.SQRT2 : 1); if (d < gs[n]) { gs[n] = d; de[n] = c; aberta.push(n) } }
  }
  const fim = g >= 0 && fechado[g] ? g : melhor, cel: Pt[] = []; for (let c = fim; c >= 0; c = de[c]) cel.unshift(pos(c))
  const out: Pt[] = [cel[0]]; let k = 0
  while (k < cel.length - 1) { let m = cel.length - 1; while (m > k + 1 && !visada(cel[k], cel[m], y)) m--; out.push(cel[m]); k = m }
  return out
}
/** Ronda inteira, ja contornando os obstaculos. */
export function rota(r: { y: number; pts: Pt[] }): Pt[] {
  let out: Pt[] = []
  for (let i = 0; i < r.pts.length - 1; i++) { const de = out.length ? out[out.length - 1] : r.pts[i], c = caminho(de, r.pts[i + 1], r.y); out = out.length ? out.concat(c.slice(1)) : c }
  return out.length > 1 ? out : [out[0] ?? r.pts[0], out[0] ?? r.pts[0]]
}

/** Posicao ao longo da ronda no instante t: vai ate o fim, para, volta e para. */
function onde(pts: Pt[], t: number): Pt {
  let L = 0; const seg = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); L += d; return d })
  if (L < 0.01) return pts[0]
  const T = L / V + PARA, u = t % (2 * T), ida = u < T, v = Math.min(L, (ida ? u : u - T) * V), d0 = ida ? v : L - v
  let d = d0
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, d / seg[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k] } d -= seg[i] }
  return pts[0]
}

export function Walkers() {
  const ops = useMemo(() => RONDAS.map((_, i) => { const o = new THREE.Group(); operarioMonta(o, i % 2 === 1); operarioCompacta(o); return o }), [])   // homens e mulheres alternados
  const rotas = useMemo(() => { const rs = RONDAS.map(rota); (window as unknown as { __rondas?: unknown }).__rondas = { rotas: rs, y: RONDAS.map(r => r.y), cabe, orig: RONDAS.map(r => r.pts) }; return rs }, [])
  const parado = useRef(new URLSearchParams(location.search).get('npc') === 'parado')
  const rel = useRef(RONDAS.map(r => r.t0)), ant = useRef(-1)      // relogio de cada tripulante: para quando o executante esta na frente
  useFrame(() => {
    const dt = ant.current < 0 ? 0 : Math.min(0.2, Math.max(0, M.time - ant.current)); ant.current = M.time
    ops.forEach((o, i) => { o.visible = AB.al < 0; if (!o.visible) return   // com alarme soando, ninguem faz ronda: todos estao no ponto de encontro
      const r = RONDAS[i], t = rel.current[i] + dt, [x, z] = onde(rotas[i], parado.current ? 0 : t)
      const perto = Math.abs(M.py - r.y) < 1.2 && Math.hypot(M.px - x, M.pz - z) < 0.85, [ax, az] = onde(rotas[i], parado.current ? 0 : rel.current[i])
      const chega = Math.hypot(M.px - x, M.pz - z) < Math.hypot(M.px - ax, M.pz - az) - 1e-4             // o passo aproxima do executante?
      if (!(perto && chega)) rel.current[i] = t
      const [px, pz] = onde(rotas[i], parado.current ? 0 : rel.current[i])
      o.position.set(px, r.y, -pz)                                 // a cena e espelhada em z; os bonecos ficam fora do espelho
      operarioPose(o, 0) })
  })
  return <>{ops.map((o, i) => <primitive key={i} object={o} />)}</>
}
