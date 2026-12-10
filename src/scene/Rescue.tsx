import { useMemo } from 'react'
import * as THREE from 'three'
import { Box, Cyl } from './util'

/** Bote de resgate rapido Stinger Jet. Fonte: Final Drawings p. 48 (NB5719) e p. 54 (NB5717); manual do bote p. 378-391.
 *  Com cota no desenho: 6 350 x 2 300 x 2 550 mm e gato a 2 060 mm acima da quilha.
 *  PROVISORIO (lido por escala, sem cota): secoes do casco, posicao do console, dos assentos e do arco de re. */
export const STG = { loa: 6.35, boa: 2.3, h: 2.55, hookY: 2.06, hookX: -0.57,   // gato a 3 745 mm da proa (NB5719)
  deckY: 0.62, sheer: 0.95 }

const HALF = STG.loa / 2, HW = STG.boa / 2 - 0.13
const sm = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
// u = -1 popa ... +1 proa
const fw = (u: number) => u > 0.05 ? Math.max(0.03, 1 - ((u - 0.05) / 0.95) ** 2.3) : 0.96 + 0.04 * sm((u + 1) / 0.5)
const keel = (u: number) => u > 0.45 ? 0.8 * ((u - 0.45) / 0.55) ** 2.2 : 0
const sheer = (u: number) => STG.sheer + 0.42 * sm((u - 0.1) / 0.9)

function hullGeo() {
  const N = 40, P: [number, number][] = [[0, 0.02], [0.3, 0.62], [0.55, 0.98], [1, 1]]   // [fracao da altura, fracao da meia-boca]
  const m = P.length, ring = 2 * m, pos: number[] = [], idx: number[] = []
  for (let i = 0; i <= N; i++) {
    const u = -1 + (2 * i) / N, k = keel(u), s = sheer(u), f = fw(u)
    for (let j = 0; j < ring; j++) { const q = j < m ? j : ring - 1 - j, sd = j < m ? 1 : -1; pos.push(u * HALF, k + P[q][0] * (s - k), sd * P[q][1] * HW * f) }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < ring; j++) {
    if (j === m - 1) continue   // aberto em cima
    const a = i * ring + j, b = i * ring + ((j + 1) % ring), d = (i + 1) * ring + j, e = (i + 1) * ring + ((j + 1) % ring)
    idx.push(a, d, b, b, d, e)
  }
  const c = pos.length / 3; pos.push(-HALF, 0.5, 0)   // espelho de popa
  for (let j = 0; j < ring; j++) if (j !== m - 1) idx.push(c, j, (j + 1) % ring)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

/** Chapa horizontal com o contorno do casco entre u0 e u1 (conves e cobertura de proa). */
function plateGeo(u0: number, u1: number, y: (u: number) => number, inset: number) {
  const N = 24, pos: number[] = [], idx: number[] = []
  for (let i = 0; i <= N; i++) { const u = u0 + ((u1 - u0) * i) / N, w = Math.max(0.01, HW * fw(u) - inset); pos.push(u * HALF, y(u), w, u * HALF, y(u), -w) }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

function collarGeo() {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 30; i++) { const u = -1 + (2 * i) / 30; pts.push(new THREE.Vector3(u * HALF + (u > 0.95 ? 0.06 : 0), sheer(u) - 0.1, HW * fw(u) + 0.1)) }
  for (let i = 30; i >= 0; i--) { const u = -1 + (2 * i) / 30; pts.push(new THREE.Vector3(u * HALF + (u > 0.95 ? 0.06 : 0), sheer(u) - 0.1, -(HW * fw(u) + 0.1))) }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2), 120, 0.17, 10, false)
}

const OR = '#ef4a17', AL = '#c5c9cd', DK = '#22262a'

export function Stinger() {
  const hull = useMemo(hullGeo, [])
  const deck = useMemo(() => plateGeo(-1, 0.55, () => STG.deckY, 0.05), [])
  const bow = useMemo(() => plateGeo(0.42, 1, u => sheer(u) + 0.02 + 0.16 * Math.sin(Math.PI * sm((u - 0.42) / 0.58)), 0), [])
  const collar = useMemo(collarGeo, [])
  const D = STG.deckY, CX = -0.95   // console
  return (
    <group>
      <mesh geometry={hull} castShadow><meshStandardMaterial color={OR} roughness={0.4} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={deck}><meshStandardMaterial color="#e2521c" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={bow}><meshStandardMaterial color={OR} roughness={0.45} side={THREE.DoubleSide} /></mesh>
      {/* defensa de espuma com capa de PVC, em toda a volta */}
      <mesh geometry={collar}><meshStandardMaterial color="#17191b" roughness={0.9} /></mesh>
      {/* antepara da cobertura de proa, corrimao e gato de boca / reboque com liberacao remota (manual p. 387) */}
      <Box s={[0.04, 0.5, 1.5]} p={[0.42 * HALF, D + 0.3, 0]} c={OR} />
      <Cyl r={0.016} h={0.62} p={[2.0, sheer(0.63) + 0.42, 0]} rot={[Math.PI / 2, 0, 0]} c={AL} seg={6} />
      {[-0.3, 0.3].map(z => <Cyl key={z} r={0.016} h={0.26} p={[2.0, sheer(0.63) + 0.3, z]} c={AL} seg={6} />)}
      <Box s={[0.14, 0.1, 0.08]} p={[HALF - 0.32, sheer(0.9) + 0.14, 0]} c={AL} metal={0.6} rough={0.4} />

      {/* console de governo no eixo do bote (manual p. 378, 381): volante, manete, painel, agulha, liberador do gato */}
      <Box s={[0.6, 0.95, 0.78]} p={[CX, D + 0.475, 0]} c={OR} rough={0.45} />
      <Box s={[0.5, 0.06, 0.82]} p={[CX - 0.02, D + 0.98, 0]} c={DK} />
      <mesh position={[CX + 0.22, D + 1.2, 0]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.02, 0.42, 0.74]} /><meshStandardMaterial color="#9fc4d6" transparent opacity={0.3} roughness={0.05} /></mesh>
      <Cyl r={0.018} h={0.2} p={[CX - 0.24, D + 0.8, 0]} rot={[0, 0, 1.07]} c={DK} seg={6} />
      <Box s={[0.22, 0.02, 0.3]} p={[CX - 0.1, D + 1.02, -0.2]} c="#3a4047" />
      <Cyl r={0.05} h={0.05} p={[CX + 0.02, D + 1.04, 0.1]} c="#e9e9e2" seg={12} />
      {/* liberador do gato: punho vermelho no console (manual p. 381, 384) */}
      <Box s={[0.05, 0.16, 0.05]} p={[CX - 0.31, D + 0.55, -0.3]} c="#c41e1e" />
      {/* holofote */}
      <Cyl r={0.06} h={0.1} p={[CX + 0.1, D + 1.12, -0.32]} rot={[0, 0, Math.PI / 2]} c={DK} seg={10} />
      {/* dois assentos atras do console (manual p. 378) */}
      {[-0.28, 0.28].map(z => (
        <group key={z} position={[CX - 0.85, D, z]}>
          <Box s={[0.42, 0.52, 0.4]} p={[0, 0.26, 0]} c={OR} rough={0.5} />
          <Box s={[0.42, 0.07, 0.4]} p={[0, 0.55, 0]} c={DK} />
          <Box s={[0.07, 0.42, 0.4]} p={[-0.2, 0.8, 0]} r={[0, 0, 0.12]} c={DK} />
        </group>
      ))}
      {/* tampa do motor a re (Bukh/Steyr 236 HP com hidrojato, manual p. 379) e bocal do hidrojato no espelho */}
      <Box s={[1.15, 0.22, 1.0]} p={[-HALF + 0.85, D + 0.11, 0]} c={OR} /><Box s={[0.42, 0.03, 0.3]} p={[0.1, D + 0.02, 0]} c="#c9ccd0" /><Box s={[0.34, 0.035, 0.22]} p={[0.1, D + 0.03, 0]} c="#1b1d20" />
      {/* fitas refletivas por dentro da borda e corrimaos de inox do console (fotos de bordo, 10/12/2026) */}
      {[-1, 1].flatMap(sd => [-1.9, -0.9, 0.1, 1.1].map(x => <Box key={`${sd}${x}`} s={[0.32, 0.07, 0.012]} p={[x, STG.sheer - 0.12, sd * (HW * fw(x / HALF) - 0.03)]} c="#f4f6f7" />))}
      {[-0.42, 0.42].map(z => <Cyl key={z} r={0.014} h={0.5} p={[CX + 0.32, D + 0.6, z * 0.8]} c={AL} seg={6} />)}
      <Cyl r={0.17} h={0.34} p={[-HALF - 0.12, 0.3, 0]} rot={[0, 0, Math.PI / 2]} c="#8b8f93" seg={14} />
      <Box s={[0.1, 0.3, 0.36]} p={[-HALF - 0.3, 0.33, 0]} c="#6a7077" />
      {/* arco de re em tubo de aluminio, com o saco de autoadricamento, garrafa de CO2, luzes e refletor radar (manual p. 379, 391, 405) */}
      {[-1, 1].map(s => (
        <group key={s}>
          <Cyl r={0.03} h={1.72} p={[-HALF + 0.62, D + 0.82, s * 0.78]} rot={[0, 0, 0.2]} c={AL} seg={8} />
          <Cyl r={0.03} h={1.66} p={[-HALF + 1.02, D + 0.8, s * 0.78]} rot={[0, 0, -0.1]} c={AL} seg={8} />
          <Cyl r={0.022} h={0.5} p={[-HALF + 0.75, D + 0.9, s * 0.78]} rot={[0, 0, Math.PI / 2]} c={AL} seg={6} />
        </group>
      ))}
      <Box s={[0.62, 0.05, 1.66]} p={[-HALF + 0.68, STG.h - 0.3, 0]} c={AL} metal={0.3} />
      <mesh position={[-HALF + 0.68, STG.h - 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.14, 1.2, 6, 12]} /><meshStandardMaterial color="#f08a1c" roughness={0.7} /></mesh>
      <Cyl r={0.06} h={0.5} p={[-HALF + 0.95, D + 1.15, 0.6]} c="#30363c" seg={10} />
      <Cyl r={0.035} h={0.1} p={[-HALF + 0.68, STG.h + 0.03, 0]} c="#e9e9e2" seg={8} />
      <Box s={[0.05, 0.08, 0.05]} p={[-HALF + 0.68, STG.h - 0.34, 0.86]} c="#c41e1e" /><Box s={[0.05, 0.08, 0.05]} p={[-HALF + 0.68, STG.h - 0.34, -0.86]} c="#1f9d4d" />
      <mesh position={[-HALF + 0.4, STG.h - 0.02, -0.5]} rotation={[0.6, 0.6, 0]}><octahedronGeometry args={[0.12]} /><meshStandardMaterial color={AL} metalness={0.5} roughness={0.4} /></mesh>
      {/* remos guardados no costado interno (manual p. 390) */}
      <Cyl r={0.018} h={1.9} p={[0.6, D + 0.28, HW * 0.82]} rot={[0, 0, Math.PI / 2]} c="#d8b27a" seg={6} />
      {/* arranjo de icamento: pe de galinha em tubo e gato unico CAR-F35, a 2 060 mm da quilha (p. 48; manual p. 406) */}
      {[[-0.5, -0.45], [-0.5, 0.45], [0.5, -0.45], [0.5, 0.45]].map(([dx, dz]) => {
        const a = new THREE.Vector3(STG.hookX + dx, D, dz), b = new THREE.Vector3(STG.hookX, STG.hookY - 0.12, 0), d = b.clone().sub(a), len = d.length()
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), e = new THREE.Euler().setFromQuaternion(q)
        return <Cyl key={`${dx}${dz}`} r={0.022} h={len} p={[(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]} rot={[e.x, e.y, e.z]} c={AL} seg={6} />
      })}
      <Box s={[0.12, 0.2, 0.06]} p={[STG.hookX, STG.hookY - 0.06, 0]} c="#aeb3b8" metal={0.6} rough={0.35} />
      <mesh position={[STG.hookX, STG.hookY + 0.1, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.07, 0.018, 8, 16]} /><meshStandardMaterial color="#c9ccd0" metalness={0.6} roughness={0.35} /></mesh>
    </group>
  )
}
