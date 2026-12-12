// Holding points das quatro baleeiras, no andar livre (Gilney, 11/12/2026). A manobra guiada por perguntas ("Baleeira n. 2 ·
// guincho e turco", feita a partir do video do MCB) saiu do simulador; no lugar dela cada baleeira tem os seus pontos de
// manobra, operados com as maos, e a ordem certa entre eles sera definida depois. Por ora so ha os bloqueios fisicos: o cabo
// de acionamento externo nao rebate o turco com pino nos olhais, trapa passada ou sistema hidraulico sem pressao.
//   pino de seguranca de cada torre: tirar dos 3 olhais e guardar no suporte; pegar no suporte e inserir nos 3 olhais;
//   trapa lateral de vante e de re: puxar o triangulo amarelo, o gancho do gato de escape sai do olhal soldado no verdugo;
//   bomba manual: bombear a alavanca ate o sistema hidraulico ficar rigido;
//   cabo de acionamento externo: puxada leve rebate o turco, puxada forte arria (triangulo vermelho, puxado para cima);
//   botoeira (botao verde SUBIR) e manivela (sentido horario, ultimos 15 cm): recolhimento.
// Respostas de Gilney (11/12/2026): os pinos so sao usados em MANUTENCAO e ficam FORA dos 3 olhais quando a intencao e arriar
// (por isso comecam guardados no suporte); a ordem entre trapas e bomba nao importa; o colete de abandono vem ANTES DE TUDO;
// na volta, o MCB sobe num patamar amarelo soldado no piso e reencaixa o gato da trapa no olhal lateral, a vante e a re.
// Tambem: caixa de coletes de abandono em cada estacao; escotilha lateral, embarque e caminhar pelo corredor da baleeira;
// escotilha de proa e portas de re, com vista dos gatos de sustentacao; posto do timoneiro sob o domo de acrilico, com volante;
// partida do motor, arriar pela alca interna, abrir os gatos, navegar, voltar para baixo dos cabos, reconectar os gatos pela
// proa e pela popa, icar e desembarcar.
// PROVISORIO nesta parte: caminhar so pelo eixo do corredor; teclas; velocidade da baleeira (6 nos); o icamento pedido de
// dentro da baleeira (no navio, quem aperta SUBIR fica no conves); exigir motor funcionando para arriar por dentro.
// PROVISORIO (NAO informado por Gilney): um pino por torre (o modelo tem os olhais nas duas); 6 bombadas; tempos de puxada;
// subida acelerada 12 vezes; onde o executante fica em cada ponto; os enquadramentos dos cortes de camera.
import { BOAT, BP, DAVIT, PLAT_Y, W80, WATER_Y, WINCH } from './dims'
import { onda } from './mar'
import { B4_X, BEAM } from './nav'
import { FALL0, K15, M, R, S, poseDe, setGrip, setGrip2 } from './state'
import * as sfx from './sfx'

const TX = DAVIT.towerX
export interface Est { n: number; x: number; sb: boolean; pinF: number; pinA: number; kPinF: number; kPinA: number; lashF: number; lashA: number; kLF: number; kLA: number
  hatch: number; kHatch: number; bow: number; hF: number; hA: number; motor: boolean; livre: boolean; X: number; Z: number; psi: number; vel: number; hv: number; arf: number; bal: number
  triF: number; triA: number; bomb: number; bombA: number; swing: number; drop: number; afloat: boolean; pullK: number; crank: 0 | 1 | 2; crankA: number; tl: number; tb: number; cabo: number; cinta: number; ling: number }
const nova = (n: number, x: number, sb: boolean): Est => ({ n, x, sb, hatch: 0, kHatch: 0, bow: 0, hF: 1, hA: 1, motor: false, livre: false, X: 0, Z: 0, psi: 0, vel: 0, hv: 0, arf: 0, bal: 0, pinF: 0, pinA: 0, kPinF: 0, kPinA: 0, lashF: 1, lashA: 1, kLF: 1, kLA: 1, triF: 0, triA: 0, bomb: 0, bombA: 0, swing: 0, drop: 0, afloat: false, pullK: 0, crank: 0, crankA: 0, tl: 0, tb: 0, cabo: 1, cinta: 1, ling: 0 })
/** Bombordo: n. 2 (a vante) e n. 4 (a re). Boreste: n. 1 (a vante) e n. 3 (a re). */
export const EB: Est[] = [nova(2, 0, false), nova(4, B4_X, false), nova(1, 0, true), nova(3, B4_X, true)]
export type Zona = '' | 'pinF' | 'pinA' | 'vante' | 'trapA' | 'bomba' | 'punho' | 'botoeira' | 'caixa' | 'escot'
export const BL = { sai: null as [number, number] | null, colete: 0 as 0 | 1 | 2 | 3, cxa: -1, dentro: -1, ix: 0, sent: false, dpsi: 0, c: false, est: -1, near: '' as Zona, pull: 0, e: false, mao: '' as '' | 'pinF' | 'pinA' | 'manivela', view: 0, tv: 0, tp: 0, gk: '', msg: '', bad: false, erros: 0 }
export const VISTAS_BAL = ['', 'Pino de segurança do turco', 'Trapa lateral: gato de escape e olhal', 'Bomba manual do sistema hidráulico', 'Contrapeso do freio', 'Turco da baleeira', 'Baleeira', 'Botoeira: botão verde SUBIR', 'Manivela no motor do guincho', 'Gato de proa no moitão do turco', 'Gato de popa no moitão do turco', 'Cabo de energia: plugue da extensão e tomada da baleeira', 'Alavanca de liberação dos gatos, trava e lingueta hidrostática']
/** Ponto local da estacao (x a vante do meio dela, z a partir do costado para dentro, negativo) no referencial do simulador. */
export const W = (q: Est, p: [number, number, number]): [number, number, number] => [q.x + p[0], p[1], q.sb ? -BEAM - p[2] : p[2]]
/** Pose da baleeira de uma estacao, no referencial local dela; solta na agua, vale a posicao de navegacao. */
export function poseEst(q: Est) {
  const p = poseDe(q.swing, q.drop, q.afloat)
  return q.livre ? { ...p, x: q.X, z: q.Z, keelY: WATER_Y - BOAT.draft + q.hv, roll: q.bal, yaw: q.psi, pitch: q.arf } : { ...p, yaw: 0, pitch: 0 }
}
/** Ponto do interior da baleeira (x ao longo dela, y acima da quilha, z para o bordo) no referencial do simulador. */
const noBarco = (q: Est, lx: number, ly: number, lz = 0): [number, number, number] => { const e = poseEst(q), c = Math.cos(e.yaw), sn = Math.sin(e.yaw); return W(q, [e.x + c * lx - sn * lz, e.keelY + ly, e.z + sn * lx + c * lz]) }
const PISO = 0.58, IX0 = -3.35, IX1 = 3.9, IXH = BP.hatch.x, SENT_X = BP.helmX - 0.2
/** Olho do executante dentro da baleeira: [x, y, z, rumo no mundo]. */
export function dentroPos(): [number, number, number, number] {
  const q = EB[BL.dentro], e = poseEst(q), w = BL.sent ? noBarco(q, SENT_X + 0.05, 2.6) : noBarco(q, BL.ix, PISO + 1.5)
  return [w[0], w[1], w[2], q.sb ? -e.yaw : e.yaw]
}
// pontos locais
const PIN = (s: number, k: number): [number, number, number] => [s * (TX + 0.2), 1.78 - (1 - k) * 0.6, DAVIT.pivotZ - 0.17 - (1 - k) * 0.21]
const TRI = (s: number, d = 0): [number, number, number] => [s * (TX - 1.3), 1.92 - d, DAVIT.pivotZ - 0.3]
const BOMBA = (a: number): [number, number, number] => [W80.x + W80.pump[0], W80.pump[1] + 0.12 + 0.38 * Math.sin(a), W80.z + W80.pump[2] - 0.38 * Math.cos(a) + 0.0]
export const PUNHO: [number, number, number] = [6.2, 1.04, -0.2]
export const ARM: [number, number, number] = [-2.0, 1.05, -7.7]
const EIXO: [number, number, number] = [W80.x - 0.04, 1.02, W80.z - 0.42]
const ZONAS: [Zona, number, number, number][] = [['caixa', 0.75, -5.65, 1.0], ['pinF', TX + 0.85, -3.0, 1.0], ['pinA', -(TX + 0.85), -3.0, 1.0], ['vante', TX - 1.3, -3.75, 1.0], ['trapA', W80.x, W80.z - 1.5, 0.95], ['bomba', W80.x + 1.05, W80.z + 0.15, 0.8], ['punho', 6.2, -0.95, 1.0], ['botoeira', ARM[0], -6.9, 1.3]]
/** Onde o executante fica em cada ponto (para os saltos do menu Equipamentos). */
export const ZONA_XZ = (z: Zona): [number, number] => { const k = ZONAS.find(q => q[0] === z)!; return [k[1], k[2]] }
const ok = (t: string) => { BL.msg = t; BL.bad = false }
const erro = (t: string) => { if (BL.msg !== t) { BL.erros++; sfx.buzz() } BL.msg = t; BL.bad = true }
const lado = (z: Zona) => (z === 'pinF' || z === 'vante' ? 'vante' : 'ré')
const est = () => (BL.est >= 0 ? EB[BL.est] : null)
const estivada = (q: Est) => q.swing < 0.001 && q.drop < 0.001 && !q.afloat

export function resetBaleeiras(so = -1) {
  EB.forEach((q, i) => { if (so < 0 || so === i) Object.assign(q, nova(q.n, q.x, q.sb)) })
  Object.assign(BL, { colete: so < 0 ? 0 : BL.colete, cxa: -1, dentro: -1, sent: false, c: false, pull: 0, e: false, mao: '', view: 0, tv: 0, tp: 0, gk: '', msg: '', bad: false, erros: 0 }); setGrip(null); setGrip2(null)
}
export function balPrompt(): { nome: string; keys: string } | null {
  if (R.step?.kind !== 'free') return null
  if (BL.dentro >= 0) { const d = EB[BL.dentro], n = `Baleeira nº ${d.n}`, sob = d.livre && Math.hypot(d.X, d.Z - poseDe(1, 0, false).z) < 2.5 && Math.abs(d.vel) < 0.6
    if (BL.sent) return { nome: `${n} · posto do timoneiro, sob o domo de acrílico`, keys: d.livre ? `W: avante · S: ré · A e D: volante${sob ? ' · embaixo dos cabos: levante (X) e reconecte os gatos na proa e na popa' : ''} · M: motor · X: levantar`
      : `${d.motor ? '' : 'M: partida do motor · '}${d.afloat ? `C: ${d.cinta ? 'retirar a cinta de segurança da alavanca de liberação' : !d.ling ? 'levantar a lingueta hidrostática' : 'puxar a alavanca de liberação toda para baixo (abre os gatos)'} · E (segurar): pedir o içamento` : estivada(d) ? 'Espaço (segurar): puxar a alça interna, leve: rebate o turco · F (segurar): com força: arria' : 'Espaço e F (segurar): alça interna · E (segurar): pedir o içamento'} · X: levantar` }
    if (BL.ix > IX1 - 0.6) return { nome: `${n} · escotilha de proa`, keys: `E: ${d.bow ? 'fechar' : 'abrir'} a escotilha de proa${d.bow ? (d.hF ? ' · C: ver o gato de proa no moitão' : ' · C: reconectar o gato de proa ao moitão') : ''} · S: voltar` }
    if (BL.ix < IX0 + 0.6) return { nome: `${n} · popa: posto do timoneiro e portas de ré`, keys: `E: sentar no posto do timoneiro · C: ${d.hA ? 'ver o gato de popa no moitão' : 'reconectar o gato de popa ao moitão'} · W: ir para vante` }
    return { nome: `${n} · corredor`, keys: `W: para a proa · S: para a popa${Math.abs(BL.ix - IXH) < 0.7 ? ' · B: desembarcar pela escotilha lateral' : ''}` } }
  const q = est(); if (!q || !BL.near) return null
  const b = `Baleeira nº ${q.n}`
  if (BL.near === 'caixa') return { nome: `${b} · caixa de coletes salva-vidas`, keys: BL.colete === 3 ? 'E: tirar o colete e guardar na caixa' : BL.cxa !== BL.est ? 'E: abrir a caixa de coletes' : BL.colete === 0 ? 'E: pegar um colete · C: fechar a tampa' : 'E: vestir o colete e fechar as fivelas' }
  if (BL.near === 'escot') return { nome: `${b} · escotilha lateral de acesso`, keys: `E: ${q.hatch ? 'fechar' : 'abrir'} a escotilha${q.hatch ? ' · B: embarcar' : ''} · C: ${q.cabo ? 'desligar' : 'ligar'} o cabo de energia` }
  if (BL.near === 'pinF' || BL.near === 'pinA') { const k = BL.near === 'pinF' ? q.pinF : q.pinA
    return { nome: `${b} · pino de segurança do turco de ${lado(BL.near)}`, keys: BL.mao === BL.near ? 'E: inserir o pino nos 3 olhais da torre' : k ? 'E: tirar o pino dos 3 olhais e guardar no suporte' : 'E: pegar o pino no suporte' } }
  if (BL.near === 'vante') return { nome: `${b} · trapa lateral de vante`, keys: q.lashF ? 'Espaço (segurar): puxar o triângulo amarelo' : 'E: subir no patamar amarelo e reencaixar o gato no olhal lateral' }
  if (BL.near === 'trapA') { const t = q.lashA ? 'Espaço (segurar): puxar o triângulo amarelo da trapa de ré' : q.crank === 2 ? 'Espaço (segurar): girar a manivela no sentido horário' : 'G: subir no patamar amarelo e reencaixar o gato da trapa de ré'
    const m = q.crank === 2 ? 'E: retirar a manivela' : BL.mao === 'manivela' ? 'E: encaixar a manivela no adaptador amarelo do motor · C: guardar no suporte' : 'E: pegar a manivela vermelha'
    return { nome: `${b} · trapa de ré e manivela do guincho`, keys: `${t} · ${m}` } }
  if (BL.near === 'bomba') return { nome: `${b} · bomba manual do sistema hidráulico`, keys: q.bomb >= 6 ? 'Sistema rígido: pressurizado' : `Espaço (segurar): bombear a alavanca (${q.bomb} de 6)` }
  if (BL.near === 'punho') return { nome: `${b} · cabo de acionamento externo`, keys: 'Espaço (segurar): puxar o triângulo vermelho para cima, leve: rebate o turco · F (segurar): puxar com força: arria' }
  return { nome: `${b} · botoeira de içamento`, keys: 'E (segurar): botão verde SUBIR' }
}
/** Tecla E (apertar e soltar). Devolve true quando usada aqui. */
export function balE(down: boolean): boolean {
  if (R.step?.kind !== 'free') { BL.e = false; return false }
  if (BL.dentro >= 0) { const d = EB[BL.dentro]
    if (BL.sent) { BL.e = down; return true }
    if (!down) return true
    if (BL.ix > IX1 - 0.6) { d.bow = d.bow ? 0 : 1; sfx.clunk(); if (d.bow) vista(9, 3); ok(d.bow ? 'Escotilha de proa aberta: dali se alcança o gato de proa, preso ao moitão do turco.' : 'Escotilha de proa fechada.') }
    else if (BL.ix < IX0 + 0.6) { BL.sent = true; sfx.clunk(); ok('Sentado no posto do timoneiro. O domo de acrílico dá visão em toda a volta.') }
    return true }
  const q = est(); if (!q) { BL.e = false; return false }
  if (BL.near === 'caixa') { if (!down) return true
    if (BL.colete === 3) { BL.colete = 0; BL.cxa = BL.est; sfx.clunk(); ok('Colete guardado na caixa.') }
    else if (BL.cxa !== BL.est) { BL.cxa = BL.est; sfx.clunk(); ok('Caixa de coletes aberta.') }
    else if (BL.colete === 0) { BL.colete = 2; sfx.clunk(); ok('Colete salva-vidas na mão.') }
    else { BL.colete = 3; sfx.clunk(); ok('Colete vestido e fechado. Agora siga para os pontos de manobra da baleeira.') }
    return true }
  if (!BL.near) return false
  if (BL.colete < 3) { if (down) erro('Antes de tudo: vista o colete salva-vidas. A caixa laranja fica sob o patamar da escada de embarque.'); BL.e = false; return true }
  if (BL.near === 'botoeira') { BL.e = down; return true }
  if (!down) return false
  if (BL.near === 'escot') { if (q.afloat || q.drop > 0.3) { erro('A baleeira não está na altura da plataforma.'); return true }
    q.hatch = q.hatch ? 0 : 1; sfx.clunk(); ok(q.hatch ? 'Escotilha lateral aberta. Embarque (B).' : 'Escotilha lateral fechada.'); return true }
  if (BL.near === 'vante' && !q.lashF) { relash(q, true); return true }
  if (BL.near === 'pinF' || BL.near === 'pinA') { const f = BL.near === 'pinF', k = f ? q.pinF : q.pinA
    if (BL.mao === BL.near) {
      if (q.swing > 0.001 || q.drop > 0.001) { erro('O turco está fora do batente: os 3 olhais só se alinham com a baleeira estivada.'); return true }
      if (f) q.pinF = 1; else q.pinA = 1; BL.mao = ''; sfx.clunk(); vista(1, 2.6); ok(`Pino inserido nos 3 olhais da torre de ${lado(BL.near)}: o braço do turco está travado.`)
    } else if (k) { if (f) q.pinF = 0; else q.pinA = 0; sfx.clunk(); vista(1, 2.6); ok(`Pino de ${lado(BL.near)} retirado dos 3 olhais e pendurado no suporte da torre.`) }
    else if (BL.mao) erro('Suas mãos estão ocupadas: guarde primeiro o que está segurando.')
    else { BL.mao = BL.near; sfx.clunk(); ok('Pino na mão. Aponte para os 3 olhais da lateral da torre e insira (E).') }
    return true }
  if (BL.near === 'trapA') {
    if (q.crank === 2) { q.crank = 0; BL.mao = 'manivela'; sfx.clunk(); ok('Manivela retirada. Guarde no suporte (C): ela nunca fica encaixada no motor.') }
    else if (BL.mao === 'manivela') { q.crank = 2; BL.mao = ''; sfx.clunk(); vista(8, 2.2); ok('Manivela encaixada: a ponta entrou no eixo interno do motor. Segure Espaço para girar no sentido horário.') }
    else if (BL.mao) erro('Suas mãos estão ocupadas: guarde primeiro o que está segurando.')
    else { q.crank = 1; BL.mao = 'manivela'; sfx.clunk(); ok('Manivela na mão. Encaixe a ponta no adaptador amarelo do motor (E).') }
    return true }
  return false
}
/** Tecla C: guardar a manivela que esta na mao. */
export function balC(down = true): boolean {
  if (R.step?.kind !== 'free') return false
  if (BL.dentro >= 0) { const d = EB[BL.dentro]; if (!down) return true
    // liberacao dos gatos KH6.5 (manual, 6.1): so com a baleeira na agua a lingueta hidrostatica aparece na trava da alavanca;
    // ai se tira a cinta de seguranca, levanta-se a lingueta com a mao e puxa-se a alavanca toda para baixo
    if (BL.sent && !d.livre && !d.afloat) { vista(12, 3); erro('A lingueta hidrostática não apareceu na trava da alavanca: a baleeira não está na água e a liberação normal dos gatos fica bloqueada.'); return true }
    if (BL.sent && !d.livre && d.cinta) { d.cinta = 0; sfx.clunk(); vista(12, 3); ok('Cinta de segurança retirada da alavanca. A lingueta hidrostática está à vista, na zona verde: levante-a (C).'); return true }
    if (BL.sent && !d.livre && !d.ling) { d.ling = 1; sfx.clunk(); vista(12, 3); ok('Lingueta levantada com a mão: o gancho da alavanca destravou. Puxe a alavanca toda para baixo (C).'); return true }
    if (BL.sent) { if (d.afloat && !d.livre && d.hF && d.hA) { vista(12, 2.5); d.hF = 0; d.hA = 0; d.livre = true; d.X = 0; d.Z = poseDe(d.swing, d.drop, true).z; d.psi = 0; d.vel = 0; d.hv = 0; sfx.clunk(); ok(d.motor ? 'Gatos abertos: baleeira livre. Afaste-se do navio (W avante, A e D no volante).' : 'Gatos abertos, mas o motor está parado: dê a partida (M).') } else erro(d.livre ? 'Os gatos já estão abertos.' : 'Os gatos só abrem com a baleeira na água.'); return true }
    const proa = BL.ix > IX1 - 0.6, popa = BL.ix < IX0 + 0.6
    if (proa && !d.bow) { erro('Abra primeiro a escotilha de proa (E).'); return true }
    if (proa || popa) { vista(proa ? 9 : 10, 3.2)
      const lig = proa ? d.hF : d.hA
      if (lig) ok(`Gato de ${proa ? 'proa' : 'popa'} conectado ao moitão do turco.`)
      else if (d.livre && Math.hypot(d.X, d.Z - poseDe(1, 0, false).z) < 2.5 && Math.abs(d.vel) < 0.6) { if (proa) d.hF = 1; else d.hA = 1; sfx.clunk()
        if (d.hF && d.hA) { d.livre = false; d.vel = 0; d.hv = 0; d.arf = 0; d.bal = 0; d.cinta = 1; d.ling = 0; ok('Os dois gatos estão conectados, com a alavanca engatada na trava e a cinta de segurança recolocada: baleeira presa aos cabos. No posto do timoneiro, peça o içamento (E).') } else ok(`Gato de ${proa ? 'proa' : 'popa'} reconectado ao moitão. Falta o de ${proa ? 'popa' : 'proa'}.`) }
      else erro('Para reconectar, a baleeira precisa estar parada embaixo dos cabos de queda, junto ao costado.') }
    return true }
  if (BL.near === 'caixa' && BL.cxa === BL.est && down) { BL.cxa = -1; sfx.clunk(); return true }
  // cabo de energia (42 V): a extensao chega pelo guarda-corpo da plataforma e fica ligada na tomada ao lado da escotilha
  if (BL.near === 'escot' && BL.est >= 0 && R.step?.kind === 'free') { const e = EB[BL.est]; if (!down) return true
    if (BL.colete < 3) { erro('Antes de tudo: vista o colete salva-vidas. A caixa laranja fica sob o patamar da escada de embarque.'); return true }
    if (!e.cabo && !estivada(e)) { erro('O cabo de energia só alcança a tomada com a baleeira estivada.'); return true }
    e.cabo = e.cabo ? 0 : 1; sfx.clunk(); vista(11, 2.8)
    ok(e.cabo ? 'Plugue da extensão ligado na tomada da baleeira: baterias em carga (42 V).' : 'Cabo de energia desligado: o plugue fica pendurado no guarda-corpo da plataforma.'); return true }
  const q = est(); if (!q || BL.mao !== 'manivela' || BL.near !== 'trapA' || R.step?.kind !== 'free') return false
  q.crank = 0; BL.mao = ''; sfx.clunk(); ok('Manivela guardada no suporte da base do guincho.'); return true
}
function relash(q: Est, f: boolean) {
  if (!estivada(q)) { erro('A trapa só volta ao olhal com a baleeira estivada no batente.'); return }
  if (f) q.lashF = 1; else q.lashA = 1; sfx.clunk(); vista(2, 2.6); ok(`Do patamar amarelo, o gato da trapa de ${f ? 'vante' : 'ré'} foi reencaixado no olhal lateral da baleeira.`)
}
/** Tecla G junto ao guincho: reencaixar a trapa de re (a tecla E ali e da manivela). */
export function balG(): boolean { const q = est(); if (!q || BL.near !== 'trapA' || q.lashA || BL.colete < 3 || R.step?.kind !== 'free') return false; relash(q, false); return true }
/** Tecla B: embarcar pela escotilha lateral, ou desembarcar. */
export function balB(): boolean {
  if (R.step?.kind !== 'free') return false
  if (BL.dentro >= 0) { const d = EB[BL.dentro]; if (BL.sent || Math.abs(BL.ix - IXH) > 0.7) return false
    if (d.afloat || d.drop > 0.3 || d.swing > K15 + 0.01) { erro('Só se desembarca com a baleeira recolhida, na altura da plataforma.'); return true }
    if (!d.hatch) { d.hatch = 1 }
    const w = W(d, [0.35, 0, -3.9]); BL.sai = [w[0], w[2]]; BL.dentro = -1; BL.sent = false; sfx.clunk(); ok('Na plataforma de embarque.'); return true }
  const q = est(); if (!q || BL.near !== 'escot') return false
  if (BL.colete < 3) { erro('Antes de tudo: vista o colete salva-vidas. A caixa laranja fica sob o patamar da escada de embarque.'); return true }
  if (!q.hatch) { erro('Abra primeiro a escotilha lateral (E).'); return true }
  if (BL.mao) { erro('Guarde primeiro o que está nas mãos.'); return true }
  BL.dentro = BL.est; BL.ix = IXH; BL.sent = false; sfx.clunk(); ok('Dentro da baleeira. W leva à proa (escotilha de proa) e S à popa (posto do timoneiro e portas de ré).'); return true
}
/** Tecla M: partida ou parada do motor, no posto do timoneiro. Tecla X: levantar do assento. */
export function balM(): boolean { if (BL.dentro < 0 || !BL.sent) return false; const d = EB[BL.dentro]; d.motor = !d.motor; sfx.clunk(); ok(d.motor ? 'Motor funcionando.' : 'Motor desligado.'); return true }
export function balX(): boolean { if (BL.dentro < 0 || !BL.sent) return false; const d = EB[BL.dentro]; if (d.livre && Math.abs(d.vel) > 0.6) { erro('Pare a baleeira antes de sair do posto do timoneiro.'); return true } BL.sent = false; BL.ix = IX0 + 0.1; setGrip(null); setGrip2(null); BL.gk = ''; ok('De pé, junto ao posto do timoneiro.'); return true }
function vista(v: number, t: number) { BL.view = v; BL.tv = t }
/** Corte de camera do ponto em manobra: [posicao, alvo] no referencial do simulador, ou null. */
export function corteBal(): [[number, number, number], [number, number, number]] | null {
  const q = BL.dentro >= 0 ? EB[BL.dentro] : est(); if (!q || !BL.view) return null
  const s = BL.near === 'pinA' || BL.near === 'trapA' ? -1 : 1, c = (a: [number, number, number], b: [number, number, number]) => [W(q, a), W(q, b)] as [[number, number, number], [number, number, number]]
  const p = poseEst(q)
  switch (BL.view) {
    case 1: return c([s * (TX + 1.2), 1.9, DAVIT.pivotZ + 0.6], [s * (TX + 0.2), 1.5, DAVIT.pivotZ - 0.22])
    case 2: return c([s * (TX - 1.9), 2.35, DAVIT.pivotZ - 1.7], [s * (TX - 1.2), 2.45, DAVIT.pivotZ - 0.3])
    case 3: return c([W80.x + 1.75, 1.55, W80.z - 0.75], [W80.x + 0.5, 1.2, W80.z + 0.45])
    case 4: return c([W80.x + 3.4, 1.08, W80.z + 1.0], [W80.x + 0.575, 0.84, W80.z + 0.72])      // como ve quem puxa o triangulo na proa, de frente para a popa
    case 5: return c([-1.6, 3.9, -7.3], [1.6, 3.3, p.headZ])
    case 6: return c([TX + 3.4, Math.max(1.9, p.keelY + 3.4), p.z + 7.5], [0, p.keelY + 1.2, p.z])
    case 7: return c([ARM[0] + 0.85, 1.5, ARM[2] + 1.05], [ARM[0] + 0.05, 1.2, ARM[2] + 0.1])
    case 12: return [noBarco(q, -4.5, 2.3, -0.95), noBarco(q, -4.78, 1.98, 0.1)]
    case 11: return c([0.2, p.keelY + 2.2, p.z - 2.3], [-0.62, p.keelY + 1.9, p.z - 1.42])
    case 9: return [noBarco(q, TX - 2.3, BOAT.hookY + 0.75, -0.9), noBarco(q, TX, BOAT.hookY + 0.15, 0)]
    case 10: return [noBarco(q, -TX + 2.3, BOAT.hookY + 0.75, -0.9), noBarco(q, -TX, BOAT.hookY + 0.15, 0)]
    default: return c([W80.x + 0.55, 1.55, W80.z - 1.75], [EIXO[0], EIXO[1], EIXO[2]])
  }
}
export function stepBaleeiras(dt: number) {
  const livre = R.step?.kind === 'free'
  if (!livre) {      // manobras guiadas antigas (so por endereco): a estacao da n. 2 acompanha o estado delas
    const q = EB[0]; Object.assign(q, { swing: M.swing, drop: M.drop, afloat: M.afloat, pullK: M.pullK, kPinF: S.pin, kPinA: S.pin, kLF: S.lashF, kLA: S.lashA, crankA: M.crankA, crank: R.step?.id === 'm1-manivela' ? 2 : 0, cabo: S.cable > 0.5 ? 1 : 0,
      triF: R.step?.goal === 'lashF' ? M.pullK * 0.28 : 0, triA: R.step?.goal === 'lashA' ? M.pullK * 0.28 : 0, bombA: M.gesture === 'pump' && R.step?.id !== 'm1-manivela' ? 0.3 * Math.sin((M.time - M.gestureT0) * 7) : 0 })
    BL.est = -1; BL.near = ''; BL.view = 0; return
  }
  // estacao e ponto mais proximos (Deck C)
  let be = -1, bz: Zona = '', bd = 9
  if (Math.abs(M.py) < 0.4) EB.forEach((q, i) => ZONAS.forEach(([z, x, zz, r]) => { const w = W(q, [x, 0, zz]), d = Math.hypot(M.px - w[0], M.pz - w[2]); if (d < r && d < bd) { bd = d; be = i; bz = z } }))
  if (Math.abs(M.py - PLAT_Y) < 0.6) EB.forEach((q, i) => { const w = W(q, [0.35, 0, -3.6]), d = Math.hypot(M.px - w[0], M.pz - w[2]); if (d < 1.2 && d < bd) { bd = d; be = i; bz = 'escot' } })
  if (BL.dentro >= 0) { be = BL.dentro; bz = '' }
  if (BL.mao && (be !== BL.est) && BL.est >= 0 && be >= 0) { be = BL.est; bz = '' }      // com uma peca na mao, so a propria estacao responde
  if (be !== BL.est || bz !== BL.near) { BL.pull = 0; BL.e = false; if (be < 0 && !BL.mao) BL.msg = '' }
  if (be >= 0) { BL.est = be; BL.near = bz } else if (!BL.mao) { BL.est = -1; BL.near = '' } else BL.near = ''
  const q = est()
  EB.forEach(e => {
    const a = Math.min(1, dt * 4)
    e.kPinF += (e.pinF - e.kPinF) * a; e.kPinA += (e.pinA - e.kPinA) * a; e.kHatch += (e.hatch - e.kHatch) * Math.min(1, dt * 3)
    e.kLF += Math.sign(e.lashF - e.kLF) * Math.min(Math.abs(e.lashF - e.kLF), dt * 1.6); e.kLA += Math.sign(e.lashA - e.kLA) * Math.min(Math.abs(e.lashA - e.kLA), dt * 1.6)
    const ativo = e === q
    const alvoPull = (ativo && BL.near === 'punho') || (BL.dentro >= 0 && EB[BL.dentro] === e && BL.sent && !e.livre) ? BL.pull / 2 : 0
    e.pullK += (alvoPull - e.pullK) * Math.min(1, dt * 8)
    const tf = ativo && BL.near === 'vante' && BL.pull && e.lashF ? 1 : 0, ta = ativo && BL.near === 'trapA' && BL.pull && e.lashA ? 1 : 0
    e.triF += (tf * 0.28 - e.triF) * Math.min(1, dt * 7); e.triA += (ta * 0.28 - e.triA) * Math.min(1, dt * 7)
    if (!(ativo && BL.near === 'bomba' && BL.pull && e.bomb < 6)) e.bombA += (0 - e.bombA) * Math.min(1, dt * 6)
  })
  if (BL.tv > 0) { BL.tv -= dt; if (BL.tv <= 0) BL.view = 0 }
  let zn = BL.near as Zona
  if (BL.dentro >= 0) zn = ''
  else if (zn && zn !== 'caixa' && BL.colete < 3 && (BL.pull || BL.e)) { erro('Antes de tudo: vista o colete salva-vidas. A caixa laranja fica sob o patamar da escada de embarque.'); zn = '' }
  let gk = ''
  // arriar: pelo triangulo vermelho do conves ou, de dentro, pela alca do cabo de acionamento interno
  const arria = (q: Est, P: number, dentro: boolean) => {
    const falta = q.kPinF > 0.5 || q.pinF ? 'o pino de segurança do turco de vante está nos olhais (ele só é usado em manutenção)' : q.kPinA > 0.5 || q.pinA ? 'o pino de segurança do turco de ré está nos olhais (ele só é usado em manutenção)' : q.lashF ? 'a trapa lateral de vante ainda está passada' : q.lashA ? 'a trapa lateral de ré ainda está passada' : q.bomb < 6 ? 'o sistema hidráulico não foi pressurizado na bomba manual' : q.crank === 2 ? 'a manivela está encaixada no motor do guincho' : q.cabo ? 'o cabo de energia ainda está ligado na tomada da baleeira' : dentro && !q.motor ? 'o motor da baleeira não foi ligado (M)' : dentro && q.hatch ? 'a escotilha lateral está aberta' : ''
    if (falta && q.swing < 1 && !q.afloat) { if (!dentro) vista(4, 0.6); erro(`Passo esquecido: ${falta}. A baleeira não pode sair.`); return }
    if (q.afloat) { ok(dentro ? 'A baleeira está na água. Abra os gatos (C).' : 'A baleeira está na água.'); return }
    BL.tp += dt
    if (q.swing < 1) { if (!dentro) vista(BL.tp < 1.4 ? 4 : 5, 0.6)
      if (P === 1) { q.swing = Math.min(1, q.swing + dt / WINCH.swingTime); ok(q.swing >= 1 ? 'Turco todo rebatido: a baleeira está sobre o mar. Agora puxe com força (F) para arriar.' : 'Puxada leve: o contrapeso sobe, o freio abre e o turco rebate.') }
      else erro('Puxada forte durante o rebatimento. Use a puxada leve até o braço do turco rebater todo.') }
    else { if (!dentro) vista(6, 0.6); const v = P === 2 ? WINCH.lowerMax : WINCH.lowerSlow; q.drop += v * dt
      const p = poseEst(q)
      if (p.toWater <= 0.001) { q.afloat = true; sfx.splash(); ok(dentro ? 'A baleeira tocou a água. Solte a alça e abra os gatos (C).' : 'A baleeira tocou a água. Solte o triângulo.') } else ok(`${P === 2 ? 'Alta' : 'Baixa'} velocidade: ${p.toWater.toFixed(1)} m até a água. Soltar aplica o freio.`) }
  }
  // icar: botao verde SUBIR da botoeira (de dentro da baleeira, o timoneiro pede o icamento a quem esta no conves)
  const ica = (q: Est, corte: boolean) => {
    if (q.crank === 2) { erro('Retire a manivela do motor antes de içar pela botoeira.'); return }
    if (q.livre || !q.hF || !q.hA) { erro('Os gatos não estão conectados aos moitões.'); return }
    if (q.afloat) { const p = poseEst(q); q.afloat = false; q.drop = p.headY - FALL0 - BOAT.hookY - (WATER_Y - BOAT.draft) }
    BL.tp += dt; if (corte) vista(BL.tp % 6 < 1.6 ? 7 : q.drop > 0 ? 6 : 5, 0.6)
    if (q.drop > 0) { q.drop = Math.max(0, q.drop - WINCH.hoist * 12 * dt); ok(`Içando: ${poseEst(q).toWater.toFixed(1)} m acima da água. No simulador a subida é acelerada.`) }
    else if (q.swing > K15) { q.swing = Math.max(K15, q.swing - dt / WINCH.swingTime); ok('Recolhendo o turco.') }
    else ok(q.swing <= 0 ? 'A baleeira já está estivada no batente.' : 'Fim de curso: o motor parou a cerca de 15 cm do batente. Termine com a manivela, no guincho.')
  }
  BL.dpsi = 0
  if (BL.dentro >= 0) { const d = EB[BL.dentro], k = R.keys
    if (!BL.sent) BL.ix = Math.max(IX0, Math.min(IX1, BL.ix + ((k.w ? 1 : 0) - (k.s ? 1 : 0)) * 1.4 * dt))
    else if (!d.livre) { if (BL.pull) { gk = 'alca'; arria(d, BL.pull, true) } else if (BL.e) ica(d, false); else BL.tp = 0 }
    if (d.livre) {      // solta na agua: navega (com o timoneiro sentado e o motor ligado) e balanca nas ondas
      const on = BL.sent && d.motor, thr = on ? (k.w ? 1 : 0) - (k.s ? 0.4 : 0) : 0, leme = BL.sent ? ((k.a ? 1 : 0) - (k.d ? 1 : 0)) * (d.sb ? -1 : 1) : 0      // a boreste o referencial da estacao e espelhado
      if (BL.sent) gk = 'vol'
      if (BL.sent && !d.motor && (k.w || k.s)) erro('O motor está parado: dê a partida (M).')
      d.vel += (thr * 3.1 - d.vel) * Math.min(1, dt * 0.5)
      const dp = leme * 0.45 * Math.max(-1, Math.min(1, d.vel / 1.5)) * dt; d.psi += dp; BL.dpsi = d.sb ? -dp : dp
      const w = W(d, [d.X, 0, d.Z]), t = M.time, h0 = onda(w[0], w[2], t), gx = (onda(w[0] + 2, w[2], t) - onda(w[0] - 2, w[2], t)) / 4, gz = ((onda(w[0], w[2] + 1, t) - onda(w[0], w[2] - 1, t)) / 2) * (d.sb ? -1 : 1), a = Math.min(1, dt * 3)
      const c = Math.cos(d.psi), sn = Math.sin(d.psi)
      d.hv += (h0 * 0.8 - d.hv) * a; d.arf += (Math.atan(gx * c + gz * sn) - d.arf) * a; d.bal += (-Math.atan(-gx * sn + gz * c) + 0.03 * Math.sin(1.3 * t) - d.bal) * a
      const nx = d.X + c * d.vel * dt, nz = d.Z + sn * d.vel * dt
      if (nz < 1.75) { d.vel *= -0.2; erro('Encostou no costado: afaste a baleeira.') } else if (Math.abs(nx) > 260 || nz > 320) { d.vel = 0; erro('Limite da área de navegação do simulador: volte para perto do navio.') } else { d.X = nx; d.Z = nz }
    }
  }
  if (q) {
    const P = BL.pull
    // trapas: puxar o triangulo amarelo por cerca de 1 s abre o gato de escape
    const trap = (f: boolean) => { if ((f ? q.lashF : q.lashA) && P) { gk = f ? 'triF' : 'triA'; vista(2, 1.6); q.tl += dt
        if (q.tl > 1.1) { if (f) q.lashF = 0; else q.lashA = 0; q.tl = 0; sfx.clunk(); ok(`Gato de escape aberto: o gancho saiu do olhal soldado no verdugo e a trapa de ${f ? 'vante' : 'ré'} ficou pendurada no braço do turco.`) } } else q.tl = Math.max(0, q.tl - dt * 2) }
    if (zn === 'vante') trap(true)
    if (zn === 'trapA') {
      if (q.crank === 2 && P && !q.lashA) {      // manivela: sentido horario, ultimos 15 cm
        gk = 'maniv'; vista(8, 0.8)
        if (q.drop > 0.001 || q.afloat || q.swing > K15 + 0.002) erro('A manivela só serve para o fim do recolhimento, com a baleeira parada no fim de curso (a cerca de 15 cm do batente).')
        else if (q.swing <= 0) ok('A baleeira já está encostada no batente. Retire a manivela (E) e guarde no suporte.')
        else { q.crankA += dt * 5; q.swing = Math.max(0, q.swing - (K15 * dt) / 8); ok(q.swing <= 0 ? 'Baleeira encostada no batente: recolhimento completo. Retire a manivela (E) e guarde no suporte.' : `Girando a manivela no sentido horário: faltam ${Math.round((q.swing / K15) * 15)} cm.`) }
      } else trap(false)
    }
    // bomba manual: cada bombada leva cerca de 0,9 s
    if (zn === 'bomba' && P) { gk = 'bomba'; vista(3, 1.2)
      if (q.bomb >= 6) ok('O sistema hidráulico já está rígido: pressurizado.')
      else { q.tb += dt; q.bombA = 0.3 * Math.sin(q.tb * 7); if (q.tb > (q.bomb + 1) * 0.9) { q.bomb++; sfx.clunk(); ok(q.bomb >= 6 ? 'Alavanca dura: sistema hidráulico pressurizado.' : `Bombada ${q.bomb} de 6: a alavanca vai ficando mais dura.`) } } }
    if (zn === 'punho') { if (P) { gk = 'punho'; arria(q, P, false) } else BL.tp = 0 }
    if (zn === 'botoeira') { if (BL.e) { gk = 'bot'; ica(q, true) } else if (BL.gk === 'bot') BL.tp = 0 }
    if (BL.mao === 'pinF' || BL.mao === 'pinA') gk = 'pino'
  }
  if (gk !== BL.gk) { BL.gk = gk; setGrip2(null)
    const g = (f: () => [number, number, number], roll = 0) => setGrip({ p: f, roll })
    if (!gk || !q) setGrip(null)
    else if (gk === 'triF') g(() => W(q, TRI(1, q.triF)))
    else if (gk === 'triA') g(() => W(q, TRI(-1, q.triA)))
    else if (gk === 'bomba') g(() => W(q, BOMBA(Math.atan2(0.12, 0.38) + q.bombA)), 0.6)
    else if (gk === 'punho') g(() => W(q, [PUNHO[0], PUNHO[1] - 0.12 + q.pullK * 0.16, PUNHO[2] - 0.05]))
    else if (gk === 'bot') g(() => W(q, [ARM[0] + 0.03, ARM[1] + 0.12, ARM[2] + 0.2]))
    else if (gk === 'alca') g(() => { const d = EB[BL.dentro]; return noBarco(d, BP.handle[0], BP.handle[1] - 0.14 - d.pullK * 0.2, BP.handle[2]) })
    else if (gk === 'vol') { const d = EB[BL.dentro]; g(() => noBarco(d, BP.helmX + 0.23, 2.2, -0.15)); setGrip2({ p: () => noBarco(d, BP.helmX + 0.23, 2.2, 0.15), roll: 0 }) }
    else if (gk === 'maniv') g(() => W(q, [EIXO[0] + 0.28 * Math.sin(q.crankA), EIXO[1] + 0.28 * Math.cos(q.crankA), EIXO[2] - 0.1]), 0.5)
    else setGrip(null) }
  // a baleeira n. 2 ainda e desenhada pelo estado global das manobras guiadas: no andar livre ele copia a estacao
  const z = EB[0]; M.swing = z.swing; M.drop = z.drop; M.afloat = z.afloat
}
/** Resumo para os mostradores. */
export function balResumo() { const q = BL.dentro >= 0 ? EB[BL.dentro] : est(); if (!q) return null; const p = poseEst(q)
  return { colete: BL.colete, dentro: BL.dentro >= 0, sent: BL.sent, motor: q.motor, livre: q.livre, hF: q.hF, hA: q.hA, hatch: q.hatch, nos: Math.abs(q.vel) * 1.944, n: q.n, pinF: q.pinF, pinA: q.pinA, lashF: q.lashF, lashA: q.lashA, bomb: q.bomb, swing: q.swing, alt: q.afloat ? 0 : p.toWater, est: estivada(q), afloat: q.afloat, crank: q.crank, mao: BL.mao } }
