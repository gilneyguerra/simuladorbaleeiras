// Efeitos sonoros sintetizados no navegador (Web Audio). Nao sao gravacoes: os videos de referencia nao
// puderam ser baixados, entao o som da amarra, do motor e da agua e gerado por ruido filtrado.
import { SONS } from '../sons'

let ctx: AudioContext | null = null, noise: AudioBuffer | null = null
let humO: OscillatorNode | null = null, humG: GainNode | null = null, runG: GainNode | null = null, marG: GainNode | null = null

/** Cria o audio no primeiro gesto do usuario (os navegadores exigem). */
export function wake() {
  if (ctx) { if (ctx.state === 'suspended') void ctx.resume(); return }
  try {
    ctx = new AudioContext()
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    humO = ctx.createOscillator(); humO.type = 'sawtooth'; humO.frequency.value = 58
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260
    humG = ctx.createGain(); humG.gain.value = 0; humO.connect(lp).connect(humG).connect(ctx.destination); humO.start()
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6
    runG = ctx.createGain(); runG.gain.value = 0; src.connect(bp).connect(runG).connect(ctx.destination); src.start()
    const sm = ctx.createBufferSource(); sm.buffer = noise; sm.loop = true; sm.playbackRate.value = 0.7
    const lpm = ctx.createBiquadFilter(); lpm.type = 'lowpass'; lpm.frequency.value = 1500
    marG = ctx.createGain(); marG.gain.value = 0; sm.connect(lpm).connect(marG).connect(ctx.destination); sm.start()
    void carrega()
  } catch { ctx = null }
}

// ---- sons gravados (enviados por Gilney em 07/12/2026): passos, corrida, partida de motor eletrico e guincho ----
const buf: Record<string, AudioBuffer> = {}
type Voz = { g: GainNode; src: AudioBufferSourceNode | null }
const voz: Record<string, Voz> = {}
async function carrega() {
  if (!ctx) return
  for (const k of Object.keys(SONS)) {
    try { const bin = atob(SONS[k].split(',')[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
      buf[k] = await ctx.decodeAudioData(u.buffer) } catch { /* sem o som gravado, segue sem ele */ }
  }
}
/** Liga (do inicio do arquivo) um som que depois fica repetindo o trecho [l0, l1] segundos; devolve a voz. */
function liga(k: string, l0: number, l1: number, rate = 1): Voz | null {
  if (!ctx || !buf[k]) return null
  const v = voz[k] ?? (voz[k] = { g: ctx.createGain(), src: null })
  if (!v.src) { v.g.gain.value = 0; v.g.connect(ctx.destination)
    const s = ctx.createBufferSource(); s.buffer = buf[k]; s.loop = true; s.loopStart = l0; s.loopEnd = Math.min(l1, buf[k].duration - 0.03); s.playbackRate.value = rate
    s.connect(v.g); s.start(); v.src = s }
  return v
}
function desliga(k: string) { const v = voz[k]; if (!ctx || !v?.src) return; const s = v.src; v.src = null; v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(() => { try { s.stop() } catch { /* ja parado */ } }, 500) }
const vol = (v: Voz | null, x: number, tau = 0.06) => { if (ctx && v) v.g.gain.setTargetAtTime(x, ctx.currentTime, tau) }

/** Passos do executante: 0 parado, 1 andando, 2 correndo (Shift). */
export function walk(modo: 0 | 1 | 2) {
  if (modo === 1) vol(liga('passos', 0.02, 99, 1.15), 0.9); else desliga('passos')
  if (modo === 2) vol(liga('corrida', 0.02, 99), 0.9); else desliga('corrida')
}
/** Motor eletrico (botoeira do guincho de ancora): parte ao ligar e fica em regime; perto = 0 a 1 pela distancia ao painel. */
/** Canhoes de espuma do helideck abertos: som gravado enviado por Gilney (09/12/2026), repetido enquanto houver canhao aberto. */
export function canhao(level: number) { if (level > 0.02) vol(liga('canhao', 0.3, 6.6), Math.min(1, level)); else desliga('canhao') }
export function motor(on: boolean, perto: number) { if (on) vol(liga('motor', 4.2, 6.8), 0.8 * perto, 0.15); else desliga('motor') }
/** Motor diesel do bote de resgate e das baleeiras: gravacoes enviadas por Gilney (10/12/2026). "partida" toca uma vez
 *  (arquivo engine-start, trecho da partida ate o motor pegar) e depois fica o "diesel" (arquivo caterpillar-c15, trecho de
 *  10 s emendado para repetir). nivel = 0 (marcha lenta) a 1 (toda a forca): sobe o volume e o giro. */
let dOn = false, dT = 0, dPart: AudioBufferSourceNode | null = null
export function diesel(on: boolean, nivel = 0) {
  if (!ctx) return
  if (on && !dOn) { dOn = true; dT = ctx.currentTime
    if (buf.partida) { const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 0.9; s.buffer = buf.partida; s.connect(g).connect(ctx.destination); s.start(); dPart = s } }
  if (!on && dOn) { dOn = false; desliga('diesel'); try { dPart?.stop() } catch { /* ja parado */ } dPart = null }
  if (on) { const k = Math.min(1, Math.max(0, (ctx.currentTime - dT - 1.5) / 1.8)), v = liga('diesel', 0.08, 9.95)
    if (v?.src) v.src.playbackRate.setTargetAtTime(0.82 + 0.5 * nivel, ctx.currentTime, 0.3)
    vol(v, k * (0.3 + 0.3 * nivel), 0.2) }
}
/** Agua correndo pelo casco do bote que navega (ruido filtrado, sintetizado): 0 a 1. */
export function esteira(level: number) { if (ctx && marG) marG.gain.setTargetAtTime(level * 0.22, ctx.currentTime, 0.25) }
/** Guincho da baleeira (e do bote de resgate) arriando ou icando: toca enquanto houver movimento. */
export function winch(on: boolean) { if (on) vol(liga('guincho', 0.4, 2.9), 0.7); else desliga('guincho') }
function burst(freq: number, q: number, dur: number, vol: number, type: BiquadFilterType = 'bandpass') {
  if (!ctx || !noise) return
  const s = ctx.createBufferSource(); s.buffer = noise; s.playbackRate.value = 0.6 + Math.random() * 0.8
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q
  const g = ctx.createGain(), t = ctx.currentTime
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur)
  s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random()); s.stop(t + dur + 0.05)
}
/** Elo da amarra batendo no barbotin e no escovem. */
export function clank(vol = 0.5) { burst(1500 + Math.random() * 1400, 9, 0.16, vol); burst(170, 2, 0.2, vol * 0.9) }
/** Motor hidraulico do guincho (0 a 1). */
export function hum(level: number) { if (ctx && humG) humG.gain.setTargetAtTime(level * 0.07, ctx.currentTime, 0.12) }
/** Ronco continuo da amarra correndo (0 a 1). */
export function run(level: number) { if (ctx && runG) runG.gain.setTargetAtTime(level * 0.3, ctx.currentTime, 0.1) }
let nTiro = 0
/** Disparo do lanca-retinida: som gravado enviado por Gilney em 08/12/2026; sem ele, sopro e estalo sintetizados. */
export function shot() {
  if (ctx && buf.disparo) { nTiro++; const s = ctx.createBufferSource(); s.buffer = buf.disparo; s.connect(ctx.destination); s.start(); return }
  hiss(1); clunk()
}
let nAgua = 0      // quantas vezes o som gravado da agua tocou (leitura para testes)
/** Contato com a agua: som gravado enviado por Gilney em 08/12/2026 (ferro, balsa, baleeira, projetil da retinida).
 *  Sem o arquivo carregado, cai no ruido sintetizado de antes. */
export function splash(v = 1) {
  if (ctx && buf.agua) { nAgua++; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf.agua; g.gain.value = v; s.connect(g).connect(ctx.destination); s.start(); return }
  burst(500, 0.4, 1.6, 0.6 * v, 'lowpass'); setTimeout(() => burst(1800, 0.5, 1.1, 0.25 * v), 120)
}
export function hiss(dur = 3) { burst(5200, 0.7, dur, 0.22, 'highpass') }
export function clunk() { burst(240, 3, 0.25, 0.6); burst(2400, 8, 0.07, 0.3) }
export function buzz() { burst(140, 6, 0.3, 0.35) }

/** Leitura para testes: sons gravados carregados e volume atual de cada voz. */
// ---- alarmes de bordo (padroes descritos por Gilney em 10/12/2026). Som sintetizado: NAO e gravacao do alarme do navio. ----
// Cada trecho: [duracao em s, ligado, frequencia opcional]. O ciclo se repete ate o alarme ser silenciado.
// PROVISORIO: duracao dos toques e das pausas, timbre; o padrao de INCENDIO (Gilney: "continuo ou intermitente proprio")
// e o de GAS (nao informado) foram arbitrados.
type Seg = [number, 0 | 1, number?]
const rep = (n: number, a: Seg[]): Seg[] => Array.from({ length: n }, () => a).flat()
const PAD: Record<string, Seg[]> = {
  geral: [...rep(7, [[0.9, 1], [0.7, 0]]), [6, 1], [3.5, 0]],            // sete toques curtos e um longo
  abandono: [[8, 1]],                                                   // longo e continuo
  incendio: [[0.35, 1], [0.35, 0]],                                     // intermitente rapido (arbitrado)
  hom: [...rep(3, [[4, 1], [1.4, 0]]), [4, 0]],                         // tres toques longos, repetidos
  gas: [[0.55, 1, 640], [0.55, 1, 470]],                                // dois tons alternados (arbitrado)
}
let alO: OscillatorNode[] = [], alG: GainNode | null = null, alT = 0, alId = ''
/** Liga o alarme `id` (ou silencia, com null). */
export function alarme(id: string | null) {
  if (alT) { clearTimeout(alT); alT = 0 }
  alId = id ?? ''
  if (id) wake()
  if (!ctx) return
  if (alG) { alG.gain.cancelScheduledValues(ctx.currentTime); alG.gain.setTargetAtTime(0, ctx.currentTime, 0.03); alO.forEach(o => o.frequency.cancelScheduledValues(ctx!.currentTime)) }
  if (!id) return
  if (!alG) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; alG = ctx.createGain(); alG.gain.value = 0; lp.connect(alG).connect(ctx.destination)
    alO = (['sawtooth', 'square'] as const).map(t => { const o = ctx!.createOscillator(); o.type = t; o.frequency.value = 420; o.connect(lp); o.start(); return o }) }
  const seq = PAD[id]
  const ciclo = () => { if (!ctx || !alG || alId !== id) return
    let t = ctx.currentTime + 0.06
    for (const [d, on, f] of seq) { alG.gain.setTargetAtTime(on ? 0.11 : 0, t, 0.02); alO.forEach((o, k) => o.frequency.setValueAtTime((f ?? 420) * (k ? 1.012 : 1), t)); t += d }
    alT = window.setTimeout(ciclo, (t - ctx.currentTime - 0.06) * 1000) }
  ciclo()
}
export const estado = () => ({ diesel: dOn, alarme: alId, agua: nAgua, tiro: nTiro, prontos: Object.keys(buf), vozes: Object.fromEntries(Object.entries(voz).map(([k, v]) => [k, v.src ? Number(v.g.gain.value.toFixed(2)) : -1])) })
