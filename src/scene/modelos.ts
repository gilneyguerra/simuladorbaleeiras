// Modelos 3D (GLB) da baleeira, do bote de resgate, dos turcos, dos guinchos e das polias do conves.
// Gerados em CAD (build123d, com a skill text-to-cad) por tools/cad/*.py, a partir do Final Drawings; embutidos no HTML
// pelo build (vite-plugin-singlefile). Cada GLB vem em mm, com o eixo Z do CAD para cima: o no raiz do arquivo ja traz a
// rotacao e a escala para o referencial do simulador (x a vante, y para cima, z para fora), e cada peca movel e um no proprio
// com a origem no seu eixo. Dentro do arquivo os eixos sao os do CAD: X = x, Y = -z, Z = y do simulador, em mm.
// As pecas fixas sao juntadas por material ao carregar (menos chamadas de desenho); as moveis (lista MOVEIS) ficam soltas.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import uBaleeira from '../modelos/baleeira-kiss1000.glb?url'
import uBote from '../modelos/bote-resgate-stinger.glb?url'
import uTurco from '../modelos/turco-vip1000.glb?url'
import uMoitao from '../modelos/moitao-flutuante.glb?url'
import uGuincho from '../modelos/guincho-w80.glb?url'
import uPolias from '../modelos/casa-polias-dupla.glb?url'
import uPoliaAj from '../modelos/polia-ajustavel.glb?url'
import uSa35 from '../modelos/turco-sa35.glb?url'
import uW50 from '../modelos/guincho-w50rs.glb?url'
import uCabo from '../modelos/cabo-de-energia.glb?url'
import uArm from '../modelos/armario-botoeira.glb?url'
import uPunho from '../modelos/punho-cabo-remoto.glb?url'
import uRold from '../modelos/roldana-conves.glb?url'
import uEscada from '../modelos/escada-quebra-peito.glb?url'
import uAncora from '../modelos/ancora-15t.glb?url'
import uGuind from '../modelos/guindaste-oc3932kce.glb?url'
import uGuindHeli from '../modelos/guindaste-helideck.glb?url'
import uHelideck from '../modelos/helideck.glb?url'
import uMastro from '../modelos/mastro.glb?url'
import uTrip from '../modelos/tripulante.glb?url'
import uTripLeve from '../modelos/tripulante-leve.glb?url'
import uNavio from '../modelos/navio-laguna-star.glb?url'

const URLS = { baleeira: uBaleeira, bote: uBote, turco: uTurco, moitao: uMoitao, guincho: uGuincho, polias: uPolias, poliaAj: uPoliaAj, sa35: uSa35, w50: uW50, armario: uArm, punho: uPunho, roldana: uRold, cabo: uCabo, guindaste: uGuind, guindHeli: uGuindHeli, helideck: uHelideck, mastro: uMastro, ancora: uAncora }
export type NomeModelo = keyof typeof URLS
/** Nos moveis de cada modelo (nomes dados no CAD). */
const MOVEIS: Record<NomeModelo, string[]> = {
  // guindastes (tools/cad/guindastes.py): o pedestal e o descanso ficam soltos, para a cena esconder o que o navio ja tem
  guindaste: ['PEDESTAL', 'DESCANSO'], guindHeli: ['PEDESTAL', 'DESCANSO'],
  mastro: [],              // mastro sobre o teto da sala de briefing (tools/cad/mastro.py, desenho EF38150)
  helideck: [],            // estrutura de aco e armacao de aluminio do helideck (tools/cad/helideck.py)
  ancora: ['CABECA'],      // ferro de 15 t (tools/cad/ancora.py): a cruz com as patas gira no pino
  baleeira: ['ESCOTILHA_LATERAL', 'GATO_VANTE_LINGUA', 'GATO_RE_LINGUA', 'TRAVA_DE_TORCAO_VANTE', 'TRAVA_DE_TORCAO_RE', 'CINTA_DE_SEGURANCA', 'ESLINGA_DE_MANUTENCAO', 'HELICE', 'ALAVANCA_DE_LIBERACAO', 'LINGUETA_HIDROSTATICA', 'PUNHO_CABO_REMOTO', 'PORTA_DE_RE_BB', 'PORTA_DE_RE_BE', 'TETO_E_TORREdomo_de_acrilico', 'TETO_E_TORREescotilha_de_vante', 'TETO_E_TORREpunho_escotilha_de_vante'],
  turco: ['BRACO_PRINCIPAL', 'BRACO_SUPERIOR', 'TIRANTE', 'PINO_SEGURANCA', 'PEIA', 'TRIANGULO_DA_PEIA', 'BATENTE'],
  guincho: ['TAMBOR', 'ALAVANCA_DO_FREIO', 'ALAVANCA_DA_BOMBA', 'ESTRUTURAmanivela_haste', 'ESTRUTURAmanivela_braco', 'ESTRUTURAmanivela_punho'],      // a manivela guardada fica solta: some do suporte quando o executante a pega
  sa35: ['BRACO'], w50: ['TAMBOR', 'CONTRAPESO'],
  bote: [], moitao: [], polias: [], poliaAj: [], armario: ['PORTA'], punho: [], roldana: [], cabo: ['PLUGUE_LIGADO', 'PLUGUE_SOLTO', 'TEXTO_42V', 'TEXTO_42V_ESPELHADO'],
}
const base: Partial<Record<NomeModelo, THREE.Group>> = {}

/** Junta as malhas fixas do modelo por material, no referencial da raiz; os nos moveis ficam como estao. */
function preparar(raiz: THREE.Group, moveis: string[]) {
  raiz.updateMatrixWorld(true)
  const mov = new Set<THREE.Object3D>()
  for (const n of moveis) { const o = raiz.getObjectByName(n); if (!o) throw new Error(`No ${n} nao existe`); mov.add(o) }
  const movel = (o: THREE.Object3D) => { for (let a: THREE.Object3D | null = o; a && a !== raiz; a = a.parent) if (mov.has(a)) return true; return false }
  const inv = new THREE.Matrix4().copy(raiz.matrixWorld).invert(), mx = new THREE.Matrix4()
  const grupos = new Map<THREE.Material, THREE.BufferGeometry[]>(), feitas: THREE.Mesh[] = []
  raiz.traverse(o => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    m.castShadow = true; m.receiveShadow = true
    if (movel(m) || Array.isArray(m.material)) return
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    mx.multiplyMatrices(inv, m.matrixWorld); g.applyMatrix4(mx)
    if (!g.attributes.normal) g.computeVertexNormals()
    const l = grupos.get(m.material) ?? []; l.push(g); grupos.set(m.material, l)
    feitas.push(m)
  })
  feitas.forEach(m => m.parent?.remove(m))
  for (const [mt, gs] of grupos) {
    const g = mergeGeometries(gs); gs.forEach(x => x.dispose())
    if (!g) continue
    const me = new THREE.Mesh(g, mt); me.name = `Fixas_${mt.name}`; me.castShadow = true; me.receiveShadow = true
    raiz.add(me)
  }
  return raiz
}

// Tripulante (boneco): pecas soltas, cada uma no referencial da sua junta (tools/cad/tripulante.py), em duas grades: a fina,
// para os bonecos vistos de perto, e a leve, para os grupos (baleeira cheia e ponto de encontro). As superficies do corpo
// trazem as normais da superficie CAD e o UV das texturas; as pecas rigidas (capacete, abafador) recebem normais com vincos.
const trip: Record<string, THREE.BufferGeometry>[] = [{}, {}, {}]
async function carregaTripulante(ld: GLTFLoader, url: string, i: number) {
  (await ld.loadAsync(url)).scene.traverse(o => {
    const m = o as THREE.Mesh
    if (!m.isMesh) return
    trip[i][m.name] = m.geometry.attributes.normal ? m.geometry : toCreasedNormals(m.geometry, i === 1 ? 0.95 : 0.62)      // a grade leve tem facetas maiores
  })
}
/** Pecas do tripulante pelo nome dado no CAD. */
export const pecasTripulante = (leve = false) => trip[leve ? 1 : 0]

/** Pecas da escada quebra-peito (tools/cad/escada_quebra_peito.py): degrau, degrau de borracha, travessao, calcos, cabo, alca,
 *  manilha, sapatilha e lona, cada uma na sua origem; a cena as repete para montar a escada enrolada e a aberta. */
export const pecasDaEscada = () => trip[2]

// Navio (tools/cad/navio_laguna_star.py e navio_topside.py): em metros, x a partir da PP de re, y a partir da linha de base,
// z para boreste; um no por peca, com o nome dado no gerador. A cena escolhe as pecas que mostra (scene/Ship.tsx).
let navio: THREE.Group | null = null
/** Modelo do navio ja carregado (um so; nao e copiado). */
export const modeloDoNavio = () => { if (!navio) throw new Error('Navio nao carregado'); return navio }

/** Carrega todos os modelos (chamar antes de montar a cena). */
export async function carregarModelos() {
  const ld = new GLTFLoader()
  await Promise.all([...(Object.keys(URLS) as NomeModelo[]).map(async k => { base[k] = preparar((await ld.loadAsync(URLS[k])).scene, MOVEIS[k]) }),
    carregaTripulante(ld, uTrip, 0), carregaTripulante(ld, uTripLeve, 1), carregaTripulante(ld, uEscada, 2), ld.loadAsync(uNavio).then(g => { navio = g.scene })])
}

/** Copia de um modelo ja carregado, com acesso aos nos pelo nome. */
export function modelo(nome: NomeModelo) {
  const b = base[nome]
  if (!b) throw new Error(`Modelo ${nome} nao carregado`)
  const raiz = b.clone(true)
  const no = (n: string) => { const o = raiz.getObjectByName(n); if (!o) throw new Error(`No ${n} nao existe no modelo ${nome}`); return o }
  return { raiz, no }
}
