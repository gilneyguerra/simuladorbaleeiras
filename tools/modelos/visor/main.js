// Visor dos modelos CAD (tools/cad/*.py, exportados para modelos/). Uso: npm run visor
// Parametros: ?m=<arquivo.glb>&az=<graus>&el=<graus>&zoom=<fator>
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const ARQS = ['navio-laguna-star.glb', 'estacao-baleeira-montada.glb', 'baleeira-kiss1000.glb', 'turco-vip1000.glb', 'guincho-w80.glb', 'moitao-flutuante.glb', 'casa-polias-dupla.glb', 'polia-ajustavel.glb', 'bote-resgate-stinger.glb', 'turco-sa35.glb', 'guincho-w50rs.glb']
const q = new URLSearchParams(location.search)
const atual = q.get('m') ?? ARQS[0]
const sel = document.getElementById('sel')
ARQS.forEach(a => { const o = document.createElement('option'); o.value = o.textContent = a; if (a === atual) o.selected = true; sel.appendChild(o) })
sel.onchange = () => { q.set('m', sel.value); location.search = q.toString() }

const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
r.setSize(innerWidth, innerHeight); r.setPixelRatio(devicePixelRatio); document.body.appendChild(r.domElement)
const cena = new THREE.Scene(); cena.background = new THREE.Color('#2b2d30')
cena.add(new THREE.HemisphereLight('#ffffff', '#555048', 1.6))
const sol = new THREE.DirectionalLight('#ffffff', 2.2); sol.position.set(5, 10, 7); cena.add(sol)
const sol2 = new THREE.DirectionalLight('#ffffff', 0.8); sol2.position.set(-6, 4, -5); cena.add(sol2)
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.01, 500)
const ctl = new OrbitControls(cam, r.domElement)
const grid = new THREE.GridHelper(20, 20, '#666', '#444'); cena.add(grid)

new GLTFLoader().load('../../../modelos/' + atual, g => {
  const o = g.scene; cena.add(o)
  const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3())
  const R = s.length() / 2 / (parseFloat(q.get('zoom') ?? '1'))
  const az = (parseFloat(q.get('az') ?? '35') * Math.PI) / 180, el = (parseFloat(q.get('el') ?? '22') * Math.PI) / 180
  cam.position.set(c.x + R * 2.1 * Math.cos(el) * Math.sin(az), c.y + R * 2.1 * Math.sin(el), c.z + R * 2.1 * Math.cos(el) * Math.cos(az))
  ctl.target.copy(c); ctl.update(); grid.position.y = box.min.y
  let n = 0; o.traverse(m => { if (m.isMesh) n++ })
  document.getElementById('info').textContent = `${atual}: ${n} peças; ${s.x.toFixed(2)} x ${s.y.toFixed(2)} x ${s.z.toFixed(2)} m`
  window.__pronto = true
})
const loop = () => { requestAnimationFrame(loop); ctl.update(); r.render(cena, cam) }; loop()
