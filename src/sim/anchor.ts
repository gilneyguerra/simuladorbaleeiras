// Guincho de ancora do castelo de proa: manobra de arriar o ferro pelo motor (fundear), passo a passo.
//
// FONTES
//  - Sequencia do Laguna Star, descrita por Gilney (dez/2026): liga-se a botoeira; libera-se o mordente;
//    libera-se o freio (volante amarelo) ate perceber o inicio da descida lenta dos elos e segura-se o volante
//    nessa posicao; usa-se a manete: empurrada para frente desce a amarra (e a ancora), puxada para tras
//    recolhe. Nao ha embreagem no guincho de ancora (so nos guinchos de atracacao).
//  - Mordente so com o freio ja atuado; volante no sentido horario atua as lonas de freio (Gilney).
//  - Arte Naval, cap. 10: fecho da manobra (art. 10.36: aperta-se o freio, fecha-se o mordente, desliga-se a
//    energia), quarteis de 27,5 m (art. 10.13c) e paiol da amarra, com o chicote do ultimo quartel passando
//    pela paixao e preso pela braga (art. 10.27b).
//  - OY-01 (navio irmao, casco 1907): guincho de 59,7 t a 9 m/min; ancora de 15 t; amarra de 111 mm, 385 m.
//  - Filame (Gilney, dez/2026): comprimento da amarra = (profundidade + borda livre) x fator; fator 3 a 4 para
//    fundeio curto com mar calmo e so amarra, 5 a 7 normal, 8 ou mais para mau tempo. Quarteis = comprimento /
//    27,5 m. Cada quartel e marcado por elo pintado de cor contrastante (amarelo); o mestre informa pelo radio
//    cada quartel que entra na agua. O ferro toca o fundo, arrasta com o navio caindo a re e "unha" quando a
//    catenaria some e a amarra estica: fundeio finalizado.
// PROVISORIO: profundidade simulada de 20 m e fator 4; borda livre (escovem a linha d'agua) de 12,4 m;
//    forma da catenaria e tempos do arrasto ate unhar (cerca de 10 s); faixa do volante em que os elos comecam a descer; voltas do volante;
// tempo acelerado (4x ate a agua, 20x depois). NAO MODELADO: boia de arinque, informes de direcao e
// tensao da amarra, unhar do ferro no fundo e a manobra de suspender.
import { BOW, DECK_B } from './nav'
import { M, setGesture, setGrip, type Gesture, type Grip } from './state'
import * as sfx from './sfx'

export const CHAIN = { total: 385, shot: 27.5, speed: 9 / 60 }      // m, m por quartel, m/s
import { WATER_Y } from './dims'
export const WATER = 12.4, DEPTH = 20, FACTOR = 4, LINK = 0.444
export const FILAME = (DEPTH + WATER) * FACTOR                 // (profundidade + borda livre) x fator
export const ORDER = Math.round(FILAME / CHAIN.shot)            // quarteis a por na agua
export const SEABED = WATER_Y - DEPTH
const AX0 = 26.6, HAWSE_Y = DECK_B - 1.9, RING0 = DECK_B - 2.2, ALEN = 3.4
export const TOUCH = RING0 - (SEABED + ALEN)                    // amarra paga quando a cruz do ferro toca o fundo
const ease = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }
const ORD = ['Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto', 'Sétimo', 'Oitavo']

/** Geometria do ferro e da amarra por fora do costado, no plano longitudinal (x para vante, y para cima).
 *  pts vai do escovem ate o anete do ferro. D: distancia horizontal do escovem ao ferro. */
export function ferro() {
  const p = A.tSet < 0 ? 0 : Math.min(1, (M.time - A.tSet) / 10)
  if (A.out <= TOUCH) { const y = RING0 - A.out; return { pts: [[AX0, HAWSE_Y], [AX0, y]] as [number, number][], ring: [AX0, y] as [number, number], rot: 0, D: 0, p, fase: A.out > WATER ? 'descendo na água' : 'descendo' } }
  const k = Math.min(1, (A.out - TOUCH) / ALEN)
  if (k < 1) { const r: [number, number] = [AX0 + 2.6 * k, SEABED + ALEN - (ALEN - 0.4) * ease(k)]; return { pts: [[AX0, HAWSE_Y], r] as [number, number][], ring: r, rot: ease(k) * Math.PI / 2, D: r[0] - AX0, p, fase: 'tocou o fundo' } }
  const S = A.out + 0.3, V = HAWSE_Y - (SEABED + 0.4), slack = S - V
  const aMax = (S * S - V * V) / (2 * V), xOf = (a: number) => a * Math.acosh(V / a + 1), sOf = (a: number) => Math.sqrt(V * V + 2 * a * V)
  const Dtaut = xOf(aMax), D = Math.max(2.6, slack + (0.3 + 0.7 * ease(p)) * (Dtaut - slack))
  let lo = 1e-3, hi = aMax
  for (let i = 0; i < 40; i++) { const a = (lo + hi) / 2; if (xOf(a) + S - sOf(a) < D) lo = a; else hi = a }
  const a = (lo + hi) / 2, x = xOf(a), pts: [number, number][] = []
  const flat = ease((p - 0.45) / 0.55) * 0.9                    // ao unhar, a barriga some e a amarra estica
  for (let i = 0; i <= 40; i++) { const h = x * (1 - i / 40), yc = SEABED + 0.4 + a * (Math.cosh(h / a) - 1), X = AX0 + x - h, yl = HAWSE_Y + (SEABED + 0.4 - HAWSE_Y) * ((X - AX0) / D); pts.push([X, yc + (yl - yc) * flat]) }
  if (D - x > 0.3) pts.push([AX0 + D, SEABED + 0.4])
  return { pts, ring: [AX0 + D, SEABED + 0.4 - 0.45 * ease((p - 0.5) / 0.5)] as [number, number], rot: Math.PI / 2 + 0.22 * ease((p - 0.5) / 0.5), D, p, fase: p >= 1 ? 'unhou' : p > 0 ? 'arrastando no fundo' : 'no fundo, amarra com catenária' }
}
export type Target = 'wheel' | 'lever' | 'box' | 'stopper' | 'wash'
type Kind = 'power' | 'stopperUp' | 'brakeOpen' | 'lower' | 'brakeClose' | 'stopperDown' | 'powerOff'
export const PASSOS: { k: Kind; t: string }[] = [
  { k: 'power', t: 'Ligar o guincho na caixa das botoeiras' },
  { k: 'stopperUp', t: 'Liberar o mordente (levantar a alavanca)' },
  { k: 'brakeOpen', t: 'Liberar o freio no volante até os elos começarem a descer devagar, e manter o volante nessa posição' },
  { k: 'lower', t: `Arriar pela manete (para frente) até ${ORDER} quartéis na água` },
  { k: 'brakeClose', t: 'Atuar o freio (volante no sentido horário)' },
  { k: 'stopperDown', t: 'Baixar o mordente' },
  { k: 'powerOff', t: 'Desligar o guincho na caixa das botoeiras' },
]
export const VISTAS = ['', 'Âncora no costado', 'Ferro de perto', 'Fundo do mar: amarra e catenária', 'Paiol da amarra', 'Dentro do escovém: lavagem da amarra']
export const VISTA_TXT = ['', 'O ferro sai do escovém e desce com a amarra até a água.', 'A câmera acompanha o ferro: descida, toque no fundo, arrasto e o momento em que unha.',
  'Do escovém ao fundo: a amarra faz a barriga (catenária) enquanto o navio cai a ré. Quando o ferro unha, a catenária some e a amarra estica. Elos amarelos marcam cada quartel.',
  'A amarra desce do convés pela buzina e repousa em voltas no paiol. O chicote do último quartel (em vermelho) passa pela paixão, no fundo, e seu último elo fica preso no pino da braga (em amarelo): é o que impede perder a amarra e o ferro.',
  'Ilustração da lavagem, feita ao suspender o ferro: a amarra que esteve no fundo sobe com areia e barro. Com a válvula verde aberta, o jato de água do mar lava os elos dentro do escovém e a sujeira escorre pelo tubo de volta ao mar, para a amarra entrar limpa no paiol.']
export const A = {
  brake: 1, stopper: 1, stopperT: 1, lever: 0, door: 0, doorT: 0, power: false,
  out: 0, speed: 0,          // amarra paga (m) e velocidade real (m/s)
  i: 0, errs: 0, done: false, msg: '', bad: false, early: false, fast: false,
  near: null as Target | null, hold: 0 as -1 | 0 | 1, wet: false,
  nq: 0, tSet: -1, hit: false, set: false, radio: '',   // quarteis na agua, instante em que o freio parou a amarra, toque no fundo, unhou
  wash: false,               // valvula de agua do mar para lavar a amarra no escovem
  view: 0,                   // corte de camera: 0 executante, 1 ancora no costado, 2 paiol da amarra
}
export const TARGETS: { id: Target; nome: string; p: [number, number] }[] = [
  { id: 'wheel', nome: 'Volante do freio', p: BOW.wheel },
  { id: 'lever', nome: 'Manete de pagar e recolher', p: BOW.lever },
  { id: 'box', nome: 'Caixa das botoeiras', p: BOW.box },
  { id: 'stopper', nome: 'Mordente', p: BOW.handle },
  { id: 'wash', nome: 'Válvula de lavagem do escovém (verde)', p: BOW.wash },
]
/** Onde a mao pega em cada elemento (mesmas posicoes das pecas em scene/Bow.tsx). */
const WY = DECK_B + 1.42, WR = 0.42
const GRIPS: Record<Target, (dir: number) => Grip> = {
  // volante: pega o aro do lado do executante, gira um quarto de volta, solta e pega de novo
  wheel: () => ({ p: () => { const [cx, cz] = BOW.wheel, a0 = Math.atan2(M.pz - cz, M.px - cx), u = (A.brake * 12) % 1, a = a0 - (u - 0.5) * 1.3      // a mao acompanha o aro: atuar = horario, liberar = anti-horario
    return [cx + WR * Math.cos(a), WY, cz + WR * Math.sin(a)] } }),
  lever: () => ({ p: () => { const a = A.lever * 0.55; return [BOW.lever[0] + 0.36 * Math.sin(a), DECK_B + 1.06 + 0.36 * Math.cos(a), BOW.lever[1] + 0.1] }, curl: 0.7 }),
  box: dir => dir === 1 ? { p: () => [BOW.box[0] + 0.18, DECK_B + 1.45, BOW.box[1] + 0.05], roll: 1, curl: 0.9 } : { p: () => [BOW.box[0] - 0.07, DECK_B + 1.5, BOW.box[1] - 0.12], tip: true },
  stopper: () => ({ p: () => { const a = -(1 - A.stopper) * 0.85, x = -1.1, y = 0.42; return [BOW.stopX - 0.5 + x * Math.cos(a) - y * Math.sin(a), DECK_B + 0.98 + x * Math.sin(a) + y * Math.cos(a), BOW.wz + 0.05 + 0.62] } }),
  wash: () => ({ p: () => [BOW.wash[0] + 0.13, DECK_B + 0.56, BOW.wash[1]] }),
}
const GEST: Record<Target, Gesture> = { wheel: 'both', lever: 'handle', box: 'reach', stopper: 'both', wash: 'reach' }

export function resetAnchor() {
  Object.assign(A, { brake: 1, stopper: 1, stopperT: 1, lever: 0, door: 0, doorT: 0, power: false, out: 0, speed: 0, i: 0, errs: 0, done: false, msg: '', bad: false, early: false, fast: false, near: null, hold: 0, wet: false, wash: false, view: 0, nq: 0, tSet: -1, hit: false, set: false, radio: '' })
}
/** Tecla V: troca o corte de camera. */
export function nextView() { A.view = (A.view + 1) % VISTAS.length }
const ok = (m: string) => { A.msg = m; A.bad = false }
const fail = (m: string) => { A.msg = m; A.bad = true; A.errs++; sfx.buzz() }
const advance = (m: string) => { A.i++; ok(m); if (A.i >= PASSOS.length) A.done = true }

/** O executante tenta uma acao: so vale se for o passo da vez. Passo esquecido = manobra nao executada. */
function attempt(k: Kind): boolean {
  if (A.done) { ok('Manobra concluída. Tecle N para repetir.'); return false }
  if (PASSOS[A.i].k === k) return true
  if (A.i === 2 && k === 'brakeClose') return true
  if ((A.i === 3 || A.i === 4) && (k === 'brakeOpen' || k === 'lower')) return true     // reabrir o freio e voltar a manete enquanto arria
  if (A.i === 3 && k === 'brakeClose') { A.i = 4; return true }                           // parou de arriar: passa a atuar o freio
  const later = PASSOS.findIndex((p, j) => j > A.i && p.k === k)
  fail(later > 0 ? `Sequência errada: não executado. Ficou para trás o passo ${A.i + 1}: ${PASSOS[A.i].t}.` : `Ação fora de hora: não executada. O passo da vez é o ${A.i + 1}: ${PASSOS[A.i].t}.`)
  return false
}

/** Texto de ajuda para o elemento ao alcance das maos. */
export function prompt(): { nome: string; keys: string } | null {
  const t = TARGETS.find(q => q.id === A.near)
  if (!t) return null
  const keys = t.id === 'wheel' ? 'segure C: anti-horário (liberar o freio) · segure E: horário (atuar o freio)'
    : t.id === 'lever' ? 'segure E: empurrar para frente (desce a amarra) · segure C: puxar para trás (recolhe) · solte: neutro'
    : t.id === 'box' ? (A.doorT ? `E: fechar a porta · C: ${A.power ? 'desligar' : 'ligar'} o guincho` : 'E: abrir a porta')
    : t.id === 'wash' ? `E: ${A.wash ? 'fechar a válvula (sentido horário)' : 'abrir a válvula (sentido anti-horário): jato de água do mar no escovém'}`
    : 'E: levantar a alavanca (liberar a amarra) · C: baixar a alavanca (travar a amarra)'
  return { nome: t.nome, keys: keys + ' · V: câmera · N: recomeçar' }
}

/** Tecla E (dir = +1) ou C (dir = -1): apertada ou solta. */
export function act(dir: 1 | -1, down: boolean) {
  const t = A.near
  if (!down) {
    if (A.hold !== dir) return
    // soltou o volante: no passo de liberar o freio, vale a posicao em que ele ficou
    if (A.near === 'wheel' && A.i === 2 && dir < 0) {
      if (A.brake <= 0.55) { const muito = A.brake < 0.25; if (muito) { A.errs++; } advance(muito ? 'Freio liberado demais: os elos descem depressa. O certo é parar assim que a descida lenta começa.' : 'Elos descendo devagar: volante mantido nessa posição. Agora a manete.'); A.bad = muito }
      else ok('O freio ainda segura a amarra. Continue liberando até os elos começarem a descer.')
    }
    A.hold = 0; A.lever = 0; setGesture('idle'); return
  }
  if (!t || A.hold === dir) return
  if (t === 'wheel') { if (attempt(dir > 0 ? 'brakeClose' : 'brakeOpen')) { A.hold = dir; setGesture(GEST[t]); setGrip(GRIPS[t](dir)) } return }
  if (t === 'lever') { if (attempt('lower')) { if (A.i === 4) A.i = 3; A.hold = dir; setGesture(GEST[t]); setGrip(GRIPS[t](dir)) } return }
  setGesture(GEST[t]); setGrip(GRIPS[t](dir)); setTimeout(() => { if (!A.hold) setGesture('idle') }, 1900)
  if (t === 'wash') { if (dir === 1) { A.wash = !A.wash; sfx.hiss(1); ok(A.wash ? 'Válvula aberta (volante no sentido anti-horário): jato de água do mar lavando a amarra dentro do escovém. Tecle V até o corte "Dentro do escovém".' : 'Válvula de lavagem fechada (volante no sentido horário).') } return }
  if (t === 'box') {
    if (dir === 1) { A.doorT = A.doorT ? 0 : 1; sfx.clunk() }
    else if (!A.doorT) fail('Abra a porta da caixa (E) para alcançar a botoeira.')
    else if (attempt(A.power ? 'powerOff' : 'power')) { A.power = !A.power; sfx.clunk(); advance(A.power ? 'Guincho de âncora ligado.' : 'Guincho desligado. Ferro arriado e amarra segura pelo freio e pelo mordente.') }
  } else if (t === 'stopper') {
    const up = dir === 1
    if (up !== !!A.stopperT) ok(up ? 'O mordente já está levantado.' : 'O mordente já está baixado.')
    else if (attempt(up ? 'stopperUp' : 'stopperDown')) { A.stopperT = up ? 0 : 1; sfx.clunk(); advance(up ? 'Mordente liberado: a amarra está só no freio.' : 'Mordente baixado: elo da amarra travado.') }
  }
}

let links = 0
export function stepAnchor(dt: number) {
  // elemento ao alcance: o mais proximo a ate 1,5 m, no nivel do castelo
  let best: Target | null = null, bd = 1.5
  if (Math.abs(M.py - DECK_B) < 0.4) for (const t of TARGETS) { const d = Math.hypot(M.px - t.p[0], M.pz - t.p[1]); if (d < bd) { bd = d; best = t.id } }
  if (best !== A.near) { A.near = best; if (A.hold) { A.hold = 0; A.lever = 0; setGesture('idle') } }
  for (const k of ['door', 'stopper'] as const) { const T = A[`${k}T`]; A[k] += Math.sign(T - A[k]) * Math.min(Math.abs(T - A[k]), dt * 1.5) }
  if (A.hold && A.near === 'wheel') {
    A.brake = Math.min(1, Math.max(0, A.brake + (A.hold * dt) / 4))
    if (A.hold < 0 && A.i === 2) ok(A.brake > 0.55 ? 'Liberando o freio…' : A.brake > 0.25 ? 'Os elos começaram a descer devagar: solte a tecla para manter o volante nessa posição.' : 'Freio muito aberto: os elos descem depressa.')
    if (A.hold > 0 && A.brake >= 0.98 && A.i === 4) {
      A.hold = 0; setGesture('idle')
      const q = (A.out - WATER) / CHAIN.shot
      if (q < ORDER - 0.08) { if (!A.early) fail(`Freio atuado com ${A.nq} quartel(éis) na água; o filame pedido é de ${ORDER}. Libere o freio e continue arriando.`); A.early = true; A.i = 3 }
      else { advance(q > ORDER + 0.6 ? `Freio atuado com ${q.toFixed(1)} quartéis na água: passou do filame de ${ORDER}.` : `${ORDER} quartéis na água, freio atuado. O navio cai a ré e a amarra começa a esticar.`); if (q > ORDER + 0.6) { A.errs++; A.bad = true } A.tSet = M.time }
    }
  }
  A.lever = A.hold && A.near === 'lever' ? A.hold : 0
  // a amarra anda com o mordente livre: devagar so pelo freio liberado, e pelo motor com a manete
  let v = 0
  const free = A.stopper < 0.5 && !A.done && A.i >= 2 && A.i <= 4
  if (free && A.brake <= 0.55) v = A.brake < 0.25 ? 0.5 * (1 - A.brake / 0.25) + 0.02 : 0.02
  if (free && A.lever && A.i === 3) {
    if (A.brake > 0.55) ok('O freio está segurando o tambor. Libere o freio no volante.')
    else if (A.lever < 0 && A.out <= 0) ok('Amarra toda recolhida: ferro em cima.')
    else { v = A.lever > 0 ? Math.max(v, CHAIN.speed) : -CHAIN.speed; ok(`${A.lever > 0 ? 'Arriando' : 'Recolhendo'} pelo motor: ${A.out.toFixed(1)} m de amarra · ${A.nq} quartel(éis) na água.`); A.early = false }
  }
  A.speed = v
  const ts = A.out < WATER + 2 ? 4 : 20, o0 = A.out
  A.out = Math.min(CHAIN.total, Math.max(0, A.out + v * ts * dt))
  if (!A.wet && A.out > WATER) { A.wet = true; sfx.splash() }
  if (A.out < WATER - 1) A.wet = false
  // informes pelo radio: toque no fundo, cada quartel que entra na agua e o momento em que o ferro unha
  if (!A.hit && A.out > TOUCH) { A.hit = true; A.radio = 'Rádio: "Ferro no fundo!"'; sfx.clunk() }
  const nq = Math.max(0, Math.floor((A.out - WATER) / CHAIN.shot))
  if (nq > A.nq) { A.radio = `Rádio: "${ORD[nq - 1] ?? nq + 'º'} quartel na água!"`; sfx.buzz() }
  A.nq = nq
  if (A.tSet >= 0 && !A.set && M.time - A.tSet > 10) { A.set = true; A.radio = 'Rádio: "Ferro unhou! Navio portando pela amarra." Fundeio finalizado.' }
  // sons: um estalo por elo, motor e ronco da amarra
  const n = Math.floor(A.out / LINK)
  if (n !== links && A.out !== o0) { if (Math.abs(n - links) < 4 || n % 4 === 0) sfx.clank(0.35); links = n }
  // motor eletrico: so se ouve perto do painel; ao se afastar, o som fica distante (some a uns 16 m)
  { const d = Math.hypot(M.px - BOW.box[0], M.pz - BOW.box[1]), perto = Math.abs(M.py - DECK_B) < 2 ? Math.max(0, 1 - d / 16) ** 2 : 0
    sfx.motor(A.power, perto * (A.lever && v ? 1 : 0.7)) }
  sfx.run(Math.min(1, Math.abs(v) / 0.5))
}
