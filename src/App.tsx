import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Station } from './scene/Station'
import { Lifeboat } from './scene/Lifeboat'
import { Hands } from './scene/Hands'
import { Walkers } from './scene/Walkers'
import { Highlights } from './scene/Highlights'
import { EQ, EQUIP } from './sim/equip'
import { FOTOS } from './fotos'
import { Body } from './scene/Body'
import { Rig, Marker } from './scene/Rig'
import { LIVRE, MODO1, MODO2, PROA, type Step } from './sim/steps'
import { A, CHAIN, DEPTH, FACTOR, FILAME, ORDER, PASSOS, VISTAS, VISTA_TXT, WATER, act, ferro, nextView, prompt, resetAnchor } from './sim/anchor'
import { ACOES, B as RB, PASSOS_BALSA, pickRaft, resetRaft, resetRafts } from './sim/raft'
import { L as LD, LADS, LEN, PASSOS_ESC, ladAct, ladPrompt, ladUp, nextLadView, resetLadder } from './sim/ladder'
import { BOAT_HP } from './sim/nav'
import { wake } from './sim/sfx'
import { PASSOS_REB, T as TW, TOW, VISTAS_REB, nextTowView, resetTow, towAct, towPrompt, tug } from './sim/tow'
import { DECK_A, DECK_B, placeName } from './sim/nav'
import { M, R, S, T, pose, resetSim, setGesture, type Keys } from './sim/state'
import { BOAT, DADOS, WATER_Y, WINCH } from './sim/dims'

type Screen = 'menu' | 'run' | 'end'
type Phase = 'ask' | 'anim' | 'ok' | 'hold' | 'free'
type Mode = 1 | 2 | 3 | 4
const STEPS = { 1: MODO1, 2: MODO2, 3: LIVRE, 4: PROA }
const NOME = { 1: 'Modo 1: descida pelo convés (procedimento do MCB)', 2: 'Modo 2: abandono em emergência (acionamento remoto)', 3: 'Laguna Star · andar livre e pontos de manobra', 4: 'Laguna Star · andar livre e pontos de manobra' }

// Pontos do percurso livre. Marcados quando o executante passa por eles.
const PONTOS: { id: string; label: string; hit: (x: number, y: number, z: number) => boolean }[] = [
  { id: 'b2', label: 'Baleeira nº 2 · Deck C', hit: (x, y) => y > -1 && Math.abs(x) < 6 },
  { id: 'b4', label: 'Baleeira nº 4 · Deck C', hit: (x, y) => y > -1 && Math.abs(x + 12) < 4 },
  { id: 'cb', label: 'Escada do Deck C para o Deck B', hit: (_x, y) => Math.abs(y - DECK_B) < 0.3 },
  { id: 'balsas', label: 'Estação das balsas · Deck B', hit: (_x, y, z) => Math.abs(y - DECK_B) < 0.3 && z > -4.5 },
  { id: 'ba', label: 'Escada do Deck B para o Deck A', hit: (_x, y) => Math.abs(y - DECK_A) < 0.3 },
  { id: 'bote', label: 'Estação do bote de resgate · Deck A', hit: (x, y, z) => y < DECK_A + 2 && y > DECK_A - 0.3 && x < -20.5 && z > -5 },
  { id: 'pass', label: 'Passarela entre os bordos', hit: (x, _y, z) => x < -16.6 && Math.abs(z + 21) < 2 },
  { id: 'be', label: 'Baleeiras nº 1 e nº 3 · boreste', hit: (x, y, z) => y > -1 && y < 1 && z < -34.5 && x > -16 },
  { id: 'pass2', label: 'Convés do passadiço (topo das escadas)', hit: (x, y) => y > 9.5 && x < -16.6 },
  { id: 'upper', label: 'Upper Deck (pé das escadas)', hit: (x, y) => y < -9.5 && x < -16.6 },
  { id: 'reb', label: 'Castelo de proa · cabo de reboque de emergência', hit: (x, y, z) => Math.abs(y - DECK_B) < 0.3 && Math.hypot(x - 18.3, z + 16.3) < 3 },
  { id: 'proa', label: 'Castelo de proa · guincho de âncora', hit: (x, y) => x > 8.6 && Math.abs(y - DECK_B) < 0.3 },
]

// A cena 3D fica fora das atualizacoes do painel: o painel muda varias vezes por segundo e, sem isto,
// o React repassava a cena inteira a cada mudanca.
const Scene = memo(function Scene({ run }: { run: boolean }) {
  return (
    <>
      <Rig />
      {/* cena espelhada em z: estacoes a bombordo (olhando para re, o costado fica a direita) */}
      <group scale={[1, 1, -1]}>
        <Station />
        <Lifeboat />
        {run && <Marker />}
        {run && <Highlights />}
      </group>
      {run && <Walkers />}
      {run && <Hands />}
      {run && <Body />}
    </>
  )
})

/** Leva a cena direto ao inicio de um passo (usado por ?modo=1&passo=5 e pelo botao de reinicio). */
function jumpTo(mode: Mode, idx: number) {
  resetSim(mode === 2 ? 2 : 1)
  STEPS[mode].slice(0, idx).forEach(s => {
    if (s.kind === 'quiz') s.act?.()
    else if (s.goal === 'swing') M.swing = 1
    else { M.swing = 1; M.drop = 100; M.afloat = true; T.lingueta = 1 }
  })
  T.jog = 0
  for (const k of Object.keys(S) as Keys[]) S[k] = T[k]
  if (!M.afloat) M.drop = Math.min(M.drop, 0)
}

function shuffled<A>(a: A[], seed: number) {
  const r = a.slice(); let s = seed * 9301 + 49297
  for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1));[r[i], r[j]] = [r[j], r[i]] }
  return r
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('run')
  const [foto, setFoto] = useState<{ id: string; i: number } | null>(null), fotoRef = useRef(foto); fotoRef.current = foto
  const [mode, setMode] = useState<Mode>(1)
  const [seen, setSeen] = useState<string[]>([])
  const [local, setLocal] = useState('')
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [wrong, setWrong] = useState<number[]>([])
  const [why, setWhy] = useState('')
  const [score, setScore] = useState(0)
  const [errors, setErrors] = useState(0)
  const [warn, setWarn] = useState('')
  const [dados, setDados] = useState(false)
  const [hud, setHud] = useState({ h: 0, v: 0, sw: 0, pull: 0, keys: '', blocked: false })
  const [anc, setAnc] = useState({ brake: 1, stopper: 1, power: false, view: 0, nq: 0, radio: '', fase: '', out: 0, msg: '', bad: false, i: 0, errs: 0, done: false, nome: '', keys: '', ctx: 'rota' as 'rota' | 'anchor' | 'raft' | 'boat' | 'tow' | 'ladder', rnome: '', li: 0, lerrs: 0, lout: 0, lmsg: '', lbad: false, lview: 0, lcap: '', ti: 0, terrs: 0, tout: 0, tmsg: '', tbad: false, tview: 0, tcap: '', those: false, tvalve: false, ri: 0, rerrs: 0, rdone: false, rmsg: '', rbad: false, rcap: '' })
  const [seed, setSeed] = useState(1)
  const [locked, setLocked] = useState(false)
  const viewRef = useRef<HTMLDivElement>(null)
  const nearBoat = useRef(false)
  const t0 = useRef(0), tEnd = useRef(0), stepErr = useRef(0)
  const steps = STEPS[mode]
  const step: Step | undefined = steps[idx]

  const enter = useCallback((m: Mode, i: number) => {
    const s = STEPS[m][i]
    R.step = s; R.fired = false; R.look.yaw = 0; R.look.pitch = 0; M.pull = 0
    stepErr.current = 0
    setWrong([]); setWhy(''); setWarn('')
    setGesture(s.kind === 'hold' ? s.gesture ?? 'pull' : 'idle')
    setPhase(s.kind === 'hold' ? 'hold' : s.kind === 'free' ? 'free' : 'ask')
    setIdx(i)
  }, [])

  const start = useCallback((m: Mode, i = 0) => {
    jumpTo(m, i); if (m >= 3) { resetAnchor(); resetRafts(); resetTow(); resetLadder(true) } setMode(m); setScore(0); setErrors(0); setSeen([]); setSeed(Math.floor(Math.random() * 1e6))
    t0.current = performance.now(); setScreen('run'); enter(m, i)
  }, [enter])

  const next = useCallback(() => {
    const pts = Math.max(0, 10 - 4 * stepErr.current)
    setScore(s => s + pts)
    if (idx + 1 >= steps.length) { tEnd.current = performance.now(); R.step = { ...steps[idx], kind: 'quiz' }; setGesture('idle'); setScreen('end') }
    else enter(mode, idx + 1)
  }, [idx, steps, mode, enter])

  // ligacao com a simulacao
  const nextRef = useRef(next); nextRef.current = next
  useEffect(() => {
    R.onGoal = () => { M.pull = 0; setTimeout(() => nextRef.current(), 900) }
    R.onWarn = msg => { setWarn(msg); stepErr.current++; setErrors(e => e + 1) }
  }, [])

  // ?modo=1&passo=5 abre direto em um passo
  useEffect(() => {
    const q = new URLSearchParams(location.search), m = Number(q.get('modo')), p = Number(q.get('passo') || 1)
    start(m === 1 || m === 2 || m === 4 ? (m as Mode) : 3, m === 1 || m === 2 ? Math.min(Math.max(0, p - 1), STEPS[m].length - 1) : 0)
    // auxilio de teste: ?cam=x,y,z,tx,ty,tz poe a camera em um ponto do referencial da baleeira
    const cq = q.get('cam')?.split(',').map(Number)
    if (cq?.length === 6 && R.step) R.step = { ...R.step, cam: { frame: 'boat', p: [cq[0], cq[1], cq[2]], t: [cq[3], cq[4], cq[5]], id: 'teste' } }
    // auxilio de teste: ?puxar=1 ou 2 mantem o cabo puxado nos passos interativos
    // auxilio de teste: ?gesto=point|reach|pump|both|pull|handle mantem as maos nesse gesto
    const gq = q.get('gesto')
    if (gq) setInterval(() => { M.gesture = gq as typeof M.gesture }, 100)
    const px = Number(q.get('puxar'))
    if (px === 1 || px === 2) setInterval(() => { if (R.step?.kind === 'hold') M.pull = px }, 100)
  }, [start])

  // leituras do painel
  useEffect(() => {
    if (screen !== 'run') return
    const id = setInterval(() => { const p = pose(); setHud({ h: p.toWater, v: M.speed * 60, sw: M.swing, pull: M.pull, keys: (['w', 'a', 's', 'd'] as const).filter(k => R.keys[k]).join(''), blocked: M.blocked })
      const pr = ladPrompt() ?? towPrompt() ?? prompt(), free = R.step?.kind === 'free'
      const boat = free && Math.abs(M.py) < 0.4 && Math.hypot(M.px - BOAT_HP[0], M.pz - BOAT_HP[1]) < 1.8
      nearBoat.current = boat
      const ctx = !free ? 'rota' : boat ? 'boat' : RB.near || RB.busy ? 'raft' : LD.near >= 0 ? 'ladder' : TW.near ? 'tow' : M.px > 8.6 && Math.abs(M.py - DECK_B) < 0.4 ? 'anchor' : 'rota'
      setAnc({ brake: A.brake, stopper: A.stopperT, power: A.power, view: A.view, nq: A.nq, radio: A.radio, fase: ctx === 'anchor' ? ferro().fase : '', out: A.out, msg: A.msg, bad: A.bad, i: A.i, errs: A.errs, done: A.done, ctx, ri: RB.i, rerrs: RB.errs, rdone: RB.done, rmsg: RB.msg, rbad: RB.bad, rcap: RB.cap, rnome: RB.nome, li: LADS[Math.max(0, LD.near)].i, lerrs: LADS[Math.max(0, LD.near)].errs, lout: LADS[Math.max(0, LD.near)].out, lmsg: LADS[Math.max(0, LD.near)].msg, lbad: LADS[Math.max(0, LD.near)].bad, lview: LD.view, lcap: LD.desc >= 0 ? LD.cap : '', ti: TW.i, terrs: TW.errs, tout: TW.out, tmsg: TW.msg, tbad: TW.bad, tview: TW.view, tcap: tug().cap, those: TW.hose, tvalve: TW.valveT > 0,
        nome: !free ? '' : boat ? 'Baleeira nº 2 · guincho e turco' : RB.near ? 'Balsa salva-vidas' : pr?.nome ?? '', keys: boat ? 'E: descida pelo convés (procedimento do MCB) · C: abandono em emergência' : RB.near ? 'teclas 1 a 5: escolha a ação no painel · N: recomeçar a manobra' : pr?.keys ?? '' })
      setLocal(R.step?.cam.frame === 'boat' ? 'Baleeira nº 2' : placeName(M.px, M.py, M.pz))
      if (R.step?.kind === 'free') setSeen(v => { const add = PONTOS.filter(q => !v.includes(q.id) && q.hit(M.px, M.py, M.pz)).map(q => q.id); return add.length ? [...v, ...add] : v }) }, 120)
    return () => clearInterval(id)
  }, [screen])

  // teclado: WASD anda, R volta ao ponto do passo, espaco = puxada leve, F = puxada forte
  useEffect(() => {
    const MOVE: Record<string, 'w' | 'a' | 's' | 'd'> = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' }
    // pela posicao fisica da tecla (e.code) e, se o teclado nao a informar, pela letra (e.key)
    const BYKEY: Record<string, 'w' | 'a' | 's' | 'd'> = { w: 'w', a: 'a', s: 's', d: 'd', arrowup: 'w', arrowleft: 'a', arrowdown: 's', arrowright: 'd' }
    const moveKey = (e: KeyboardEvent) => MOVE[e.code] ?? BYKEY[(e.key || '').toLowerCase()]
    const dn = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      // foto real do equipamento: I abre a do mais proximo e fecha; setas trocam; Esc fecha
      if (fotoRef.current) {
        if (e.key === 'Escape' || e.code === 'KeyI' || e.key === 'i' || e.key === 'I') setFoto(null)
        else if (e.key === 'ArrowRight') setFoto(f => f && { id: f.id, i: f.i + 1 })
        else if (e.key === 'ArrowLeft') setFoto(f => f && { id: f.id, i: f.i + 99 })
        e.preventDefault(); return
      }
      if (!e.repeat && (e.code === 'KeyI' || e.key === 'i' || e.key === 'I') && EQ.near) { if (document.pointerLockElement) document.exitPointerLock(); setFoto({ id: EQ.near, i: 0 }); return }
      const mv = moveKey(e)
      if (mv) { R.keys[mv] = true; e.preventDefault() }
      if (e.key === 'Shift') R.keys.run = true
      wake()
      if (/^[1-4]$/.test(e.key)) keyRef.current.pick(Number(e.key) - 1)
      if (/^[1-5]$/.test(e.key) && R.step?.kind === 'free') pickRaft(Number(e.key) - 1)
      if (!e.repeat && (e.code === 'KeyV' || e.key === 'v' || e.key === 'V') && R.step?.kind === 'free') { if (LD.near >= 0) { A.view = 0; nextLadView() } else if (TW.near) { A.view = 0; nextTowView() } else if (M.px > 8.6 && Math.abs(M.py - DECK_B) < 0.4) nextView(); else A.view = 0 }
      if (!e.repeat && (e.code === 'KeyN' || e.key === 'n' || e.key === 'N') && R.step?.kind === 'free') { if (RB.near) resetRaft(); else if (LD.near >= 0) resetLadder(); else if (TW.near) resetTow(); else if (A.near) resetAnchor() }
      if (e.key === 'Enter') { keyRef.current.enter(); e.preventDefault() }
      if ((e.code === 'KeyQ' || e.key === 'q' || e.key === 'Q') && document.pointerLockElement) document.exitPointerLock()
      if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') R.home = true
      if (!e.repeat && (e.code === 'KeyE' || e.key === 'e' || e.key === 'E')) { if (nearBoat.current) keyRef.current.go(1); else if (LD.near >= 0) ladAct(true); else if (TW.near) towAct(1, true); else act(1, true) }
      if (!e.repeat && (e.code === 'KeyC' || e.key === 'c' || e.key === 'C')) { if (nearBoat.current) keyRef.current.go(2); else if (LD.desc >= 0) ladUp(); else if (TW.near) towAct(-1, true); else act(-1, true) }
      if (R.step?.kind !== 'hold') return
      if (e.code === 'Space' || e.key === ' ') { M.pull = 1; e.preventDefault() }
      if (e.code === 'KeyF' || e.key === 'f' || e.key === 'F') M.pull = 2
    }
    const up = (e: KeyboardEvent) => {
      const mv = moveKey(e)
      if (mv) R.keys[mv] = false
      if (e.key === 'Shift') R.keys.run = false
      if (e.code === 'KeyE' || e.key === 'e' || e.key === 'E') { act(1, false); towAct(1, false); ladAct(false) }
      if (e.code === 'KeyC' || e.key === 'c' || e.key === 'C') { act(-1, false); towAct(-1, false) }
      if (e.code === 'Space' || e.code === 'KeyF' || e.key === ' ' || e.key === 'f' || e.key === 'F') M.pull = 0
    }
    const blur = () => { Object.assign(R.keys, { w: false, a: false, s: false, d: false, run: false }); M.pull = 0; act(1, false); act(-1, false) }
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up); window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur) }
  }, [])

  const opts = useMemo(() => (step?.opts ? shuffled(step.opts.map((o, i) => ({ ...o, i })), seed + idx) : []), [step, seed, idx])

  const pick = (o: { ok?: boolean; why?: string; i: number }) => {
    if (phase !== 'ask' || !step) return
    if (o.ok) {
      step.act?.(); setGesture(step.gesture ?? 'idle'); setWhy(''); setPhase('anim')
      setTimeout(() => { setPhase('ok'); if (step.gesture !== 'pull' && step.gesture !== 'handle') setGesture('idle') }, (step.dur ?? 2.4) * 1000)
    } else { setWrong(w => [...w, o.i]); setWhy(o.why ?? 'Resposta incorreta.'); stepErr.current++; setErrors(e => e + 1) }
  }

  // respostas pelo teclado (1 a 4) e Enter para continuar: servem com o mouse preso na cena
  const keyRef = useRef({ pick: (_i: number) => {}, enter: () => {}, go: (_m: 1 | 2) => {} })
  keyRef.current = {
    pick: i => { if (screen === 'run' && phase === 'ask' && opts[i] && !wrong.includes(opts[i].i)) pick(opts[i]) },
    enter: () => { if (screen === 'run' && phase === 'ok') next() },
    go: m => { nearBoat.current = false; start(m) },
  }

  // olhar com o mouse: um clique na cena prende o mouse e o olhar passa a seguir o movimento dele (Esc solta).
  // Com o mouse preso, nos passos de descida o botao esquerdo e a puxada leve e o direito, a forte.
  useEffect(() => {
    const isLocked = () => document.pointerLockElement === viewRef.current
    const change = () => { setLocked(isLocked()); if (!isLocked()) M.pull = 0 }
    const move = (e: MouseEvent) => { if (!isLocked()) return; R.look.yaw += e.movementX * 0.0024; R.look.pitch -= e.movementY * 0.0024 }
    const down = (e: MouseEvent) => { if (isLocked() && R.step?.kind === 'hold') M.pull = e.button === 2 ? 2 : 1 }
    const up = () => { if (isLocked()) M.pull = 0 }
    const menu = (e: Event) => { if (isLocked()) e.preventDefault() }
    document.addEventListener('pointerlockchange', change); document.addEventListener('mousemove', move)
    document.addEventListener('mousedown', down); document.addEventListener('mouseup', up); document.addEventListener('contextmenu', menu)
    return () => {
      document.removeEventListener('pointerlockchange', change); document.removeEventListener('mousemove', move)
      document.removeEventListener('mousedown', down); document.removeEventListener('mouseup', up); document.removeEventListener('contextmenu', menu)
    }
  }, [])
  useEffect(() => { if (screen !== 'run' && document.pointerLockElement) document.exitPointerLock() }, [screen])

  // olhar em volta arrastando (quando o mouse nao esta preso)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY }; moved.current = 0; window.focus() }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || document.pointerLockElement) return
    moved.current += Math.abs(e.clientX - drag.current.x) + Math.abs(e.clientY - drag.current.y)
    R.look.yaw += (e.clientX - drag.current.x) * 0.004
    R.look.pitch -= (e.clientY - drag.current.y) * 0.004
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const moved = useRef(0)
  const onUp = () => {
    // clique sem arrastar: prende o mouse na cena
    if (drag.current && moved.current < 4 && screen === 'run' && !document.pointerLockElement) {
      try { const r = viewRef.current?.requestPointerLock() as unknown; if (r instanceof Promise) r.catch(() => {}) } catch { /* navegador sem suporte: segue no arrastar */ }
    }
    drag.current = null
  }

  const hold = (lvl: number) => ({
    onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); M.pull = lvl },
    onPointerUp: () => { M.pull = 0 }, onPointerLeave: () => { M.pull = 0 }, onPointerCancel: () => { M.pull = 0 },
  })

  const fotoEq = foto ? EQUIP.find(e => e.id === foto.id) : undefined, fotoN = fotoEq?.fotos.length ?? 0, fotoIt = fotoEq?.fotos[(foto?.i ?? 0) % Math.max(1, fotoN)]
  const secs = Math.round((tEnd.current - t0.current) / 1000)
  const max = steps.length * 10

  return (
    <div className="app">
      <div className="view" ref={viewRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => { drag.current = null }}>
        <Canvas camera={{ fov: 62, near: 0.05, far: 1600, position: [-9.5, 1.7, -7.2] }} dpr={[1, 1.5]} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <color attach="background" args={['#bccad3']} />
          <fog attach="fog" args={['#bccad3', 90, 620]} />
          <hemisphereLight args={['#eef4f8', '#6d7173', 1.25]} />
          <directionalLight position={[30, 60, 45]} intensity={1.7} />
          <ambientLight intensity={0.22} />
          <Scene run={screen === 'run'} />
        </Canvas>
        {/* botoes "Foto real" presos aos equipamentos (a posicao na tela vem de scene/Highlights.tsx) */}
        {screen === 'run' && EQUIP.filter(e => e.fotos.length > 0).map(e => (
          <button key={e.id} className="fototag" style={{ display: 'none' }} ref={el => { EQ.els[e.id] = el }} title={e.nome}
            onPointerDown={ev => ev.stopPropagation()} onPointerUp={ev => ev.stopPropagation()}
            onClick={() => { if (document.pointerLockElement) document.exitPointerLock(); setFoto({ id: e.id, i: 0 }) }}>
            <i />Foto real<kbd>I</kbd>
          </button>
        ))}
      </div>

      {screen === 'run' && step && (
        <>
          <div className="top">
            <div className="pill"><b>{NOME[mode]}</b><span>{mode >= 3 ? local : `Passo ${idx + 1} de ${steps.length} · ${step.title}`}</span></div>
          </div>
          <div className="bar"><i style={{ width: `${(idx / steps.length) * 100}%` }} /></div>

          {/* coluna da direita: pontos e, logo abaixo, o quiz */}
          <div className="side">
            <div className="pill right">
              {mode >= 3 ? <span>Locais visitados <b>{seen.length} de {PONTOS.length}</b></span> : <><span>Pontos <b>{score}</b></span><span>Erros <b>{errors}</b></span></>}
              <button className="mini" onClick={() => setDados(true)}>Dados</button>
              {mode < 3 && <button className="mini" onClick={() => start(3)}>Sair da manobra</button>}
            </div>
          <div className="panel">
            {phase === 'free' && anc.ctx === 'anchor' && (
              <>
                <h2>Guincho de âncora · arriar o ferro</h2>
                <ol className="proc">
                  {PASSOS.map((q, n) => <li key={n} className={n < anc.i ? 'ok' : n === anc.i && anc.bad ? 'falta' : ''}>{n < anc.i || (n === anc.i && anc.bad) ? q.t : '· · ·'}</li>)}
                </ol>
                <div className="estado"><span>Guincho <b>{anc.power ? 'ligado' : 'desligado'}</b></span><span>Freio <b>{anc.brake > 0.95 ? 'atuado' : anc.brake < 0.05 ? 'aberto' : `${Math.round(anc.brake * 100)} %`}</b></span><span>Mordente <b>{anc.stopper ? 'baixado' : 'levantado'}</b></span><span>Amarra paga <b>{anc.out.toFixed(1)} m</b></span><span>Quartéis na água <b>{anc.nq} de {ORDER}</b></span><span>Ferro <b>{anc.fase}</b></span><span>Erros <b>{anc.errs}</b></span></div>
                <div className="estado"><span>Profundidade <b>{DEPTH} m</b></span><span>Borda livre <b>{WATER.toFixed(1)} m</b></span><span>Fator <b>{FACTOR}</b></span><span>Filame <b>({DEPTH} + {WATER.toFixed(1)}) × {FACTOR} = {FILAME.toFixed(0)} m ≈ {ORDER} quartéis de {CHAIN.shot} m</b></span></div>
                {anc.radio && <div className="msg good">{anc.radio}</div>}
                {anc.msg && <div className={`msg ${anc.bad ? 'bad' : 'good'}`}>{anc.msg}</div>}
                {anc.done && <div className="msg good">Manobra concluída com {anc.errs} erro(s). N recomeça.</div>}
                <div className="foot"><span className="src">Chegue perto de cada elemento e use E e C; V troca a câmera (executante, costado, ferro de perto, fundo do mar, paiol). Um passo esquecido bloqueia a manobra. Fonte: sequência descrita por Gilney, Arte Naval cap. 10 e desenhos do navio irmão; provisórios em docs/MANOBRAS.md</span></div>
              </>
            )}
            {phase === 'free' && anc.ctx === 'tow' && (
              <>
                <h2>Cabo de reboque de emergência</h2>
                <ol className="proc">
                  {PASSOS_REB.map((q, n) => <li key={n} className={n < anc.ti ? 'ok' : n === anc.ti && anc.tbad ? 'falta' : ''}>{n < anc.ti || (n === anc.ti && anc.tbad) ? q : '· · ·'}</li>)}
                </ol>
                <div className="estado"><span>Mangueira <b>{anc.those ? 'conectada' : 'solta'}</b></span><span>Válvula de ar <b>{anc.tvalve ? 'aberta' : 'fechada'}</b></span><span>Cabo pago <b>{anc.tout.toFixed(1)} de {TOW.len} m</b></span><span>Erros <b>{anc.terrs}</b></span></div>
                {anc.tmsg && <div className={`msg ${anc.tbad ? 'bad' : 'good'}`}>{anc.tmsg}</div>}
                <div className="foot"><span className="src">Dois pontos: a válvula branca do piso e a manete do guincho. V troca a câmera (executante, cabo fora da buzina, tambor, AHTS). Emergência de black out total: o navio sem propulsão é rebocado pelo AHTS. Fonte: descrição, fotos e gravação de Gilney (06 e 07/12/2026); comprimento do cabo, posições e AHTS provisórios</span></div>
              </>
            )}
            {phase === 'free' && anc.ctx === 'ladder' && (
              <>
                <h2>Escada quebra-peito</h2>
                <ol className="proc">
                  {PASSOS_ESC.map((q, n) => <li key={n} className={n < anc.li ? 'ok' : n === anc.li && anc.lbad ? 'falta' : ''}>{n < anc.li || (n === anc.li && anc.lbad) ? q : '· · ·'}</li>)}
                </ol>
                <div className="estado"><span>Escada arriada <b>{anc.lout.toFixed(1)} de {LEN.toFixed(1)} m</b></span><span>Erros <b>{anc.lerrs}</b></span></div>
                {anc.lmsg && <div className={`msg ${anc.lbad ? 'bad' : 'good'}`}>{anc.lmsg}</div>}
                <div className="foot"><span className="src">A escada fica dobrada sob a lona, entre as balsas; é arriada à mão depois de lançar as balsas e fica presa a bordo por duas manilhas. V mostra a escada no costado. Fonte: descrição e fotos de Gilney (07/12/2026); comprimento e posição provisórios</span></div>
              </>
            )}
            {phase === 'free' && anc.ctx === 'raft' && (
              <>
                <h2>Balsa salva-vidas · lançamento</h2>
                <div className="estado"><span><b>{anc.rnome}</b></span></div>
                <div className="opts">
                  {ACOES.map((j, n) => <button key={j} className={`opt ${j < anc.ri ? 'good' : ''}`} disabled={j < anc.ri} onClick={() => pickRaft(n)}><i>{n + 1}</i>{PASSOS_BALSA[j].t}</button>)}
                </div>
                <div className="estado"><span>Passos feitos <b>{anc.ri} de {PASSOS_BALSA.length}</b></span><span>Erros <b>{anc.rerrs}</b></span></div>
                {anc.rmsg && <div className={`msg ${anc.rbad ? 'bad' : 'good'}`}>{anc.rmsg}</div>}
                {anc.rdone && <div className="msg good">Manobra concluída com {anc.rerrs} erro(s). N recomeça.</div>}
                <div className="foot"><span className="src">Escolha as ações na ordem certa (teclas 1 a 5); a câmera mostra cada passo. Em cada berço, primeiro a balsa de baixo e depois a de cima. Fonte: sequência e fotos de Gilney (06 e 07/12/2026)</span></div>
              </>
            )}
            {phase === 'free' && anc.ctx === 'boat' && (
              <>
                <h2>Baleeira nº 2 · ponto de manobra</h2>
                <div className="opts">
                  <button className="opt" onClick={() => start(1)}><i>E</i>Descida pelo convés: procedimento do Mestre de Cabotagem ({MODO1.length} passos)</button>
                  <button className="opt" onClick={() => start(2)}><i>C</i>Abandono em emergência: acionamento remoto pelo timoneiro ({MODO2.length} passos)</button>
                </div>
                <div className="foot"><span className="src">Cada passo é uma pergunta; resposta errada conta erro e o passo não é executado.</span></div>
              </>
            )}
            {phase === 'free' && anc.ctx === 'rota' && (
              <>
                <h2>Ande pelo navio até um ponto de manobra</h2>
                <ul className="rota">
                  {PONTOS.map(q => <li key={q.id} className={seen.includes(q.id) ? 'ok' : ''}>{q.label}</li>)}
                </ul>
                <div className="foot"><span className="src">Pontos de manobra: baleeira nº 2 (Deck C, junto ao guincho), balsa (quina de ré do Deck B, bombordo) e guincho de âncora (castelo de proa). <button className="link" onClick={() => setDados(true)}>Dados e fontes</button></span></div>
              </>
            )}
            {phase !== 'hold' && phase !== 'free' && (
              <>
                <h2>{step.q}</h2>
                <div className="opts">
                  {opts.map((o, n) => {
                    const isWrong = wrong.includes(o.i), isOk = phase !== 'ask' && o.ok
                    return (
                      <button key={o.i} disabled={phase !== 'ask' || isWrong} className={`opt ${isWrong ? 'bad' : ''} ${isOk ? 'good' : ''}`} onClick={() => pick(o)}><i>{n + 1}</i>{o.t}</button>
                    )
                  })}
                </div>
                {phase === 'ask' && why && <div className="msg bad">{why}</div>}
                {phase !== 'ask' && <div className="msg good">{step.done}</div>}
                <div className="foot">
                  <span className="src">Fonte: {step.src}</span>
                  {phase === 'ok' && <button className="go" onClick={next}>Continuar ↵</button>}
                  {phase === 'anim' && <span className="src">Executando…</span>}
                </div>
              </>
            )}
            {phase === 'hold' && (
              <>
                <h2>{step.instr}</h2>
                <div className="pulls">
                  <button className={`pull ${hud.pull === 1 ? 'on' : ''}`} {...hold(1)}>PUXADA LEVE<small>segure · Espaço{locked ? ' ou botão esquerdo' : ''}</small></button>
                  <button className={`pull strong ${hud.pull === 2 ? 'on' : ''}`} {...hold(2)}>PUXADA FORTE<small>segure · F{locked ? ' ou botão direito' : ''}</small></button>
                </div>
                {warn && <div className="msg bad">{warn}</div>}
                <div className="foot"><span className="src">Fonte: {step.src}</span></div>
              </>
            )}
          </div>
          </div>

          {locked && <div className="cross" />}
          {anc.rcap && <div className="corte"><b>Balsa salva-vidas</b><span>{anc.rcap}</span></div>}
          {anc.tview > 0 && <div className="corte"><b>{VISTAS_REB[anc.tview]}</b><span>{anc.tview === 1 ? 'O cabo passa pela buzina e o soquete da ponta desce por fora do costado, até perto da água.' : anc.tview === 2 ? 'O cabo, acomodado no tambor, sai por cima, passa por dentro do cabeço e segue para a buzina. No fim do cabo, o batente topa no cabeço.' : anc.tcap || 'Depois que o batente topa no cabeço, o AHTS vem buscar o soquete.'} V troca a câmera.</span></div>}
          {anc.lcap && <div className="corte"><b>Escada quebra-peito e balsa</b><span>{anc.lcap}</span></div>}
          {anc.lview > 0 && <div className="corte"><b>Escada quebra-peito no costado</b><span>Presa em cima pelas duas manilhas, a escada desce encostada no costado até perto da água. V volta ao executante.</span></div>}
          {anc.view > 0 && <div className="corte"><b>{VISTAS[anc.view]}</b><span>{VISTA_TXT[anc.view]} V troca a câmera.</span></div>}
          {anc.nome && !anc.rcap && <div className="acao"><b>{anc.nome}</b><span>{anc.keys}</span></div>}
          <div className="gauge">
            <div><span>Local</span><b className="loc">{local}</b></div>
            {mode < 3 && <>
            <div><span>Descida restante</span><b>{hud.h.toFixed(1)} m</b></div>
            <div><span>Velocidade</span><b>{hud.v.toFixed(0)} m/min</b></div>
            <div><span>Braço do turco</span><b>{hud.sw >= 1 ? 'rebatido' : hud.sw > 0 ? `${Math.round(hud.sw * 100)} %` : 'estivado'}</b></div>
            <div><span>Freio</span><b className={hud.pull ? 'open' : ''}>{hud.pull ? 'aberto' : 'aplicado'}</b></div>
            </>}
          </div>
          <div className="hint">
            {step.cam.frame === 'boat' ? (
              <span>Neste passo o executante está na baleeira e não anda · {locked ? 'mova o mouse para olhar · Esc ou Q solta o mouse' : 'clique na cena para olhar com o mouse'}</span>
            ) : (
              <>
                {(['w', 'a', 's', 'd'] as const).map(k => <kbd key={k} className={hud.keys.includes(k) ? 'on' : ''}>{k.toUpperCase()}</kbd>)}
                <span>{hud.blocked ? 'caminho bloqueado: contorne o obstáculo' : locked ? 'anda · mova o mouse para olhar · 1 a 4 respondem · Enter continua · Esc ou Q solta o mouse' : 'anda · clique na cena para olhar com o mouse · R volta ao ponto do passo'}</span>
              </>
            )}
          </div>
        </>
      )}

      {screen === 'end' && (
        <div className="overlay soft">
          <div className="card menu">
            <div className="kicker">{NOME[mode]}</div>
            <h1>Baleeira na água</h1>
            <div className="res">
              <div><b>{score}</b><span>de {max} pontos</span></div>
              <div><b>{errors}</b><span>erros</span></div>
              <div><b>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</b><span>tempo</span></div>
            </div>
            <p>{errors === 0 ? 'Manobra executada sem erros.' : 'Repita o modo para fixar os passos em que houve erro.'}</p>
            <div className="row">
              <button className="go" onClick={() => start(mode)}>Repetir</button>
              <button className="go ghost" onClick={() => start(mode === 1 ? 2 : 1)}>Ir para o outro modo</button>
              <button className="go ghost" onClick={() => start(3)}>Voltar a andar pelo navio</button>

            </div>
          </div>
        </div>
      )}

      {dados && (
        <div className="overlay" onClick={() => setDados(false)}>
          <div className="card wide" onClick={e => e.stopPropagation()}>
            <h1>Dados usados e fontes</h1>
            <table>
              <thead><tr><th>Item</th><th>Valor no simulador</th><th>Fonte</th></tr></thead>
              <tbody>
                {DADOS.map(d => (
                  <tr key={d.item}><td>{d.item}</td><td>{d.valor}{d.provisorio && <em>PROVISÓRIO</em>}</td><td>{d.fonte}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="fine">Baleeira de {BOAT.persons} pessoas; nível da água em {Math.abs(WATER_Y).toFixed(1)} m abaixo do convés; alta velocidade de {(WINCH.lowerMax * 60).toFixed(0)} m/min.</p>
            <button className="go" onClick={() => setDados(false)}>Fechar</button>
          </div>
        </div>
      )}
      {foto && fotoEq && fotoIt && (
        <div className="fotopop" onClick={() => setFoto(null)}>
          <figure onClick={ev => ev.stopPropagation()}>
            <header><b>{fotoEq.nome}</b><span>foto real · {((foto.i % fotoN) + 1)} de {fotoN}</span><button onClick={() => setFoto(null)}>Fechar (Esc)</button></header>
            <img src={FOTOS[fotoIt.k]} alt={fotoEq.nome} />
            <figcaption><p>{fotoIt.leg}</p></figcaption>
            {fotoN > 1 && <nav><button onClick={() => setFoto({ id: foto.id, i: foto.i + fotoN - 1 })}>‹ Anterior</button><button onClick={() => setFoto({ id: foto.id, i: foto.i + 1 })}>Próxima ›</button></nav>}
          </figure>
        </div>
      )}
    </div>
  )
}
