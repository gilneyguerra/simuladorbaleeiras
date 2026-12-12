import { BEAM } from '../sim/nav'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT, BP } from '../sim/dims'
import { S, M, pose, R } from '../sim/state'
import { Crew } from './Crew'
import { modelo } from './modelos'

// A baleeira (casco, capota, torre, gatos, escotilhas, interior e todos os acessorios) vem do modelo 3D
// src/modelos/baleeira-kiss1000.glb, feito em CAD por tools/cad/baleeira_kiss1000.py a partir do Final Drawings (p. 5, 6, 8).
// Aqui ficam so o movimento das pecas moveis, a pintura do costado (texto), os tripulantes e a luz interna.
export const TOWER = BP.tower
const HR0 = 0.33   // inclinacao do costado da capota na escotilha (a mesma do modelo CAD)

function label(lines: string[], flip = true, w = 2048, h = 256) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h
  const x = cv.getContext('2d')!
  x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.textBaseline = 'middle'
  lines.forEach((l, i) => {
    // reduz a fonte ate a linha caber na largura
    let px = i === 0 ? 112 : 84
    do { x.font = `bold ${px}px Arial, Helvetica, sans-serif`; px -= 2 } while (x.measureText(l).width > w - 24 && px > 20)
    x.fillText(l, 12, (h / lines.length) * (i + 0.5))
  })
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 8
  // a cena e espelhada em z (bombordo): o texto e invertido aqui para aparecer legivel
  t.wrapS = THREE.RepeatWrapping; t.repeat.x = flip ? -1 : 1
  return t
}


export function Lifeboat({ fixed }: { fixed?: { name: string; sb?: boolean; pos: () => [number, number, number, number, number, number]; k0: number; z0: number; hatch: () => number; bow: () => number; luz: () => boolean; pull: () => number; hooks: () => number; agua: () => boolean; cinta: () => boolean; so?: 'livre' } } = {}) {
  const mdl = useMemo(() => {
    const m = modelo('baleeira')
    return { raiz: m.raiz, hatch: m.no('ESCOTILHA_LATERAL'), tvF: m.no('TRAVA_DE_TORCAO_VANTE'), tvA: m.no('TRAVA_DE_TORCAO_RE'), cinta: m.no('CINTA_DE_SEGURANCA'), pend: m.no('ESLINGA_DE_MANUTENCAO'),
      handle: m.no('PUNHO_CABO_REMOTO'), rel: m.no('ALAVANCA_DE_LIBERACAO'), ling: m.no('LINGUETA_HIDROSTATICA'),
      hookF: m.no('GATO_VANTE_LINGUA'), hookA: m.no('GATO_RE_LINGUA'), prop: m.no('HELICE'),
      domo: m.no('TETO_E_TORREdomo_de_acrilico'), bowH: [m.no('TETO_E_TORREescotilha_de_vante'), m.no('TETO_E_TORREpunho_escotilha_de_vante')] }
  }, [])
  // domo do timoneiro: todo de acrilico, transparente nos 360 graus (Gilney, 11/12/2026)
  useMemo(() => { const ac = new THREE.MeshStandardMaterial({ color: '#cfeaf5', transparent: true, opacity: 0.2, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false })
    mdl.domo.traverse(o => { const k = o as THREE.Mesh; if (k.isMesh) { k.material = ac; k.castShadow = false; k.renderOrder = 5 } }) }, [mdl])
  const luz = useRef<THREE.PointLight>(null!)
  const tex1 = useMemo(() => label([fixed?.name ?? 'NO.2  LAGUNA STAR', '90 PERSONS   LOA 10.790   BOA 2.910   HOA 2.920'], !fixed?.sb), [fixed?.name, fixed?.sb])

  // nos do GLB: eixos do CAD (X = x, Y = -z, Z = y do simulador), em mm; HANDLE0 = altura do punho no modelo
  const HANDLE0 = mdl.handle.position.z
  // portas de re (as duas com a cruz): abrem para fora quando o executante chega perto da popa; por elas se alcanca o gato de re
  const pr = useMemo(() => ({ bb: mdl.raiz.getObjectByName('PORTA_DE_RE_BB')!, be: mdl.raiz.getObjectByName('PORTA_DE_RE_BE')!, k: 0 }), [mdl])
  const portas = (bx: number, bz: number) => { const perto = Math.hypot(M.px - (bx - 5.1), M.pz - bz) < 3.2; pr.k += ((perto ? 1 : 0) - pr.k) * 0.06; pr.bb.rotation.z = pr.k * 1.5; pr.be.rotation.z = -pr.k * 1.5 }
  // gatos KH6.5 (tools/cad/gato_kh65.py): k = 1 fechados. A trava de torcao gira 110 graus, o gato roda no eixo e larga o
  // anelao, e a alavanca de liberacao desce toda. Os nos estao nos eixos do CAD: Y transversal, X ao longo do barco.
  const gk = useRef(1)
  const gatos = (alvo: number) => { gk.current += (alvo - gk.current) * 0.12; const a = 1 - gk.current
    mdl.tvF.rotation.x = a * 1.92; mdl.tvA.rotation.x = a * 1.92; mdl.rel.rotation.x = a * 1.0
    mdl.hookF.rotation.y = a * 1.7; mdl.hookA.rotation.y = -a * 1.7 }
  useFrame(() => {
    const r = mdl.raiz
    if (fixed) {   // baleeira estivada, sem manobra: tudo na condicao de repouso
      r.visible = !fixed.so || R.step?.kind === 'free'
      const f = fixed.pos(); r.position.set(f[0], f[1], f[2]); r.rotation.order = 'YZX'; r.rotation.set(f[3], -f[4], f[5]); if (fixed.luz()) { pr.k += (0 - pr.k) * 0.2; pr.bb.rotation.z = pr.k * 1.5; pr.be.rotation.z = -pr.k * 1.5 } else portas(f[0], fixed.sb ? -BEAM - f[2] : f[2])      // com gente dentro, as portas de re ficam fechadas
      mdl.hatch.rotation.x = HR0 + fixed.hatch() * 1.75; mdl.ling.visible = fixed.agua(); mdl.cinta.visible = fixed.cinta()
      mdl.bowH.forEach(o => { o.visible = fixed.bow() < 0.5 }); if (luz.current) luz.current.intensity = fixed.luz() ? 3.4 : 0
      gatos(fixed.hooks())
      mdl.handle.position.z = HANDLE0 - fixed.pull() * 200; mdl.pend.visible = false
      return
    }
    r.visible = R.step?.kind !== 'free'      // no andar livre a n. 2 e desenhada como as outras tres (Station.tsx)
    const p = pose()
    r.position.set(p.x, p.keelY, p.z)
    r.rotation.x = p.roll
    mdl.hatch.rotation.x = HR0 + S.hatch * 1.75
    mdl.pend.visible = S.pend > 0.5
    mdl.handle.position.z = HANDLE0 - M.pullK * 200
    gatos(S.hooks); mdl.cinta.visible = S.hooks > 0.5
    mdl.ling.visible = S.lingueta > 0.5
    if (M.engine) mdl.prop.rotation.x += 0.5
    portas(p.x, p.z)
  })

  return (
    <primitive object={mdl.raiz}>
      {/* marcacao do costado, nos dois bordos, a re da escotilha lateral */}
      {[-1, 1].map(s => (
        <mesh key={s} position={[-2.75, 1.55, s * 1.3]} rotation={[s * -0.27, s > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[3.6, 0.45]} />
          <meshBasicMaterial map={tex1} transparent polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      ))}
      {/* tripulantes com EPI e cintos de seguranca */}
      {!fixed && <Crew />}
      {!fixed && <pointLight position={[0.3, 2.1, 0]} intensity={3.4} distance={8} color="#fff0e0" />}
      {fixed && <pointLight ref={luz} position={[0.3, 2.1, 0]} intensity={0} distance={8} color="#fff0e0" />}
    </primitive>
  )
}
