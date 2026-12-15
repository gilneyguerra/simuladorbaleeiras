import { useMemo } from 'react'
import * as THREE from 'three'
import { Box, Cyl } from './util'
import { BEAM, XFB } from '../sim/nav'
import { modelo, modeloDoNavio } from './modelos'
import { WATER_Y } from '../sim/dims'

// Navio a re do Pipe Deck e barco "Zodiac Star", para os cortes de camera externos.
// O navio vem do modelo 3D feito pelos desenhos de construcao (HY-04, casco) e pelos Plot Plans do topside (projeto 7088):
// tools/cad/navio_laguna_star.py e navio_topside.py; cotas e fontes em docs/NAVIO-HY04.md. Entrou no lugar dos blocos
// ilustrativos tirados do Laguna Twin (casco em caixa, torre de quatro pernas, casaria de maquinas a re, que nao existe).
//
// ENCAIXE (12/12/2026). O modelo esta em metros a partir da PP de re e da linha de base. Aqui: x do simulador = x do navio
// - NAVIO_X0; y = elevacao - 29,7 (Deck C); a linha de centro fica em z = -BEAM / 2 e boreste do modelo vai para z negativo.
// NAVIO_X0 = 196,6 amarra o modelo ao Pipe Deck do simulador, que vai da caverna 81 a 95 (124,8 a 169,6 m) e tem os guindastes
// 1 e 2 a 127,1 m: as duas cotas batem com os Plot Plans. Com isso a torre, o piso de perfuracao, os modulos, os risers e os
// guindastes de re ficam na distancia certa do Pipe Deck.
// O QUE CONTINUA DO SIMULADOR: tudo o que tem piso onde o executante anda e todos os pontos de manobra (Pipe Deck, guindastes
// 1 e 2, casario, estacoes das baleeiras, balsas, bote de resgate, castelo de proa, helideck). Nada disso mudou de lugar. As
// pecas do modelo que repetem essa zona ficam escondidas (lista FORA) e o casco do modelo e cortado em x = CORTE: dali para
// vante vale o casco em caixa do simulador, de costado reto, no qual se apoiam as estacoes, a escada quebra-peito e o ferro.
// PENDENTE: o trecho do simulador entre o Pipe Deck e a proa esta cerca de 7 m mais comprido que o do navio (ver
// docs/NAVIO-HY04.md, "Encaixe no simulador"). Encurta-lo muda escadas, passarelas e estacoes: fica para depois da conferencia.
const CL = -BEAM / 2
export const NAVIO_X0 = 196.6, NAVIO_Y0 = 29.7, CORTE = -80
const FORA = ['CASTELO_DE_PROA', 'ESTRUTURA_DE_APOIO_A_VANTE', 'GUINDASTES_DE_VANTE', 'PEDESTAIS_DE_VANTE', 'GUINDASTES_DE_RE', 'MODULO_DE_LAMA_E_SACARIA', 'CONVES_DE_TUBOS_EL_36000', 'TUBOS_E_REVESTIMENTOS',
  'PASSARELAS_PARA_O_CASARIO', 'CONVES_DO_BOTE_DE_RESGATE_PROVISORIO', 'CASARIO_COSTADO_ATE_O_DECK_C', 'CASARIO_CONVESES', 'CASARIO_ANTEPARAS', 'PASSADICO', 'MASTRO', 'HELIPONTO', 'ESCADAS_DA_FACE_DE_RE']
const CASCO = ['CASCO_OBRAS_VIVAS', 'CASCO_COSTADO', 'CONVES_PRINCIPAL', 'MOONPOOL_E_AREA_REBAIXADA']

/** Navio a re do casario: o modelo 3D ate o corte e, dai para vante, os blocos sob o Pipe Deck (que sao do simulador). */
export function ShipAft({ deckY }: { deckY: number }) {
  const navio = useMemo(() => {
    const g = modeloDoNavio(), plano = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), CORTE)]      // fica o que esta a re do corte
    for (const n of FORA) { const o = g.getObjectByName(n); if (!o) throw new Error(`Peca ${n} nao existe no navio`); o.visible = false }
    for (const n of CASCO) { const o = g.getObjectByName(n) as THREE.Mesh; if (!o) throw new Error(`Peca ${n} nao existe no navio`)
      const mt = o.material as THREE.MeshStandardMaterial; mt.clippingPlanes = plano; mt.clipShadows = true }
    g.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = false; m.receiveShadow = true } })
    return g }, [])
  // guindastes n. 4 (bombordo) e n. 3 (boreste): modelo CAD do NOV OC3932KCE no lugar do volume simples do navio. Posicoes dos Plot
  // Plans (40,4 e 78,0 m da PP de re; plataforma a 35,5 m; 18,9 m da linha de centro); o ponto de referencia fica 0,5 m acima da
  // plataforma. O n. 4 estiva para vante, sobre os risers, e o n. 3 para re. PROVISORIO: onde cada lanca apoia (sem descanso aqui).
  const g34 = useMemo(() => [0, 1].map(() => { const m = modelo('guindaste'); m.no('DESCANSO').visible = false; return m.raiz }), [])
  return (
    <group>
      <group position={[-NAVIO_X0, -NAVIO_Y0, CL]} scale={[1, 1, -1]}><primitive object={navio} /></group>
      <group position={[40.4 - NAVIO_X0, 36.0 - NAVIO_Y0, CL + 18.9]}><primitive object={g34[0]} /></group>
      <group position={[78.0 - NAVIO_X0, 36.0 - NAVIO_Y0, CL - 18.9]} rotation={[0, Math.PI, 0]}><primitive object={g34[1]} /></group>
      {/* obras vivas do trecho que continua em caixa (do corte ate a antepara de vante), ate a linha de base: calado de 12,0 m */}
      <Box s={[XFB - CORTE, WATER_Y + 0.5 + NAVIO_Y0, BEAM + 0.08]} p={[(XFB + CORTE) / 2, (WATER_Y + 0.5 - NAVIO_Y0) / 2, CL]} c="#8a2f24" rough={0.85} />
      {/* bloco do Pipe Deck, a re do casario (os tubos e as passarelas estao em Upper.tsx) */}
      <Box s={[35.9, 6.6 - 0.06 - deckY, 37.44]} p={[-53.85, (6.6 - 0.06 + deckY) / 2, CL]} c="#dfe3e6" rough={0.9} />
      {/* a vante, o bloco nao cobre o conves do bote de resgate (Deck A, bombordo, de z = -5,4 ao costado): ali ficam o bote, o turco e a
          passagem para tras da popa do bote, a ceu aberto sob o piso do Pipe Deck (correcao de Gilney, 10/12/2026) */}
      <Box s={[8.9, 6.6 - 0.06 - deckY, 28.0]} p={[-31.45, (6.6 - 0.06 + deckY) / 2, -19.4]} c="#dfe3e6" rough={0.9} />
      <Box s={[2.9, 6.6 - 0.06 - deckY, 3.12]} p={[-34.45, (6.6 - 0.06 + deckY) / 2, -3.84]} c="#dfe3e6" rough={0.9} />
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
