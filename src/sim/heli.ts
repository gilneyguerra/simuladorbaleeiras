import { HACC, HELI, HL, MON, PAT, PLATS, PLAT_H, PROA, UP } from './nav'
import { M, setGrip } from './state'
import * as sfx from './sfx'
import { faltam, vestido } from './fire'

// Canhoes de combate a incendio do helideck (Gilney, 08/12/2026): sao tres, um na proa, um a boreste e um a bombordo
// do helideck. Uma equipe dedicada fica nesses pontos no pouso e na decolagem e atua pela caixa de botoeiras
// ("FOAM MONITORS STARTER BOX"): cada canhao tem um botao ABRE e um FECHA. ABRE abre o canhao e comeca o combate com
// agua; FECHA interrompe o bombeio, fechando o canhao.
// PROVISORIO: onde ficam as caixas de botoeiras (aqui, uma em cada bordo, ao pe das escadas do helideck, no conves da
// sala de briefing; a foto e a da caixa de boreste); alcance, angulo e forma do jato; a ordem das fileiras da caixa
// (a etiqueta de cima esta ilegivel na foto: tomada como PROA; as outras duas sao BORESTE e BOMBORDO).
export const CANHOES = ['Proa', 'Boreste', 'Bombordo'] as const
/** Posicao do bico de cada canhao: [x, z]. */
// Helideck.pdf, 10112-0001 (arranjo geral): um canhao na face de vante, cerca de 3 m a bombordo do eixo, e um em cada
// patamar das quinas de re (boreste e bombordo). Posicoes lidas por escala no desenho.
export const BICO: [number, number][] = MON
// caixas de partida: uma em cada patamar de canhao das quinas de re (videos de 09/12/2026). Ponto exato no patamar: PROVISORIO
export const CAIXAS: [number, number][] = [HACC(-1).at(...PAT.box), HACC(1).at(...PAT.box), PROA.at(...PROA.box)]   // boreste, bombordo, proa
export const F = { open: [false, false, false], k: [0, 0, 0], sel: 0, near: false, msg: '', bad: false,
  // manopla (Gilney, 09/12/2026): no estrado atras do canhao, o executante segura a manopla e aponta o jato com o mouse
  aim: MON.map(([x, z]) => ({ yaw: Math.atan2(-21 - z, UP.heli.cx - x), elev: 8 * Math.PI / 180 })),
  base: MON.map(([x, z]) => Math.atan2(-21 - z, UP.heli.cx - x)),   // direcao do canhao para o centro do helideck
  monNear: -1, hold: -1,
  hit: [null, null, null] as ([number, number] | null)[] }   // onde o jato cai sobre o helideck
export function resetFoam() { F.open = [false, false, false]; F.sel = 0; F.msg = ''; F.bad = false; F.hold = -1; F.aim.forEach((a, i) => { a.yaw = F.base[i]; a.elev = 8 * Math.PI / 180 }) }
/** Limites da manopla: giro de +-75 graus em torno da direcao do centro do helideck; elevacao de -15 a +60 graus. PROVISORIO
 *  (o catalogo do MSS08-AU da +85/-45 graus na vertical; o limite horizontal da manopla NAO FOI ENCONTRADO). */
export const LIM = { yaw: 75 * Math.PI / 180, e0: -15 * Math.PI / 180, e1: 60 * Math.PI / 180 }
export function monPrompt(): { nome: string; keys: string } | null {
  if (F.hold >= 0) return { nome: `Manopla do canhão de ${CANHOES[F.hold].toLowerCase()}`, keys: 'Mouse: apontar o jato · E: soltar a manopla' }
  if (F.monNear >= 0) return { nome: `Canhão de ${CANHOES[F.monNear].toLowerCase()} · estrado da manopla`, keys: 'E: segurar a manopla' }
  return null
}
/** E no estrado: segura ou solta a manopla. Devolve a direcao para onde o olhar deve virar ao segurar. */
export function monHold(): number | null {
  if (F.hold >= 0) { F.hold = -1; setGrip(null); F.msg = 'Manopla solta.'; F.bad = false; return null }
  if (F.monNear < 0) return null
  if (!vestido()) { F.bad = true; sfx.clunk(); F.msg = `HOLDING POINT: o canhão é operado totalmente palamentado. Falta vestir: ${faltam().join(', ')}.`; return null }
  F.hold = F.monNear; F.bad = false; sfx.clunk(); { const i = F.hold; setGrip({ p: () => manopla(i), curl: 1 }) }
  F.msg = `Manopla do canhão de ${CANHOES[F.hold].toLowerCase()} na mão: mova o mouse para apontar o jato.${F.open[F.hold] ? '' : ' O canhão está fechado: a água só sai depois do botão verde na caixa de botoeiras.'}`
  return F.aim[F.hold].yaw
}
/** Mira da manopla a partir do olhar do executante: o canhao gira para onde ele olha e a elevacao e escolhida para o jato cair
 *  no ponto do helideck que ele esta olhando (alcance balistico com V0). Olhando acima do horizonte, o bocal sobe. */
export function monAim(yaw: number, pitch: number, eyeY: number) {
  const i = F.hold; if (i < 0) return
  let d = yaw - F.base[i]; d = Math.atan2(Math.sin(d), Math.cos(d)); d = Math.max(-LIM.yaw, Math.min(LIM.yaw, d))
  F.aim[i].yaw = F.base[i] + d
  if (pitch < -0.03) {
    const R = (eyeY - HELI) / Math.tan(-pitch), h0 = bico(i)[1] - HELI, g = 9.81
    const alc = (e: number) => { const vy = V0 * Math.sin(e); return V0 * Math.cos(e) * (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, h0))) / g }
    let lo = LIM.e0, hi = 0.7                    // trajetoria baixa: o alcance cresce com a elevacao ate cerca de 40 graus
    if (alc(lo) >= R) { F.aim[i].elev = lo; return }
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (alc(m) < R) lo = m; else hi = m }
    F.aim[i].elev = Math.min(LIM.e1, (lo + hi) / 2)
  } else F.aim[i].elev = Math.max(LIM.e0, Math.min(LIM.e1, 0.7 + pitch))
}
/** Bico do canhao i (aproximado pela geometria do MSS08-AU em Upper.tsx): [x, y, z]. */
export function bico(i: number): [number, number, number] {
  const [x, z] = MON[i], a = F.aim[i], r = 0.06 + 0.62 * Math.cos(a.elev)
  return [x + Math.cos(a.yaw) * r, HL + 1.65 + 0.2 + 0.62 * Math.sin(a.elev), z + Math.sin(a.yaw) * r]
}
/** Empunhadura da manopla no referencial do bocal (x ao longo do bocal, y para cima), e sua posicao no mundo. */
export const TIL: [number, number] = [-0.45, -0.34]
export function manopla(i: number): [number, number, number] {
  const [x, z] = MON[i], a = F.aim[i], ce = Math.cos(a.elev), se = Math.sin(a.elev), lx = 0.06 + TIL[0] * ce - TIL[1] * se, ly = TIL[0] * se + TIL[1] * ce
  return [x + Math.cos(a.yaw) * lx, HL + 1.85 + ly, z + Math.sin(a.yaw) * lx]
}
export const V0 = 21   // velocidade de saida do jato, m/s: alcance de cerca de 45 m a 35 graus sem arrasto (catalogo: 40 a 55 m). PROVISORIO
export function foamPrompt(): { nome: string; keys: string } | null {
  return F.near ? { nome: `Caixa de botoeiras dos canhões do helideck · ${CANHOES[F.sel]}`, keys: '1: proa · 2: boreste · 3: bombordo · E: botão verde (ABRE) · C: botão vermelho (FECHA)' } : null
}
export function foamSel(i: number) { if (F.near && i >= 0 && i < 3) { F.sel = i; F.msg = `Canhão de ${CANHOES[i].toLowerCase()} selecionado: ${F.open[i] ? 'aberto' : 'fechado'}.` } }
export function foamAct(dir: 1 | -1) {
  if (!F.near) return
  const i = F.sel, n = CANHOES[i].toLowerCase()
  F.bad = false
  // HOLDING POINT (Gilney, 09/12/2026): os patamares dos canhoes sao guarnecidos totalmente palamentados com a roupa de bombeiro
  if (dir === 1 && !vestido()) { F.bad = true; sfx.clunk(); F.msg = `HOLDING POINT: o patamar do canhão é guarnecido totalmente palamentado. Falta vestir: ${faltam().join(', ')}. Os armários ficam no convés da sala de briefing, ao lado das antenas redondas.`; return }
  if (dir === 1) { if (F.open[i]) F.msg = `O canhão de ${n} já está aberto.`; else { F.open[i] = true; sfx.clunk(); F.msg = `Botão verde (ABRE): luz verde acesa, canhão de ${n} aberto, combate com água sobre o helideck.` } }
  else if (!F.open[i]) F.msg = `O canhão de ${n} já está fechado.`
  else { F.open[i] = false; sfx.clunk(); F.msg = `Botão vermelho (FECHA): luz verde apagada, bombeio interrompido, canhão de ${n} fechado.` }
}
export function stepFoam(dt: number) {
  F.monNear = Math.abs(M.py - (HL + PLAT_H)) < 0.2 ? PLATS.findIndex(q => Math.hypot(M.px - q.c[0], M.pz - q.c[1]) < 0.9) : -1
  if (F.hold >= 0 && F.monNear !== F.hold) { F.hold = -1; setGrip(null) }
  F.near = Math.abs(M.py - HL) < 0.4 && CAIXAS.some(c => Math.hypot(M.px - c[0], M.pz - c[1]) < 1.4)
  for (let i = 0; i < 3; i++) F.k[i] += ((F.open[i] ? 1 : 0) - F.k[i]) * Math.min(1, dt * 2.5)
  // som dos canhoes abertos: o mesmo som e o mesmo volume para os tres canhoes em qualquer ponto do helideck e dos patamares;
  // so mais longe (alem de 25 m) ele vai baixando
  let lv = 0
  for (let i = 0; i < 3; i++) if (F.k[i] > 0.02) { const d = Math.hypot(M.px - MON[i][0], M.pz - MON[i][1], M.py - HL); lv = Math.max(lv, F.k[i] * Math.max(0.3, Math.min(1, 25 / Math.max(25, d)))) }
  sfx.canhao(lv)
}
