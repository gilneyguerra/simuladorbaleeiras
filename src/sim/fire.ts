import { ARMARIOS, BRF } from './nav'
import { M } from './state'
import * as sfx from './sfx'

// Palamentas de combate a incendio do helideck (Gilney, 09/12/2026). Ficam nos armarios vermelhos do conves da sala de
// briefing, um ao lado da antena redonda de bombordo e outro ao lado da de boreste. Quando o Radio Operador anuncia
// aeronave a 20 minutos, a equipe sobe para esse conves e veste a roupa de bombeiro por cima do macacao; tres membros
// guarnecem os patamares dos canhoes totalmente palamentados, prontos para combater um incendio em caso de pane ou crash.
// Pecas citadas por Gilney: bota, balaclava, roupa de bombeiro (calca e sobretudo), capacete e viseira de protecao.
// Luvas e cinto: aparecem na foto de referencia enviada por ele, nao foram citados no texto.
// PROVISORIO: a ordem de vestir. Aqui so se exige o que a propria peca impoe (balaclava antes do capacete, que vai por
// cima dela; calca antes da bota e do sobretudo; cinto por cima do sobretudo; luvas por ultimo, porque com elas nao se
// fecha o resto). A ordem adotada a bordo NAO FOI ENCONTRADA em documento.
export const PECAS = [
  { id: 'calca', n: 'Calça de bombeiro', req: [] as string[] },
  { id: 'bota', n: 'Botas', req: ['calca'] },
  { id: 'capa', n: 'Sobretudo', req: ['calca'] },
  { id: 'cinto', n: 'Cinto', req: ['capa'] },
  { id: 'bala', n: 'Balaclava', req: [] },
  { id: 'capacete', n: 'Capacete com viseira', req: ['bala'] },
  { id: 'luva', n: 'Luvas', req: ['calca', 'bota', 'capa', 'cinto', 'bala', 'capacete'] },
] as const
const N = PECAS.length, idx = (id: string) => PECAS.findIndex(p => p.id === id)
export const G = { on: PECAS.map(() => false), k: PECAS.map(() => 0), sel: 0, near: -1, msg: '', bad: false, visor: false,
  aberta: [false, false],       // porta de cada armario (bombordo, boreste)
  ult: [] as number[],          // ordem em que as pecas foram vestidas (C tira a ultima)
  hover: -1 }                   // peca sob o cursor, na prateleira
/** Clique do mouse na cena: posicao na tela (-1..1) a conferir contra as pecas da prateleira; mouse: ultima posicao do cursor
 *  (null com o mouse preso: vale o centro da tela). */
export const PICK = { req: null as [number, number] | null, mouse: null as [number, number] | null }
/** Onde cada peca fica no armario (Gilney, 09/12/2026: porta aberta, roupas nas prateleiras internas). Referencial do armario:
 *  x para dentro (fundo), y para cima a partir do piso, z ao longo da largura. PROVISORIO: a arrumacao das prateleiras. */
export const PRAT: Record<string, [number, number, number]> = {
  capacete: [0.02, 1.4, 0.45], luva: [0.02, 1.4, -0.02], bala: [0.02, 1.4, -0.45],
  capa: [0.02, 0.84, 0.4], cinto: [0.02, 0.84, -0.05], calca: [0.02, 0.84, -0.45],
  bota: [0.02, 0.1, 0.0],
}
export const vestido = () => G.on.every(Boolean)
export const faltam = () => PECAS.filter((_, i) => !G.on[i]).map(p => p.n.toLowerCase())
export function resetFire() { G.on = PECAS.map(() => false); G.sel = 0; G.msg = ''; G.bad = false; G.visor = false; G.ult = []; G.aberta = [false, false] }
export function firePrompt(): { nome: string; keys: string } | null {
  if (G.near < 0) return null
  const lado = G.near ? 'boreste' : 'bombordo'
  if (!G.aberta[G.near]) return { nome: `Armário das palamentas de combate a incêndio · ${lado}`, keys: 'E: abrir a porta do armário' }
  return { nome: `Armário das palamentas · ${lado}${G.hover >= 0 ? ` · ${PECAS[G.hover].n}` : ''}`, keys: 'Clique na peça da prateleira para vestir · C: tirar a última peça · V: viseira · E: fechar a porta' }
}
/** E: abre ou fecha a porta do armario; C: tira a ultima peca vestida e devolve a prateleira. */
export function fireAct(dir: 1 | -1) {
  if (G.near < 0) return
  const k = G.near
  if (dir === 1) { G.aberta[k] = !G.aberta[k]; G.bad = false; sfx.clunk()
    G.msg = G.aberta[k] ? (vestido() ? 'Porta aberta.' : 'Porta aberta: as palamentas estão nas prateleiras. Clique em cada peça para vestir.') : 'Porta do armário fechada.'; return }
  const i = G.ult[G.ult.length - 1]
  if (i === undefined) { G.bad = false; G.msg = 'Nenhuma peça vestida.'; return }
  if (!G.aberta[k]) { G.bad = true; G.msg = 'Abra a porta do armário (E) para guardar a peça.'; return }
  G.ult.pop(); G.on[i] = false; G.bad = false; sfx.clunk(); if (PECAS[i].id === 'capacete') G.visor = false
  G.msg = `${PECAS[i].n}: de volta à prateleira.`
}
/** Clique numa peca da prateleira: veste, se o que vai por baixo dela ja estiver vestido. */
export function fireWear(i: number) {
  if (G.near < 0 || !G.aberta[G.near] || G.on[i]) return
  const p = PECAS[i], f = p.req.filter(r => !G.on[idx(r)])
  if (f.length) { G.bad = true; sfx.clunk(); G.msg = `Não dá para vestir ${p.n.toLowerCase()} agora. Falta antes: ${f.map(r => PECAS[idx(r)].n.toLowerCase()).join(', ')}.`; return }
  G.on[i] = true; G.ult.push(i); G.bad = false; sfx.clunk()
  G.msg = vestido() ? 'Totalmente palamentado: pronto para guarnecer o patamar do canhão.' : `${p.n}: vestida por cima do macacão. Faltam: ${faltam().join(', ')}.`
}
export function fireVisor() {
  if (!G.on[idx('capacete')]) { if (G.near >= 0) { G.bad = true; G.msg = 'A viseira fica no capacete: vista o capacete primeiro.' } return }
  G.visor = !G.visor; G.bad = false; G.msg = G.visor ? 'Viseira abaixada.' : 'Viseira levantada.'
}
export function stepFire(dt: number) {
  G.near = Math.abs(M.py - BRF) < 0.4 ? ARMARIOS.findIndex(c => Math.hypot(M.px - c[0], M.pz - c[1]) < 1.7) : -1
  for (let i = 0; i < N; i++) G.k[i] += ((G.on[i] ? 1 : 0) - G.k[i]) * Math.min(1, dt * 6)
}
