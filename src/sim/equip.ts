// Equipamentos com simulacao: realce quando o executante chega perto e botao "Foto real" com a foto de bordo.
// Fotos: prints e gravacoes do tour 3D do Laguna Star (Matterport) e fotos de bordo enviados por Gilney em
// 06 e 07/12/2026. Em 07/12/2026 Gilney enviou imagens limpas, sem marcacoes, extraidas do tour; elas substituem as anteriores.
import { B4_X, BOAT_HP, BOAT_ST, BOW, DECK_A, DECK_B, mz, NAV, BRF, UP, BEAM, HACC, HL, PAT, ARMARIOS, PLATS, PROA } from './nav'
import { RACKS, RZ, wz, RAFTS } from './raft'
import { LADX, lz } from './ladder'
import { PLT, TOW } from './tow'
import { EST, ativas } from './muster'
import { RSC } from './nav'
import { DAVIT, W80 } from './dims'
import { ARM, EB, PUNHO, W as WB } from './baleeiras'
const TXB = DAVIT.towerX
import { RS } from './rescue'

export interface Foto { k: string; leg: string; src: string }
export interface Equip { id: string; nome: string; deck: number; c: [number, number]; r: number; h: number; tag: number; hl: boolean; fotos: Foto[]; on?: () => boolean }
const T7 = 'Tour 3D do Laguna Star (Matterport), imagem extraída por Gilney em 07/12/2026'
const PECAS: Foto = { k: 'balsaPecas', leg: 'Balsas no berço: cinta com o gato de escape, cabo vermelho preso ao navio e, embaixo, a alavanca com o pino trava.', src: T7 }
const RAMPA: Foto = { k: 'balsaRampa', leg: 'Rampa do berço, do lado do mar: depois de empurrar a alavanca, ela desce da vertical para a horizontal (seta azul) e a balsa rola por ela até a água.', src: 'Foto de bordo enviada por Gilney em 06/12/2026, com a seta dele' }
export const EQUIP: Equip[] = [
  { id: 'a-wheel', nome: 'Volante do freio do guincho de âncora', deck: DECK_B, c: BOW.wheel, r: 0.6, h: 1.6, tag: 1.95, hl: true, fotos: [{ k: 'wheel', leg: 'Volante amarelo do freio, em haste vertical, ao lado do barbotin; à frente, o estrado listrado do operador.', src: T7 }] },
  { id: 'a-lever', nome: 'Manete e bloco hidráulico do guincho de âncora', deck: DECK_B, c: [BOW.lever[0], BOW.lever[1] + 0.3], r: 0.6, h: 1.5, tag: 1.8, hl: true, fotos: [{ k: 'lever', leg: 'Motor e bloco hidráulico do guincho, com a manete (punho amarelo) e o estrado listrado do operador.', src: T7 }] },
  { id: 'a-box', nome: 'Caixa das botoeiras', deck: DECK_B, c: [BOW.box[0], BOW.box[1] - 0.2], r: 0.5, h: 1.9, tag: 2.1, hl: true, fotos: [{ k: 'box', leg: 'Caixa metálica de porta branca das botoeiras, presa na coluna, junto ao guincho de âncora.', src: T7 }] },
  { id: 'a-stopper', nome: 'Mordente da amarra', deck: DECK_B, c: [BOW.stopX + 0.1, BOW.wz + 0.05], r: 1.25, h: 1.4, tag: 1.9, hl: true, fotos: [{ k: 'stopper', leg: 'Mordente: contrapeso cilíndrico e pega amarela; a amarra passa por baixo e desce pelo escovém.', src: T7 }] },
  { id: 'a-cable', nome: 'Cabo stopper da amarra', deck: DECK_B, c: [BOW.stopX + 1.2, BOW.wz + 0.35], r: 0.6, h: 1.2, tag: 1.5, hl: true, fotos: [{ k: 'cabostopper', leg: 'Cabo stopper: cabo de aço passado por um elo da amarra, a vante do mordente, e preso à base do mordente com manilha.', src: T7 }] },
  { id: 'a-wash', nome: 'Válvula verde de lavagem do escovém', deck: DECK_B, c: BOW.wash, r: 0.4, h: 0.75, tag: 1.05, hl: true, fotos: [{ k: 'wash', leg: 'Válvula verde no convés, junto ao redutor do guincho de âncora.', src: T7 }] },
  { id: 't-winch', nome: 'Guincho do cabo de reboque de emergência', deck: DECK_B, c: [TOW.winch[0], TOW.winch[1] - 0.25], r: 1.15, h: 1.6, tag: 1.95, hl: true, fotos: [{ k: 'towwinch', leg: 'Tambor com o cabo de aço e, acoplados na lateral, o motor pneumático com a manete e a mangueira de ar.', src: T7 }] },
  { id: 't-valve', nome: 'Válvula de ar do guincho de reboque', deck: DECK_B, c: TOW.valve, r: 0.35, h: 0.7, tag: 1.0, hl: true, fotos: [{ k: 'towvalve', leg: 'Válvula de ar no piso, junto à coluna, que alimenta o guincho de reboque de emergência.', src: T7 }] },
  // conveses de cima
  { id: 'u-cat', nome: 'Passarela do Deck E para o Pipe Deck', deck: 6.6, c: [-21.5, -6.8], r: 0.9, h: 1.1, tag: 1.6, hl: false, fotos: [{ k: 'upCat', leg: 'Passarela entre o Pipe Deck e o casario, vista do Pipe Deck; ao fundo, a face de ré do casario e as escadas dos dois bordos.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }, { k: 'upRe', leg: 'Face de ré do casario, com as escadas, vista do Pipe Deck.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }] },
  { id: 'u-lift', nome: 'Casa de máquinas do elevador', deck: NAV, c: [UP.lift[0] - 0.4, -BEAM / 2 + 0.8], r: 0.8, h: 2, tag: 2.2, hl: false, fotos: [{ k: 'upLift', leg: 'Casa de máquinas do elevador, com a escada de marinheiro.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }, { k: 'upH2s', leg: 'Armário verde de H2S e radomes.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }] },
  { id: 'u-pass', nome: 'Passadiço (NAV DECK)', deck: NAV, c: [UP.house[1] + 0.9, -BEAM / 2], r: 1.2, h: 2, tag: 2.2, hl: false, fotos: [{ k: 'upPass2', leg: 'Frente do passadiço.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }, { k: 'upPass', leg: 'Asa do passadiço, com hidrante de incêndio e radomes.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }] },
  { id: 'u-brf', nome: 'Sala de briefing do helideck (embarque e desembarque)', deck: BRF, c: [UP.room[0] - 0.5, -BEAM / 2], r: 1, h: 2, tag: 2.3, hl: false, fotos: [{ k: 'upBrf', leg: 'Placa da sala de embarque e desembarque e a escada de acesso.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }] },
  { id: 'u-heli', nome: 'Helideck', deck: BRF, c: [UP.house[1] - 1.2, -BEAM / 2], r: 1.2, h: 1.5, tag: 2.2, hl: false, fotos: [{ k: 'upHeli', leg: 'Helideck com a rede de proteção, as escadas dos dois bordos e os canhões.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }, { k: 'upHeli2', leg: 'Helideck visto do outro bordo.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }] },
  { id: 'u-foam', nome: 'Caixa de botoeiras dos canhões do helideck', deck: HL, c: HACC(-1).at(...PAT.box), r: 0.4, h: 1.7, tag: 1.95, hl: true, fotos: [{ k: 'upCaixa', leg: 'Caixa de partida dos canhões (boreste): um botão ABRE e um FECHA por canhão.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }, { k: 'upEspuma', leg: 'Canhão, tanque e cabine de hidrante de espuma nº 14.', src: 'Imagem do tour enviada por Gilney em 08/12/2026' }] },
  // realce azul em todo equipamento com interacao (Gilney, 09/12/2026): a caixa de partida de bombordo e os armarios das
  // palamentas tambem acendem. Regra: equipamento novo com interacao entra aqui com hl: true.
  { id: 'u-foam-bb', nome: 'Caixa de botoeiras dos canhões do helideck (bombordo)', deck: HL, c: HACC(1).at(...PAT.box), r: 0.4, h: 1.7, tag: 1.95, hl: true, fotos: [] },
  { id: 'u-foam-proa', nome: 'Caixa de botoeiras dos canhões do helideck (proa)', deck: HL, c: PROA.at(...PROA.box), r: 0.4, h: 1.7, tag: 1.95, hl: true, fotos: [] },
  ...PLATS.map((q, i): Equip => ({ id: `u-mon-${i}`, nome: `Manopla do canhão de ${['proa', 'boreste', 'bombordo'][i]}`, deck: HL, c: q.c, r: 0.7, h: 1.4, tag: 1.7, hl: true, fotos: [] })),
  ...ARMARIOS.map((c, i): Equip => ({ id: `u-arm-${i ? 'be' : 'bb'}`, nome: `Armário das palamentas de combate a incêndio (${i ? 'boreste' : 'bombordo'})`, deck: BRF, c, r: 0.95, h: 2.05, tag: 2.3, hl: true, fotos: [] })),
  // bote de resgate (Gilney, 10/12/2026): pino do turco, punho do cabo de acionamento com a botoeira, e o guincho (manivela)
  { id: 'rs-pino', nome: 'Pino de trava do turco do bote de resgate', deck: DECK_A, c: [RSC.px, RSC.pz], r: 0.6, h: 1.0, tag: 1.3, hl: true, fotos: [] },
  { id: 'rs-man', nome: 'Cabo de acionamento e botoeira do bote de resgate (atrás da popa)', deck: DECK_A, c: RSC.man, r: 0.75, h: 1.2, tag: 1.5, hl: true, fotos: [] },
  { id: 'rs-plat', nome: 'Plataforma do bote de resgate: cinta de peação e embarque', deck: DECK_A + BOAT_ST.h, c: [(BOAT_ST.stairX1 + BOAT_ST.platX1) / 2, BOAT_ST.zPlat - 0.1], r: 0.6, h: 1.1, tag: 1.4, hl: true, fotos: [] },
  { id: 'rs-caixa', nome: 'Caixa de coletes de trabalho (bote de resgate)', deck: DECK_A, c: RSC.caixa, r: 0.95, h: 1.0, tag: 1.4, hl: true, fotos: [] },
  { id: 'rs-motor', nome: 'Console do bote de resgate: botão de partida do motor', deck: RSC.ky + 0.62, c: [RSC.bx - 1.07, RSC.bz - 0.12], r: 0.3, h: 1.15, tag: 1.5, hl: true, fotos: [], on: () => RS.bordo && !RS.livre && RS.s === 0 && RS.drop === 0 },
  { id: 'rs-guincho', nome: 'Guincho do bote de resgate', deck: DECK_A, c: RSC.winch, r: 1.0, h: 1.7, tag: 1.9, hl: true, fotos: [] },
  // ponto de encontro (Gilney, 10/12/2026): caixas de coletes, escaninhos dos cartoes T e coordenadores (estes, so com alarme soando)
  ...EST.flatMap((E, e): Equip[] => [
    { id: `pe-cx-${e}`, nome: `Caixa de coletes salva-vidas (${E.curto})`, deck: E.y, c: E.caixa, r: 1.1, h: 1.0, tag: 1.4, hl: true, fotos: [] },
    { id: `pe-esc-${e}`, nome: `Escaninho dos cartões T (${E.curto})`, deck: E.y, c: [E.esc[0] + E.escN[0] * 0.15, E.esc[1] + E.escN[1] * 0.15], r: 0.8, h: 2.3, tag: 2.4, hl: true, fotos: [] },
    { id: `pe-osc-${e}`, nome: `Coordenador do ponto de encontro (${E.curto})`, deck: E.y, c: E.osc, r: 0.45, h: 1.9, tag: 2.1, hl: true, fotos: [], on: () => ativas().includes(e) },
  ]),
  { id: 't-plt', nome: 'Lança-retinida pneumático (projétil PL T 150)', deck: DECK_B, c: PLT.stand, r: 0.85, h: 0.9, tag: 1.35, hl: true, fotos: [
    { k: 'plt', leg: 'Lança-retinida: unidade de lançamento (ampola azul, válvula preta, corpo vermelho, punho superior com o gatilho atrás e o botão preto na ponta da frente), tubo de lançamento, dois projéteis de ponta de borracha e o estojo.', src: 'Imagem de referência enviada por Gilney em 08/12/2026' }] },
  { id: 't-bitt', nome: 'Cabeço e buzina do cabo de reboque', deck: DECK_B, c: TOW.bollard, r: 0.5, h: 1.4, tag: 1.75, hl: false, fotos: [
    { k: 'towbitt', leg: 'O cabo passa pelo cabeço, com o batente encostado nele, e sai pela buzina (SWL 74 t).', src: T7 },
    { k: 'socket', leg: 'Soquete aberto na ponta do cabo. Imagem de referência enviada por Gilney: não é foto de bordo.', src: 'Imagem de referência enviada por Gilney em 07/12/2026' }] },
  ...[false, true].flatMap(sb => RACKS.map((x, k): Equip => ({ id: `raft-${sb ? 'be' : 'bb'}-${k}`, nome: `Balsas salva-vidas de ${sb ? 'boreste' : 'bombordo'} e berço de lançamento`, deck: DECK_B, c: [x, wz(RAFTS[sb ? 6 : 0], RZ)], r: 1.25, h: 2.4, tag: 1.95, hl: true, fotos: [
    ...(k === 0
      ? [{ k: sb ? 'balsaQuinaBE' : 'balsaQuinaBB', leg: `Estação das balsas na quina de ré, ${sb ? 'boreste' : 'bombordo'}: duas balsas no berço, dentro da gaiola.`, src: T7 }]
      : sb ? [{ k: 'balsasBE', leg: 'Estação das balsas de boreste: berço com as duas balsas e, ao lado, a escada quebra-peito sob a lona.', src: T7 }, { k: 'balsasBE2', leg: 'Estação das balsas de boreste, vista do ponto de reunião.', src: T7 }]
        : [{ k: 'balsasBB', leg: 'Estação das balsas de bombordo: berço com as duas balsas e, ao lado, a escada quebra-peito sob a lona.', src: T7 }]),
    PECAS, RAMPA] }))),
  ...[false, true].map((sb): Equip => ({ id: `lad-${sb ? 'be' : 'bb'}`, nome: `Escada quebra-peito de ${sb ? 'boreste' : 'bombordo'}`, deck: DECK_B, c: [LADX, lz(sb, -0.8)], r: 0.8, h: 1.2, tag: 1.55, hl: true, fotos: [
    { k: sb ? 'balsasBE' : 'balsasBB', leg: `A escada quebra-peito de ${sb ? 'boreste' : 'bombordo'} fica dobrada debaixo da lona laranja, ao lado do berço das balsas.`, src: T7 },
    ...(sb ? [{ k: 'balsasBE2', leg: 'A lona da escada e o berço das balsas, vistos do ponto de reunião.', src: T7 }] : []),
    { k: 'ladref', leg: 'Escada de embarque (quebra-peito): cabos de sisal, degraus de madeira e travessões. Imagem de catálogo, de referência: não é foto de bordo.', src: 'Imagem de referência enviada por Gilney em 07/12/2026' }] })),
  // holding points das quatro baleeiras (sim/baleeiras.ts): pinos, trapas, bomba, cabo de acionamento externo, botoeira e manivela
  ...EB.flatMap((q): Equip[] => { const e = (id: string, nome: string, p: [number, number, number], r: number, h: number): Equip => { const w = WB(q, p); return { id: `b${q.n}-${id}`, nome: `Baleeira nº ${q.n}: ${nome}`, deck: 0, c: [w[0], w[2]], r, h, tag: h + 0.3, hl: true, fotos: [] } }
    return [e('pinF', 'pino de segurança do turco de vante', [TXB + 0.2, 0, -2.74], 0.4, 2.0), e('pinA', 'pino de segurança do turco de ré', [-(TXB + 0.2), 0, -2.74], 0.4, 2.0),
      e('trapF', 'trapa lateral de vante (triângulo amarelo)', [TXB - 1.3, 0, -2.87], 0.35, 2.2), e('trapA', 'trapa lateral de ré (triângulo amarelo)', [-(TXB - 1.3), 0, -2.87], 0.35, 2.2),
      e('bomba', 'bomba manual do sistema hidráulico', [W80.x + 0.5, 0, W80.z + 0.3], 0.4, 1.5), e('maniv', 'manivela e adaptador amarelo do motor do guincho', [W80.x - 0.2, 0, W80.z - 0.5], 0.6, 1.3),
      e('contrap', 'braço do freio com contrapeso (visto da proa)', [W80.x + 0.6, 0, W80.z + 0.75], 0.5, 1.2),
      e('punho', 'cabo de acionamento externo (triângulo vermelho)', [PUNHO[0], 0, PUNHO[2] - 0.1], 0.35, 1.3), e('bot', 'armário da botoeira de içamento', [ARM[0], 0, ARM[2] + 0.2], 0.45, 1.6),
      e('colete', 'caixa de coletes salva-vidas', [0.75, 0, -4.42], 0.75, 1.0), e('escot', 'escotilha lateral de acesso, interior e posto do timoneiro', [0.35, 0, -3.0], 0.5, 4.6),
      e('patF', 'patamar amarelo da trapa de vante', [TXB - 1.3, 0, -3.9], 0.3, 0.5), e('patA', 'patamar amarelo da trapa de ré', [-2.7, 0, -3.3], 0.3, 0.5)] }),
  // sem simulacao propria ainda: so a foto
  { id: 'boat4', nome: 'Baleeira nº 4', deck: 0, c: [B4_X - 3.3, BOAT_HP[1] + 1.7], r: 0.95, h: 1.5, tag: 1.8, hl: false, fotos: [{ k: 'bal4', leg: 'Baleeira nº 4 no turco, com a escada, a plataforma de embarque e a caixa de coletes.', src: T7 }] },
  { id: 'boat1', nome: 'Baleeira nº 1', deck: 0, c: [-3.3, mz(BOAT_HP[1] + 1.7)], r: 0.95, h: 1.5, tag: 1.8, hl: false, fotos: [{ k: 'bal1', leg: 'Baleeira nº 1 no turco, a boreste, com a escada e a plataforma de embarque e o guincho.', src: T7 }] },
  { id: 'boat3', nome: 'Baleeira nº 3', deck: 0, c: [B4_X - 3.3, mz(BOAT_HP[1] + 1.7)], r: 0.95, h: 1.5, tag: 1.8, hl: false, fotos: [{ k: 'bal3', leg: 'Baleeira nº 3 no turco, a boreste, com a escada, a plataforma de embarque e as caixas de coletes.', src: T7 }] },
  { id: 'resgate', nome: 'Bote de resgate', deck: DECK_A, c: [BOAT_ST.stairX0 + 0.6, BOAT_ST.z0 - 0.4], r: 0.6, h: 1.5, tag: 1.8, hl: false, fotos: [{ k: 'resgate', leg: 'Bote de resgate no turco, com a plataforma amarela de acesso.', src: T7 }] },
]
/** Estado para a interface: equipamento com foto mais perto do executante (ate 2,5 m) e os botoes na tela. */
export const EQ = { near: '' as string, els: {} as Record<string, HTMLElement | null> }
