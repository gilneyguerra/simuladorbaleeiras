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

// Colete de TRABALHO (Gilney, 10/12/2026, duas imagens de referencia): diferente do colete de abandono. E um colete tipo
// jaqueta, laranja, com gola acolchoada, fitas refletivas e fechamento por tres tirantes pretos com encaixes de plastico.
// Fica na caixa laranja junto ao bote de resgate. So volumes e cores: marca, apito e costuras NAO foram modelados.
const PRATA = new THREE.MeshStandardMaterial({ color: '#dfe5e8', roughness: 0.35, metalness: 0.3 })
const GT = { frente: rbox(0.17, 0.46, 0.06, 0.04), costas: rbox(0.36, 0.48, 0.05, 0.05), gola: rbox(0.3, 0.17, 0.09, 0.05), lado: rbox(0.05, 0.3, 0.2, 0.02) }
/** Colete de trabalho no referencial do tronco (origem na cintura). estado(k): 2 = vestido, aberto; 3, 4 e 5 = tirante do
 *  peito, do meio e da cintura encaixados. */
export function coleteTrabMonta(): { g: THREE.Group; estado: (k: number) => void } {
  const g = new THREE.Group()
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, pai: THREE.Object3D = g) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); pai.add(k); return k }
  const bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
  ;[-1, 1].forEach(sx => { add(GT.frente, sx < 0 ? LAR : LAR2, sx * 0.092, 0.3, 0.14); add(GT.lado, LAR2, sx * 0.19, 0.25, 0.02); add(bx(0.03, 0.34, 0.006), PRATA, sx * 0.1, 0.27, 0.176)
    const o = add(G.ombro, LAR, sx * 0.12, 0.545, 0.02); o.rotation.x = Math.PI / 2 - 0.2 })
  add(GT.costas, LAR, 0, 0.3, -0.12); const gola = add(GT.gola, LAR, 0, 0.63, -0.085); gola.rotation.x = 0.2; add(bx(0.2, 0.03, 0.006), PRATA, 0, 0.66, -0.035).rotation.x = 0.2
  const tir = [0.43, 0.3, 0.17].map(y => { const t = new THREE.Group(); t.position.y = y
    add(bx(0.38, 0.04, 0.006), FITA, 0, 0, 0.181, t); add(bx(0.006, 0.04, 0.31), FITA, -0.218, 0, 0.03, t); add(bx(0.006, 0.04, 0.31), FITA, 0.218, 0, 0.03, t); add(bx(0.42, 0.04, 0.006), FITA, 0, 0, -0.15, t)
    add(bx(0.07, 0.05, 0.016), FITA, 0, 0, 0.19, t); add(bx(0.012, 0.03, 0.018), new THREE.MeshStandardMaterial({ color: '#3d434b', roughness: 0.5 }), 0, 0, 0.192, t); g.add(t); return t })
  // tirantes soltos, com o encaixe na ponta, antes de fechar
  const solto = [0.43, 0.3, 0.17].map(y => { const t = new THREE.Group(); [-1, 1].forEach(sx => { add(bx(0.07, 0.04, 0.006), FITA, sx * 0.165, y, 0.181, t); add(bx(0.03, 0.05, 0.014), FITA, sx * 0.125, y, 0.184, t) }); g.add(t); return t })
  // tirantes de perna (Gilney, 10/12/2026): um por baixo da virilha de cada perna, da barra da frente a barra de tras do colete.
  // perna[0] e o da perna esquerda, perna[1] o da direita (PROVISORIO: qual lado do modelo e o esquerdo; a ordem de fechar).
  const seg = (pai: THREE.Object3D, a: [number, number, number], b: [number, number, number]) => { const A3 = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A3), L = d.length(), m = new THREE.Mesh(bx(0.035, L, 0.006), FITA)
    m.position.copy(A3).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); pai.add(m) }
  const perna = [1, -1].map(sx => { const t = new THREE.Group(), x = sx * 0.1
    seg(t, [x, 0.14, 0.178], [x, -0.02, 0.15]); seg(t, [x, -0.02, 0.15], [x * 0.8, -0.13, 0.06]); seg(t, [x * 0.8, -0.13, 0.06], [x * 0.8, -0.14, -0.06]); seg(t, [x * 0.8, -0.14, -0.06], [x, -0.03, -0.14]); seg(t, [x, -0.03, -0.14], [x, 0.14, -0.152])
    add(bx(0.05, 0.05, 0.016), FITA, x, 0.1, 0.186, t); g.add(t); return t })
  const pSolto = [1, -1].map(sx => { const t = new THREE.Group(); seg(t, [sx * 0.1, 0.14, -0.152], [sx * 0.11, -0.16, -0.17]); add(bx(0.04, 0.05, 0.014), FITA, sx * 0.11, -0.18, -0.17, t); g.add(t); return t })
  const estado = (k: number) => { tir.forEach((t, i) => { t.visible = k >= 3 + i; solto[i].visible = !t.visible }); perna.forEach((t, i) => { t.visible = k >= 6 + i; pSolto[i].visible = !t.visible }) }
  estado(7)
  return { g, estado }
}
