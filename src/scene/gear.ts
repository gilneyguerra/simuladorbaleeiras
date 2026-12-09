// @ts-nocheck
import * as THREE from 'three'

// Roupa de bombeiro do executante (visao em terceira pessoa), vestida por cima do macacao.
// REFERENCIA: foto enviada por Gilney em 09/12/2026: conjunto azul-marinho com faixas refletivas amarelo-prata-amarelo,
// capacete amarelo com viseira e protetor de nuca, balaclava preta, cinto laranja, luvas pretas com reforco amarelo e
// botas pretas com biqueira e sola amarelas. So volumes e cores; costuras, fechos e etiquetas NAO foram modelados.
const NAVY = 0x1b2236, YEL = 0xf2d21a
const mat = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o })
function faixa() {   // faixa refletiva: amarelo, prata, amarelo
  const c = document.createElement('canvas'); c.width = 8; c.height = 32; const g = c.getContext('2d')
  g.fillStyle = '#e9f02a'; g.fillRect(0, 0, 8, 32); g.fillStyle = '#d9dee2'; g.fillRect(0, 11, 8, 10)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshLambertMaterial({ map: t, emissive: 0x2a2c10 })
}
/** Monta as pecas sobre o boneco `o` (ja montado por operarioMonta) e devolve a funcao que mostra o que esta vestido. */
export function gearMonta(o) {
  const J = o.userData.J, P = J.P, H = J.H
  const M = { navy: mat(NAVY), navy2: mat(NAVY, { side: THREE.DoubleSide }), fx: faixa(), preto: mat(0x17181a), preto2: mat(0x17181a, { side: THREE.DoubleSide }), am: mat(YEL), am2: mat(YEL, { side: THREE.DoubleSide }),
    lar: mat(0xe2701c), aco: mat(0xb9bec2), vis: new THREE.MeshBasicMaterial({ color: 0xcfe3ea, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }) }
  const add = (pai, geo, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.visible = false; pai.add(k); return k }
  const band = (pai, y, rx, rz, h = 0.05) => { const k = add(pai, new THREE.CylinderGeometry(1, 1, h, 20, 1, true), M.fx, 0, y, 0); k.scale.set(rx, 1, rz); return k }
  const troca = []                                   // [malha, material original, material da peca, escala]
  const veste = (k, m, s) => troca.push([k, k.material, m, s])
  const G = { calca: [], bota: [], capa: [], cinto: [], bala: [], capacete: [], luva: [] }, T = { calca: [], bota: [], capa: [], luva: [] }
  const tr = (id, k, m, s) => { T[id].push([k, k.material, m, k.scale.clone(), s]) }
  // ---- calca e botas ----
  J.perna.forEach(L => {
    const [coxa, bolso, aba] = L.quad.children.filter(k => k.isMesh), canela = L.joel.children.find(k => k.isMesh), pe = L.torn.children.filter(k => k.isMesh)
    tr('calca', coxa, M.navy, [1.13, 1, 1.13]); tr('calca', canela, M.navy, [1.16, 1, 1.16]); L.bolsos = [bolso, aba]
    G.calca.push(band(L.joel, -0.24, 0.086, 0.091), band(L.joel, -0.31, 0.088, 0.094))
    pe.forEach((k, i) => tr('bota', k, i === 0 ? M.preto : i === 1 ? M.am : i === 2 ? M.am : M.preto, i === 0 ? [1.3, 1, 1.3] : [1.12, 1.1, 1.08]))
    const cano = add(L.joel, new THREE.CylinderGeometry(0.094, 0.082, 0.3, 16, 1, true), M.preto2, 0, -0.33, 0.004); G.bota.push(cano, band(L.joel, -0.19, 0.096, 0.096, 0.025))
  })
  // ---- sobretudo ----
  const [tronco] = P.children.filter(k => k.isMesh)
  tr('capa', tronco, M.navy, [1.1, 1, 1.14])
  P.children.filter(k => k.isMesh).slice(2).forEach(k => tr('capa', k, M.navy, [1, 1, 1]))       // gola e lapelas
  const saia = add(P, new THREE.CylinderGeometry(1, 1.06, 0.27, 24, 1, true), M.navy2, 0, -0.1, 0.004); saia.scale.set(0.2, 1, 0.146); G.capa.push(saia)
  G.capa.push(band(P, -0.19, 0.213, 0.156, 0.06), band(P, 0.36, 0.2, 0.15, 0.06))
  const gola = add(P, new THREE.CylinderGeometry(0.075, 0.1, 0.1, 20, 1, true), M.navy2, 0, 0.575, 0); G.capa.push(gola)
  J.braco.forEach(B => {
    const [ombro, braco] = B.omb.children.filter(k => k.isMesh), [antebr, cano] = B.cot.children.filter(k => k.isMesh)
    tr('capa', ombro, M.navy, [1.22, 1.15, 1.22]); tr('capa', braco, M.navy, [1.22, 1, 1.22]); tr('capa', antebr, M.navy, [1.25, 1, 1.25])
    G.capa.push(band(B.omb, -0.15, 0.071, 0.074), band(B.cot, -0.19, 0.062, 0.065, 0.04))
    // luvas: preto, com reforco amarelo nas costas da mao
    tr('luva', cano, M.preto, [1.12, 1, 1.12]); B.mao.traverse(k => { if (k.isMesh) tr('luva', k, M.preto, [1.1, 1, 1.1]) })
    const ref = add(B.mao, new THREE.BoxGeometry(0.012, 0.06, 0.07), M.am, B.sx * 0.03, -0.05, 0.004); G.luva.push(ref, band(B.cot, -0.245, 0.058, 0.06, 0.022))
  })
  // ---- cinto (por cima do sobretudo) ----
  const cinto = add(P, new THREE.CylinderGeometry(1, 1, 0.055, 24, 1, true), M.lar, 0, 0.1, 0.004); cinto.scale.set(0.195, 1, 0.147)
  G.cinto.push(cinto, add(P, new THREE.BoxGeometry(0.07, 0.065, 0.012), M.aco, 0, 0.1, 0.152))
  // ---- balaclava: capuz preto com a abertura dos olhos, e a gola sobre o pescoco ----
  const cab = H.children.find(k => k.isMesh), e = [0.085, 0.127, 0.104]
  const calota = (t0, t1, p0 = 0, pl = Math.PI * 2) => { const k = add(H, new THREE.SphereGeometry(1, 24, 12, p0, pl, t0, t1 - t0), M.preto2, 0, 0.004, 0); k.scale.set(e[0], e[1], e[2]); return k }
  // esfera do three: phi = 0 em +x, crescendo para -z; a frente do rosto (+z) fica em phi = 3π/2
  G.bala.push(calota(0, 1.28), calota(1.62, Math.PI), calota(1.28, 1.62, -Math.PI * 0.5 + 0.95, Math.PI * 2 - 1.9))
  G.bala.push(add(P, new THREE.CylinderGeometry(0.062, 0.09, 0.13, 18, 1, true), M.preto2, 0, 0.6, 0.004))
  // ---- capacete amarelo com viseira e protetor de nuca (no lugar do capacete branco e dos abafadores) ----
  const cq = H.children.find(k => k.isGroup), iq = H.children.indexOf(cq)
  J.capBranco = [cq, ...H.children.slice(iq + 1).filter(k => k.isMesh && !G.bala.includes(k))]
  const hel = new THREE.Group(); hel.position.set(0, 0.03, -0.004); hel.visible = false; H.add(hel)
  const hm = (geo, m, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); hel.add(k); return k }
  const casco = hm(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.am); casco.scale.set(0.112, 0.125, 0.132)
  const aba = hm(new THREE.CylinderGeometry(1, 1, 0.012, 28), M.am, 0, 0.004, 0.006); aba.scale.set(0.128, 1, 0.152)
  hm(new THREE.BoxGeometry(0.022, 0.03, 0.25), M.am, 0, 0.118, 0).rotation.x = 0                                  // crista
  const nuca = hm(new THREE.CylinderGeometry(0.122, 0.142, 0.17, 28, 1, true, Math.PI * 0.32, Math.PI * 1.36), M.am2, 0, -0.08, -0.008)   // protetor de nuca: cobre as costas e os lados da cabeca, aberto so na frente do rosto
  const vis = new THREE.Group(); vis.position.set(0, 0.012, 0.0); hel.add(vis)                                     // gira nas temporas
  const lente = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.128, 0.115, 20, 1, true, -0.95, 1.9), M.vis); lente.position.set(0, -0.062, 0.012); vis.add(lente)
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.014, 20, 1, true, -0.98, 1.96), M.preto2); aro.position.set(0, -0.004, 0.012); vis.add(aro)
  G.capacete.push(hel)
  let vk = 0
  /** k: quanto cada peca esta vestida (0..1), na ordem de PECAS; visor: viseira abaixada. */
  return (ids, k, visor) => {
    ids.forEach((id, i) => { const on = k[i] > 0.5
      G[id].forEach(m => { m.visible = on })
      T[id]?.forEach(([m, m0, m1, s0, s]) => { m.material = on ? m1 : m0; m.scale.set(s0.x * (on ? s[0] : 1), s0.y * (on ? s[1] : 1), s0.z * (on ? s[2] : 1)) })
      if (id === 'calca') J.perna.forEach(L => L.bolsos.forEach(b => { if (b) b.visible = !on }))
      if (id === 'capacete') J.capBranco.forEach(m => { m.visible = !on })
    })
    vk += ((visor ? 1 : 0) - vk) * 0.2; vis.rotation.x = -(1 - vk) * 1.25
  }
}
