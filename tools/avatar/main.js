// Visor dos bonecos (tripulantes). Uso: npm run visor, abrir /tools/avatar/
// Parametros: ?q=m|f|mf (homem, mulher ou os dois); az, el (graus), zoom, alvo (altura); pose=senta; leve=1 (grade dos grupos);
// gear=1 (roupa de bombeiro; 2 = viseira abaixada); col=1 (colete salva-vidas) ou col=t (colete de trabalho)
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
const q = new URLSearchParams(location.search)
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement)
r.shadowMap.enabled = true
const cena = new THREE.Scene(); cena.background = new THREE.Color('#8fa3b3')
cena.add(new THREE.HemisphereLight('#dfeaf2', '#6b665c', 1.5))
const sol = new THREE.DirectionalLight('#fff4e0', 2.4); sol.position.set(3, 6, 4); cena.add(sol)
const cam = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.01, 100)
const az = (+(q.get('az') ?? 25)) * Math.PI / 180, el = (+(q.get('el') ?? 8)) * Math.PI / 180, zoom = +(q.get('zoom') ?? 1), alvo = +(q.get('alvo') ?? 0.95)
const d = 4.2 / zoom; cam.position.set(d * Math.sin(az) * Math.cos(el), alvo + d * Math.sin(el), d * Math.cos(az) * Math.cos(el))
const oc = new OrbitControls(cam, r.domElement); oc.target.set(0, alvo, 0); oc.update()
const chao = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshLambertMaterial({ color: '#b9b7ae' })); chao.rotation.x = -Math.PI / 2; cena.add(chao)
async function monta() {
  await (await import('/src/scene/modelos.ts')).carregarModelos()
  const op = await import('/src/scene/operario.ts')
  const quem = q.get('q') ?? 'mf'
  const gear = q.get('gear') ? await import('/src/scene/gear.ts') : null, fire = gear ? await import('/src/sim/fire.ts') : null, col = q.get('col') ? await import('/src/scene/colete.ts') : null
  ;[...quem].forEach((c, i, a) => { const o = new THREE.Group(); op.operarioMonta(o, c === 'f', q.get('leve') === '1');
    if (gear) { const ids = fire.PECAS.map(p => p.id); gear.gearMonta(o)(ids, ids.map(() => 1), q.get('gear') === '2') }
    if (col) { const k = q.get('col') === 't' ? col.coleteTrabMonta() : col.coleteMonta(); k.g.scale.set(1.06, 1, 1.12); o.userData.J.P.add(k.g); k.estado(3) } o.position.x = (i - (a.length - 1) / 2) * 0.8; if (q.get('pose') === 'senta') { op.operarioSenta(o); o.position.y = 0.45 } cena.add(o) })
}
monta().then(() => { let t = 0; cena.traverse(k => { if (k.isMesh && k.geometry) t += (k.geometry.index ? k.geometry.index.count : k.geometry.attributes.position.count) / 3 }); console.warn('triangulos na cena', t); const f = () => { r.render(cena, cam); requestAnimationFrame(f) }; f(); window.__pronto = true })
