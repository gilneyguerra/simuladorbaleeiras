import { useMemo } from 'react'
import * as THREE from 'three'
import { Box, Cyl } from './util'
import { BEAM, DECK_A, XFB } from '../sim/nav'
import { WATER_Y } from '../sim/dims'

// Formas de conjunto do navio a re do casario e do barco "Zodiac Star", para os cortes de camera externos.
// FONTE: modelo 3D do Laguna Twin (app/index.html de Gilney, lido em 08/12/2026): blocos do "topside" do navio
// (modulo de lama, subestrutura e drill floor, torre, conves de risers, casario de maquinas de re) e o barco de apoio
// "Zodiac Star" de 80 x 16 m (funcao pvMonta). Conversao: x daqui = x do Twin - 190; altura daqui = altura do Twin - 26,8.
// ILUSTRATIVO: so volumes, sem os detalhes do Twin; guindastes em posicao aproximada.
const CL = -BEAM / 2, GREY = '#c9cbc9', RED = '#8a2f24', WHITE = '#f2f4f5', STEEL = '#8f979d', YEL = '#e9b700'
const tx = (x: number) => x - 190, ty = (z: number) => z - 26.8

/** Navio a re do casario: prolongamento do casco ate a popa e os blocos principais do conves. */
export function ShipAft({ deckY }: { deckY: number }) {
  const bx = (x0: number, x1: number, hw: number, z0: number, z1: number, c: string, zc = 0) => <Box s={[x1 - x0, z1 - z0, hw * 2]} p={[tx((x0 + x1) / 2), ty((z0 + z1) / 2), CL + zc]} c={c} rough={0.9} />
  const X0 = -190, X1 = -80, K = -24
  // torre de perfuracao: quatro pernas afiladas, travessas e bloco de coroamento
  const legs = useMemo(() => { const out: { p: [number, number, number]; q: THREE.Quaternion; L: number }[] = [], y0 = ty(37.5), y1 = ty(116), cx = tx(102)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const a = new THREE.Vector3(cx + sx * 7, y0, CL + sz * 7), b = new THREE.Vector3(cx + sx * 2.6, y1, CL + sz * 2.6), d = b.clone().sub(a), L = d.length()
      out.push({ p: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), L }) }
    return out }, [])
  return (
    <group>
      {/* casco de -80 ate a popa: costado cinza e obras vivas vermelhas; obras vivas tambem sob o trecho que ja existia */}
      <Box s={[X1 - X0, deckY - (WATER_Y + 0.5), BEAM]} p={[(X0 + X1) / 2, (deckY + WATER_Y + 0.5) / 2, CL]} c={GREY} rough={0.9} />
      <Box s={[XFB - X0, WATER_Y + 0.5 - K, BEAM + 0.08]} p={[(XFB + X0) / 2, (WATER_Y + 0.5 + K) / 2, CL]} c={RED} rough={0.85} />
      {/* modulo de lama e bombas, logo a re do casario */}
      <Box s={[37, ty(36) - deckY, 30]} p={[-41.5, (ty(36) + deckY) / 2, CL]} c="#dfe3e6" rough={0.9} />
      {/* subestrutura, drill floor e cabine do sondador */}
      {[86, 118].map(x => [-13, 13].map(z => <Box key={`${x}${z}`} s={[0.9, ty(36.5) - deckY, 0.9]} p={[tx(x), (ty(36.5) + deckY) / 2, CL + z]} c={STEEL} />))}
      {bx(86, 118, 14, 36.5, 37.5, '#6b737a')}
      {bx(98.5, 105.5, 2.75, 37.5, 41.5, WHITE, 10.75)}
      {legs.map((l, k) => <mesh key={k} position={l.p} quaternion={l.q}><boxGeometry args={[0.7, l.L, 0.7]} /><meshStandardMaterial color="#d7dadd" roughness={0.8} /></mesh>)}
      {[48, 60, 72, 84, 96, 108].map(z => { const k = (z - 37.5) / (116 - 37.5), h = 7 - 4.4 * k; return <group key={z}>
        {[-1, 1].map(s => <Box key={`a${s}`} s={[h * 2, 0.35, 0.35]} p={[tx(102), ty(z), CL + s * h]} c="#d7dadd" />)}
        {[-1, 1].map(s => <Box key={`b${s}`} s={[0.35, 0.35, h * 2]} p={[tx(102) + s * h, ty(z), CL]} c="#d7dadd" />)}</group> })}
      {bx(98, 106, 3.2, 116, 120, '#c8321e')}
      {/* conves de risers com as juntas estivadas */}
      {bx(42.5, 75, 17, 22.6, 23.4, '#6b737a')}
      {[-11, -4, 4, 11].map(z => <Box key={z} s={[28, 2.6, 5]} p={[tx(58.5), ty(24.8), CL + z]} c="#e8e3d2" rough={0.9} />)}
      {/* casario de maquinas de re e chamines */}
      {bx(18, 42, 17, 19, 26, '#dfe3e6')}
      {bx(30, 42, 10, 26, 39, '#dfe3e6')}
      {[-5, 5].map(z => <Cyl key={z} r={1.3} h={5} p={[tx(33), ty(41.5), CL + z]} c="#2a3038" seg={14} />)}
      {/* guindastes de conves (posicao aproximada): pedestal, casa e lanca */}
      {[[150, 1], [150, -1], [80, 1], [80, -1]].map(([x, s]) => <group key={`${x}${s}`} position={[tx(x), deckY, CL + s * 18.5]}>
        <Cyl r={2} h={ty(42) - deckY} p={[0, (ty(42) - deckY) / 2, 0]} c={WHITE} seg={16} />
        <Box s={[5, 4, 4.4]} p={[0, ty(42) - deckY + 2, 0]} c={YEL} />
        <Box s={[38, 1.4, 1.4]} p={[-17, ty(42) - deckY + 9, 0]} r={[0, 0, -0.32]} c={YEL} />
      </group>)}
      {/* passadico sobre o casario e helideck em balanco sobre a proa */}
      {bx(181, 198.6, 19, 36.8, 41.2, '#e9edf0')}
      {bx(198.55, 198.8, 18, 38.2, 40.2, '#18304a')}
      <mesh position={[tx(208), ty(42.7), CL]} rotation={[0, Math.PI / 8, 0]}><cylinderGeometry args={[14, 14, 0.7, 8]} /><meshStandardMaterial color="#2f8f57" roughness={0.9} /></mesh>
      <mesh position={[tx(208), ty(43.1), CL]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[7.5, 8.6, 40]} /><meshBasicMaterial color="#f2d21b" side={THREE.DoubleSide} /></mesh>
      {[-10, 10].map(z => <Box key={z} s={[14, 0.5, 0.5]} p={[tx(204.5), ty(39.6), CL + z]} r={[0, 0, 0.42]} c={WHITE} />)}
    </group>
  )
}

const forma = (pts: number[][]) => { const s = new THREE.Shape(); pts.forEach(([x, z], i) => (i ? s.lineTo(x, z) : s.moveTo(x, z))); for (let i = pts.length - 2; i >= 0; i--) s.lineTo(pts[i][0], -pts[i][1]); return s }
const ext = (pts: number[][], y0: number, y1: number) => { const g = new THREE.ExtrudeGeometry(forma(pts), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g }
/** Altura do conves de carga do barco acima da agua (calado 5,8 m, pontal 7,5 m). */
export const ZOD = { T: 5.8, D: 7.5, deck: 1.7, x0: 40.5 }
/** Barco "Zodiac Star" do Laguna Twin (80 x 16 m), aqui como o barco que recebe a retinida e o cabo de reboque: origem
 *  na popa, na linha d'agua; o eixo x aponta para a proa dele. No lugar do painel de popa, um rolo de popa; a re do
 *  casario, o guincho de reboque (acrescimos para a manobra de reboque). */
export function ZodiacStar() {
  const AM = '#f2c200', VM = '#8e2f26', BR = '#f4f6f7', D = ZOD.D, T = ZOD.T
  const g = useMemo(() => { const casco = [[-40, 6.6], [-39.4, 8], [18, 8], [27, 7.5], [33, 6], [37, 3.8], [39.4, 1.6], [40, 0]], fundo = [[-37, 5.2], [-34, 7.4], [16, 7.4], [26, 6.6], [32, 4.6], [35.5, 2.4], [37, 0]]
    return { fundo: ext(fundo, 0, 1.6), viva: ext(casco, 1.6, T - 0.1), costado: ext(casco, T - 0.1, D), castelo: ext([[7, 8], [18, 8], [27, 7.5], [33, 6], [37, 3.8], [39.4, 1.6], [40, 0]], D, 13.4) } }, [D, T])
  const nome = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d')!; x.font = '700 62px Arial, system-ui'; x.fillStyle = '#16191c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ZODIAC STAR', 256, 50)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }, [])
  const M = (k: string, geo: THREE.BufferGeometry, c: string) => <mesh key={k} geometry={geo}><meshStandardMaterial color={c} roughness={0.8} /></mesh>
  return (
    <group position={[ZOD.x0, -T, 0]}>
      {M('f', g.fundo, VM)}{M('v', g.viva, VM)}{M('c', g.costado, AM)}{M('k', g.castelo, AM)}
      {/* conves de carga em madeira e cargo rail */}
      <Box s={[46.6, 0.12, 13.6]} p={[-15.9, D + 0.06, 0]} c="#b8915a" rough={0.95} />
      {Array.from({ length: 15 }, (_, i) => <Box key={i} s={[0.06, 0.02, 13.6]} p={[-38 + i * 3.1, D + 0.14, 0]} c="#7a5a32" />)}
      {[-1, 1].map(s => <group key={s}>
        <Box s={[46, 2.9, 0.5]} p={[-16, D + 1.45, s * 7.5]} c={AM} /><Box s={[46, 0.5, 1.1]} p={[-16, D + 3.1, s * 7.2]} c={AM} />
        {[-30, -22, -14, -6].map(x => <Box key={x} s={[1.2, 1.5, 0.1]} p={[x, D + 1.6, s * 7.76]} c="#1d2227" />)}
        {[-34, -31, -9, -6, 13, 16].map(x => <Box key={x} s={[0.55, 5.2, 0.35]} p={[x, 5.9, s * 8.12]} c="#16191c" />)}
        <mesh position={[-24, 6.75, s * 8.03]} rotation={[0, s < 0 ? Math.PI : 0, 0]} scale={[-1, 1, 1]}><planeGeometry args={[9.6, 1.8]} /><meshBasicMaterial map={nome} transparent side={THREE.DoubleSide} /></mesh>
        <mesh position={[27.5, 10.6, s * 7.42]} rotation={[0, s < 0 ? Math.PI : 0, 0]} scale={[-1, 1, 1]}><planeGeometry args={[9.6, 1.8]} /><meshBasicMaterial map={nome} transparent side={THREE.DoubleSide} /></mesh>
        {[6, 10].map(x => <Cyl key={x} r={0.45} h={1.6} p={[x, D + 6.8, s * 6.9]} rot={[0, 0, Math.PI / 2]} c={BR} seg={12} />)}
        {[11, 15, 19, 23].map(x => <Box key={`j${x}`} s={[2.2, 1.2, 0.1]} p={[x, 15.2, s * 7.52]} c="#1f2d3a" />)}
        {[12, 16, 20].map(x => <Box key={`w${x}`} s={[2, 1.1, 0.1]} p={[x, 17.9, s * 7.02]} c="#1f2d3a" />)}
        {/* propulsor azimutal com tubulao */}
        <mesh position={[-33, 0.6, s * 3.6]}><cylinderGeometry args={[0.7, 1.3, 1.6, 14]} /><meshStandardMaterial color={VM} /></mesh>
        <mesh position={[-33.6, -1.2, s * 3.6]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[1.45, 0.22, 10, 22]} /><meshStandardMaterial color={VM} /></mesh>
      </group>)}
      {/* rolo de popa e guincho de reboque (acrescimos para a manobra) */}
      <Cyl r={0.6} h={13.4} p={[-39.3, D + 0.1, 0]} rot={[Math.PI / 2, 0, 0]} c="#8b8f93" seg={16} />
      <Cyl r={1.5} h={5} p={[2.5, D + 1.7, 0]} rot={[Math.PI / 2, 0, 0]} c="#2a3038" seg={18} />
      {[-2.9, 2.9].map(z => <Box key={z} s={[3.4, 3.6, 0.5]} p={[2.5, D + 1.8, z]} c="#3b4a5e" />)}
      {/* casario e passadico a vante, com faixa de janelas */}
      <Box s={[19, 2.9, 15]} p={[17.5, 14.85, 0]} c={AM} /><Box s={[17, 2.9, 14]} p={[17.5, 17.75, 0]} c={AM} />
      <Box s={[16, 3.0, 17.4]} p={[17.5, 20.7, 0]} c={AM} /><Box s={[16.2, 1.5, 17.6]} p={[17.5, 20.9, 0]} c="#1f2d3a" /><Box s={[16.6, 0.3, 18]} p={[17.5, 22.35, 0]} c={AM} />
      <Box s={[8, 2.2, 8]} p={[16, 23.6, 0]} c={AM} /><Box s={[17, 0.12, 18.6]} p={[17.5, 19.2, 0]} c="#6b737a" />
      {/* mastro, radares, domos e descargas */}
      <Box s={[1.1, 9, 1.4]} p={[17, 29.2, 0]} c="#30363c" />
      {[26.6, 29.4, 32.2].map((y, i) => <Box key={y} s={[3.2 - i * 0.3, 0.14, 4.4 - i * 0.5]} p={[17.4, y, 0]} c="#30363c" />)}
      <Box s={[0.35, 0.3, 3.4]} p={[18.4, 27.5, 0]} c={BR} /><Box s={[0.35, 0.3, 2.6]} p={[18.4, 30.3, 0]} c={BR} />
      {[[12.5, -4.5], [20, 5]].map(([x, z]) => <mesh key={x} position={[x, 27.5, z]}><sphereGeometry args={[0.95, 14, 10]} /><meshStandardMaterial color={BR} /></mesh>)}
      {[-0.7, 0.7].map(z => <Cyl key={z} r={0.3} h={3.2} p={[11.6, 25.6, z]} rot={[0, 0, 0.7]} c="#5a2f25" seg={10} />)}
      <Box s={[14, 2.6, 0.5]} p={[-22, -0.9, 0]} c={VM} />
    </group>
  )
}
