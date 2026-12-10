import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Colete salva-vidas tipo canga (classe III), laranja, de vestir pela cabeca e amarrar com dois tirantes: um no peito e um
// na cintura. REFERENCIA: duas imagens enviadas por Gilney em 10/12/2026 (o colete e o modo de vestir). So volumes e cores:
// marca, etiquetas, costuras e o apito NAO foram modelados em detalhe.
const LAR = new THREE.MeshStandardMaterial({ color: '#f2691c', roughness: 0.82 })
const LAR2 = new THREE.MeshStandardMaterial({ color: '#e45f17', roughness: 0.85 })
const FITA = new THREE.MeshStandardMaterial({ color: '#2b2f36', roughness: 0.7 })
const APITO = new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.4 })
function rbox(w: number, h: number, d: number, r: number) {   // bloco de espuma, com os cantos arredondados
  const s = new THREE.Shape(), x = w / 2, y = h / 2
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y)
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - 0.02) / 2); return g
}
const G = { painel: rbox(0.165, 0.42, 0.075, 0.035), nuca: rbox(0.33, 0.25, 0.07, 0.05), ombro: rbox(0.085, 0.2, 0.05, 0.02) }
/** Monta o colete no referencial do tronco: origem na cintura (quadril), y para cima, z para a frente.
 *  Devolve o grupo e a funcao que mostra os tirantes conforme o estado: 2 = so passado pela cabeca (tirantes soltos),
 *  3 = peito amarrado, 4 = peito e cintura amarrados. */
export function coleteMonta(): { g: THREE.Group; estado: (k: number) => void } {
  const g = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, pai: THREE.Object3D = g) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); pai.add(k); return k }
  const bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
  ;[-1, 1].forEach(sx => { add(G.painel, sx < 0 ? LAR : LAR2, sx * 0.088, 0.3, 0.15)                       // dois paineis da frente
    const o = add(G.ombro, LAR, sx * 0.115, 0.545, 0.03); o.rotation.x = Math.PI / 2 - 0.25 })               // passagem sobre os ombros
  const nuca = add(G.nuca, LAR, 0, 0.62, -0.105); nuca.rotation.x = 0.12                                    // almofada atras da nuca
  // tirantes: os do peito e da cintura dao a volta no tronco e fecham em laco na frente
  const laco = (y: number) => { const t = new THREE.Group(); t.position.y = y
    add(bx(0.37, 0.034, 0.006), FITA, 0, 0, 0.192, t); add(bx(0.006, 0.034, 0.3), FITA, -0.186, 0, 0.045, t); add(bx(0.006, 0.034, 0.3), FITA, 0.186, 0, 0.045, t); add(bx(0.37, 0.034, 0.006), FITA, 0, 0, -0.105, t)
    ;[-1, 1].forEach(sx => { const a = add(bx(0.075, 0.03, 0.012), FITA, sx * 0.04, 0.012, 0.2, t); a.rotation.z = sx * 0.5; const p = add(bx(0.02, 0.11, 0.008), FITA, sx * 0.022, -0.06, 0.2, t); p.rotation.z = sx * -0.18 })
    add(bx(0.035, 0.035, 0.02), FITA, 0, 0, 0.2, t); g.add(t); return t }
  const peito = laco(0.4), cint = laco(0.16)
  // tirantes soltos, pendurados, antes de amarrar
  const solto = (y: number) => { const t = new THREE.Group(); [-1, 1].forEach(sx => { const p = add(bx(0.022, 0.26, 0.006), FITA, sx * 0.176, y - 0.13, 0.17, t); p.rotation.z = sx * 0.08 }); g.add(t); return t }
  const sp = solto(0.4), sc = solto(0.16)
  const ap = add(new THREE.CylinderGeometry(0.011, 0.011, 0.05, 8), APITO, 0.13, 0.18, 0.196); ap.rotation.z = Math.PI / 2
  const estado = (k: number) => { peito.visible = k >= 3; sp.visible = k < 3; cint.visible = k >= 4; sc.visible = k < 4 }
  estado(4)
  return { g, estado }
}
/** Os cinco blocos de espuma numa so geometria (para os tripulantes simulados, desenhados por instancias). */
export function coleteGeo(): THREE.BufferGeometry {
  const { g } = coleteMonta(), l: THREE.BufferGeometry[] = []
  g.updateMatrixWorld(true)
  g.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && (m.material === LAR || m.material === LAR2)) { const q = m.geometry.clone(); q.applyMatrix4(m.matrixWorld); l.push(q.index ? q.toNonIndexed() : q) } })
  return mergeGeometries(l)
}
