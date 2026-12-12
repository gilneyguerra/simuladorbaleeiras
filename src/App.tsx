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
import { A, ALVO, CHAIN, DEPTH, FACTOR, FILAME, ORDER, PASSOS, VISTAS, VISTA_TXT, WATER, act, ferro, nextView, prompt, resetAnchor } from './sim/anchor'
import { ACOES, B as RB, PASSOS_BALSA, pickRaft, resetRack, resetRafts } from './sim/raft'
import { L as LD, LADS, LEN, PASSOS_ESC, ladAct, ladPrompt, ladUp, nextLadView, resetLadder } from './sim/ladder'
import { BOAT_HP } from './sim/nav'
import { wake } from './sim/sfx'
import { Avatar } from './scene/Avatar'
import { CANHOES, F as FM, foamAct, foamPrompt, foamSel, monHold, monPrompt, resetFoam } from './sim/heli'
import { J as JMP, SALTOS, destino } from './sim/jump'
import { G as FG, PECAS, PICK, fireAct, firePrompt, fireVisor, resetFire, vestido } from './sim/fire'
import { AB, ALARMES, NPE, PASSOS_PE, alarmeLiga, alarmePara, musterC, musterE, musterPick, musterPrompt, passo, resetMuster } from './sim/muster'
import { MusterCrew } from './scene/Muster'
import { BL, EB, VISTAS_BAL, balB, balC, balE, balG, balM, balPrompt, balResumo, balX, resetBaleeiras } from './sim/baleeiras'
import { RS, VISTAS_BOTE, alturaAgua, rescueB, rescueC, rescueE, rescueM, rescuePrompt, resetRescue } from './sim/rescue'
import { PASSOS_REB, T as TW, TOW, VISTAS_REB, nextTowView, resetTow, towAct, towHud, towKey, towPrompt, tug } from './sim/tow'
import { DECK_A, DECK_B, placeName } from './sim/nav'
import { M, R, S, T, pose, resetSim, setGesture, type Keys, ZOOM, K15 } from './sim/state'
import { BOAT, DADOS, WATER_Y, WINCH } from './sim/dims'

const AJUDA: Record<string, string> = {
  "anchor": "Chegue perto de cada elemento e use E e C; V troca a câmera (executante, costado, ferro de perto, fundo do mar, paiol). Um passo esquecido bloqueia a manobra. Fonte: sequência descrita por Gilney, Arte Naval cap. 10 e desenhos do navio irmão; provisórios em docs/MANOBRAS.md",
  "tow": "Dois pontos: a válvula branca do piso e a manete do guincho. V troca a câmera (executante, cabo fora da buzina, tambor, AHTS). Emergência de black out total: o navio sem propulsão é rebocado pelo AHTS. Fonte: descrição, fotos e gravação de Gilney (06 e 07/12/2026); comprimento do cabo, posições e AHTS provisórios",
  "ladder": "A escada fica dobrada sob a lona, entre as balsas; é arriada à mão depois de lançar as balsas e fica presa a bordo por duas manilhas. V mostra a escada no costado. Fonte: descrição e fotos de Gilney (07/12/2026); comprimento e posição provisórios",
  "raft": "Escolha as ações na ordem certa (teclas 1 a 5); a câmera mostra cada passo. Em cada berço, primeiro a balsa de baixo e depois a de cima. Fonte: sequência e fotos de Gilney (06 e 07/12/2026)",
  "boat": "Cada passo é uma pergunta; resposta errada conta erro e o passo não é executado.",
  "rota": "Pontos de manobra: baleeira nº 2 (Deck C, junto ao guincho), balsa (quina de ré do Deck B, bombordo) e guincho de âncora (castelo de proa)."
}

type Screen = 'menu' | 'run' | 'end'
type Phase = 'ask' | 'anim' | 'ok' | 'hold' | 'free'
type Mode = 1 | 2 | 3 | 4
const STEPS = { 1: MODO1, 2: MODO2, 3: LIVRE, 4: PROA }
const NOME = { 1: 'Modo 1: descida pelo convés (procedimento do MCB)', 2: 'Modo 2: abandono em emergência (acionamento remoto)', 3: 'Laguna Star · andar livre e pontos de manobra', 4: 'Laguna Star · andar livre e pontos de manobra' }

// Pontos do percurso livre. Marcados quando o executante passa por eles.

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
      {run && <MusterCrew />}
      {run && <Hands />}
      {run && <Body />}
      {run && <Avatar />}
    </>
  )
})

/** Leva a cena direto ao inicio de um passo (usado por ?modo=1&passo=5 e pelo botao de reinicio). */
function jumpTo(mode: Mode, idx: number) {
  resetSim(mode === 2 ? 2 : 1)
  STEPS[mode].slice(0, idx).forEach(s => {
    if (s.kind === 'quiz') s.act?.()
    else if (s.goal === 'swing') M.swing = 1
    else if (s.goal === 'lashF' || s.goal === 'lashA') T[s.goal] = 0
    else if (s.goal === 'up') { M.afloat = false; M.drop = 0; M.swing = K15 }
    else if (s.goal === 'crank') M.swing = 0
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

/** Painel da manobra (Gilney, 10/12/2026): fica no canto de cima, a esquerda, fora da frente das maos; cada tecla numa linha,
 *  com a tecla em destaque e a acao ao lado. O texto das dicas continua vindo dos modulos de cada manobra, separado por " · ". */
const TECLA = /^(teclas? .{1,10}|[A-Z0-9]( e [A-Z0-9])?|Espaço|Enter|Shift|Clique|Mouse)(\s*\(segurar\))?$/i
function Teclas({ keys }: { keys: string }) {
  const itens = keys.split(' · ').map(t => t.trim()).filter(Boolean)
  return <div className="tk">{itens.map((it, i) => {
    const c = it.indexOf(':'), esq = c > 0 ? it.slice(0, c).trim() : ''
    if (!esq || !TECLA.test(esq)) return <div key={i} className="tk-i">{it}</div>
    const seg = /\(segurar\)/i.test(esq), k = esq.replace(/\s*\(segurar\)/i, '').replace(/^teclas?\s+/i, ''), txt = it.slice(c + 1).trim()
    return <div key={i} className="tk-l"><span className="tk-k">{k}</span><span className="tk-t">{txt.charAt(0).toUpperCase() + txt.slice(1)}{seg && <em>segurar</em>}</span></div>
  })}</div>
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('run')
  const [foto, setFoto] = useState<{ id: string; i: number } | null>(null), fotoRef = useRef(foto); fotoRef.current = foto
  const [mode, setMode] = useState<Mode>(1)
  const [local, setLocal] = useState('')
  const [idx, setIdx] = useState(0)
  const [phase, setPhase] = useState<Phase>('ask')
  const [wrong, setWrong] = useState<number[]>([])
  const [why, setWhy] = useState('')
  const [score, setScore] = useState(0)
  const [errors, setErrors] = useState(0)
  const [warn, setWarn] = useState('')
  const [dados, setDados] = useState(false)
  const [eqMenu, setEqMenu] = useState(false)
  const [alMenu, setAlMenu] = useState(false)
  // menus: painel completo recolhido por padrao (Tab), tela limpa (H), ajuda (?), dica de teclas que some depois de andar
  const [painel, setPainel] = useState(false), [limpa, setLimpa] = useState(false), [ajuda, setAjuda] = useState(false), [dica, setDica] = useState(true)
  const andou = useRef(0)
  // visao em primeira pessoa (so as maos) ou em terceira pessoa (executante visto de tras e de cima): tecla T ou botao
  const [tp, setTp] = useState<0 | 1>(() => { try { return localStorage.getItem('simulador-baleeiras.visao') === '3' ? 1 : 0 } catch { return 0 } })
  useEffect(() => { M.tp = tp; try { localStorage.setItem('simulador-baleeiras.visao', tp ? '3' : '1') } catch { /* sem armazenamento */ } }, [tp])
  const visao = () => setTp(v => (v ? 0 : 1))
  // tela cheia: esconde a barra de endereco, as abas e os favoritos do navegador. O navegador so aceita o pedido a partir
  // de um clique ou tecla, entao ela entra sozinha no primeiro clique na pagina (uma vez por abertura) e pelo botao
  const [cheia, setCheia] = useState(false)
  const telaCheia = (liga?: boolean) => { const on = !!document.fullscreenElement, quer = liga ?? !on
    try { if (quer && !on) void document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); else if (!quer && on) void document.exitFullscreen().catch(() => {}) } catch { /* navegador sem tela cheia */ } }
  useEffect(() => {
    const muda = () => setCheia(!!document.fullscreenElement)
    let feito = false
    const primeiro = () => { if (feito) return; feito = true
      let quer = true; try { quer = localStorage.getItem('simulador-baleeiras.cheia') !== '0' } catch { /* sem armazenamento */ }
      if (quer && !navigator.webdriver) telaCheia(true) }
    document.addEventListener('fullscreenchange', muda); window.addEventListener('pointerdown', primeiro)
    return () => { document.removeEventListener('fullscreenchange', muda); window.removeEventListener('pointerdown', primeiro) }
  }, [])
  const botaoCheia = () => { const vai = !document.fullscreenElement; try { localStorage.setItem('simulador-baleeiras.cheia', vai ? '1' : '0') } catch { /* idem */ } telaCheia(vai) }
  // Recomecar (botao na faixa do topo e tecla N): os equipamentos da manobra em curso voltam para a condicao inicial
  const [rec, setRec] = useState(0)
  const recRef = useRef(() => {})
  const [aviso, setAviso] = useState(true)
  const [hud, setHud] = useState({ h: 0, v: 0, sw: 0, pull: 0, keys: '', blocked: false })
  const [anc, setAnc] = useState({ mv: { r: null as ReturnType<typeof balResumo>, view: 0, msg: '', bad: false }, rs: { cam: 0, rec: false, motor: 0, bordo: false, ct: 0, view: 0, nav: false, nos: 0, s: 0, alt: 0, pino: true, cinta: true, ls: false, crank: false, mao: false, msg: '', bad: false, cw: false }, ab: { al: -1, cab: 0, nome: '', colete: 0, cartao: 0, num: 0, pres: false, n: 0, msg: '', bad: false, fim: '', passo: 0, est: 0 }, fg: { on: PECAS.map(() => false), sel: 0, msg: '', bad: false, visor: false, porta: false }, fm: { open: [false, false, false], sel: 0, msg: '', bad: false, hold: -1, near: -1, yaw: 0, elev: 0, hit: false }, tx: { tie: false, plt: false, pv: false, tOpen: 0, press: 0, shots: 6, safe: false, elev: 0, ahts: -1, wait: false, voo: false, hit: false }, falta: 99, brake: 1, stopper: 1, pin: 1, cable: 1, area: false, power: false, view: 0, nq: 0, radio: '', fase: '', out: 0, msg: '', bad: false, i: 0, errs: 0, done: false, nome: '', keys: '', ctx: 'rota' as 'rota' | 'anchor' | 'raft' | 'boat' | 'tow' | 'ladder' | 'foam' | 'fire' | 'monitor' | 'muster' | 'rescue' | 'crank', rnome: '', li: 0, lerrs: 0, lout: 0, lmsg: '', lbad: false, lview: 0, lcap: '', ti: 0, terrs: 0, tout: 0, tmsg: '', tbad: false, tview: 0, tcap: '', those: false, tvalve: false, ri: 0, rerrs: 0, rdone: false, rmsg: '', rbad: false, rcap: '' })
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
    jumpTo(m, i); if (m >= 3) { resetAnchor(); resetRafts(); resetTow(); resetLadder(true) } setMode(m); setScore(0); setErrors(0); setSeed(Math.floor(Math.random() * 1e6))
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
    // auxilio de teste: ?vista=1..5 abre o bote de resgate nessa vista de camera
    const vq = Number(q.get('vista')); if (vq >= 1 && vq <= 5) setTimeout(() => { RS.view = vq as typeof RS.view }, 300)
    // auxilio de teste: ?cabo=0 abre com o cabo de energia das quatro baleeiras desligado
    // auxilio de teste: ?gatos=0 mostra os gatos abertos (alavanca embaixo) nas quatro baleeiras, sem soltar a manobra
    if (q.get('gatos') === '0') setTimeout(() => EB.forEach(e => { e.hF = 0; e.hA = 0; e.cinta = 0 }), 700)
    if (q.get('cabo') === '0') setTimeout(() => EB.forEach(e => { e.cabo = 0 }), 700)
    // auxilio de teste: ?escada=1 (sem a lona, enrolada), m (meio arriada) ou 2 (toda arriada)
    const eq = q.get('escada'); if (eq) setTimeout(() => LADS.forEach(l => { l.tarpT = 1; l.tarp = 1; l.out = eq === '2' ? LEN : eq === 'm' ? LEN * 0.3 : 0; l.done = eq === '2' }), 700)
    // auxilio de teste: ?salto=texto poe o tripulante no ponto da lista de saltos cujo nome contem o texto (modo livre)
    const sq = q.get('salto'), sj = sq ? SALTOS.find(j => j.nome.toLowerCase().includes(sq.toLowerCase())) : undefined; if (sj) setTimeout(() => { JMP.req = destino(sj) }, 500)
    const oq = q.get('olho')?.split(',').map(Number); if (oq?.length === 6) (window as unknown as { __olho?: number[] }).__olho = oq
    const gq = q.get('gesto')
    if (gq) setInterval(() => { M.gesture = gq as typeof M.gesture }, 100)
    const px = Number(q.get('puxar'))
    if (px === 1 || px === 2) setInterval(() => { if (R.step?.kind === 'hold') M.pull = px }, 100)
  }, [start])

  // leituras do painel
  useEffect(() => {
    if (screen !== 'run') return
    const id = setInterval(() => { const p = pose(); if (R.keys.w || R.keys.a || R.keys.s || R.keys.d) { andou.current += 0.12; if (andou.current > 6) setDica(false) } setHud({ h: p.toWater, v: M.speed * 60, sw: M.swing, pull: M.pull, keys: (['w', 'a', 's', 'd'] as const).filter(k => R.keys[k]).join(''), blocked: M.blocked })
      const pr = balPrompt() ?? rescuePrompt() ?? ladPrompt() ?? towPrompt() ?? monPrompt() ?? foamPrompt() ?? musterPrompt() ?? firePrompt() ?? prompt(), free = R.step?.kind === 'free'
      const boat = false      // o ponto "Baleeira n. 2 · guincho e turco" (manobras guiadas) saiu do andar livre (Gilney, 11/12/2026)
      nearBoat.current = boat
      const ctx = !free ? 'rota' : (BL.dentro >= 0 || (BL.est >= 0 && (BL.near || BL.mao))) && AB.al < 0 ? 'crank' : RS.near || RS.bordo ? 'rescue' : boat ? 'boat' : (RB.near || RB.busy) && AB.al < 0 ? 'raft' : LD.near >= 0 ? 'ladder' : TW.near ? 'tow' : FM.hold >= 0 || FM.monNear >= 0 ? 'monitor' : FM.near ? 'foam' : FG.near >= 0 && AB.al < 0 ? 'fire' : AB.al >= 0 || AB.fimT > 0 || AB.nc >= 0 || AB.ne >= 0 ? 'muster' : FG.near >= 0 ? 'fire' : M.px > 8.6 && Math.abs(M.py - DECK_B) < 0.4 ? 'anchor' : 'rota'
      setAnc({ mv: { r: balResumo(), view: BL.view, msg: BL.msg, bad: BL.bad }, rs: { cam: RS.cam, rec: RS.v > 0 && RS.pull === 0, motor: RS.motor, bordo: RS.bordo, ct: RS.ct, view: RS.view, nav: RS.bordo && RS.livre, nos: Math.abs(RS.vel) * 1.944, s: RS.s, alt: alturaAgua(), pino: RS.pino, cinta: RS.cinta, ls: RS.ls, crank: RS.crank, mao: RS.mao, msg: RS.msg, bad: RS.bad, cw: RS.cw > 0.5 }, ab: { al: AB.al, cab: AB.cab, nome: AB.nome, colete: AB.colete, cartao: AB.cartao, num: AB.num, pres: AB.pres, n: AB.est >= 0 ? AB.prs[AB.est] : 0, msg: AB.msg, bad: AB.bad, fim: AB.fimT > 0 ? AB.fim : '', passo: passo(), est: AB.est }, fg: { on: [...FG.on], sel: FG.sel, msg: FG.msg, bad: FG.bad, visor: FG.visor, porta: FG.near >= 0 && FG.aberta[FG.near] }, fm: { open: [...FM.open], sel: FM.sel, msg: FM.msg, bad: FM.bad, hold: FM.hold, near: FM.monNear, yaw: FM.hold >= 0 ? Math.atan2(Math.sin(FM.aim[FM.hold].yaw - FM.base[FM.hold]), Math.cos(FM.aim[FM.hold].yaw - FM.base[FM.hold])) : 0, elev: FM.hold >= 0 ? FM.aim[FM.hold].elev : 0, hit: FM.hold >= 0 && !!FM.hit[FM.hold] }, tx: towHud(), falta: ALVO - A.out, brake: A.brake, stopper: A.stopperT, pin: A.pinT, cable: A.cableT, area: A.area, power: A.power, view: A.view, nq: A.nq, radio: A.radio, fase: ctx === 'anchor' ? ferro().fase : '', out: A.out, msg: A.msg, bad: A.bad, i: A.i, errs: A.errs, done: A.done, ctx, ri: RB.i, rerrs: RB.errs, rdone: RB.done, rmsg: RB.msg, rbad: RB.bad, rcap: RB.cap, rnome: RB.nome, li: LADS[Math.max(0, LD.near)].i, lerrs: LADS[Math.max(0, LD.near)].errs, lout: LADS[Math.max(0, LD.near)].out, lmsg: LADS[Math.max(0, LD.near)].msg, lbad: LADS[Math.max(0, LD.near)].bad, lview: LD.view, lcap: LD.desc >= 0 ? LD.cap : '', ti: TW.i, terrs: TW.errs, tout: TW.out, tmsg: TW.msg, tbad: TW.bad, tview: TW.view, tcap: tug().cap, those: TW.hose, tvalve: TW.valveT > 0,
        nome: !free ? '' : boat ? 'Baleeira nº 2 · guincho e turco' : RB.near ? 'Balsa salva-vidas' : pr?.nome ?? '', keys: boat ? 'E: descida pelo convés (procedimento do MCB) · C: abandono em emergência' : RB.near ? 'teclas 1 a 5: escolha a ação no painel · N: recomeçar a manobra' : pr?.keys ?? '' })
      setLocal(R.step?.cam.frame === 'boat' ? 'Baleeira nº 2' : placeName(M.px, M.py, M.pz)) }, 120)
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
      if (e.key === 'Tab') { e.preventDefault(); if (!e.repeat) { setPainel(v => !v); setLimpa(false) } return }
      if (!e.repeat && (e.code === 'KeyH' || e.key === 'h' || e.key === 'H')) { setLimpa(v => !v); return }
      if (!e.repeat && e.code === 'KeyT') { visao(); return }
      if (e.key === 'F1') { e.preventDefault(); if (document.pointerLockElement) document.exitPointerLock(); setAjuda(v => !v); return }
      if (e.key === 'Escape') setAjuda(false)
      const mv = moveKey(e)
      if (mv) { R.keys[mv] = true; e.preventDefault() }
      if (e.key === 'Shift') R.keys.run = true
      wake()
      if (/^[1-4]$/.test(e.key)) keyRef.current.pick(Number(e.key) - 1)
      if (/^[1-3]$/.test(e.key) && FM.near) foamSel(Number(e.key) - 1)
      else if (/^[1-5]$/.test(e.key) && R.step?.kind === 'free') pickRaft(Number(e.key) - 1)
      if (!e.repeat && (e.code === 'KeyV' || e.key === 'v' || e.key === 'V') && R.step?.kind === 'free') { if (RS.bordo && RS.livre) RS.orb = !RS.orb; else if (LD.near >= 0) { A.view = 0; nextLadView() } else if (TW.near) { A.view = 0; nextTowView() } else if (M.px > 8.6 && Math.abs(M.py - DECK_B) < 0.4) nextView(); else { A.view = 0; fireVisor() } }
      if (!e.repeat && (e.code === 'KeyN' || e.key === 'n' || e.key === 'N') && R.step?.kind === 'free') recRef.current()
      if (e.key === 'Enter') { keyRef.current.enter(); e.preventDefault() }
      if ((e.code === 'KeyQ' || e.key === 'q' || e.key === 'Q') && document.pointerLockElement) document.exitPointerLock()
      if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') R.home = true
      if (!e.repeat && e.code === 'KeyB') towKey('b', true)
      if (!e.repeat && e.code === 'KeyG') towKey('g', true)
      if (!e.repeat && (e.code === 'KeyE' || e.key === 'e' || e.key === 'E')) { if (balE(true)) { /* holding points das baleeiras */ } else if (nearBoat.current) keyRef.current.go(1); else if (R.step?.kind === 'free' && rescueE(true)) { /* bote de resgate */ } else if (R.step?.kind === 'free' && FM.hold < 0 && musterE()) { /* rotina do ponto de encontro */ } else if (LD.near >= 0) ladAct(true); else if (TW.near) towAct(1, true); else if (FM.hold >= 0 || FM.monNear >= 0) monHold(); else if (FM.near) foamAct(1); else if (FG.near >= 0) fireAct(1); else act(1, true) }
      if (!e.repeat && (e.code === 'KeyC' || e.key === 'c' || e.key === 'C')) { if (balC()) { /* guardar a manivela */ } else if (nearBoat.current) keyRef.current.go(2); else if (R.step?.kind === 'free' && rescueC(true)) { /* velocidade 2 */ } else if (R.step?.kind === 'free' && musterC()) { /* tampa da caixa de coletes */ } else if (LD.desc >= 0) ladUp(); else if (TW.near) towAct(-1, true); else if (FM.near) foamAct(-1); else if (FG.near >= 0) fireAct(-1); else act(-1, true) }
      if (R.step?.kind === 'free' && !e.repeat && e.code === 'KeyB') { if (!balB()) rescueB() }
      if (R.step?.kind === 'free' && !e.repeat && e.code === 'KeyX') balX()
      if (R.step?.kind === 'free' && !e.repeat && e.code === 'KeyG') balG()
      if (R.step?.kind === 'free' && !e.repeat && e.code === 'KeyM') { if (!balM()) rescueM() }
      if (R.step?.kind === 'free' && ((BL.est >= 0 && BL.near) || (BL.dentro >= 0 && BL.sent)) && !e.repeat) { if (e.code === 'Space' || e.key === ' ') { BL.pull = 1; e.preventDefault() } if (e.code === 'KeyF') BL.pull = 2 }
      if (R.step?.kind === 'free' && (RS.near || RS.bordo) && !e.repeat) { if (e.code === 'Space' || e.key === ' ') { RS.pull = 1; e.preventDefault() } if (e.code === 'KeyF') RS.pull = 2 }   // punho do cabo de acionamento e manivela
      if (R.step?.kind !== 'hold') return
      if (e.code === 'Space' || e.key === ' ') { M.pull = 1; e.preventDefault() }
      if (e.code === 'KeyF' || e.key === 'f' || e.key === 'F') M.pull = 2
    }
    const up = (e: KeyboardEvent) => {
      const mv = moveKey(e)
      if (mv) R.keys[mv] = false
      if (e.key === 'Shift') R.keys.run = false
      if (e.code === 'KeyB') towKey('b', false)
      if (e.code === 'Space' || e.code === 'KeyF' || e.key === ' ') { RS.pull = 0; BL.pull = 0 }
      if (e.code === 'KeyE') { rescueE(false); balE(false) }
      if (e.code === 'KeyC') rescueC(false)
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
    const move = (e: MouseEvent) => { if (!isLocked()) return; R.look.yaw += e.movementX * 0.0024 / ZOOM.z; R.look.pitch -= e.movementY * 0.0024 / ZOOM.z }      // com zoom a mira anda mais devagar
    // scroll do mouse: aproxima o que esta no centro da vista (a mira), ate o zoom maximo; scroll para tras volta
    const roda = (e: WheelEvent) => { if ((e.target as HTMLElement)?.tagName !== 'CANVAS' && !isLocked()) return; ZOOM.alvo = Math.min(ZOOM.max, Math.max(1, ZOOM.alvo * (e.deltaY < 0 ? 1.3 : 1 / 1.3))) }
    window.addEventListener('wheel', roda, { passive: true })
    const down = (e: MouseEvent) => { if (isLocked() && R.step?.kind === 'hold') M.pull = e.button === 2 ? 2 : 1
      if (isLocked() && e.button === 0 && ((FG.near >= 0 && FG.aberta[FG.near]) || musterPick())) PICK.req = [0, 0] }      // armario aberto: clique na peca sob a mira
    const up = () => { if (isLocked()) M.pull = 0 }
    const menu = (e: Event) => { if (isLocked()) e.preventDefault() }
    document.addEventListener('pointerlockchange', change); document.addEventListener('mousemove', move)
    document.addEventListener('mousedown', down); document.addEventListener('mouseup', up); document.addEventListener('contextmenu', menu)
    return () => {
      window.removeEventListener('wheel', roda)
      document.removeEventListener('pointerlockchange', change); document.removeEventListener('mousemove', move)
      document.removeEventListener('mousedown', down); document.removeEventListener('mouseup', up); document.removeEventListener('contextmenu', menu)
    }
  }, [])
  useEffect(() => { if (screen !== 'run' && document.pointerLockElement) document.exitPointerLock() }, [screen])

  // olhar em volta arrastando (quando o mouse nao esta preso)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY }; moved.current = 0; window.focus() }
  const ndc = (e: { clientX: number; clientY: number }): [number, number] | null => { const r = viewRef.current?.getBoundingClientRect(); return r ? [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1] : null }
  const onMove = (e: React.PointerEvent) => {
    PICK.mouse = document.pointerLockElement ? null : ndc(e)
    if (!drag.current || document.pointerLockElement) return
    moved.current += Math.abs(e.clientX - drag.current.x) + Math.abs(e.clientY - drag.current.y)
    R.look.yaw += (e.clientX - drag.current.x) * 0.004
    R.look.pitch -= (e.clientY - drag.current.y) * 0.004
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const moved = useRef(0)
  const onUp = (e: React.PointerEvent) => {
    // clique sem arrastar com o armario das palamentas aberto: veste a peca clicada (o mouse fica solto)
    if (drag.current && moved.current < 4 && screen === 'run' && !document.pointerLockElement && ((FG.near >= 0 && FG.aberta[FG.near]) || musterPick())) { PICK.req = ndc(e); drag.current = null; return }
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
  // faixa do topo, etiquetas de estado e aviso da manobra em curso
  const livre = phase === 'free', ctx = anc.ctx
  const precisa = !livre || ctx === 'raft' || ctx === 'boat'          // perguntas e escolhas: o painel nao pode ficar escondido
  const temPainel = precisa || (ctx !== 'rota' && ctx !== 'foam' && ctx !== 'fire' && ctx !== 'monitor' && ctx !== 'muster' && ctx !== 'rescue' && ctx !== 'crank')                          // andando pelo navio, fora de uma manobra, nao ha painel
  const mostra = precisa || (painel && !limpa && temPainel)
  const man = !livre ? { t: NOME[mode].split(':')[0], i: idx, n: steps.length, fim: false, feito: step?.title ?? '' }
    : ctx === 'anchor' ? { t: 'Guincho de âncora', i: anc.i, n: PASSOS.length, fim: anc.done, feito: anc.i ? PASSOS[anc.i - 1].t : '' }
    : ctx === 'tow' ? { t: 'Cabo de reboque de emergência', i: anc.ti, n: PASSOS_REB.length, fim: anc.ti >= PASSOS_REB.length, feito: anc.ti ? PASSOS_REB[anc.ti - 1] : '' }
    : ctx === 'ladder' ? { t: 'Escada quebra-peito', i: anc.li, n: PASSOS_ESC.length, fim: anc.li >= PASSOS_ESC.length, feito: anc.li ? PASSOS_ESC[anc.li - 1] : '' }
    : ctx === 'muster' && anc.ab.al >= 0 ? { t: `Ponto de encontro · ${ALARMES[anc.ab.al].n}`, i: anc.ab.passo, n: PASSOS_PE.length, fim: anc.ab.passo >= PASSOS_PE.length, feito: anc.ab.passo ? PASSOS_PE[anc.ab.passo - 1] : '' }
    : ctx === 'rescue' ? { t: 'Bote de resgate', i: 0, n: 0, fim: false, feito: '' }
    : ctx === 'crank' ? { t: `Baleeira nº ${anc.mv.r?.n ?? ''}`, i: 0, n: 0, fim: false, feito: '' }
    : ctx === 'raft' ? { t: anc.rnome || 'Balsa salva-vidas', i: anc.ri, n: PASSOS_BALSA.length, fim: anc.rdone, feito: '' }
    : null
  type Chip = { l: string; v: string; k?: 'ok' | 'at' | 'bad' }
  const chips: Chip[] = !livre ? [
    { l: 'Descida restante', v: `${hud.h.toFixed(1)} m` }, { l: 'Velocidade', v: `${hud.v.toFixed(0)} m/min` },
    { l: 'Braço do turco', v: hud.sw >= 1 ? 'rebatido' : hud.sw > 0 ? `${Math.round(hud.sw * 100)} %` : 'estivado' },
    { l: 'Freio', v: hud.pull ? 'aberto' : 'aplicado', k: hud.pull ? 'at' : 'ok' }, { l: 'Erros', v: String(errors), k: errors ? 'bad' : undefined },
  ] : ctx === 'anchor' ? [
    { l: 'Guincho', v: anc.power ? 'ligado' : 'desligado', k: anc.power ? 'at' : undefined },
    { l: 'Freio', v: anc.brake > 0.95 ? 'atuado' : anc.brake < 0.05 ? 'aberto' : `${Math.round(anc.brake * 100)} %`, k: anc.brake > 0.95 ? 'ok' : 'at' },
    { l: 'Área livre', v: anc.area ? 'verificada' : 'não verificada', k: anc.area ? 'ok' : undefined },
    { l: 'Cabo stopper', v: anc.cable ? 'passado' : 'retirado', k: anc.cable ? 'ok' : 'at' },
    { l: 'Pino trava', v: anc.pin === 1 ? 'no lugar' : anc.pin ? 'sem o contrapino' : 'retirado', k: anc.pin === 1 ? 'ok' : 'at' },
    { l: 'Mordente', v: anc.stopper ? 'travado' : 'liberado', k: anc.stopper ? 'ok' : 'at' },
    ...(anc.out > 0.05 ? [{ l: 'Amarra', v: `${anc.out.toFixed(1)} m` }, { l: 'Quartéis', v: `${anc.nq} de ${ORDER}` }, { l: 'Ferro', v: anc.fase }, ...(anc.falta < 30 && !anc.done && anc.i <= 9 ? [{ l: `Marca do ${ORDER + 1}º quartel`, v: anc.falta > 0.05 ? `a ${anc.falta.toFixed(1)} m do mordente` : anc.falta > -2 ? 'no mordente' : `${(-anc.falta).toFixed(1)} m além do mordente`, k: Math.abs(anc.falta) <= 2 ? 'ok' as const : 'at' as const }] : [])] : []),
    { l: 'Erros', v: String(anc.errs), k: anc.errs ? 'bad' as const : undefined },
  ] : ctx === 'tow' ? [
    { l: 'Mangueira', v: anc.those ? 'conectada' : 'solta', k: anc.those ? 'ok' : undefined }, { l: 'Válvula de ar', v: anc.tvalve ? 'aberta' : 'fechada', k: anc.tvalve ? 'at' : undefined },
    { l: 'Retinida', v: anc.tx.hit ? 'no AHTS' : anc.tx.voo ? 'no ar' : anc.tx.tie ? 'amarrada no mensageiro' : 'solta', k: anc.tx.tie ? 'ok' : undefined },
    { l: 'Cabo pago', v: `${anc.tout.toFixed(1)} de ${TOW.len} m` },
    ...(anc.tx.ahts >= 0 && !anc.tx.hit ? [{ l: 'AHTS', v: anc.tx.wait ? `em posição, a ${anc.tx.ahts.toFixed(0)} m` : 'aproximando', k: anc.tx.wait ? 'ok' as const : 'at' as const }] : []),
    ...(anc.tx.plt ? [{ l: 'Válvula preta', v: anc.tx.pv ? `aberta há ${anc.tx.tOpen.toFixed(0)} s` : 'fechada', k: anc.tx.pv ? 'at' as const : undefined },
      { l: 'Antecâmara', v: `${Math.round(anc.tx.press * 100)} %`, k: anc.tx.press >= 0.75 ? 'ok' as const : anc.tx.press > 0.05 ? 'at' as const : undefined },
      { l: 'Elevação', v: `${anc.tx.elev.toFixed(0)}°` }, { l: 'Botão preto', v: anc.tx.safe ? 'apertado' : 'solto', k: anc.tx.safe ? 'at' as const : undefined },
      { l: 'Disparos na ampola', v: String(anc.tx.shots) }] : []),
    { l: 'Erros', v: String(anc.terrs), k: anc.terrs ? 'bad' : undefined },
  ] : ctx === 'foam' ? CANHOES.map((n, i): Chip => ({ l: `Canhão de ${n.toLowerCase()}${anc.fm.sel === i ? ' ◂' : ''}`, v: anc.fm.open[i] ? 'aberto' : 'fechado', k: anc.fm.open[i] ? 'at' : 'ok' }))
  : ctx === 'monitor' ? (() => { const i = anc.fm.hold >= 0 ? anc.fm.hold : anc.fm.near, g = (v: number) => Math.round((v * 180) / Math.PI)
      return [{ l: 'Canhão', v: CANHOES[i]?.toLowerCase() ?? '' }, { l: 'Manopla', v: anc.fm.hold >= 0 ? 'na mão' : 'solta', k: anc.fm.hold >= 0 ? 'at' as const : undefined },
        { l: 'Água', v: anc.fm.open[i] ? 'aberta' : 'fechada', k: anc.fm.open[i] ? 'at' as const : 'ok' as const },
        ...(anc.fm.hold >= 0 ? [{ l: 'Giro', v: `${Math.abs(g(anc.fm.yaw))}° ${anc.fm.yaw > 0.01 ? 'à esquerda' : anc.fm.yaw < -0.01 ? 'à direita' : 'no centro'}` }, { l: 'Elevação', v: `${g(anc.fm.elev)}°` },
          { l: 'Jato', v: !anc.fm.open[i] ? 'sem água' : anc.fm.hit ? 'sobre o helideck' : 'fora do helideck', k: anc.fm.open[i] ? (anc.fm.hit ? 'ok' as const : 'bad' as const) : undefined }] : [])] as Chip[] })()
  : ctx === 'crank' && anc.mv.r ? (() => { const r = anc.mv.r, pin = (k: number, m: boolean): Chip => ({ l: '', v: m ? 'na mão' : k ? 'nos 3 olhais (manutenção)' : 'no suporte', k: k ? 'at' : 'ok' })
    if (r.dentro) return [
      { l: 'Colete', v: 'vestido', k: 'ok' }, { l: 'Posição', v: r.sent ? 'sentado no posto do timoneiro' : 'de pé, no corredor' },
      { l: 'Motor', v: r.motor ? 'funcionando' : 'parado', k: r.motor ? 'ok' : undefined }, { l: 'Gato de proa', v: r.hF ? 'conectado' : 'aberto', k: r.hF ? 'ok' : 'at' }, { l: 'Gato de popa', v: r.hA ? 'conectado' : 'aberto', k: r.hA ? 'ok' : 'at' },
      { l: 'Baleeira', v: r.livre ? `navegando · ${r.nos.toFixed(1)} nós` : r.afloat ? 'na água, presa aos cabos' : r.est ? 'estivada' : `${r.alt.toFixed(1)} m acima da água`, k: r.est ? 'ok' : 'at' },
    ] as Chip[]
    return [
      { l: 'Colete salva-vidas', v: ['na caixa', 'na caixa', 'na mão', 'vestido'][r.colete], k: r.colete === 3 ? 'ok' : 'bad' },
      { ...pin(r.pinF, r.mao === 'pinF'), l: 'Pino de vante' }, { ...pin(r.pinA, r.mao === 'pinA'), l: 'Pino de ré' },
      { l: 'Trapa de vante', v: r.lashF ? 'passada' : 'solta', k: r.lashF ? undefined : 'at' }, { l: 'Trapa de ré', v: r.lashA ? 'passada' : 'solta', k: r.lashA ? undefined : 'at' },
      { l: 'Sistema hidráulico', v: r.bomb >= 6 ? 'pressurizado' : `${r.bomb} de 6 bombadas`, k: r.bomb >= 6 ? 'ok' : undefined },
      { l: 'Manivela', v: r.crank === 2 ? 'encaixada no motor' : r.mao === 'manivela' ? 'na mão' : 'no suporte', k: r.crank === 2 ? 'at' : undefined },
      { l: 'Turco', v: r.swing <= 0 ? 'no batente' : r.swing >= 1 ? 'rebatido para fora' : r.swing <= 0.115 ? 'no fim de curso (15 cm)' : 'rebatendo', k: r.swing <= 0 ? 'ok' : 'at' },
      { l: 'Baleeira', v: r.afloat ? 'na água' : r.est ? 'estivada' : `${r.alt.toFixed(1)} m acima da água`, k: r.est ? 'ok' : 'at' },
    ] as Chip[] })()
  : ctx === 'rescue' ? [
    { l: 'Colete de trabalho', v: ['na caixa', 'na mão', 'vestido, aberto', '1 de 5 tirantes', '2 de 5 tirantes', '3 de 5 tirantes (faltam os de perna)', '4 de 5 tirantes (falta a perna direita)', 'vestido e fechado'][anc.rs.ct], k: anc.rs.ct === 7 ? 'ok' : undefined },
    ...(anc.rs.bordo ? [{ l: 'Motor do bote', v: ['parado', 'partindo', 'funcionando'][anc.rs.motor], k: anc.rs.motor === 2 ? 'ok' as const : 'at' as const }] : []),
    ...(anc.rs.nav ? [{ l: 'Câmbio', v: anc.rs.cam === 0 ? 'neutro' : `${anc.rs.cam > 0 ? 'avante' : 'ré'} ${Math.round(Math.abs(anc.rs.cam) * 100)} %`, k: anc.rs.cam === 0 ? 'ok' as const : 'at' as const }] : []),
    { l: 'Pino do turco', v: anc.rs.pino ? 'no lugar' : 'retirado', k: anc.rs.pino ? undefined : 'at' }, { l: 'Cinta de peação', v: anc.rs.cinta ? 'apertada' : 'solta', k: anc.rs.cinta ? undefined : 'at' },
    { l: 'Freio', v: anc.rs.cw ? 'aberto (contrapeso levantado)' : 'fechado', k: anc.rs.cw ? 'at' : 'ok' },
    { l: 'Turco', v: anc.rs.s === 0 ? 'no batente' : anc.rs.s >= 1 ? 'rebatido para fora' : anc.rs.ls ? 'a 15 cm do batente (limit switch)' : `${Math.round(anc.rs.s * 100)} % rebatido`, k: anc.rs.s === 0 ? 'ok' : 'at' },
    { l: 'Bote', v: anc.rs.nav ? `navegando, ${anc.rs.nos.toFixed(0)} nós` : anc.rs.s === 0 ? 'estivado sobre o piso' : anc.rs.alt < 0.05 ? 'na água' : `${anc.rs.alt.toFixed(1)} m acima da água` }, { l: 'Manivela', v: anc.rs.crank ? 'encaixada no motor' : anc.rs.mao ? 'na mão' : 'no suporte', k: anc.rs.crank || anc.rs.mao ? 'at' : undefined }] as Chip[]
  : ctx === 'muster' ? (anc.ab.al < 0 ? [{ l: 'Alarme', v: 'nenhum soando' }] : [
    { l: 'Alarme', v: ALARMES[anc.ab.al].n, k: 'at' }, { l: 'Você', v: anc.ab.nome }, { l: 'Camarote', v: String(anc.ab.cab) },
    { l: 'Colete', v: ['na caixa', 'na mão', 'passado pela cabeça', 'peito amarrado', 'vestido e amarrado'][anc.ab.colete], k: anc.ab.colete === 4 ? 'ok' : undefined },
    { l: 'Cartão T', v: ['no escaninho', 'na mão', 'entregue ao coordenador'][anc.ab.cartao], k: anc.ab.cartao === 2 ? 'ok' : undefined },
    { l: 'Contagem', v: anc.ab.pres ? `presente na bola ${anc.ab.num}` : anc.ab.num ? `vá para a bola ${anc.ab.num}` : 'sem posição', k: anc.ab.pres ? 'ok' : undefined },
    { l: 'Presentes na sua estação', v: `${anc.ab.n} de ${NPE}` }] as Chip[])
  : ctx === 'fire' ? [{ l: 'Porta do armário', v: anc.fg.porta ? 'aberta' : 'fechada', k: anc.fg.porta ? 'at' : undefined }, ...PECAS.map((q, i): Chip => ({ l: q.n, v: anc.fg.on[i] ? (q.id === 'capacete' ? (anc.fg.visor ? 'vestido, viseira abaixada' : 'vestido, viseira levantada') : 'vestida') : 'na prateleira', k: anc.fg.on[i] ? 'ok' : undefined })), { l: 'Palamentado', v: anc.fg.on.every(Boolean) ? 'completo' : `${anc.fg.on.filter(Boolean).length} de ${PECAS.length}`, k: anc.fg.on.every(Boolean) ? 'ok' : 'at' }]
  : ctx === 'ladder' ? [
    { l: 'Escada arriada', v: `${anc.lout.toFixed(1)} de ${LEN.toFixed(1)} m` }, { l: 'Erros', v: String(anc.lerrs), k: anc.lerrs ? 'bad' : undefined },
  ] : ctx === 'raft' ? [{ l: 'Erros', v: String(anc.rerrs), k: anc.rerrs ? 'bad' : undefined }] : []
  const av = !livre || mostra ? null : ctx === 'anchor' ? { t: [anc.radio, anc.msg, anc.done ? `Manobra concluída com ${anc.errs} erro(s). N recomeça.` : ''].filter(Boolean).join(' · '), bad: anc.bad }
    : ctx === 'foam' || ctx === 'monitor' ? { t: anc.fm.msg, bad: anc.fm.bad } : ctx === 'rescue' ? { t: anc.rs.msg, bad: anc.rs.bad } : ctx === 'crank' ? { t: anc.mv.msg, bad: anc.mv.bad } : ctx === 'muster' ? { t: anc.ab.fim || anc.ab.msg, bad: anc.ab.bad } : ctx === 'fire' ? { t: anc.fg.msg, bad: anc.fg.bad } : ctx === 'tow' ? { t: anc.tmsg, bad: anc.tbad } : ctx === 'ladder' ? { t: anc.lmsg, bad: anc.lbad } : null
  const avT = av?.t ?? '', avBad = !!av?.bad
  // aviso de passo certo some sozinho; o de passo errado fica ate o proximo
  useEffect(() => { setAviso(true); if (!avT || avBad) return; const id = setTimeout(() => setAviso(false), 8000); return () => clearTimeout(id) }, [avT, avBad])
  recRef.current = () => {
    if (!livre) { start(mode); return }
    if (ctx === 'foam' || ctx === 'monitor') { resetFoam(); setRec(Date.now()); return }
    if (ctx === 'fire') { resetFire(); setRec(Date.now()); return }
    if (ctx === 'muster') { resetMuster(); setRec(Date.now()); return }
    if (ctx === 'rescue') { resetRescue(); setRec(Date.now()); return }
    if (ctx === 'crank') { resetBaleeiras(BL.est); setRec(Date.now()); return }
    if (ctx === 'raft' || RB.near) resetRack(); else if (ctx === 'ladder' || LD.near >= 0) resetLadder(); else if (ctx === 'tow' || TW.near) resetTow(); else if (ctx === 'anchor') resetAnchor(); else return
    setGesture('idle'); setRec(Date.now())
  }
  useEffect(() => { if (!rec) return; const id = setTimeout(() => setRec(0), 5000); return () => clearTimeout(id) }, [rec])
  const secs = Math.round((tEnd.current - t0.current) / 1000)
  const max = steps.length * 10

  return (
    <div className="app">
      <div className="view" ref={viewRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={() => { drag.current = null }}>
        <Canvas camera={{ fov: 62, near: 0.05, far: 1600, position: [-9.5, 1.7, -7.2] }} dpr={[1, 1.5]} gl={{ antialias: true, preserveDrawingBuffer: true }} onCreated={({ gl }) => { gl.localClippingEnabled = true }}>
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
          <div className={`topo ${limpa ? 'limpa' : ''}`}>
            {man && <div className="passo" title={man.feito}>
              <b>{man.t}</b>
              {man.n > 0 && <span>{man.fim ? 'concluída' : `passo ${Math.min(man.i + 1, man.n)} de ${man.n}`}</span>}
              {livre && man.feito && !man.fim && <em>feito: {man.feito}</em>}
              {!livre && <em>{man.feito}</em>}
              <button className="mini rec" onClick={() => recRef.current()} title="Volta todos os equipamentos desta manobra para a condição inicial (N)">↺ Recomeçar</button>
            </div>}
            <div className="lado"><div className="tools">
              {limpa ? <button className="mini" onClick={() => setLimpa(false)} title="Mostrar os menus (H)">Menus · H</button> : <>
                {mode < 3 && <span>Pontos <b>{score}</b></span>}
                <span className="eqwrap">
                  <button className={`mini ${anc.ab.al >= 0 ? 'alarme' : ''}`} onClick={() => { if (document.pointerLockElement) document.exitPointerLock(); setEqMenu(false); setAlMenu(v => !v) }} title="Quadro de alarmes: liga um alarme (começa a rotina do ponto de encontro) ou silencia o que está soando">{anc.ab.al >= 0 ? `■ ${ALARMES[anc.ab.al].n}` : 'Alarmes ▾'}</button>
                  {alMenu && <div className="eqlist" onPointerDown={e => e.stopPropagation()}>
                    <div><h4>Quadro de alarmes</h4>
                      {ALARMES.map((a, i) => <button key={a.id} className={anc.ab.al === i ? 'soando' : ''} onClick={() => { if (mode < 3) start(3); if (AB.al === i) alarmePara(); else alarmeLiga(i); setAlMenu(false); setLimpa(false) }}>{anc.ab.al === i ? '■ Silenciar: ' : '▶ '}{a.n}<small>{a.sinal}</small></button>)}
                      <p className="nota">Ligar um alarme começa a rotina; apertar de novo o mesmo alarme silencia e encerra. Som sintetizado, não é gravação de bordo.</p>
                    </div>
                  </div>}
                </span>
                <span className="eqwrap">
                  <button className="mini" onClick={() => { if (document.pointerLockElement) document.exitPointerLock(); setAlMenu(false); setEqMenu(v => !v) }} title="Pular direto para um equipamento com interação">Equipamentos ▾</button>
                  {eqMenu && <div className="eqlist" onPointerDown={e => e.stopPropagation()}>
                    {[...new Set(SALTOS.map(q => q.grupo))].map(g => <div key={g}>
                      <h4>{g}</h4>
                      {SALTOS.filter(q => q.grupo === g).map(q => <button key={q.nome} onClick={() => { if (mode < 3) start(3); JMP.req = destino(q); setEqMenu(false); setLimpa(false) }}>{q.nome}</button>)}
                    </div>)}
                  </div>}
                </span>
                <button className="mini" onClick={() => setDados(true)}>Dados</button>
                <button className="mini" onClick={() => { if (document.pointerLockElement) document.exitPointerLock(); andou.current = 0; setDica(true); setAjuda(true) }} title="Teclas e ajuda (F1)">?</button>
                {!precisa && temPainel && <button className="mini" onClick={() => setPainel(v => !v)} title="Abrir ou recolher o painel (Tab)">{painel ? 'Recolher ›' : '‹ Painel'}</button>}
                <button className="mini" onClick={visao} title="Trocar entre primeira e terceira pessoa (T)">{tp ? '3ª pessoa' : '1ª pessoa'} · T</button>
                <button className="mini" onClick={botaoCheia} title="Tela cheia: esconde a barra de endereço, as abas e os favoritos do navegador (F11 faz o mesmo)">{cheia ? 'Sair da tela cheia' : 'Tela cheia'}</button>
                <button className="mini" onClick={() => setLimpa(true)} title="Esconder os menus (H)">Tela limpa</button>
                {mode < 3 && <button className="mini" onClick={() => start(3)}>Sair da manobra</button>}
              </>}
            </div></div>
          </div>
          <div className="bar"><i style={{ width: `${(man ? man.i / man.n : 0) * 100}%` }} /></div>
          {!precisa && temPainel && !limpa && <button className={`aba ${painel ? 'on' : ''}`} onClick={() => setPainel(v => !v)} title="Abrir ou recolher o painel (Tab)">{painel ? '›' : '‹'}</button>}

          {/* painel completo: fica recolhido fora da tela; abre pela aba lateral ou por Tab. Perguntas e escolhas aparecem sempre */}
          <div className={`side ${mostra ? '' : 'fora'}`}>
          <div className="panel">
            {phase === 'free' && anc.ctx === 'anchor' && (
              <>
                <h2>Guincho de âncora · arriar o ferro</h2>
                <ol className="proc">
                  {PASSOS.map((q, n) => <li key={n} className={n < anc.i ? 'ok' : n === anc.i && anc.bad ? 'falta' : ''}>{n < anc.i || (n === anc.i && anc.bad) ? q.t : '· · ·'}</li>)}
                </ol>
                <div className="estado"><span>Guincho <b>{anc.power ? 'ligado' : 'desligado'}</b></span><span>Freio <b>{anc.brake > 0.95 ? 'atuado' : anc.brake < 0.05 ? 'aberto' : `${Math.round(anc.brake * 100)} %`}</b></span><span>Área livre <b>{anc.area ? 'verificada' : 'não verificada'}</b></span><span>Cabo stopper <b>{anc.cable ? 'passado' : 'retirado'}</b></span><span>Pino trava <b>{anc.pin === 1 ? 'no lugar' : anc.pin ? 'sem o contrapino' : 'retirado'}</b></span><span>Mordente <b>{anc.stopper ? 'travado' : 'liberado'}</b></span><span>Amarra paga <b>{anc.out.toFixed(1)} m</b></span><span>Quartéis na água <b>{anc.nq} de {ORDER}</b></span><span>Ferro <b>{anc.fase}</b></span><span>Erros <b>{anc.errs}</b></span></div>
                {anc.radio && <div className="msg good">{anc.radio}</div>}
                {anc.msg && <div className={`msg ${anc.bad ? 'bad' : 'good'}`}>{anc.msg}</div>}
                {anc.done && <div className="msg good">Manobra concluída com {anc.errs} erro(s). N recomeça.</div>}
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
              </>
            )}
            {phase === 'free' && anc.ctx === 'boat' && (
              <>
                <h2>Baleeira nº 2 · ponto de manobra</h2>
                <div className="opts">
                  <button className="opt" onClick={() => start(1)}><i>E</i>Descida pelo convés: procedimento do Mestre de Cabotagem ({MODO1.length} passos)</button>
                  <button className="opt" onClick={() => start(2)}><i>C</i>Abandono em emergência: acionamento remoto pelo timoneiro ({MODO2.length} passos)</button>
                </div>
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
                  <button className={`pull ${hud.pull === 1 ? 'on' : ''}`} {...hold(1)}>{step.goal === 'up' ? 'SUBIR · botão verde' : step.goal === 'crank' ? 'GIRAR A MANIVELA' : step.goal === 'lashF' || step.goal === 'lashA' ? 'PUXAR O TRIÂNGULO' : 'PUXADA LEVE'}<small>segure · Espaço{locked ? ' ou botão esquerdo' : ''}</small></button>
                  {(step.goal === 'swing' || step.goal === 'water' || !step.goal) && <button className={`pull strong ${hud.pull === 2 ? 'on' : ''}`} {...hold(2)}>PUXADA FORTE<small>segure · F{locked ? ' ou botão direito' : ''}</small></button>}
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
          {anc.mv.view > 0 && <div className="corte"><b>{VISTAS_BAL[anc.mv.view]}</b><span>{['', 'O pino atravessa na vertical os 3 olhais da lateral da torre: o do meio é da parte fixa e os de fora são do braço móvel. Fora deles, fica pendurado no suporte.', 'O triângulo amarelo abre o gato de escape: o gancho sai do olhal soldado no verdugo e a trapa cai, presa só ao braço do turco.', 'Cada bombada carrega o acumulador. A alavanca vai ficando dura: sistema rígido, pressurizado.', 'O cabo levanta o contrapeso e o freio do tambor abre.', 'Com o freio aberto, o braço do turco rebate e leva a baleeira para fora do costado.', anc.mv.r?.afloat ? 'A baleeira tocou a água.' : `Baleeira a ${(anc.mv.r?.alt ?? 0).toFixed(1)} m da água.`, 'Com o botão verde SUBIR apertado, o motor elétrico iça a baleeira e para sozinho no fim de curso.', 'A manivela, girada no sentido horário, vence os últimos 15 cm até o batente.'][anc.mv.view]}</span></div>}
          {anc.rs.view > 0 && <div className="corte"><b>{VISTAS_BOTE[anc.rs.view]}</b><span>{anc.rs.view === 5 ? 'Mova o mouse para girar em volta do bote. W e S: câmbio · A e D: volante · V: voltar ao posto do timoneiro.' : anc.rs.view === 1 ? 'O cabo de acionamento sobe pela roldana e levanta o contrapeso: o freio do tambor abre.' : anc.rs.view === 4 ? 'O MCB mantém o botão verde apertado: o motor elétrico recolhe o bote enquanto o dedo estiver no botão.' : anc.rs.rec ? (anc.rs.view === 2 ? 'O motor elétrico recolhe o turco até o limit switch atuar, a cerca de 15 cm do batente.' : `O bote sobe: ${anc.rs.alt.toFixed(1)} m acima da água.`) : anc.rs.view === 2 ? 'Com o freio aberto, o turco rebate para fora e leva o bote para sobre a água.' : anc.rs.alt < 0.05 ? 'O bote tocou a água: alivie a puxada.' : `O bote desce: ${anc.rs.alt.toFixed(1)} m até a água. Mantenha a puxada forte até ele tocar a água.`}</span></div>}
          {anc.lview > 0 && <div className="corte"><b>Escada quebra-peito no costado</b><span>Presa em cima pelas duas manilhas, a escada desce encostada no costado até perto da água. V volta ao executante.</span></div>}
          {anc.view > 0 && <div className="corte"><b>{VISTAS[anc.view]}</b><span>{VISTA_TXT[anc.view]} V troca a câmera.</span></div>}
          {(anc.nome || (avT && aviso) || rec > 0) && !anc.rcap && <div className={`acao ${rec > 0 || !(avT && aviso) ? '' : avBad ? 'erro' : 'certo'}`}>
            {anc.nome && <><b>{anc.nome}</b><Teclas keys={anc.keys} /></>}
            {rec > 0 ? <span className="bom">Manobra recomeçada: equipamentos na condição inicial.</span> : avT && aviso && <span className={avBad ? 'ruim' : 'bom'}>{avT}</span>}
          </div>}
          {!limpa && <div className="gauge">
            <span className="chip"><b className="loc">{local}</b></span>
            {chips.map(c => <span key={c.l} className={`chip ${c.k ?? ''}`}>{c.l} <b>{c.v}</b></span>)}
          </div>}
          {limpa && <b className="loc" style={{ display: 'none' }}>{local}</b>}
          {(dica || hud.blocked) && !limpa && <div className="hint">
            {step.cam.frame === 'boat' ? (
              <span>Neste passo o executante está na baleeira e não anda · {locked ? 'mova o mouse para olhar · Esc ou Q solta o mouse' : 'clique na cena para olhar com o mouse'}</span>
            ) : (
              <>
                {(['w', 'a', 's', 'd'] as const).map(k => <kbd key={k} className={hud.keys.includes(k) ? 'on' : ''}>{k.toUpperCase()}</kbd>)}
                <span>{hud.blocked ? 'caminho bloqueado: contorne o obstáculo' : locked ? 'anda · mova o mouse para olhar · 1 a 4 respondem · Enter continua · Esc ou Q solta o mouse' : 'anda · clique na cena para olhar com o mouse · R volta ao ponto do passo'}</span>
              </>
            )}
          </div>}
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
            <p className="fine">Fundeio: profundidade {DEPTH} m; borda livre {WATER.toFixed(1)} m; fator {FACTOR}; filame ({DEPTH} + {WATER.toFixed(1)}) × {FACTOR} = {FILAME.toFixed(0)} m ≈ {ORDER} quartéis de {CHAIN.shot} m.</p>
            <p className="fine">Baleeira de {BOAT.persons} pessoas; nível da água em {Math.abs(WATER_Y).toFixed(1)} m abaixo do convés; alta velocidade de {(WINCH.lowerMax * 60).toFixed(0)} m/min.</p>
            <button className="go" onClick={() => setDados(false)}>Fechar</button>
          </div>
        </div>
      )}
      {ajuda && (
        <div className="overlay" onClick={() => setAjuda(false)}>
          <div className="card" onClick={e => e.stopPropagation()}>
            <h1>Teclas e ajuda</h1>
            <table><tbody>
              <tr><td><b>W A S D</b></td><td>andar · Shift corre · R volta ao ponto do passo</td></tr>
              <tr><td><b>Mouse</b></td><td>clique na cena para olhar · Esc ou Q solta o mouse</td></tr>
              <tr><td><b>E · C</b></td><td>agir no equipamento ao alcance das mãos</td></tr>
              <tr><td><b>1 a 5 · Enter</b></td><td>responder e continuar</td></tr>
              <tr><td><b>V · N · I</b></td><td>trocar a câmera · recomeçar a manobra · foto real</td></tr>
              <tr><td><b>T</b></td><td>troca a visão: primeira pessoa (só as mãos) ou terceira pessoa (executante visto de trás e de cima)</td></tr>
              <tr><td><b>Tab · H · F1</b></td><td>painel completo · tela limpa · esta ajuda</td></tr>
              <tr><td><b>F11</b></td><td>tela cheia do navegador (entra sozinha no primeiro clique; o botão Tela cheia liga e desliga)</td></tr>
            </tbody></table>
            {livre && AJUDA[ctx] && <p>{AJUDA[ctx]}</p>}
            <button className="go" onClick={() => setAjuda(false)}>Fechar</button>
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
