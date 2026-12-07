// Equipamentos com simulacao: realce quando o executante chega perto e botao "Foto real" com a foto de bordo.
// Fotos: prints e gravacoes do tour 3D do Laguna Star (Matterport) e fotos de bordo enviados por Gilney em
// 06 e 07/12/2026. Em 07/12/2026 Gilney enviou imagens limpas, sem marcacoes, extraidas do tour; elas substituem as anteriores.
import { B4_X, BOAT_HP, BOAT_ST, BOW, DECK_A, DECK_B } from './nav'
import { RACKS, RZ, wz, RAFTS } from './raft'
import { LADX, lz } from './ladder'
import { TOW } from './tow'

export interface Foto { k: string; leg: string; src: string }
export interface Equip { id: string; nome: string; deck: number; c: [number, number]; r: number; h: number; tag: number; hl: boolean; fotos: Foto[] }
const TOUR = 'Tour 3D do Laguna Star (Matterport), gravado por Gilney em 06/12/2026'
const T7 = 'Tour 3D do Laguna Star (Matterport), imagem extraída por Gilney em 07/12/2026'
const PECAS: Foto = { k: 'balsaPecas', leg: 'Balsas no berço: cinta com o gato de escape, cabo vermelho preso ao navio e, embaixo, a alavanca com o pino trava.', src: T7 }
export const EQUIP: Equip[] = [
  { id: 'a-wheel', nome: 'Volante do freio do guincho de âncora', deck: DECK_B, c: BOW.wheel, r: 0.6, h: 1.6, tag: 1.95, hl: true, fotos: [{ k: 'wheel', leg: 'Volante amarelo do freio, em haste vertical, ao lado do barbotin; à frente, o estrado listrado do operador.', src: T7 }] },
  { id: 'a-lever', nome: 'Manete e bloco hidráulico do guincho de âncora', deck: DECK_B, c: [BOW.lever[0], BOW.lever[1] + 0.3], r: 0.6, h: 1.5, tag: 1.8, hl: true, fotos: [{ k: 'lever', leg: 'Motor e bloco hidráulico do guincho, com a manete (punho amarelo) e o estrado listrado do operador.', src: T7 }] },
  { id: 'a-box', nome: 'Caixa das botoeiras', deck: DECK_B, c: [BOW.box[0], BOW.box[1] - 0.2], r: 0.5, h: 1.9, tag: 2.1, hl: true, fotos: [{ k: 'box', leg: 'Caixa metálica de porta branca, presa na coluna.', src: TOUR }] },
  { id: 'a-stopper', nome: 'Mordente da amarra', deck: DECK_B, c: [BOW.stopX - 0.5, BOW.wz + 0.35], r: 1.0, h: 1.4, tag: 1.75, hl: true, fotos: [{ k: 'stopper', leg: 'Mordente: contrapeso cilíndrico e pega amarela; a amarra passa por baixo e desce pelo escovém.', src: T7 }] },
  { id: 'a-wash', nome: 'Válvula verde de lavagem do escovém', deck: DECK_B, c: BOW.wash, r: 0.4, h: 0.75, tag: 1.05, hl: true, fotos: [{ k: 'wash', leg: 'Válvula verde no convés, junto ao redutor do guincho de âncora.', src: T7 }] },
  { id: 't-winch', nome: 'Guincho do cabo de reboque de emergência', deck: DECK_B, c: [TOW.winch[0], TOW.winch[1] - 0.25], r: 1.15, h: 1.6, tag: 1.95, hl: true, fotos: [{ k: 'towwinch', leg: 'Tambor com o cabo de aço e, acoplados na lateral, o motor pneumático com a manete e a mangueira de ar.', src: T7 }] },
  { id: 't-valve', nome: 'Válvula de ar do guincho de reboque', deck: DECK_B, c: TOW.valve, r: 0.35, h: 0.7, tag: 1.0, hl: true, fotos: [{ k: 'towvalve', leg: 'Válvula de ar no piso, junto à coluna, que alimenta o guincho de reboque de emergência.', src: T7 }] },
  { id: 't-bitt', nome: 'Cabeço e buzina do cabo de reboque', deck: DECK_B, c: TOW.bollard, r: 0.5, h: 1.4, tag: 1.75, hl: false, fotos: [
    { k: 'towbitt', leg: 'O cabo passa pelo cabeço, com o batente encostado nele, e sai pela buzina (SWL 74 t).', src: T7 },
    { k: 'socket', leg: 'Soquete aberto na ponta do cabo. Imagem de referência enviada por Gilney: não é foto de bordo.', src: 'Imagem de referência enviada por Gilney em 07/12/2026' }] },
  ...[false, true].flatMap(sb => RACKS.map((x, k): Equip => ({ id: `raft-${sb ? 'be' : 'bb'}-${k}`, nome: `Balsas salva-vidas de ${sb ? 'boreste' : 'bombordo'} e berço de lançamento`, deck: DECK_B, c: [x, wz(RAFTS[sb ? 6 : 0], RZ)], r: 1.25, h: 2.4, tag: 1.95, hl: true, fotos: [
    ...(k === 0
      ? [{ k: sb ? 'balsaQuinaBE' : 'balsaQuinaBB', leg: `Estação das balsas na quina de ré, ${sb ? 'boreste' : 'bombordo'}: duas balsas no berço, dentro da gaiola.`, src: T7 }]
      : sb ? [{ k: 'balsasBE', leg: 'Estação das balsas de boreste: berço com as duas balsas e, ao lado, a escada quebra-peito sob a lona.', src: T7 }, { k: 'balsasBE2', leg: 'Estação das balsas de boreste, vista do ponto de reunião.', src: T7 }]
        : [{ k: 'balsasBB', leg: 'Estação das balsas de bombordo: berço com as duas balsas e, ao lado, a escada quebra-peito sob a lona.', src: T7 }]),
    PECAS] }))),
  ...[false, true].map((sb): Equip => ({ id: `lad-${sb ? 'be' : 'bb'}`, nome: `Escada quebra-peito de ${sb ? 'boreste' : 'bombordo'}`, deck: DECK_B, c: [LADX, lz(sb, -0.8)], r: 0.8, h: 1.2, tag: 1.55, hl: true, fotos: [
    { k: sb ? 'balsasBE' : 'balsasBB', leg: `A escada quebra-peito de ${sb ? 'boreste' : 'bombordo'} fica dobrada debaixo da lona laranja, ao lado do berço das balsas.`, src: T7 },
    ...(sb ? [{ k: 'balsasBE2', leg: 'A lona da escada e o berço das balsas, vistos do ponto de reunião.', src: T7 }] : []),
    { k: 'ladref', leg: 'Escada de embarque (quebra-peito): cabos de sisal, degraus de madeira e travessões. Imagem de catálogo, de referência: não é foto de bordo.', src: 'Imagem de referência enviada por Gilney em 07/12/2026' }] })),
  { id: 'boat', nome: 'Baleeira nº 2 · guincho e turco', deck: 0, c: [BOAT_HP[0], BOAT_HP[1] + 1.7], r: 0.95, h: 1.5, tag: 1.8, hl: true, fotos: [{ k: 'bal2', leg: 'Baleeira nº 2 no turco (Schat-Harding, 90 pessoas), com a escada e a plataforma de embarque.', src: T7 }] },
  // sem simulacao propria ainda: so a foto
  { id: 'boat4', nome: 'Baleeira nº 4', deck: 0, c: [B4_X - 3.3, BOAT_HP[1] + 1.7], r: 0.95, h: 1.5, tag: 1.8, hl: false, fotos: [{ k: 'bal4', leg: 'Baleeira nº 4 no turco, com a escada, a plataforma de embarque e a caixa de coletes.', src: T7 }] },
  { id: 'resgate', nome: 'Bote de resgate', deck: DECK_A, c: [BOAT_ST.stairX0 + 0.6, BOAT_ST.z0 - 0.6], r: 0.9, h: 1.5, tag: 1.8, hl: false, fotos: [{ k: 'resgate', leg: 'Bote de resgate no turco, com a plataforma amarela de acesso.', src: T7 }] },
]
/** Estado para a interface: equipamento com foto mais perto do executante (ate 2,5 m) e os botoes na tela. */
export const EQ = { near: '' as string, els: {} as Record<string, HTMLElement | null> }
