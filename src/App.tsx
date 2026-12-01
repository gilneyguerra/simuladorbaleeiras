import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Station } from './scene/Station'
import { Lifeboat } from './scene/Lifeboat'
import { Hands } from './scene/Hands'
import { Rig, Marker } from './scene/Rig'
import { MODO1, MODO2, type Step } from './sim/steps'
import { M, R, S, T, pose, resetSim, setGesture, type Keys } from './sim/state'
import { BOAT, DADOS, WATER_Y, WINCH } from './sim/dims'

type Screen = 'menu' | 'run' | 'end'
type Phase = 'ask' | 'anim' | 'ok' | 'hold'
const STEPS = { 1: MODO1, 2: MODO2 }
const NOME = { 1: 'Modo 1: descida pelo convés (procedimento do MCB)', 2: 'Modo 2: abandono em emergência (acionamento remoto)' }

/** Leva a cena direto ao inicio de um passo (usado por ?modo=1&passo=5 e pelo botao de reinicio). */
function jumpTo(mode: 1 | 2, idx: number) {
  resetSim(mode)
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
  const [screen, setScreen] = useState<Screen>('menu')
  const [mode, setMode] = useState<1 | 2>(1)
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [wrong, setWrong] = useState<number[]>([])
  const [why, setWhy] = useState('')
  const [score, setScore] = useState(0)
  const [errors, setErrors] = useState(0)
  const [warn, setWarn] = useState('')
  const [dados, setDados] = useState(false)
  const [hud, setHud] = useState({ h: 0, v: 0, sw: 0, pull: 0 })
  const [seed, setSeed] = useState(1)
  const t0 = useRef(0), tEnd = useRef(0), stepErr = useRef(0)
  const steps = STEPS[mode]
  const step: Step | undefined = steps[idx]

  const enter = useCallback((m: 1 | 2, i: number) => {
    const s = STEPS[m][i]
    R.step = s; R.fired = false; R.look.yaw = 0; R.look.pitch = 0; M.pull = 0
    stepErr.current = 0
    setWrong([]); setWhy(''); setWarn('')
    setGesture(s.kind === 'hold' ? s.gesture ?? 'pull' : 'idle')
    setPhase(s.kind === 'hold' ? 'hold' : 'ask')
    setIdx(i)
  }, [])

  const start = useCallback((m: 1 | 2, i = 0) => {
    jumpTo(m, i); setMode(m); setScore(0); setErrors(0); setSeed(Math.floor(Math.random() * 1e6))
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
    if (m === 1 || m === 2) start(m, Math.min(Math.max(0, p - 1), STEPS[m].length - 1))
    // auxilio de teste: ?puxar=1 ou 2 mantem o cabo puxado nos passos interativos
    const px = Number(q.get('puxar'))
    if (px === 1 || px === 2) setInterval(() => { if (R.step?.kind === 'hold') M.pull = px }, 100)
  }, [start])

  // leituras do painel
  useEffect(() => {
    if (screen !== 'run') return
    const id = setInterval(() => { const p = pose(); setHud({ h: p.toWater, v: M.speed * 60, sw: M.swing, pull: M.pull }) }, 120)
    return () => clearInterval(id)
  }, [screen])

  // teclado: WASD anda, R volta ao ponto do passo, espaco = puxada leve, F = puxada forte
  useEffect(() => {
    const MOVE: Record<string, 'w' | 'a' | 's' | 'd'> = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' }
    const dn = (e: KeyboardEvent) => {
      if (MOVE[e.code]) { R.keys[MOVE[e.code]] = true; e.preventDefault() }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') R.keys.run = true
      if (e.code === 'KeyR') R.home = true
      if (R.step?.kind !== 'hold') return
      if (e.code === 'Space') { M.pull = 1; e.preventDefault() }
      if (e.code === 'KeyF') M.pull = 2
    }
    const up = (e: KeyboardEvent) => {
      if (MOVE[e.code]) R.keys[MOVE[e.code]] = false
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') R.keys.run = false
      if (e.code === 'Space' || e.code === 'KeyF') M.pull = 0
    }
    const blur = () => { Object.assign(R.keys, { w: false, a: false, s: false, d: false, run: false }); M.pull = 0 }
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

  // olhar em volta arrastando
  const drag = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY } }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    R.look.yaw += (e.clientX - drag.current.x) * 0.004
    R.look.pitch -= (e.clientY - drag.current.y) * 0.004
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const onUp = () => { drag.current = null }

  const hold = (lvl: number) => ({
    onPointerDown: (e: React.PointerEvent) => { e.stopPropagation(); M.pull = lvl },
    onPointerUp: () => { M.pull = 0 }, onPointerLeave: () => { M.pull = 0 }, onPointerCancel: () => { M.pull = 0 },
  })

  const secs = Math.round((tEnd.current - t0.current) / 1000)
  const max = steps.length * 10

  return (
    <div className="app">
      <div className="view" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}>
        <Canvas camera={{ fov: 62, near: 0.05, far: 1600, position: [-9.5, 1.7, -7.2] }} dpr={[1, 1.75]} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <color attach="background" args={['#bccad3']} />
          <fog attach="fog" args={['#bccad3', 90, 620]} />
          <hemisphereLight args={['#eef4f8', '#6d7173', 1.25]} />
          <directionalLight position={[30, 60, 45]} intensity={1.7} />
          <ambientLight intensity={0.22} />
          <Rig />
          <Station />
          <Lifeboat />
          {screen === 'run' && <Hands />}
          {screen === 'run' && <Marker />}
        </Canvas>
      </div>

      {screen === 'menu' && (
        <div className="overlay">
          <div className="card menu">
            <div className="kicker">Laguna Star · Baleeira nº 2 · KISS1000 / VIP1000 / W80L</div>
            <h1>Simulador de Baleeiras</h1>
            <p>Você vê a manobra em primeira pessoa e executa cada passo respondendo ao quiz, até a baleeira chegar à água.</p>
            <button className="mode" onClick={() => start(1)}>
              <b>Modo 1: descida pelo convés</b>
              <span>Procedimento do Mestre de Cabotagem, na ordem do vídeo gravado a bordo. {MODO1.length} passos.</span>
            </button>
            <button className="mode" onClick={() => start(2)}>
              <b>Modo 2: abandono em emergência</b>
              <span>Todos embarcam; o timoneiro puxa o cabo de acionamento remoto e a baleeira desce. {MODO2.length} passos.</span>
            </button>
            <button className="link" onClick={() => setDados(true)}>Dados usados e fontes</button>
            <p className="fine">Ferramenta de treinamento. Não substitui o procedimento de bordo nem o manual do fabricante. Itens marcados como PROVISÓRIO não têm fonte confirmada.</p>
          </div>
        </div>
      )}

      {screen === 'run' && step && (
        <>
          <div className="top">
            <div className="pill"><b>{NOME[mode]}</b><span>Passo {idx + 1} de {steps.length} · {step.title}</span></div>
            <div className="pill right">
              <span>Pontos <b>{score}</b></span><span>Erros <b>{errors}</b></span>
              <button className="mini" onClick={() => setDados(true)}>Dados</button>
              <button className="mini" onClick={() => { R.step = null; setScreen('menu'); jumpTo(1, 0) }}>Sair</button>
            </div>
          </div>
          <div className="bar"><i style={{ width: `${(idx / steps.length) * 100}%` }} /></div>

          <div className="gauge">
            <div><span>Descida restante</span><b>{hud.h.toFixed(1)} m</b></div>
            <div><span>Velocidade</span><b>{hud.v.toFixed(0)} m/min</b></div>
            <div><span>Braço do turco</span><b>{hud.sw >= 1 ? 'rebatido' : hud.sw > 0 ? `${Math.round(hud.sw * 100)} %` : 'estivado'}</b></div>
            <div><span>Freio</span><b className={hud.pull ? 'open' : ''}>{hud.pull ? 'aberto' : 'aplicado'}</b></div>
          </div>

          <div className="dock"><div className="panel">
            {phase !== 'hold' && (
              <>
                <h2>{step.q}</h2>
                <div className="opts">
                  {opts.map(o => {
                    const isWrong = wrong.includes(o.i), isOk = phase !== 'ask' && o.ok
                    return (
                      <button key={o.i} disabled={phase !== 'ask' || isWrong} className={`opt ${isWrong ? 'bad' : ''} ${isOk ? 'good' : ''}`} onClick={() => pick(o)}>{o.t}</button>
                    )
                  })}
                </div>
                {phase === 'ask' && why && <div className="msg bad">{why}</div>}
                {phase !== 'ask' && <div className="msg good">{step.done}</div>}
                <div className="foot">
                  <span className="src">Fonte: {step.src}</span>
                  {phase === 'ok' && <button className="go" onClick={next}>Continuar</button>}
                  {phase === 'anim' && <span className="src">Executando…</span>}
                </div>
              </>
            )}
            {phase === 'hold' && (
              <>
                <h2>{step.instr}</h2>
                <div className="pulls">
                  <button className={`pull ${hud.pull === 1 ? 'on' : ''}`} {...hold(1)}>PUXADA LEVE<small>segure · tecla Espaço</small></button>
                  <button className={`pull strong ${hud.pull === 2 ? 'on' : ''}`} {...hold(2)}>PUXADA FORTE<small>segure · tecla F</small></button>
                </div>
                {warn && <div className="msg bad">{warn}</div>}
                <div className="foot"><span className="src">Fonte: {step.src}</span></div>
              </>
            )}
          </div></div>
          <div className="hint">{step.cam.frame === 'boat' ? 'Arraste para olhar em volta' : 'W A S D: vante, esquerda, ré, direita · Shift corre · arraste para olhar · R volta ao ponto do passo'}</div>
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
              <button className="go ghost" onClick={() => { R.step = null; jumpTo(1, 0); R.step = MODO1[0]; setScreen('menu') }}>Menu</button>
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
    </div>
  )
}
