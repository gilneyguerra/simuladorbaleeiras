import { BEAM, BRF, COLETES, DECK_B, MB, MK, PASS, UP, bolaB } from './nav'
import { M } from './state'
import { PICK } from './fire'
import * as sfx from './sfx'

// Rotina do ponto de encontro (Gilney, 10/12/2026). Soado o alarme, a pessoa: abre a caixa de coletes, pega o colete
// salva-vidas (tipo canga) e veste; vai ao escaninho, pega o cartao T com o seu nome e entrega ao coordenador (on scene
// commander), que fica em pe ao lado do escaninho; e assume uma bola preta do piso, a proxima livre na sequencia da
// contagem. A interacao termina quando o alarme e silenciado (o mesmo botao que o ligou).
// Onde: alarme de GAS -> ponto de encontro em frente a sala de briefing do helideck (o H2S e pesado e desce; o local e alto
// e ventilado). Demais alarmes -> pontos de encontro das baleeiras, nos dois bordos, que ficam no DECK B, em frente as
// balsas (correcao de Gilney, 10/12/2026); depois da contagem sobe-se a escada para a baleeira (ainda NAO simulado).
// Bordo: camarote terminado em numero IMPAR -> estacao impar (baleeira 1, boreste); PAR -> estacao par (baleeira 2, bombordo).
// A pessoa ja esta com o EPI completo. A numeracao do piso nao tem relacao com o numero da baleeira.
// PROVISORIO (nao informado): formato do numero do camarote; quantas pessoas por estacao (aqui, 90 em cada); o ritmo de
// chegada dos demais tripulantes; a posicao dos escaninhos, dos coordenadores e das caixas de colete no conves da sala de
// briefing; nomes e funcoes dos cartoes sao FICTICIOS (os nomes reais das fotos de bordo nao foram usados).
const CL = -BEAM / 2
export const ALARMES = [
  { id: 'geral', n: 'Alarme geral de emergência', sinal: 'sete (ou mais) toques curtos e um toque longo', brf: false },
  { id: 'abandono', n: 'Abandono do navio', sinal: 'sinal longo e contínuo', brf: false },
  { id: 'incendio', n: 'Incêndio', sinal: 'intermitente (padrão provisório)', brf: false },
  { id: 'hom', n: 'Homem ao mar', sinal: 'três toques longos repetidos', brf: false },
  { id: 'gas', n: 'Gás (H2S)', sinal: 'dois tons alternados (padrão provisório)', brf: true },
] as const
export type V2 = [number, number]
export interface Est { nome: string; curto: string; y: number; sb: boolean; brf: boolean; n0: number; bal: number
  caixa: V2; caixaN: V2; esc: V2; escN: V2; osc: V2; oscYaw: V2; ent: V2; face: V2; bola: (n: number) => V2; rota: (fase: 0 | 1, b?: V2) => [number, number, number][] }
const mir = (p: V2, sb: boolean): V2 => (sb ? [p[0], -BEAM - p[1]] : p)
// Rotas dos demais tripulantes (Gilney, 10/12/2026): ninguem atravessa estrutura nem quem ja esta em posicao. Por isso a
// chegada (caixa de coletes, escaninho, coordenador) nunca usa o mesmo caminho da ida para a bola, e cada coluna de bolas
// enche do fundo para a entrada, com a pessoa chegando por uma faixa vazia ao lado da coluna.
function estBrf(sb: boolean): Est {
  const s = sb ? -1 : 1, cw = (MB.zo - MB.zi) / MB.cols, rw = (MB.x1 - MB.x0) / MB.rows, z1 = sb ? CL - MB.zi : CL + MB.zo
  // cada coluna (ao longo de x) enche de vante para re: a bola 1 da coluna e a mais distante do corredor de chegada
  const bola = (n: number): V2 => { const k = n - 1, ci = Math.floor(k / MB.rows), ri = k % MB.rows; return [MB.x1 - (ri + 0.5) * rw, z1 - (ci + 0.5) * cw] }
  const cx = COLETES[sb ? 1 : 0]
  return { nome: `Ponto de encontro da sala de briefing · ${sb ? 'boreste' : 'bombordo'}`, curto: `sala de briefing, ${sb ? 'boreste' : 'bombordo'}`, y: BRF, sb, brf: true, n0: sb ? 91 : 1, bal: 0,
    // caixa junto ao guarda-corpo de fora, a re; escaninho na antepara de VANTE da sala, voltado para vante, nos dois bordos
    // (correcao de Gilney, 13/12/2026; antes estava na antepara lateral); coordenador junto ao eixo, na coluna em branco entre os dois blocos (PROVISORIO)
    caixa: cx.c, caixaN: cx.n, esc: [UP.room[1], CL + s * 4.3], escN: [1, 0], osc: [-2.95, CL + s * 0.75], oscYaw: [0.3, s], ent: [-13.5, CL + s * 11.4], face: [1, 0], bola,
    // fase 0: da escada ate o coordenador, por fora; fase 1: pelo corredor de re ate a faixa vazia ao lado da coluna (a coluna seguinte) e dai a bola
    // fase 0: da escada, por fora, ate a quina de vante da sala; dai para dentro, rente a antepara de vante (faixa de ida):
    // para no escaninho e segue ate o coordenador, junto ao eixo. fase 1: volta para fora pela faixa vizinha (sentido
    // contrario, sem cruzar a ida) ate a faixa vazia ao lado da sua coluna, e dai a bola
    rota: (fase, b) => fase === 0 ? [[-12.2, CL + s * 9.9, 0], [-10.5, CL + s * 9.75, 1.6], [-5.0, CL + s * 5.95, 0], [-3.05, CL + s * 5.9, 0], [-3.05, CL + s * 4.3, 1.3], [-3.05, CL + s * 1.6, 0.9]]
      : [[-2.6, CL + s * 1.6, 0], [-2.6, b![1] - cw, 0], [b![0], b![1] - cw, 0], [b![0], b![1], 0]] }
}
function estBal(sb: boolean): Est {
  const m = (p: V2) => mir(p, sb), s = sb ? -1 : 1
  const bola = (n: number): V2 => { const q = bolaB(n); return m([q[0], q[1]]) }
  const cx = COLETES[sb ? 3 : 2], w = (x: number, z: number, p: number): [number, number, number] => { const q = m([x, z]); return [q[0], q[1], p] }
  return { nome: `Ponto de encontro da baleeira nº ${sb ? 1 : 2} · Deck B, ${sb ? 'boreste' : 'bombordo'}`, curto: `baleeira nº ${sb ? 1 : 2}, Deck B, ${sb ? 'boreste' : 'bombordo'}`, y: DECK_B, sb, brf: false, n0: 1, bal: sb ? 1 : 2,
    // tudo na face de vante do bloco que estreita o corredor: caixa de coletes, escaninho e coordenador, nessa ordem, de dentro para fora
    caixa: cx.c, caixaN: cx.n, esc: m([PASS.xWide, -2.2]), escN: [1, 0], osc: m([-8.0, -0.95]), oscYaw: [1, s * -0.35], ent: m([-19.0, -6.55]), face: [0, s], bola,
    // fase 0: corredor estreito, caixa, escaninho, coordenador; fase 1: passagem geral, corredor vizinho da coluna, bola
    rota: (fase, b) => { if (fase === 0) return [w(-6.85, -6.55, 0), w(-6.85, -4.2, 1.6), w(-7.4, -2.9, 0), w(-7.45, -2.2, 1.3), w(-7.3, -1.25, 0.9)]
      const n = Math.round((mir(b!, sb)[1] - MK.z0) / MK.rz - 0.5), c = Math.round((b![0] - MK.x0) / MK.p - 0.5), xa = MK.x0 + ((c % 3 === 0 ? c + 1 : c - 1) + 0.5) * MK.p; void n
      return [w(-6.2, -1.5, 0), w(-5.85, MK.zp, 0), w(xa, MK.zp, 0), [xa, b![1], 0], [b![0], b![1], 0]] } }
}
/** Estacoes: 0 e 1 = sala de briefing (BB, BE); 2 = baleeira 2 (BB); 3 = baleeira 1 (BE). */
export const EST: Est[] = [estBrf(false), estBrf(true), estBal(false), estBal(true)]
export const NPE = 90                                             // pessoas por estacao
export const COLS = 3, ROWS = 30                                  // escaninho: 3 colunas de 30 ranhuras (fotos de bordo)

// ---- nomes ficticios dos cartoes ----
const PRE = ['ADRIANO', 'ALINE', 'ANDERSON', 'BRUNA', 'CAIO', 'CARLA', 'CESAR', 'DANILO', 'DIEGO', 'EDSON', 'ELAINE', 'FABIO', 'FELIPE', 'GILSON', 'HELENA', 'HUGO', 'IGOR', 'JAIR', 'JONAS', 'JULIA', 'LEANDRO', 'LUCAS', 'MARCELO', 'MARINA', 'MATEUS', 'NILTON', 'OTAVIO', 'PAULA', 'PEDRO', 'RAFAEL', 'RENATA', 'ROBERTO', 'SAMUEL', 'SERGIO', 'TIAGO', 'VALTER', 'VITOR', 'WAGNER']
const SOB = ['ABREU', 'ALMEIDA', 'ARAUJO', 'BARROS', 'BORGES', 'CAMPOS', 'CARDOSO', 'COSTA', 'DIAS', 'DUARTE', 'FARIAS', 'FREITAS', 'GOMES', 'LEMOS', 'LIMA', 'MACEDO', 'MELO', 'MENDES', 'MORAES', 'NEVES', 'NUNES', 'PAIVA', 'PINTO', 'RAMOS', 'REIS', 'ROCHA', 'SALES', 'SANTOS', 'SILVA', 'SOUZA', 'TELES', 'VIANA']
const FUN = ['MARINHEIRO DE CONVÉS', 'MOÇO DE CONVÉS', 'SONDADOR', 'ASSISTENTE DE SONDADOR', 'PLATAFORMISTA', 'TORRISTA', 'GUINDASTEIRO', 'MECÂNICO', 'ELETRICISTA', 'OPERADOR DE DP', 'TÉCNICO DE SEGURANÇA', 'ENFERMEIRO', 'RÁDIO OPERADOR', 'COZINHEIRO', 'TAIFEIRO', 'ALMOXARIFE', 'SOLDADOR', 'OPERADOR DE ROV', 'SUBSEA', 'OFICIAL DE NÁUTICA']
export interface Slot { nome: string; fun: string; cor: 0 | 1 | 2; on: boolean }
let sd = 12345
const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647
function nomes(n: number): Slot[] {
  const set = new Set<string>(), out: Slot[] = []
  while (out.length < n) { const a = PRE[Math.floor(rnd() * PRE.length)], b = SOB[Math.floor(rnd() * SOB.length)], c = SOB[Math.floor(rnd() * SOB.length)]
    const nome = b === c ? `${a} ${b}` : `${a} ${b} ${c}`; if (set.has(nome)) continue; set.add(nome)
    const r = rnd(); out.push({ nome, fun: FUN[Math.floor(rnd() * FUN.length)], cor: r < 0.68 ? 0 : r < 0.88 ? 1 : 2, on: true }) }
  return out
}

// ---- tripulantes simulados: fazem a mesma rotina (caixa de coletes, escaninho, coordenador, bola) ----
export interface Npc { e: number; t0: number; on: boolean; x: number; z: number; dx: number; dz: number; wp: [number, number, number][]; wait: number; i: number; fase: 0 | 1 | 2; jk: boolean; card: number; num: number; ph: number; mov: number }
const VEL = 1.35, GAP = 2.1

export const AB = {
  al: -1,                              // alarme soando (indice em ALARMES) ou -1
  t: 0, cab: 0, nome: '', fun: '', meu: -1, est: -1,   // tempo, camarote, nome e funcao sorteados; ranhura do meu cartao; minha estacao
  colete: 0 as 0 | 1 | 2 | 3 | 4,      // 0 sem; 1 na mao; 2 passado pela cabeca; 3 tirante do peito amarrado; 4 tirante da cintura amarrado
  cartao: 0 as 0 | 1 | 2,              // 0 no escaninho; 1 na mao; 2 entregue ao coordenador
  num: 0, pres: false, onT: 0, paradoT: 0,
  caixa: [false, false, false, false], esc: [false, false, false, false],
  nc: -1, ne: -1, no: -1,              // caixa, escaninho e coordenador ao alcance
  hover: -1, hoverCol: false, hoverOsc: false,
  slots: [0, 1, 2, 3].map(() => nomes(NPE)) as Slot[][], ver: [0, 0, 0, 0],
  cont: [0, 0, 0, 0], prs: [0, 0, 0, 0],   // cartoes entregues e pessoas ja em posicao, por estacao
  npc: [] as Npc[], erros: 0, msg: '', bad: false, fim: '', fimT: 0,
}
const ordena = (l: Slot[]) => l.sort((a, b) => a.nome.localeCompare(b.nome))
AB.slots.forEach(ordena)
export const ativas = () => (AB.al < 0 ? [] : ALARMES[AB.al].brf ? [0, 1] : [2, 3])
const min = (t: string) => t[0].toLowerCase() + t.slice(1)
const erro = (m: string) => { AB.bad = true; AB.msg = m; AB.erros++; sfx.clunk() }
const ok = (m: string) => { AB.bad = false; AB.msg = m }
const bordo = () => (AB.cab % 2 ? 'ÍMPAR' : 'PAR')

function limpa() {
  AB.colete = 0; AB.cartao = 0; AB.num = 0; AB.pres = false; AB.onT = 0; AB.paradoT = 0; AB.caixa = [false, false, false, false]; AB.esc = [false, false, false, false]
  AB.cont = [0, 0, 0, 0]; AB.prs = [0, 0, 0, 0]; AB.npc = []; AB.erros = 0; AB.t = 0; AB.hover = -1
}
/** Liga o alarme i: sorteia camarote e nome, repoe os cartoes e poe os demais tripulantes a caminho. */
export function alarmeLiga(i: number) {
  if (AB.al >= 0) sfx.alarme(null)
  limpa(); sd = (Date.now() % 2147483000) + 7; AB.al = i; AB.fim = ''; AB.fimT = 0
  AB.cab = 100 * (1 + Math.floor(rnd() * 5)) + 1 + Math.floor(rnd() * 48)
  AB.est = (ALARMES[i].brf ? 0 : 2) + (AB.cab % 2 ? 1 : 0)
  AB.slots = [0, 1, 2, 3].map(() => ordena(nomes(NPE))); AB.ver = AB.ver.map(v => v + 1)
  AB.meu = Math.floor(rnd() * NPE); AB.nome = AB.slots[AB.est][AB.meu].nome; AB.fun = AB.slots[AB.est][AB.meu].fun
  for (const e of ativas()) { const ord = [...Array(NPE).keys()].filter(k => !(e === AB.est && k === AB.meu)).sort(() => rnd() - 0.5), E = EST[e]
    ord.forEach((card, k) => AB.npc.push({ e, t0: 2 + k * GAP + rnd() * 0.9, on: false, x: E.ent[0], z: E.ent[1], dx: 1, dz: 0, wp: E.rota(0), wait: 0, i: 0, fase: 0, jk: false, card, num: 0, ph: rnd() * 6, mov: 0 })) }
  sfx.alarme(ALARMES[i].id)
  ok(`${ALARMES[i].n} soando (${ALARMES[i].sinal}). Você é ${AB.nome}, do camarote ${AB.cab}. Pegue o colete salva-vidas, depois o seu cartão T, entregue ao coordenador e assuma a sua posição na contagem.`)
}
export const PASSOS_PE = ['Pegar o colete salva-vidas na caixa', 'Vestir o colete e amarrar os dois tirantes', 'Pegar o cartão T com o seu nome no escaninho do seu bordo', 'Entregar o cartão T ao coordenador', 'Assumir a bola da contagem']
export const passo = () => (AB.pres ? 5 : AB.cartao === 2 ? 4 : AB.cartao === 1 ? 3 : AB.colete === 4 ? 2 : AB.colete > 0 ? 1 : 0)
/** Silencia o alarme (o mesmo botao que o ligou): encerra a interacao e diz o que foi cumprido. */
export function alarmePara() {
  if (AB.al < 0) return
  const p = passo(), s = Math.round(AB.t), tempo = s >= 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s} s`
  AB.fim = p >= 5 ? `Alarme silenciado. Rotina completa em ${tempo}, com ${AB.erros} erro(s): colete vestido, cartão T entregue e posição ${AB.num} assumida na contagem.`
    : `Alarme silenciado antes do fim da rotina (${tempo}, ${AB.erros} erro(s)). Faltou: ${PASSOS_PE.slice(p).map(min).join('; ')}.`
  AB.bad = p < 5; AB.fimT = 25; AB.al = -1; sfx.alarme(null); limpa(); AB.msg = ''
}
export function resetMuster() { if (AB.al >= 0) { sfx.alarme(null); AB.al = -1 } limpa(); AB.fim = ''; AB.fimT = 0; AB.msg = '' }

const VESTE = ['', 'E: passar o colete pela cabeça', 'E: amarrar o tirante do peito', 'E: amarrar o tirante da cintura']
export function musterPrompt(): { nome: string; keys: string } | null {
  if (AB.colete >= 1 && AB.colete <= 3) return { nome: 'Colete salva-vidas tipo canga', keys: VESTE[AB.colete] }
  if (AB.no >= 0 && (AB.cartao === 1 || AB.ne < 0 || AB.hoverOsc)) return { nome: `Coordenador do ponto de encontro (on scene commander) · ${EST[AB.no].curto}`, keys: 'E ou clique no coordenador: entregar o cartão T' }
  if (AB.ne >= 0) { const e = AB.ne
    if (!AB.esc[e]) return { nome: `Escaninho dos cartões T · ${EST[e].curto}`, keys: 'E: abrir a porta do escaninho' }
    const h = AB.hover >= 0 ? AB.slots[e][AB.hover] : null
    return { nome: `Escaninho dos cartões T · ${EST[e].curto}${h ? (h.on ? ` · ${h.nome}` : ' · ranhura vazia') : ''}`, keys: AB.al >= 0 && AB.cartao === 0 ? `Clique no cartão com o seu nome (${AB.nome}) · E: fechar a porta` : 'E: fechar a porta' } }
  if (AB.nc >= 0) { const e = AB.nc
    if (!AB.caixa[e]) return { nome: `Caixa de coletes salva-vidas · ${EST[e].curto}`, keys: 'E: abrir a tampa' }
    return { nome: `Caixa de coletes salva-vidas · ${EST[e].curto}`, keys: AB.colete === 0 ? 'Clique no colete (ou E) para pegar · C: fechar a tampa' : 'E: fechar a tampa' } }
  return null
}
/** Ha algo do ponto de encontro ao alcance do clique? */
export const musterPick = () => (AB.nc >= 0 && AB.caixa[AB.nc]) || (AB.ne >= 0 && AB.esc[AB.ne]) || AB.no >= 0
export function pegaColete() {
  if (AB.colete > 0) return
  if (AB.al < 0) { AB.bad = true; AB.msg = 'Nenhum alarme soando. Ligue um alarme no quadro de alarmes (menu de cima) para começar a rotina.'; return }
  AB.colete = 1; sfx.clunk(); ok('Colete na mão. Vista: passe pela cabeça e amarre os tirantes do peito e da cintura (tecla E em cada etapa).')
}
function entrega() {
  if (AB.cartao === 2) { ok(`Cartão já entregue. A sua posição é a bola ${AB.num}.`); return }
  if (AB.cartao !== 1) { erro(`Sem o cartão T na mão não há o que entregar. Falta antes: ${PASSOS_PE.slice(passo(), 3).map(min).join('; ')}.`); return }
  const e = AB.no; AB.cartao = 2; AB.num = EST[e].n0 + AB.cont[e]; AB.cont[e]++; sfx.clunk()
  ok(`Cartão T entregue ao coordenador. Você é o nº ${AB.num} da contagem: assuma a bola ${AB.num}, a próxima livre na sequência.`)
}
/** Clique num cartao do escaninho e (ranhura k). */
export function pegaCartao(e: number, k: number) {
  const sl = AB.slots[e][k]; if (!sl || !sl.on) return
  if (AB.al < 0) { AB.bad = true; AB.msg = 'Nenhum alarme soando: os cartões T ficam no escaninho. Ligue um alarme no quadro de alarmes para começar.'; return }
  if (AB.cartao > 0) { ok(AB.cartao === 1 ? 'Você já está com o seu cartão T: entregue ao coordenador.' : 'O seu cartão já foi entregue ao coordenador.'); return }
  if (AB.colete < 4) { erro(`Antes do cartão T: ${AB.colete === 0 ? 'pegue o colete salva-vidas na caixa laranja e vista' : 'termine de vestir o colete (tecla E)'}.`); return }
  if (EST[e].brf !== ALARMES[AB.al].brf) { erro(ALARMES[AB.al].brf ? 'Alarme de GÁS: o ponto de encontro é em frente à sala de briefing do helideck (local alto e ventilado; o H2S é pesado e desce). O seu cartão T está no escaninho de lá.' : `${ALARMES[AB.al].n}: o ponto de encontro é no Deck B, em frente às balsas salva-vidas. O ponto em frente à sala de briefing só é usado no alarme de gás.`); return }
  if (e !== AB.est) { erro(`O camarote ${AB.cab} termina em número ${bordo()}: o seu cartão T está no escaninho de ${EST[AB.est].sb ? 'BORESTE' : 'BOMBORDO'}${EST[AB.est].bal ? ` (baleeira nº ${EST[AB.est].bal})` : ''}.`); return }
  if (k !== AB.meu) { erro(`Este cartão é de ${sl.nome}. Pegue o cartão com o SEU nome: ${AB.nome}.`); return }
  sl.on = false; AB.ver[e]++; AB.cartao = 1; sfx.clunk(); ok('Cartão T na mão. Entregue ao coordenador, em pé ao lado do escaninho.')
}
/** Tecla E. Devolve true se a rotina do ponto de encontro usou a tecla. */
export function musterE(): boolean {
  if (AB.colete >= 1 && AB.colete <= 3) { AB.colete = (AB.colete + 1) as 2 | 3 | 4; sfx.clunk()
    ok(AB.colete === 2 ? 'Colete passado pela cabeça. Amarre o tirante do peito.' : AB.colete === 3 ? 'Tirante do peito amarrado. Amarre o da cintura.' : 'Colete vestido e amarrado. Siga para o escaninho do seu bordo e pegue o cartão T com o seu nome.'); return true }
  if (AB.no >= 0 && (AB.cartao === 1 || AB.ne < 0)) { entrega(); return true }
  if (AB.ne >= 0) { const e = AB.ne; AB.esc[e] = !AB.esc[e]; sfx.clunk(); AB.bad = false; AB.msg = AB.esc[e] ? 'Escaninho aberto.' : 'Escaninho fechado.'; return true }
  if (AB.nc >= 0) { const e = AB.nc
    if (!AB.caixa[e]) { AB.caixa[e] = true; sfx.clunk(); ok('Caixa aberta: os coletes estão dentro.') } else if (AB.colete === 0 && AB.al >= 0) pegaColete(); else { AB.caixa[e] = false; sfx.clunk(); ok('Tampa fechada.') }
    return true }
  return false
}
export function musterC(): boolean { if (AB.nc >= 0 && AB.caixa[AB.nc]) { AB.caixa[AB.nc] = false; sfx.clunk(); ok('Tampa fechada.'); return true } return false }
export function cliqueOsc() { if (AB.no >= 0) entrega() }

let reqVisto: unknown = null
export function stepMuster(dt: number) {
  // um clique que nenhum equipamento aproveitou num quadro inteiro e descartado
  if (PICK.req) { if (reqVisto === PICK.req) PICK.req = null; else reqVisto = PICK.req } else reqVisto = null
  const perto = (p: V2, y: number, r: number) => Math.abs(M.py - y) < 0.5 && Math.hypot(M.px - p[0], M.pz - p[1]) < r
  AB.nc = EST.findIndex(E => perto(E.caixa, E.y, 1.9)); AB.ne = EST.findIndex(E => perto(E.esc, E.y, 1.7)); if (AB.ne < 0) AB.hover = -1
  if (AB.nc >= 0 && AB.ne >= 0) { const d = (p: V2) => Math.hypot(M.px - p[0], M.pz - p[1]); if (d(EST[AB.nc].caixa) < d(EST[AB.ne].esc)) AB.ne = -1; else AB.nc = -1 }   // caixa e escaninho lado a lado: vale o mais proximo
  AB.no = ativas().find(e => perto(EST[e].osc, EST[e].y, 1.8)) ?? -1
  if (AB.fimT > 0) AB.fimT -= dt
  if (AB.al < 0) return
  AB.t += dt
  // ---- demais tripulantes ----
  for (const n of AB.npc) {
    if (!n.on) { if (AB.t < n.t0) continue; n.on = true }
    if (n.fase === 2) { n.mov += (0 - n.mov) * Math.min(1, dt * 8); if (n.mov < 0.02) n.mov = 0; continue }
    if (n.wait > 0) { n.wait -= dt; n.mov += (0 - n.mov) * Math.min(1, dt * 8); if (n.wait > 0) continue }
    const w = n.wp[n.i]; if (!w) continue
    const ddx = w[0] - n.x, ddz = w[1] - n.z, d = Math.hypot(ddx, ddz), st = VEL * dt
    if (d > st) { n.x += (ddx / d) * st; n.z += (ddz / d) * st; n.dx = ddx / d; n.dz = ddz / d; n.ph += dt * VEL * 4.3; n.mov += (1 - n.mov) * Math.min(1, dt * 8); continue }
    n.x = w[0]; n.z = w[1]; n.wait = w[2]; n.i++
    const E = EST[n.e]
    if (n.fase === 0) {
      if (w[2] > 1.5) { n.jk = true; n.dx = -E.caixaN[0]; n.dz = -E.caixaN[1] }                                  // na caixa: pega e veste o colete
      else if (w[2] > 1) { const sl = AB.slots[n.e][n.card]; if (sl.on) { sl.on = false; AB.ver[n.e]++ } n.dx = -E.escN[0]; n.dz = -E.escN[1] }   // no escaninho: tira o cartao
      if (n.i >= n.wp.length) { n.num = E.n0 + AB.cont[n.e]; AB.cont[n.e]++; n.fase = 1; n.wp = E.rota(1, E.bola(n.num - E.n0 + 1)); n.i = 0 }   // entregou: recebe a proxima bola livre
    } else if (n.i >= n.wp.length) { n.fase = 2; n.dx = E.face[0]; n.dz = E.face[1]; AB.prs[n.e]++ }
  }
  // ---- o executante na bola ----
  const E = EST[AB.est], parado = M.walkAmp < 0.08
  AB.paradoT = parado ? AB.paradoT + dt : 0
  if (AB.cartao === 2 && !AB.pres) {
    const b = E.bola(AB.num - E.n0 + 1), d = Math.abs(M.py - E.y) < 0.5 ? Math.hypot(M.px - b[0], M.pz - b[1]) : 9
    AB.onT = d < 0.3 ? AB.onT + dt : 0
    if (AB.onT > 0.7) { AB.pres = true; AB.prs[AB.est]++; sfx.clunk(); ok(`Posição ${AB.num} assumida: você foi contado como presente. Permaneça na bola e aguarde as instruções do coordenador. A rotina termina quando o alarme for silenciado (menu Alarmes).`) }
    else if (d >= 0.3 && AB.paradoT > 1.6 && AB.paradoT - dt <= 1.6 && Math.abs(M.py - E.y) < 0.5) { const k = outra(E); if (k) { AB.bad = true; AB.msg = `Esta é a bola ${k}. A sua é a ${AB.num}, a próxima livre na sequência da contagem.` } }
  } else if (AB.cartao < 2 && AB.paradoT > 1.6 && AB.paradoT - dt <= 1.6) {
    for (const e of ativas()) if (Math.abs(M.py - EST[e].y) < 0.5 && outra(EST[e])) { AB.bad = true; AB.msg = `Ainda não dá para assumir posição na contagem. Falta antes: ${PASSOS_PE.slice(passo(), 4).map(min).join('; ')}.` }
  }
}
/** Numero da bola da estacao E sob os pes do executante (0 se nenhuma). */
function outra(E: Est): number { for (let n = 1; n <= NPE; n++) { const b = E.bola(n); if (Math.hypot(M.px - b[0], M.pz - b[1]) < 0.28) return E.n0 + n - 1 } return 0 }
