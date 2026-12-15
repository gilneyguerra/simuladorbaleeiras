import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { M, R, ZOOM, pose, stepSim } from '../sim/state'
import { DECK_B, blocked, floorAt, nearestFloor, BEAM, XFB, BOW_LEN, bowHalf } from '../sim/nav'
import { F as FM, monAim, stepFoam } from '../sim/heli'
import { HL, MON, PLATS, PLAT_H } from '../sim/nav'
import { stepFire } from '../sim/fire'
import { RS, corteBote, leme, poseBote, stepRescue } from '../sim/rescue'
import { BL, EB, corteBal, dentroPos, stepBaleeiras } from '../sim/baleeiras'
import { AB, EST, alarmeLiga, alarmePara, stepMuster } from '../sim/muster'
import { ceilAt } from '../sim/nav'
import { J as JMP } from '../sim/jump'
import { A, SEABED, ferro, stepAnchor } from '../sim/anchor'
import { AX, AZ, LOCKER } from './Bow'
import { hawseCam } from './Tow'
import { T as TW, TOW, stepTow, tug, PLT } from '../sim/tow'
import { WATER_Y, PLAT_Y } from '../sim/dims'
import * as sfx from '../sim/sfx'
import { B as RB, raftCut, stepRaft, RAFTS } from '../sim/raft'
import { L as LD, LADS, LADX, LEN, ladCut, lz, stepLadder } from '../sim/ladder'

const want = new THREE.Vector3(), wantT = new THREE.Vector3(), dir = new THREE.Vector3()

// A cena e desenhada espelhada em z (ver App.tsx) para que as estacoes fiquem a BOMBORDO: olhando para re,
// o costado fica a direita. Toda a logica segue em coordenadas do simulador (z positivo = para fora do
// costado); so a camera e convertida, trocando o sinal de z, e por isso os giros e o passo lateral invertem.
const lookAtSim = (camera: THREE.Camera, p: THREE.Vector3, d: THREE.Vector3, bob = 0) => {
  camera.position.set(p.x, p.y + bob, -p.z)
  camera.lookAt(p.x + d.x, p.y + bob + d.y, -(p.z + d.z))
}

// ---- giro do olhar nos cortes de camera (tecla V e cortes das manobras): o mouse gira a camera em torno do ponto
// de vista do corte, para ver o entorno; o giro volta a zero quando o corte muda ----
const orb = { yaw: 0, pitch: 0, key: '' }
function cutLook(camera: THREE.Camera, p: THREE.Vector3, d: THREE.Vector3) {
  const yaw = Math.atan2(d.z, d.x) + orb.yaw, pt = Math.max(-1.45, Math.min(1.45, Math.asin(Math.max(-1, Math.min(1, d.y))) + orb.pitch))
  orb.pitch = pt - Math.asin(Math.max(-1, Math.min(1, d.y)))                // nao acumula alem do limite
  d.set(Math.cos(pt) * Math.cos(yaw), Math.sin(pt), Math.cos(pt) * Math.sin(yaw)); lookAtSim(camera, p, d)
}

// ---- andar pelos conveses (WASD): pisos e obstaculos em sim/nav.ts ----
const EYE = 1.7, MEMO = 'simulador-baleeiras.local'
const PMAX = 1.38   // limite do olhar para cima e para baixo, em radianos

/** Avanca a simulacao e leva a camera ao ponto de vista do passo atual, ou ao andar livre. */
export function Rig() {
  const { camera, gl } = useThree()
  const pos = useRef(new THREE.Vector3(-9.5, 1.7, -7.2)), tgt = useRef(new THREE.Vector3(-1, 3.3, -1.6))
  const lastFrame = useRef<string>('world')
  const free = useRef({ on: false, yaw: 0, pitch: 0, floor: 0, step: '' })
  const memo = useRef({ lido: false, t: 0 })
  const tpD = useRef(4.2)
  const tetoY = useRef(99), tpC = useRef(4.2), holdPrev = useRef(-1), bordoPrev = useRef(false), dentroPrev = useRef(false)
  ;(window as unknown as { __tow?: unknown }).__tow = { n: TOW.n, plt: PLT.stand, tie: PLT.tie, valve: TOW.valve, lever: TOW.stand }
  ;(window as unknown as { __sim?: unknown }).__sim = { floorAt, blocked, bl: BL, eb: EB, an: A, ld: LD, lads: LADS, rafts: RAFTS, time: () => M.time, swing: () => M.swing, rs: RS, ab: AB, est: EST, alLiga: alarmeLiga, alPara: alarmePara, abStep: (n: number) => { for (let i = 0; i < n; i++) stepMuster(0.1) }, foam: FM, pos: pos.current, free: free.current, info: gl.info, raft: RB, anc: A, snd: sfx.estado,   // leitura para testes
    // auxilio de teste: leva o executante a um ponto (piso mais proximo de y), olhando na direcao yaw
    tp: (x: number, y: number, z: number, yaw = Math.PI) => { const f = free.current; pos.current.set(x, nearestFloor(x, z, y) + EYE, z); f.on = true; f.step = R.step?.id ?? ''; f.yaw = yaw; f.pitch = -0.25; f.floor = pos.current.y - EYE } }
  useFrame((_, dtRaw) => {
    // zoom pelo scroll: estreita o campo de visao em torno do centro da vista
    ZOOM.z += (ZOOM.alvo - ZOOM.z) * Math.min(1, dtRaw * 10)
    const pc = camera as THREE.PerspectiveCamera, fov = (2 * Math.atan(Math.tan((62 * Math.PI) / 360) / ZOOM.z) * 180) / Math.PI
    if (Math.abs(pc.fov - fov) > 0.01) { pc.fov = fov; pc.updateProjectionMatrix() }
    // auxilio de teste: ?olho=x,y,z,tx,ty,tz fixa a camera nesse ponto do mundo, olhando para o alvo
    const ol = (window as unknown as { __olho?: number[] }).__olho
    if (ol) { camera.position.set(ol[0], ol[1], ol[2]); camera.lookAt(ol[3], ol[4], ol[5]); return }
    const dt = Math.min(dtRaw, 0.1)
    // salto do menu Equipamentos: so no modo livre (o pedido espera a manobra em curso ser encerrada)
    if (JMP.req && R.step?.kind === 'free') { const [x, y, z, yaw] = JMP.req, f = free.current; JMP.req = null
      pos.current.set(x, nearestFloor(x, z, y) + EYE, z); f.on = true; f.step = R.step.id; f.yaw = yaw; f.pitch = -0.12; f.floor = pos.current.y - EYE; A.view = 0 }
    const mov0 = M.swing + M.drop
    stepSim(dt)
    sfx.winch(Math.abs(M.swing + M.drop - mov0) > 1e-6 || RS.mov)      // guincho da baleeira: toca enquanto ela arria ou e icada
    sfx.diesel(RS.motor > 0 || M.engine || EB.some(q => q.motor), RS.livre ? Math.abs(RS.vel) / 11 : 0)      // motor do bote de resgate ou da baleeira (sons gravados)
    sfx.esteira(RS.livre && RS.bordo ? 0.12 + 0.88 * Math.min(1, Math.abs(RS.vel) / 9) : 0)
    stepAnchor(dt)
    stepRaft()
    stepTow(dt)
    stepFoam(dt)
    stepFire(dt)
    stepRescue(dt); stepBaleeiras(dt)
    stepMuster(dt)
    stepLadder(dt)
    const st = R.step, cam = st?.cam, f = free.current, k = R.keys
    // ---- retomada depois de atualizar o navegador: o local e a direcao do olhar ficam guardados no navegador ----
    if (!memo.current.lido && st) { memo.current.lido = true
      try { const g = JSON.parse(localStorage.getItem(MEMO) || 'null')
        if (g && st.kind === 'free' && !new URLSearchParams(location.search).has('modo') && [g.x, g.y, g.z, g.yaw, g.pitch].every(Number.isFinite)) {
          pos.current.set(g.x, nearestFloor(g.x, g.z, g.y) + EYE, g.z); f.on = true; f.step = st.id; f.yaw = g.yaw; f.pitch = g.pitch; f.floor = pos.current.y - EYE } } catch { /* sem armazenamento: comeca do inicio */ } }
    memo.current.t += dt
    if (memo.current.t > 0.5 && !f.on && st?.kind === 'free') { memo.current.t = 0; try { localStorage.removeItem(MEMO) } catch { /* idem */ } }      // de volta ao ponto inicial (tecla R): esquece o local guardado
    if (memo.current.t > 0.5 && f.on && st?.kind === 'free' && !A.view && !TW.view && !LD.view && LD.desc < 0 && !RB.busy) { memo.current.t = 0
      try { localStorage.setItem(MEMO, JSON.stringify({ x: +pos.current.x.toFixed(2), y: +f.floor.toFixed(2), z: +pos.current.z.toFixed(2), yaw: +f.yaw.toFixed(3), pitch: +f.pitch.toFixed(3) })) } catch { /* idem */ } }
    // troca de passo, pedido de volta ou passo dentro da baleeira: sai do andar livre
    if (f.on && (!st || st.id !== f.step || R.home || cam?.frame === 'boat')) { f.on = false; tgt.current.copy(pos.current).add(dir) }
    R.home = false
    // primeira tecla de movimento: assume o controle a partir de onde a camera esta
    if (!f.on && cam && cam.frame === 'world' && (k.w || k.a || k.s || k.d)) {
      camera.getWorldDirection(dir); dir.z = -dir.z
      f.on = true; f.step = st!.id; f.yaw = Math.atan2(dir.z, dir.x); f.pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)))
      f.floor = nearestFloor(pos.current.x, pos.current.z, pos.current.y - EYE)
      R.look.yaw = 0; R.look.pitch = 0
    }
    if (f.on) {
      // em corte de camera, o mouse gira a camera do corte (e nao o executante)
      const ck = A.view || TW.view || LD.view || RB.busy || RS.view || BL.view ? `${A.view}|${TW.view}|${LD.view}|${RB.cap}|${RS.view}|${BL.view}` : ''
      if (ck !== orb.key) { orb.key = ck; orb.yaw = 0; orb.pitch = 0 }
      if (ck) { orb.yaw -= R.look.yaw; orb.pitch += R.look.pitch }
      else { f.yaw -= R.look.yaw; f.pitch = Math.max(-PMAX, Math.min(PMAX, f.pitch + R.look.pitch)) }
      R.look.yaw = 0; R.look.pitch = 0
      const fx = Math.cos(f.yaw), fz = Math.sin(f.yaw)
      let mx = 0, mz = 0
      if (k.w) { mx += fx; mz += fz } if (k.s) { mx -= fx; mz -= fz }
      if (k.d) { mx += fz; mz -= fx } if (k.a) { mx -= fz; mz += fx }
      if (A.view || RB.busy || TW.view || LD.view || LD.desc >= 0 || FM.hold >= 0 || RS.bordo || BL.dentro >= 0 || BL.view) { mx = 0; mz = 0 }      // em corte de camera o executante nao anda
      const len = Math.hypot(mx, mz), x0 = pos.current.x, z0 = pos.current.z
      if (len > 0) {
        const v = ((k.run ? 4.2 : 2.3) * dt) / len, p = pos.current
        // tenta o movimento inteiro; se bater, desliza em um eixo de cada vez
        for (const [dx, dz] of [[mx * v, mz * v], [mx * v, 0], [0, mz * v]]) {
          const nx = p.x + dx, nz = p.z + dz, h = floorAt(nx, nz, f.floor)
          if (h === null || blocked(nx, nz, h, p.x, p.z)) continue
          p.x = nx; p.z = nz; f.floor = h; break
        }
      }
      // pega: chega perto da peca e se abaixa o que for preciso para a mao alcancar
      let cr = 0
      if (M.grip) {
        const gp = M.grip.p(), p = pos.current, dx = gp[0] - p.x, dz = gp[2] - p.z, d = Math.hypot(dx, dz)
        if (d > 0.56 && d < 2.2 && !k.w && !k.s && !k.a && !k.d) { const v = Math.min(d - 0.5, 1.8 * dt) / d, nx = p.x + dx * v, nz = p.z + dz * v, h = floorAt(nx, nz, f.floor)
          if (h !== null && !blocked(nx, nz, h, p.x, p.z)) { p.x = nx; p.z = nz; f.floor = h } }
        cr = Math.max(0, Math.min(0.85, EYE - 0.34 - (gp[1] - f.floor) - 0.5))
      }
      M.crouch += (cr - M.crouch) * Math.min(1, dt * 6)
      pos.current.y += (f.floor + EYE + M.lift - M.crouch - pos.current.y) * Math.min(1, dt * 10)
      // a bordo do bote de resgate: o executante fica no posto do timoneiro e acompanha o bote (e o rumo dele)
      if (BL.dentro >= 0) { const h = dentroPos(); pos.current.set(h[0], h[1], h[2]); f.floor = h[1] - 1.5; f.yaw += BL.dpsi; if (!dentroPrev.current) { f.yaw = h[3]; f.pitch = -0.05 } }      // dentro da baleeira: o executante vai com ela
      dentroPrev.current = BL.dentro >= 0
      if (BL.sai) { pos.current.set(BL.sai[0], PLAT_Y + EYE, BL.sai[1]); f.floor = PLAT_Y; BL.sai = null }      // desembarque: de volta a plataforma
      if (RS.bordo) { const h = leme(); pos.current.set(h[0], h[1] + 1.27, h[2]); f.floor = h[1]; f.yaw += RS.dpsi; if (!bordoPrev.current) { f.yaw = h[3]; f.pitch = -0.1 }
        const dy = f.yaw - h[3]; RS.fora = RS.livre && Math.abs(Math.atan2(Math.sin(dy), Math.cos(dy))) > 0.6 }      // olhando em volta, fora do rumo do bote
      else RS.fora = false
      bordoPrev.current = RS.bordo
      // passada: as pernas e o balanco da cabeca seguem a distancia realmente andada (uma passada a cada 0,75 m)
      const walked = RS.bordo || BL.dentro >= 0 ? 0 : Math.hypot(pos.current.x - x0, pos.current.z - z0)      // a bordo do bote quem se move e o bote: sem passos
      M.blocked = len > 0 && walked < 1e-5
      M.px = pos.current.x; M.py = f.floor; M.pz = pos.current.z
      M.walkPhase += (walked * Math.PI) / 0.75
      sfx.walk(walked > 1e-4 ? (k.run ? 2 : 1) : 0)           // som de passos; com Shift, de corrida
      M.walkAmp += ((walked > 1e-4 ? 1 : 0) - M.walkAmp) * Math.min(1, dt * 8)
      M.bob = 0.035 * M.walkAmp * Math.abs(Math.sin(M.walkPhase))
      M.yaw = f.yaw; M.pitch = f.pitch
      dir.set(Math.cos(f.pitch + M.kick) * fx, Math.sin(f.pitch + M.kick), Math.cos(f.pitch + M.kick) * fz)
      // manopla do canhao (Gilney, 09/12/2026): o executante fica de pe no estrado, atras do canhao, e ve com os proprios olhos;
      // o jato vai para onde ele olha. Ao segurar, ele se posiciona no meio do estrado.
      if (FM.hold >= 0 && holdPrev.current !== FM.hold) { const q = PLATS[FM.hold]; pos.current.x = q.c[0] + q.u[0] * 0.4; pos.current.z = q.c[1] + q.u[1] * 0.4; f.floor = HL + PLAT_H
        f.yaw = FM.aim[FM.hold].yaw; f.pitch = -0.2 }
      holdPrev.current = FM.hold
      if (FM.hold >= 0) monAim(f.yaw, f.pitch, pos.current.y)
      const rc = raftCut()
      if (rc) {                    // manobra da balsa: olhar dirigido a peca ou corte externo
        if (rc.p) want.set(...rc.p); else want.copy(pos.current)
        dir.set(rc.t[0] - want.x, rc.t[1] - want.y, rc.t[2] - want.z).normalize()
        cutLook(camera, want, dir); return
      }
      { const lc = ladCut()                                    // escada quebra-peito e balsa: nas passagens o olhar e dirigido; na escada e na balsa, e o do mouse
        if (LD.face !== null) { f.yaw = LD.face; f.pitch = -0.35; LD.face = null }
        if (lc) { want.set(...lc.p); if (lc.t) dir.set(lc.t[0] - lc.p[0], lc.t[1] - lc.p[1], lc.t[2] - lc.p[2]).normalize(); lookAtSim(camera, want, dir); return } }
      if (RS.view === 5) { const q = poseBote(), az = q[3] + Math.PI + orb.yaw      // camera em volta do bote: o mouse gira; comeca por tras, um pouco acima
        orb.pitch = Math.max(-0.3, Math.min(1.1, orb.pitch)); const el = 0.3 + orb.pitch, Rr = 8.5
        want.set(q[0] + Rr * Math.cos(el) * Math.cos(az), Math.max(WATER_Y + 0.6, q[1] + 1.1 + Rr * Math.sin(el)), q[2] + Rr * Math.cos(el) * Math.sin(az))
        dir.set(q[0] - want.x, q[1] + 1.1 - want.y, q[2] - want.z).normalize(); lookAtSim(camera, want, dir); return }
      { const cb = corteBal()                                 // baleeiras: pino, trapa, bomba, contrapeso, turco, baleeira, botoeira, manivela
        if (cb) { want.set(...cb[0]); dir.set(cb[1][0] - cb[0][0], cb[1][1] - cb[0][1], cb[1][2] - cb[0][2]); cutLook(camera, want, dir.normalize()); return } }
      { const cb = corteBote()                                // bote de resgate: contrapeso, turco e bote visto de cima
        if (cb) { want.set(...cb[0]); dir.set(cb[1][0] - cb[0][0], cb[1][1] - cb[0][1], cb[1][2] - cb[0][2]); cutLook(camera, want, dir.normalize()); return } }
      if (LD.view && LD.near >= 0) { const l = LADS[LD.near], d = Math.min(l.out, LEN)      // por fora do costado, olhando a escada
        want.set(LADX + 7, DECK_B - 1 - d * 0.35, lz(l.sb, 9 + d * 0.3)); dir.set(LADX - want.x, DECK_B - 0.5 - d * 0.5 - want.y, lz(l.sb, 0.2) - want.z); cutLook(camera, want, dir.normalize()); return }
      if (TW.view === 1) { const [lx, lz] = TOW.lead, [nx, nz] = TOW.n, dn = Math.min(TW.out, 9)      // por fora do costado, olhando a buzina e a ponta do cabo
        want.set(lx + nx * (8 + dn * 0.6) + nz * 3, DECK_B + 1.2 - dn * 0.5, lz + nz * (8 + dn * 0.6) - nx * 3); dir.set(lx + nx * 0.6 - want.x, DECK_B - 0.3 - dn * 0.62 - want.y, lz + nz * 0.6 - want.z); cutLook(camera, want, dir.normalize()); return }
      if (TW.view === 2) { want.set(TOW.winch[0] + 1.6, DECK_B + 2.2, TOW.winch[1] - 4.4); dir.set(TOW.winch[0] + 1.6 - want.x, DECK_B + 0.75 - want.y, TOW.winch[1] - want.z); cutLook(camera, want, dir.normalize()); return }
      if (TW.view === 3) { const [lx, lz] = TOW.lead, [nx, nz] = TOW.n, D = tug().D, m = D * 0.5 + 20, far = 60 + D * 0.55       // costado, cabo e AHTS no mesmo quadro
        want.set(lx + nx * m - nz * far, WATER_Y + 24 + D * 0.15, lz + nz * m + nx * far); dir.set(lx + nx * m - want.x, WATER_Y + 4 - want.y, lz + nz * m - want.z); cutLook(camera, want, dir.normalize()); return }
      if (A.view) {
        const f = ferro(), [rx, ry] = f.ring
        if (A.view === 1) { const ty = Math.max(ry - 1.6, WATER_Y + 0.5); want.set(AX + 9, ty + 3.5, AZ - 9); dir.set(AX - want.x, ty - want.y, AZ - want.z) }                // costado
        else if (A.view === 2) { const k = Math.min(1, f.rot / 1.57); want.set(rx + 7 - 5 * k, ry + 2.5 + 0.4 * k, AZ - 10 + 2.5 * k); dir.set(rx + 1.9 * k - want.x, ry - 1.7 + 1.5 * k - want.y, AZ - want.z) }      // deitado no fundo, o ferro e visto de lado       // ferro de perto
        else if (A.view === 3) { const D = Math.max(f.D, 30); want.set(AX + D * 0.3, SEABED + 7, AZ - 30 - D * 0.7); dir.set(0, 0.1, 1) }                                // fundo do mar
        else if (A.view === 5) { const h = hawseCam(); want.set(...h.p); dir.set(h.t[0] - h.p[0], h.t[1] - h.p[1], h.t[2] - h.p[2]) }      // dentro do escovem
        else { want.set(LOCKER.x1 - 0.3, LOCKER.y0 + 4.4, LOCKER.z1 - 0.3); dir.set(LOCKER.x0 + 1.2 - want.x, LOCKER.y0 + 3.0 - want.y, LOCKER.z0 + 1.6 - want.z) }      // paiol da amarra
        cutLook(camera, want, dir.normalize()); return
      }
      // ---- visao em terceira pessoa: a camera recua e sobe atras do executante, girando com o olhar; a troca e gradual ----
      M.tpK += (M.tp - M.tpK) * Math.min(1, dt * 9); if (Math.abs(M.tp - M.tpK) < 0.002) M.tpK = M.tp
      if (M.tpK > 0.002) {
        // recuo maximo sem entrar em anteparas: dentro do contorno do navio, a camera so fica onde ha piso
        let dmax = 4.2
        for (let d = 0.6; d <= 4.2; d += 0.4) { const cx = pos.current.x - dir.x * d, cz = pos.current.z - dir.z * d
          const dentro = cz < 0 && cz > -BEAM && cx < XFB + BOW_LEN && (cx < XFB || Math.abs(cz + BEAM / 2) < bowHalf(cx))
          if (dentro && f.floor < 9 && floorAt(cx, cz, f.floor) === null) { dmax = Math.max(0.6, d - 0.4); break } }
        tpD.current += (dmax - tpD.current) * Math.min(1, dt * 8)
        // camera mais alta e olhando um pouco para baixo: o executante aparece inteiro, abaixo do centro da tela
        // teto: a camera nunca sobe acima do conves que fica sobre o executante ou sobre ela mesma (Gilney, 09/12/2026);
        // conferido tambem no meio do caminho, para a quina de um conves nao entrar na frente. Quando o teto atras fica abaixo
        // da cabeca (subindo uma escada, com a cabeca ja no vao), a camera chega mais perto em vez de descer.
        const tetoEm = (dd: number) => { let t = Infinity; for (const k of [0, 0.5, 1]) { const c = ceilAt(pos.current.x - dir.x * dd * k, pos.current.z - dir.z * dd * k, f.floor); if (c !== null) t = Math.min(t, c) } return t }
        let d = tpD.current * M.tpK, teto = tetoEm(d)
        while (d > 1.0 && teto - 0.45 < pos.current.y + 0.25) { d -= 0.4; teto = tetoEm(d) }
        tpC.current += (d - tpC.current) * (d < tpC.current ? 1 : Math.min(1, dt * 4)); d = Math.min(d, tpC.current) > 0 ? Math.min(tpD.current * M.tpK, tpC.current) : d
        const pt = f.pitch + M.kick - 0.2 * M.tpK
        want.set(pos.current.x - dir.x * d, Math.max(f.floor + 0.35, pos.current.y - dir.y * d + 1.3 * M.tpK * Math.min(1, tpD.current / 2.5)), pos.current.z - dir.z * d)
        tetoY.current += ((teto === Infinity ? 99 : teto - 0.45) - tetoY.current) * (teto - 0.45 < tetoY.current ? 1 : Math.min(1, dt * 4))
        if (want.y > tetoY.current) want.y = Math.max(f.floor + 0.35, tetoY.current)
        dir.set(Math.cos(pt) * fx, Math.sin(pt), Math.cos(pt) * fz)
        lookAtSim(camera, want, dir); return
      }
      if (RS.bordo && RS.livre) { const rel = f.yaw - RS.psi, pt = f.pitch + RS.arf * Math.cos(rel)      // a camera acompanha o caturro e o balanco do bote
        dir.set(Math.cos(pt) * fx, Math.sin(pt), Math.cos(pt) * fz); lookAtSim(camera, pos.current, dir, 0); camera.rotateZ((RS.bal + RS.balx) * Math.cos(rel)); return }
      lookAtSim(camera, pos.current, dir, M.bob)
      return
    }
    M.tpK = 0
    M.walkAmp += (0 - M.walkAmp) * Math.min(1, dt * 8); M.bob = 0; M.blocked = false
    sfx.walk(0)
    M.px = pos.current.x; M.py = pos.current.y - EYE; M.pz = pos.current.z
    if (cam) {
      const b = pose()
      if (cam.frame === 'boat') { want.set(cam.p[0] + b.x, cam.p[1] + b.keelY, cam.p[2] + b.z); wantT.set(cam.t[0] + b.x, cam.t[1] + b.keelY, cam.t[2] + b.z) }
      else { want.set(...cam.p); if (cam.follow) wantT.set(b.x - 1.5, b.keelY + 1.3, b.z); else wantT.set(...cam.t) }
      // dentro do barco a camera acompanha sem atraso depois de chegar
      const near = cam.frame === 'boat' && lastFrame.current === cam.id && pos.current.distanceTo(want) < 0.6
      const kk = R.snap || near ? 1 : 1 - Math.exp(-dt * 3.2)
      pos.current.lerp(want, kk); tgt.current.lerp(wantT, R.snap || near ? 1 : 1 - Math.exp(-dt * 4))
      lastFrame.current = cam.id ?? ''
      R.snap = false
    }
    // olhar em volta a partir do ponto de vista do passo; para baixo vai ate ver as proprias botas
    dir.subVectors(tgt.current, pos.current).normalize()
    const baseP = Math.asin(Math.max(-1, Math.min(1, dir.y)))
    R.look.pitch = Math.max(-PMAX - baseP, Math.min(PMAX - baseP, R.look.pitch))
    const yw = Math.atan2(dir.z, dir.x) - R.look.yaw, pt = baseP + R.look.pitch
    dir.set(Math.cos(pt) * Math.cos(yw), Math.sin(pt), Math.cos(pt) * Math.sin(yw))
    lookAtSim(camera, pos.current, dir)
  })
  return null
}

/** Marcador do ponto de interesse do passo atual. */
export function Marker() {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const poi = R.step?.poi, m = ref.current
    m.visible = !!poi
    if (!poi) return
    const b = pose()
    m.position.set(poi.p[0] + (poi.f === 'boat' ? b.x : 0), poi.p[1] + (poi.f === 'boat' ? b.keelY : 0) + 0.03 * Math.sin(clock.elapsedTime * 4), poi.p[2] + (poi.f === 'boat' ? b.z : 0))
    m.rotation.y = clock.elapsedTime * 2
  })
  return (
    <mesh ref={ref} renderOrder={10}>
      <octahedronGeometry args={[0.055, 0]} />
      <meshBasicMaterial color="#ffe14a" depthTest={false} transparent opacity={0.95} />
    </mesh>
  )
}
