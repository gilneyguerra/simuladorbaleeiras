import { BEAM, BOAT_ST, BOW_LEN, DECK_A, RSC, XFB, bowHalf } from './nav'
import { J } from './jump'
import { R, setGrip, setGrip2 } from './state'
import { WATER_Y } from './dims'
import { M } from './state'
import * as sfx from './sfx'
import { RUMO_ONDA, onda } from './mar'

// Bote de resgate (Gilney, 10/12/2026, com 15 fotos de bordo e um video). O bote fica estivado DENTRO do navio, sobre o piso
// do Deck A. O cabo de acionamento fica atras do equipamento, com um punho triangular amarelo na ponta, pendurado no
// guarda-corpo da plataforma ("CABO DE ACIONAMENTO DO BOTE"). Do video: o cabo desce, entra num tubo junto ao piso, passa
// por roldanas e sobe ate o contrapeso do guincho; puxado, levanta o contrapeso, que libera o freio do tambor (o mesmo
// principio nas baleeiras). Puxada leve: o turco rebate para fora e leva o bote para sobre a agua; so depois, com a puxada
// forte, segurando o mesmo punho, o bote desce ate a agua.
// Pino amarelo do turco: com ele no lugar o turco nao rebate, mesmo que se puxe o cabo.
// Recolhimento: botoeira (PARADA DE EMERGENCIA, VELOCIDADE 1, VELOCIDADE 2): o motor eletrico recolhe ate o limit switch
// detectar o turco a cerca de 15 cm; os 15 cm finais sao na manivela, encaixada no motor.
// Onde se puxa (correcao de Gilney, 10/12/2026): o Mestre de Cabotagem vai andando, pelo mesmo piso do turco, ate atras da
// popa do bote; ali ha um guarda-corpo amarelo e o punho triangular fica pendurado nele. Ele ve toda a manobra pela popa.
// Teste de navegacao: so nesse caso o MCB entra no bote, e o bote desce com ele dentro. Na agua, ele assume o posto de
// timoneiro (console, volante e manete a frente) e navega em volta do navio.
// Colete de trabalho (Gilney, 10/12/2026): antes de entrar no bote, o MCB veste o colete de trabalho, que fica na caixa
// laranja junto ao bote. Ele e diferente do colete de abandono: fecha com tirantes de encaixe de plastico.
// PROVISORIO: o numero de tirantes (tres, pela imagem de referencia) e a ordem de fechar (de cima para baixo).
// Duas situacoes de manobra (Gilney, 10/12/2026): (1) por fora, atras da popa, pelo punho triangular; (2) de DENTRO do bote,
// pela manopla interna amarela, pendurada ao lado do assento do timoneiro (foto de bordo). A interna funciona como a externa: o
// cabo passa pelas roldanas ate o contrapeso (desenho N73265: do contrapeso sai um ramal "to boat" e outro "to shipside"). O MCB
// puxa devagar ate o bote estar todo projetado sobre o mar e entao com mais forca ate o bote tocar a agua; ai desconecta o gato
// do cabo principal.
// PROVISORIO (NAO informado por Gilney): com o MCB dentro do bote, quem aciona o recolhimento (aqui, as teclas E e C, como se
// um tripulante no conves apertasse a botoeira); abrir e engatar o gato com a tecla E;
// velocidade (cerca de 21 nos), raio de giro e o limite de 420 m em volta do navio; desembarcar so com o bote recolhido.
// PROVISORIO (NAO informado por Gilney): a etapa de soltar a cinta de peacao com catraca (ela aparece nas fotos, por isso
// entra como passo antes do rebatimento); velocidades e tempos; exigir a manivela fora do motor antes de usar a botoeira;
// quem embarca e quando; a parada de emergencia nao tem acao na simulacao.
// Partida do motor (Gilney, 10/12/2026): na manobra de navegacao, antes de comecar a descida, o MCB da a partida no motor pelo
// botao do console logo a sua frente; assim, quando o bote encosta na agua, ele solta o gato e ja se afasta do navio.
// Holding point: sem o motor funcionando a manopla interna nao e puxada. A fumaca do escapamento aparece a partir da partida.
// PROVISORIO (NAO informado por Gilney): a tecla (M), a cor e o lugar exato do botao no console, o tempo ate o motor pegar
// (2,5 s, tirado do som enviado), o ponto de saida do escapamento (aqui, no espelho de popa) e desligar o motor ao desembarcar.
// Colete de trabalho (complemento de Gilney, 10/12/2026): alem dos tres tirantes do tronco, ha dois tirantes de perna, um por
// baixo da virilha da perna esquerda e outro da direita. PROVISORIO: a ordem (esquerda antes da direita).
// Mar (Gilney, 10/12/2026): ondas passam pelo local; solto na agua, o bote sobe, desce, caturra, balanca e deriva com elas.
// PROVISORIO: o quanto o bote deriva (0,2 m/s no rumo das ondas mais o escorregar pela face da onda).
// Governo do bote na agua (Gilney, 10/12/2026): as duas maos no volante, que gira para a esquerda ou para a direita junto com a
// guinada; o acelerador e um cambio (manete) no console: empurrado para frente, o bote vai para frente; puxado para tras, vai
// para tras. O cambio fica onde foi deixado, com um ressalto no neutro (solte a tecla e aperte de novo para passar do neutro).
// PROVISORIO (NAO informado): o lado do console em que fica o cambio (aqui, a direita do volante), o curso da manete, o
// ressalto no neutro e quantas voltas o volante da.
// Manivela (Gilney, 10/12/2026): para subir o bote (e as baleeiras) gira-se no sentido HORARIO.
// Bote nas ondas e camera em volta (Gilney, 10/12/2026): a altura da agua e lida na proa, na popa e nos dois bordos; o bote sobe,
// caturra e balanca atras dessas alturas com inercia (mola amortecida), empina um pouco com a velocidade e aderna para dentro da
// curva. Quando a proa bate na onda ou o bote corre, a agua espirra no casco. Tecla V, navegando: camera que gira em volta do
// bote (o mouse gira; o MCB aparece sentado ao volante). Na 1a pessoa a camera acompanha o caturro e o balanco.
// PROVISORIO: rigidez e amortecimento do balanco, o quanto empina e aderna, a quantidade de respingo, a distancia da camera (8,5 m).
// Guincho W 50 RS (NB5719): icamento a 20 m/min (velocidade 2; a 1 foi posta na metade, PROVISORIO); descida ajustavel ate 90 m/min.
const SW_T = 9, V_ARRIA = 0.85, V_ICA = [0, 0.17, 0.333], LS = 0.15 / (Math.hypot(RSC.hz, RSC.hy) * RSC.ang)   // LS: fracao do giro que corresponde a 15 cm
/** Queda necessaria para a quilha tocar a agua, com o turco rebatido. */
const cab = (s: number) => { const f = s * RSC.ang, hz = RSC.hz * Math.cos(f) + RSC.hy * Math.sin(f), hy = RSC.hy * Math.cos(f) - RSC.hz * Math.sin(f); return { z: RSC.pz + hz, y: RSC.py + hy } }
export const RS = { s: 0, drop: 0, pino: true, cinta: true, pull: 0 as 0 | 1 | 2, v: 0 as 0 | 1 | 2, ls: false, crank: false, mao: false, girando: false, cw: 0,   // mao: manivela na mao; crank: encaixada no motor
  near: '' as '' | 'base' | 'plat' | 'popa' | 'guincho' | 'caixa', cxa: false, ct: 0 as number,   // ct: colete de trabalho (0 na caixa, 1 na mao, 2 vestido aberto, 3 a 5 tirantes do tronco, 6 e 7 tirantes das pernas)
  orb: false, hvv: 0, arfv: 0, balv: 0, spl: 0, tsp: 9, balx: 0,   // orb: camera em volta do bote; spl: respingo no casco (0 a 1); balx: so para teste
  fora: false,   // pilotando e olhando em volta: as maos (que estao no volante) saem da 1a pessoa (Gilney, 10/12/2026)
  motor: 0 as 0 | 1 | 2, tm: 0, cam: 0, det: false, tcb: 9, vol: 0,   // cam: cambio (-1 re ... 0 neutro ... 1 avante); vol: angulo do volante
  hv: 0, arf: 0, bal: 0, gk: 0,   // motor: 0 parado, 1 partindo, 2 funcionando; hv, arf, bal: arfagem do bote nas ondas
  bordo: false, livre: false, X: 0, Z: 0, psi: 0, vel: 0, dpsi: 0, view: 0 as 0 | 1 | 2 | 3 | 4 | 5, tb: 0, tp: 0, ts: 0, pk: 0, garra: false, msg: '', bad: false, mov: false, erros: 0, avis: '' }
/** Posicao do bote: z do meio, y da quilha, comprimento da queda (cabeca do turco ao gato) e a cabeca do turco. */
export function bote() {
  const h = cab(RS.s), f0 = Math.max(RSC.fmin, h.y - 2.06 - RSC.ky), ky = h.y - f0 - 2.06 - RS.drop
  return { z: h.z, ky, fall: f0 + RS.drop, hz: h.z, hy: h.y }
}
const DMAX = (() => { const h = cab(1); return h.y - RSC.fmin - 2.06 - (WATER_Y - 0.3) })()
export const alturaAgua = () => Math.max(0, bote().ky - (WATER_Y - 0.3))
export const estivado = () => RS.s === 0 && RS.drop === 0
export function resetRescue() { Object.assign(RS, { s: 0, drop: 0, pino: true, cinta: true, pull: 0, v: 0, ls: false, crank: false, mao: false, girando: false, msg: '', bad: false, erros: 0, avis: '', bordo: false, livre: false, vel: 0, dpsi: 0, view: 0, tb: 0, tp: 0, pk: 0, garra: false, cxa: false, ct: 0, motor: 0, tm: 0, hv: 0, arf: 0, bal: 0, gk: 0, cam: 0, det: false, tcb: 9, vol: 0, orb: false, hvv: 0, arfv: 0, balv: 0, spl: 0 }); setGrip(null); setGrip2(null) }
const erro = (m: string, k: string) => { RS.bad = true; RS.msg = m; if (RS.avis !== k) { RS.avis = k; RS.erros++; sfx.clunk() } }
const ok = (m: string) => { RS.bad = false; RS.msg = m; RS.avis = '' }
const VMAX = 11, HOOK = () => { const b = bote(); return [RSC.bx, b.z] as [number, number] }
/** Pose do bote: [x, y da quilha, z, rumo]. Preso ao gato, segue o turco; solto na agua, navega. */
export function poseBote(): [number, number, number, number] { const b = bote(); return RS.livre ? [RS.X, WATER_Y - 0.3 + RS.hv, RS.Z, RS.psi] : [RSC.bx, b.ky, b.z, 0] }
/** Posto do timoneiro, sentado no assento atras do console: [x, y do piso do bote, z, rumo]. */
export function leme(): [number, number, number, number] { const [x, y, z, a] = poseBote(), d = -1.8; return [x + Math.cos(a) * d, y + 0.62 + (RS.livre ? d * Math.sin(RS.arf) : 0), z + Math.sin(a) * d, a] }
const noCasco = (x: number, z: number, m: number) => x > -80 - m && x < XFB + BOW_LEN + m && Math.abs(z + BEAM / 2) < (x > XFB ? bowHalf(Math.min(x, XFB + BOW_LEN)) : BEAM / 2) + m
/** Ponto do bote (referencial do proprio bote: x a vante, y acima da quilha, z a bombordo) levado ao referencial do simulador. */
const noBote = (lx: number, ly: number, lz: number): [number, number, number] => { const [x, y, z, a] = poseBote(), dy = RS.livre ? lx * Math.sin(RS.arf) - lz * Math.sin(RS.bal) : 0; return [x + Math.cos(a) * lx - Math.sin(a) * lz, y + ly + dy, z + Math.sin(a) * lx + Math.cos(a) * lz] }
/** Volante (centro e raio) e cambio (pe da manete e comprimento), no referencial do bote. */
export const VOL = { x: -1.28, y: 0.62 + 0.86, r: 0.17 }, CAMB = { x: -1.1, y: 0.62 + 1.0, z: -0.36, L: 0.2, curso: 0.6 }
const noVolante = (t: number) => noBote(VOL.x - 0.03, VOL.y + VOL.r * Math.cos(t), VOL.r * Math.sin(t))
/** Mao esquerda no volante; mao direita no volante ou, enquanto mexe no cambio, na manete. */
export const maoEsq = () => noVolante(1.05 + RS.vol)
export const maoDir = () => RS.tcb < 0.7 ? noBote(CAMB.x + CAMB.L * Math.sin(RS.cam * CAMB.curso), CAMB.y + CAMB.L * Math.cos(RS.cam * CAMB.curso), CAMB.z) : noVolante(-1.05 + RS.vol)
/** Botao de partida no console (referencial do simulador). */
export function botao(): [number, number, number] { const [x, y, z, a] = poseBote(), lx = -1.07, lz = -0.12; return [x + Math.cos(a) * lx - Math.sin(a) * lz, y + 0.62 + 1.045, z + Math.sin(a) * lx + Math.cos(a) * lz] }
/** Tecla M, a bordo: partida (ou parada) do motor, pelo botao do console. */
export function rescueM() {
  if (!RS.bordo) return
  if (RS.motor === 0) { RS.motor = 1; RS.tm = 0; sfx.clunk(); ok('Partida: botão do console apertado. Aguarde o motor pegar.'); return }
  if (RS.livre && Math.abs(RS.vel) > 1) { erro('Reduza e pare o bote antes de desligar o motor.', 'mstop'); return }
  RS.motor = 0; ok('Motor desligado.')
}
/** Tecla B: embarcar (na plataforma, com o bote estivado) ou desembarcar (com o bote recolhido). */
export function rescueB() {
  if (RS.bordo) { if (RS.livre || RS.drop > 0 || RS.s > LS + 1e-4) { erro('Só dá para desembarcar com o bote recolhido junto à plataforma.', 'desemb'); return }
    RS.bordo = false; RS.motor = 0; J.req = [BOAT_ST.stairX1 - 0.8, DECK_A + BOAT_ST.h, (BOAT_ST.z0 + BOAT_ST.zPlat) / 2, 0]; ok('Desembarcou na plataforma.'); return }
  if (RS.near !== 'plat') return
  if (!estivado()) { erro('O embarque é pela plataforma, com o bote estivado.', 'emb'); return }
  if (RS.ct < 7) { erro(RS.ct === 0 ? 'Antes de entrar no bote: coloque o colete salva-vidas de trabalho. Ele fica na caixa laranja junto ao bote.' : 'Antes de entrar no bote: termine de fechar o colete de trabalho: três tirantes no tronco e os dois tirantes de perna, por baixo da virilha.', 'colete'); return }
  RS.bordo = true; sfx.clunk(); ok('A bordo, no posto do timoneiro. Primeiro dê a partida no motor (M: botão no console à sua frente). Depois puxe a manopla interna amarela: devagar (Espaço) até o bote estar todo sobre o mar e com mais força (F) até tocar a água.')
}
/** Ponto do punho triangular (referencial do simulador), que desce com a puxada: leve, um pouco; forte, mais. */
/** Roldana do cabo interno, presa ao corpo da cabeca do turco, ao lado da polia do cabo principal (correcao de Gilney, 10/12/2026). */
export const PI_ = { x: -0.22, y: RSC.hy - 0.02, z: RSC.hz - 0.16 }
export const poliaInt = (): [number, number, number] => { const f = RS.s * RSC.ang; return [RSC.px + PI_.x, RSC.py + PI_.y * Math.cos(f) - PI_.z * Math.sin(f), RSC.pz + PI_.y * Math.sin(f) + PI_.z * Math.cos(f)] }
/** Manopla interna amarela (referencial do simulador): pende a prumo da roldana da cabeca do turco, junto ao cabo principal, ao
 *  alcance do timoneiro; o cabo dela desce na mesma direcao do cabo do turco. */
export const manopla = (): [number, number, number] => { const b = bote(), q = poliaInt(); return [q[0], b.ky + 1.72 - RS.pk * 0.11, q[2]] }
// Correcao de Gilney (10/12/2026, com video): o punho triangular externo e puxado PARA CIMA; e a puxada para cima que levanta o
// contrapeso e inicia o rebatimento do turco. (A manopla interna pende da cabeca do turco e continua sendo puxada para baixo.)
// PROVISORIO: o curso da puxada (16 cm na leve, 32 cm na forte).
export const punho = (): [number, number, number] => [RSC.man[0] - 0.05, DECK_A + 0.72 + RS.pk * 0.16, RSC.man[1] + 0.25]
/** Botao verde da botoeira que esta sendo apertado (VELOCIDADE 1 em cima, VELOCIDADE 2 embaixo). */
export const botaoRec = (): [number, number, number] => [RSC.man[0] - 0.12, DECK_A + 0.74 - (RS.v === 2 ? 0.106 : 0.026), RSC.man[1] - 0.35]
/** Cortes de camera da manobra feita atras da popa (Gilney, 10/12/2026): 1 = contrapeso do freio subindo; 2 = o turco rebatendo,
 *  com o Mestre de Cabotagem no punho; 3 = o bote visto de cima, para perceber quando toca a agua e so entao aliviar a puxada.
 *  Devolve [posicao da camera, ponto para onde ela olha]. PROVISORIO: enquadramentos e tempos de cada corte. */
export function corteBote(): [[number, number, number], [number, number, number]] | null {
  const [wx, wz] = RSC.winch, b = bote()
  if (RS.view === 1) return [[wx - 0.9, DECK_A + 1.55, wz - 2.3], [wx + 0.1, DECK_A + 1.0, wz - 0.34]]
  if (RS.view === 2) return [[-32.2, DECK_A + 3.3, -5.0], [-26.0, DECK_A + 2.2, 0.4]]
  if (RS.view === 3) return [[RSC.bx - 4.2, DECK_A + 2.4, b.z + 3.4], [RSC.bx, b.ky + 0.8, b.z]]
  if (RS.view === 4) return [[RSC.man[0] - 0.62, DECK_A + 0.98, RSC.man[1] - 0.95], [RSC.man[0] - 0.08, DECK_A + 0.7, RSC.man[1] - 0.35]]
  return null
}
export const VISTAS_BOTE = ['', 'Contrapeso do freio', 'Turco do bote', 'Bote visto de cima', 'Botoeira: dedo no botão de recolhimento', 'Bote na água · câmera em volta']
export const naAgua = () => RS.drop >= DMAX - 0.01
export function rescuePrompt(): { nome: string; keys: string } | null {
  if (RS.bordo) { const nome = 'Bote de resgate · posto do timoneiro (teste de navegação)'
    if (RS.livre) { const h = HOOK(), d = Math.hypot(RS.X - h[0], RS.Z - h[1]); return { nome, keys: `${RS.motor < 2 ? 'M: partida do motor · ' : ''}W: empurrar o câmbio para frente (avante) · S: puxar o câmbio para trás (neutro no meio, depois ré) · A e D: volante · V: câmera em volta do bote${d < 3 ? ' · E: engatar o gato (parado sob o turco)' : ` · gato do turco a ${Math.round(d)} m`}` } }
    if (RS.drop >= DMAX - 0.01) return { nome, keys: `Bote na água: solte a manopla · E: desconectar o gato do cabo principal · C (segurar): içar de volta${RS.motor === 0 ? ' · M: partida do motor' : ''}` }
    if (estivado() || RS.s <= LS + 1e-4 && RS.drop === 0) return { nome, keys: RS.motor < 2 ? (RS.motor === 1 ? 'Motor partindo: aguarde pegar' : 'M: partida do motor (botão no console à sua frente) · B: desembarcar') : 'Motor funcionando · Manopla interna amarela · Espaço (segurar): puxar devagar, rebate o turco · F (segurar): puxar com força, arria · M: desligar o motor · B: desembarcar' }
    return { nome, keys: 'Manopla interna · Espaço: puxar devagar · F: puxar com força (arria) · E (segurar): recolher, VELOCIDADE 1 · C (segurar): VELOCIDADE 2' } }
  if (RS.near === 'caixa') return { nome: 'Caixa de coletes de trabalho · bote de resgate', keys: !RS.cxa ? 'E: abrir a tampa' : ['E: pegar um colete de trabalho · C: fechar a tampa', 'E: vestir o colete', 'E: encaixar o tirante do peito', 'E: encaixar o tirante do meio', 'E: encaixar o tirante da cintura', 'E: passar o tirante por baixo da virilha da perna esquerda e encaixar', 'E: passar o tirante por baixo da virilha da perna direita e encaixar', 'E: tirar o colete e guardar · C: fechar a tampa'][RS.ct] }
  if (RS.near === 'plat') return { nome: 'Plataforma do bote · cinta de peação e embarque', keys: estivado() ? `E: ${RS.cinta ? 'soltar a cinta de peação (catraca)' : 'peiar de novo'} · B: embarcar para o teste de navegação` : 'O bote está fora: o cabo de acionamento e a botoeira ficam atrás da popa, no guarda-corpo amarelo' }
  if (RS.near === 'popa') return { nome: 'Atrás da popa do bote · cabo de acionamento (punho triangular) e botoeira', keys: 'Espaço (segurar): puxar o punho para cima, leve: rebate o turco · F (segurar): puxar para cima com força: arria · E (segurar): VELOCIDADE 1, recolhe · C (segurar): VELOCIDADE 2' }
  if (RS.near === 'base') return { nome: 'Turco do bote de resgate · pino de trava (amarelo)', keys: RS.pino ? 'E: retirar o pino do turco' : 'E: recolocar o pino do turco' }
  if (RS.near === 'guincho') return { nome: 'Guincho do bote de resgate · motor e contrapeso do freio', keys: RS.crank ? 'Espaço (segurar): girar a manivela no sentido horário (sobe o bote) · E: retirar a manivela' : RS.mao ? (RS.ls && RS.s > 0 ? 'E: encaixar a manivela na ponta do eixo do motor' : 'E: guardar a manivela no suporte') : 'E: pegar a manivela no suporte' }
  return null
}
/** Tecla E (aperta e solta). Devolve true se a estacao do bote usou a tecla. */
export function rescueE(down: boolean): boolean {
  if (!RS.near && !RS.bordo) return false
  if (!down) { if (RS.v === 1) RS.v = 0; return true }
  if (RS.bordo) {
    if (RS.livre) { const h = HOOK(), d = Math.hypot(RS.X - h[0], RS.Z - h[1])
      if (d > 3) erro(`O gato do turco está a ${Math.round(d)} m: leve o bote até debaixo do turco para engatar.`, 'gato'); else if (Math.abs(RS.vel) > 1.5) erro('Pare o bote debaixo do turco antes de engatar o gato.', 'gatov')
      else { RS.livre = false; RS.vel = 0; RS.cam = 0; RS.vol = 0; RS.hv = 0; RS.arf = 0; RS.bal = 0; sfx.clunk(); ok('Gato engatado. Segure C (ou E) para içar o bote.') } return true }
    if (RS.drop >= DMAX - 0.01) { const b = bote(); RS.livre = true; RS.X = RSC.bx; RS.Z = b.z; RS.psi = 0; RS.vel = 0; RS.cam = 0; RS.det = false; RS.hv = 0; sfx.clunk(); ok(RS.motor === 2 ? 'Gato desconectado do cabo principal: bote solto. Mãos no volante: empurre o câmbio para frente (W) e afaste-se do navio; A e D giram o volante.' : 'Gato desconectado, mas o motor está parado: o bote fica à deriva nas ondas. Dê a partida (M).'); return true }
    if (!estivado()) RS.v = 1
    return true }
  if (RS.near === 'plat') { if (!estivado()) return true; RS.cinta = !RS.cinta; sfx.clunk(); ok(RS.cinta ? 'Cinta de peação passada e apertada na catraca.' : 'Cinta de peação solta.'); return true }
  if (RS.near === 'caixa') {
    if (!RS.cxa) { RS.cxa = true; sfx.clunk(); ok('Caixa aberta: coletes de trabalho.'); return true }
    if (RS.ct === 7) { RS.ct = 0; sfx.clunk(); ok('Colete de trabalho guardado na caixa.'); return true }
    RS.ct++; sfx.clunk()
    ok(['', 'Colete de trabalho na mão.', 'Colete vestido. Encaixe os três tirantes.', 'Tirante do peito encaixado.', 'Tirante do meio encaixado.', 'Tirante da cintura encaixado. Faltam os dois tirantes de perna.', 'Tirante da perna esquerda passado por baixo da virilha e encaixado.', 'Tirante da perna direita encaixado. Colete de trabalho vestido e fechado: pronto para embarcar no bote.'][RS.ct]); return true }
  if (RS.near === 'base') {
    if (!estivado()) { erro('O pino só entra com o turco recolhido até o batente.', 'pino'); return true }
    RS.pino = !RS.pino; sfx.clunk(); ok(RS.pino ? 'Pino amarelo recolocado: turco travado.' : 'Pino do turco retirado: o turco está livre para rebater.'); return true }
  if (RS.near === 'guincho') {
    // manivela (Gilney, 10/12/2026): primeiro pega-se a manivela, depois ela e encaixada na ponta do eixo do motor, que fica
    // voltada para dentro do navio, de frente para quem opera. PROVISORIO: onde a manivela fica guardada (aqui, num suporte no guincho).
    if (RS.crank) { RS.crank = false; RS.mao = true; sfx.clunk(); ok('Manivela retirada do motor, na mão. Guarde no suporte (E).'); return true }
    if (!RS.mao) { RS.mao = true; sfx.clunk(); ok(RS.ls && RS.s > 0 ? 'Manivela na mão. Encaixe na ponta do eixo do motor (E).' : 'Manivela na mão.'); return true }
    if (RS.ls && RS.s > 0) { RS.mao = false; RS.crank = true; sfx.clunk(); ok('Manivela encaixada na ponta do eixo do motor. Segure Espaço para girar no sentido horário e terminar o recolhimento.'); return true }
    RS.mao = false; sfx.clunk()
    if (estivado()) ok('Manivela guardada no suporte.'); else erro('Manivela de volta ao suporte: ela é só para os 15 cm finais. Primeiro recolha pelo motor (botoeira, botão verde) até o limit switch atuar.', 'crank1')
    return true }
  if (!estivado()) RS.v = 1
  return true
}
export function rescueC(down: boolean): boolean { if (RS.near === 'caixa') { if (down && RS.cxa) { RS.cxa = false; sfx.clunk(); ok('Tampa fechada.') } return true }
  if ((RS.near !== 'popa' && !RS.bordo) || estivado() || RS.livre) return false; RS.v = down ? 2 : RS.v === 2 ? 0 : RS.v; return true }
export function stepRescue(dt: number) {
  const perto = (x: number, z: number, y: number, r: number) => Math.abs(M.py - y) < 0.5 && Math.hypot(M.px - x, M.pz - z) < r
  RS.dpsi = 0
  RS.near = RS.bordo ? '' : perto(RSC.man[0] - 0.6, RSC.man[1], DECK_A, 1.5) ? 'popa' : perto((BOAT_ST.stairX1 + BOAT_ST.platX1) / 2, (BOAT_ST.z0 + BOAT_ST.zPlat) / 2, DECK_A + BOAT_ST.h, 1.3) ? 'plat' : perto(RSC.caixa[0], RSC.caixa[1] + 0.5, DECK_A, 1.5) ? 'caixa' : perto(RSC.winch[0], RSC.winch[1] - 0.9, DECK_A, 1.5) ? 'guincho' : perto(RSC.px - 0.9, RSC.pz - 0.7, DECK_A, 1.3) ? 'base' : ''
  const cmd = RS.near === 'popa' || (RS.bordo && !RS.livre)      // quem esta no punho e na botoeira
  if (!cmd) { RS.v = 0; if (RS.near !== 'guincho') RS.pull = 0 }
  if (RS.motor === 1) { RS.tm += dt; if (RS.tm >= 2.5) { RS.motor = 2; ok(RS.livre ? 'Motor funcionando.' : estivado() ? 'Motor funcionando. Agora puxe a manopla interna amarela: devagar (Espaço) e, com o bote todo sobre o mar, com força (F).' : 'Motor funcionando.') } }
  if (RS.livre) {                                      // solto na agua: navega (com alguem a bordo) e sofre as ondas
    const k = R.keys, on = RS.bordo && RS.motor === 2, leme = RS.bordo ? (k.a ? 1 : 0) - (k.d ? 1 : 0) : 0, t = M.time, dc = RS.bordo ? (k.w ? 1 : 0) - (k.s ? 1 : 0) : 0
    if (dc) { RS.tcb = 0; const n = RS.cam + dc * dt * 0.7                      // cambio: fica onde foi deixado; ressalto no neutro
      if (RS.cam !== 0 && n * RS.cam <= 0) { RS.cam = 0; RS.det = true; sfx.clunk() } else if (!(RS.det && RS.cam === 0)) RS.cam = Math.max(-1, Math.min(1, n)) }
    else { RS.det = false; RS.tcb += dt }
    RS.vol += (leme * 1.3 - RS.vol) * Math.min(1, dt * 6)
    const thr = on ? (RS.cam > 0 ? RS.cam : RS.cam * 0.35) : 0
    if (RS.bordo && !on && RS.cam !== 0) erro(RS.motor === 1 ? 'Aguarde o motor pegar.' : 'O motor está parado: dê a partida (M) no botão do console.', 'semmotor')
    RS.vel += (thr * VMAX - RS.vel) * Math.min(1, dt * 0.55)
    RS.dpsi = leme * 0.75 * Math.max(-1, Math.min(1, RS.vel / 2.5)) * dt; RS.psi += RS.dpsi
    const c = Math.cos(RS.psi), sn = Math.sin(RS.psi), h0 = onda(RS.X, RS.Z, t)
    const gx = (onda(RS.X + 1, RS.Z, t) - onda(RS.X - 1, RS.Z, t)) / 2, gz = (onda(RS.X, RS.Z + 1, t) - onda(RS.X, RS.Z - 1, t)) / 2
    // alturas da agua na proa, na popa e nos dois bordos: o bote segue com inercia (mola amortecida)
    const hb = onda(RS.X + c * 2.4, RS.Z + sn * 2.4, t), hs = onda(RS.X - c * 2.4, RS.Z - sn * 2.4, t), hp = onda(RS.X - sn * 0.9, RS.Z + c * 0.9, t), he = onda(RS.X + sn * 0.9, RS.Z - c * 0.9, t)
    const kv = Math.min(1, Math.abs(RS.vel) / 8), giro = dt > 0 ? RS.dpsi / dt : 0
    const mola = (x: number, v: number, alvo: number, w: number, z: number): [number, number] => { const nv = v + (w * w * (alvo - x) - 2 * z * w * v) * dt; return [x + nv * dt, nv] }
    ;[RS.hv, RS.hvv] = mola(RS.hv, RS.hvv, (h0 * 2 + hb + hs + hp + he) / 6, 4.5, 0.45)
    ;[RS.arf, RS.arfv] = mola(RS.arf, RS.arfv, 1.5 * Math.atan((hb - hs) / 4.8) + 0.07 * kv + 0.025 * Math.sin(2.3 * t + 0.7), 5.5, 0.4)
    ;[RS.bal, RS.balv] = mola(RS.bal, RS.balv, -1.6 * Math.atan((hp - he) / 1.8) + 0.2 * giro * kv + 0.045 * Math.sin(1.9 * t) + 0.03 * Math.sin(3.1 * t + 1), 5, 0.3)      // mais a marola curta do vento, que a malha do mar nao mostra (PROVISORIO)
    // respingo: correndo, ou quando a proa desce de encontro a onda
    const bate = Math.min(1, Math.max(0, -RS.arfv) * 2.2 + Math.max(0, -RS.hvv) * 0.9)
    RS.spl += (Math.min(1, 0.85 * kv + bate * (0.35 + 0.65 * kv) + 0.12) - RS.spl) * Math.min(1, dt * 6); RS.tsp += dt
    if (bate > 0.55 && RS.tsp > 1.3) { RS.tsp = 0; sfx.splash(0.25 + 0.35 * kv) }
    const dx = RUMO_ONDA[0] * 0.2 - gx * 1.8, dz = RUMO_ONDA[1] * 0.2 - gz * 1.8          // deriva: no rumo das ondas e escorregando pela face
    const nx = RS.X + (c * RS.vel + dx) * dt, nz = RS.Z + (sn * RS.vel + dz) * dt
    if (noCasco(nx, nz, 1.3)) { if (noCasco(RS.X, RS.Z, 1.3)) RS.Z += dt * 0.6; RS.vel *= Math.abs(RS.vel) > 0.5 ? -0.25 : 0; if (Math.abs(RS.vel) > 0.3) { RS.bad = true; RS.avis = 'nav'; RS.msg = 'Encostou no costado: afaste o bote.' } }
    else if (Math.hypot(nx + 25, nz + BEAM / 2) > 420) { RS.vel = 0; RS.bad = true; RS.avis = 'nav'; RS.msg = 'Limite da área de navegação do simulador: volte para perto do navio.' }
    else { RS.X = nx; RS.Z = nz; if (RS.avis === 'nav' && Math.abs(RS.vel) > 1) ok('') }
  }
  const s0 = RS.s, d0 = RS.drop
  let solto = false
  if (cmd && RS.pull > 0) {
    if (RS.cinta) erro('O bote está peiado: solte a cinta de peação (na plataforma, junto ao bote) antes de puxar o cabo de acionamento.', 'cinta')
    else if (RS.bordo && RS.motor < 2) erro(RS.motor === 1 ? 'Aguarde o motor pegar antes de puxar a manopla interna.' : 'Passo esquecido: partida do motor. Antes de puxar a manopla interna, aperte o botão de partida no console à sua frente (M); assim, quando o bote encostar na água, é só soltar o gato e afastar-se do navio.', 'motor')
    else { solto = true                                   // o contrapeso sobe e o freio abre
      if (RS.pino) erro('O contrapeso sobe e o freio abre, mas o turco não rebate: o pino amarelo está no lugar. Retire o pino na base do turco.', 'pinoin')
      else if (RS.s < 1) { RS.s = Math.min(1, RS.s + dt / SW_T); RS.ls = false; ok(RS.s < 1 ? 'Freio liberado: o turco rebate para fora, levando o bote para sobre a água.' : 'Turco rebatido: o bote está fora do costado. Puxada forte (F), segurando o punho, para arriar até a água.') }
      else if (RS.pull === 2) { RS.drop = Math.min(DMAX, RS.drop + V_ARRIA * dt); ok(RS.drop >= DMAX ? (RS.bordo ? 'Bote na água: alivie a manopla e desconecte o gato do cabo principal (E).' : 'Bote na água: alivie a puxada (solte o punho) para fechar o freio.') : RS.bordo ? `Arriando: ${alturaAgua().toFixed(1)} m até a água. Mantenha a manopla puxada com força até o bote tocar a água.` : 'Arriando. Acompanhe o bote pela vista de cima e só alivie a puxada quando ele tocar a água.') }
      else ok(RS.drop >= DMAX ? 'Bote na água.' : 'Turco rebatido. Com a puxada leve o bote não desce: puxada forte (F), segurando o punho.') }
  }
  RS.cw += ((solto ? 1 : 0) - RS.cw) * Math.min(1, dt * 7)
  // mao no punho e cortes de camera, para quem manobra atras da popa
  const dentro = RS.bordo && !RS.livre && RS.pull > 0
  const puxa = (RS.near === 'popa' && RS.pull > 0) || dentro, bot = RS.near === 'popa' && RS.v > 0 && RS.pull === 0
  RS.pk += ((puxa ? RS.pull : 0) - RS.pk) * Math.min(1, dt * 8)
  const gk = RS.bordo && RS.motor === 1 && RS.tm < 0.8 ? 3 : RS.bordo && RS.livre ? 5 : puxa ? (dentro ? 2 : 1) : bot ? 4 : 0      // mao: 5 no volante e no cambio, 4 na botoeira, 3 no botao de partida, 2 na manopla interna, 1 no punho externo
  if (gk !== RS.gk) { RS.gk = gk; RS.garra = puxa; setGrip2(gk === 5 ? { p: maoEsq, roll: 0 } : null); setGrip(gk === 0 ? null : { p: gk === 5 ? maoDir : gk === 4 ? botaoRec : gk === 3 ? botao : gk === 2 ? manopla : punho, roll: gk === 2 ? 1 : 0 }) }
  if (dentro) { RS.view = 0 }
  else if (puxa) { RS.tp += dt; RS.ts = 0; RS.view = RS.tp < 1.3 ? 0 : RS.tp < 3.4 ? 1 : RS.s >= 1 && (RS.pull === 2 || RS.drop > 0) ? 3 : 2 }
  // recolhimento pela botoeira (Gilney, 10/12/2026): o corte para o bote continua, mas intercalado com um corte que mostra o dedo
  // do MCB no botao. PROVISORIO: os tempos (1,6 s na botoeira, 4 s no bote ou no turco, repetindo).
  else if (bot) { RS.ts = 0; RS.tb += dt; RS.view = RS.tb % 5.6 < 1.6 ? 4 : RS.drop > 0 ? 3 : 2 }
  else { RS.tp = 0; RS.ts += dt; if (RS.ts > 1.2) { RS.view = 0; RS.tb = 0 } }
  if (RS.v > 0 && RS.pull === 0) {
    if (RS.crank) erro('Retire a manivela do motor antes de acionar a botoeira.', 'crankin')
    else if (RS.drop > 0) { RS.drop = Math.max(0, RS.drop - V_ICA[RS.v] * dt); ok(`Içando em velocidade ${RS.v}: ${alturaAgua().toFixed(1)} m acima da água.`) }
    else if (RS.s > LS) { RS.s = Math.max(LS, RS.s - (dt / (SW_T * 1.6)) * RS.v); if (RS.s <= LS) { RS.ls = true; sfx.clunk() } ok(RS.s > LS ? 'Recolhendo o turco pelo motor elétrico.' : 'Limit switch atuou com o turco a cerca de 15 cm do batente: o motor parou. Termine na manivela, encaixada no motor do guincho.') }
    else if (RS.s > 0) { RS.ls = true; erro('O limit switch já cortou o motor a cerca de 15 cm do batente: termine o recolhimento na manivela, no guincho.', 'ls') }
  }
  RS.girando = RS.near === 'guincho' && RS.crank && RS.pull > 0 && RS.s > 0
  if (RS.girando) { RS.s = Math.max(0, RS.s - (LS / 6) * dt); ok(RS.s > 0 ? `Girando a manivela no sentido horário: faltam ${Math.round((RS.s / LS) * 15)} cm.` : 'Turco no batente. Retire a manivela (E) e guarde no suporte, recoloque o pino amarelo e peie o bote.'); if (RS.s === 0) RS.ls = false }
  if (RS.bordo && RS.livre) { if (RS.orb) RS.view = 5; else if (RS.view === 5) RS.view = 0 } else { RS.orb = false; RS.spl = 0; if (RS.view === 5) RS.view = 0 }
  RS.mov = Math.abs(RS.s - s0) + Math.abs(RS.drop - d0) > 1e-7
}
