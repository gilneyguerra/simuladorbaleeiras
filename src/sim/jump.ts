import { ARMARIOS, BOAT_HP, BRF, DECK_B, HL, MON, PLATS, PLAT_H, blocked, floorAt } from './nav'
import { RACKS, rackHP } from './raft'
import { TARGETS } from './anchor'
import { PLT, TOW } from './tow'
import { EQUIP } from './equip'
import { CAIXAS } from './heli'
import { EST } from './muster'
import { BOAT_ST, DECK_A, RSC } from './nav'
import { EB, ZONA_XZ, W as WB } from './baleeiras'

// Lista "Equipamentos" do menu (Gilney, 09/12/2026): todos os equipamentos com interacao. Ao escolher um, o executante
// pula para junto dele, de frente para o equipamento, ja no modo livre, pronto para comecar a interacao.
// O ponto de parada e procurado em volta do equipamento: o lugar mais proximo que tenha piso e nao esteja obstruido.
export interface Salto { grupo: string; nome: string; deck: number; c: [number, number]; d?: number; em?: [number, number] }
const eq = (id: string) => EQUIP.find(e => e.id === id)!
const doEquip = (grupo: string, id: string, nome?: string): Salto => { const e = eq(id); return { grupo, nome: nome ?? e.nome, deck: e.deck, c: e.c, d: e.r + 0.45 } }
export const SALTOS: Salto[] = [
  ...EB.flatMap((q): Salto[] => (['caixa', 'bomba', 'vante', 'trapA', 'punho', 'botoeira', 'pinF', 'pinA'] as const).map(z => { const [x, zz] = ZONA_XZ(z), w = WB(q, [x, 0, zz])
    return { grupo: `Baleeira nº ${q.n}`, nome: { caixa: 'Caixa de coletes salva-vidas (antes de tudo)', pinF: 'Pino do turco de vante (só em manutenção)', vante: 'Trapa de vante e manivela do guincho', bomba: 'Bomba manual', trapA: 'Trapa de ré', pinA: 'Pino do turco de ré (só em manutenção)', punho: 'Cabo de acionamento externo', botoeira: 'Botoeira de içamento' }[z], deck: 0, c: [w[0], w[2]] as [number, number], em: [w[0], w[2]] as [number, number] } })),
  // balsas: o ponto de manobra de cada berco (rackHP), de frente para o costado
  ...[false, true].flatMap(sb => RACKS.map((x, k): Salto => { const em = rackHP(x, sb); return { grupo: 'Balsas salva-vidas', nome: `Berço das balsas · ${sb ? 'boreste' : 'bombordo'} · ${['quina de ré', 'meio', 'vante'][k]}`, deck: DECK_B, c: [x, em[1] + (sb ? -2 : 2)], em } })),
  doEquip('Escada quebra-peito', 'lad-bb'), doEquip('Escada quebra-peito', 'lad-be'),
  // guincho de ancora: cada elemento de manobra (mesmos pontos de anchor.ts); vale o que estiver mais perto do executante
  ...(['box', 'wheel', 'lever', 'stopper', 'pin', 'cable', 'wash', 'area'] as const).map((id): Salto => { const t = TARGETS.find(q => q.id === id)!; return { grupo: 'Guincho de âncora', nome: t.nome, deck: DECK_B, c: t.p, d: id === 'area' ? 0 : 0.55 } }),
  { grupo: 'Cabo de reboque de emergência', nome: 'Válvula de ar comprimido (no piso)', deck: DECK_B, c: TOW.valve, d: 0.6 },
  { grupo: 'Cabo de reboque de emergência', nome: 'Guincho do cabo de reboque · manete', deck: DECK_B, c: [TOW.pivot[0], TOW.pivot[2]], em: TOW.stand },
  { grupo: 'Cabo de reboque de emergência', nome: 'Cabo mensageiro e retinida', deck: DECK_B, c: PLT.tie, d: 0.6 },
  { grupo: 'Cabo de reboque de emergência', nome: 'Lança-retinida pneumático (projétil PL T 150)', deck: DECK_B, c: TOW.lead, em: PLT.stand },
  ...ARMARIOS.map((c, i): Salto => ({ grupo: 'Helideck', nome: `Armário das palamentas de combate a incêndio · ${i ? 'boreste' : 'bombordo'}`, deck: BRF, c, em: [c[0] - 1.5, c[1]] })),
  ...PLATS.map((q, i): Salto => ({ grupo: 'Helideck', nome: `Manopla do canhão de ${['proa', 'BE', 'BB'][i]} (no estrado)`, deck: HL + PLAT_H, c: MON[i], em: q.c })),
  ...CAIXAS.map((c, i): Salto => ({ grupo: 'Helideck', nome: `Caixa de botoeiras dos canhões · patamar de ${['boreste', 'bombordo', 'proa'][i]}`, deck: HL, c, d: 1.15 })),
  { grupo: 'Bote de resgate', nome: 'Caixa de coletes de trabalho', deck: DECK_A, c: RSC.caixa, em: [RSC.caixa[0], RSC.caixa[1] + 1.0] },
  { grupo: 'Bote de resgate', nome: 'Pino de trava do turco', deck: DECK_A, c: [RSC.px, RSC.pz], em: [RSC.px - 0.9, RSC.pz - 0.7] },
  { grupo: 'Bote de resgate', nome: 'Cabo de acionamento e botoeira (atrás da popa)', deck: DECK_A, c: [RSC.man[0] + 2, RSC.man[1]], em: [RSC.man[0] - 0.7, RSC.man[1]] },
  { grupo: 'Bote de resgate', nome: 'Plataforma: cinta de peação e embarque', deck: DECK_A + BOAT_ST.h, c: [RSC.bx, RSC.bz], em: [(BOAT_ST.stairX1 + BOAT_ST.platX1) / 2, (BOAT_ST.z0 + BOAT_ST.zPlat) / 2] },
  { grupo: 'Bote de resgate', nome: 'Guincho · motor e manivela', deck: DECK_A, c: RSC.winch, em: [RSC.winch[0] - 0.2, RSC.winch[1] - 1.0] },
  ...EST.flatMap((E): Salto[] => [
    { grupo: 'Ponto de encontro (alarmes)', nome: `Caixa de coletes salva-vidas · ${E.curto}`, deck: E.y, c: E.caixa, em: [E.caixa[0] + E.caixaN[0] * 1.3, E.caixa[1] + E.caixaN[1] * 1.3] },
    { grupo: 'Ponto de encontro (alarmes)', nome: `Escaninho dos cartões T · ${E.curto}`, deck: E.y, c: E.esc, em: [E.esc[0] + E.escN[0] * 1.0, E.esc[1] + E.escN[1] * 1.0] }]),
]
/** Onde parar e para onde olhar: [x, y, z, yaw]. */
export function destino(s: Salto): [number, number, number, number] {
  const [cx, cz] = s.c
  let p: [number, number] | null = s.em ?? null
  if (!p) {
    const d0 = s.d ?? 1
    busca: for (const d of [d0, d0 + 0.3, d0 - 0.3, d0 + 0.6, d0 + 0.9, 0.5, d0 + 1.3]) { if (d < 0) continue
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, h = floorAt(x, z, s.deck)
        if (h !== null && Math.abs(h - s.deck) < 0.3 && !blocked(x, z, h, x + 99, z)) { p = [x, z]; break busca }
        if (d === 0) break } }
  }
  p ??= [cx, cz]
  const yaw = Math.hypot(cx - p[0], cz - p[1]) > 0.05 ? Math.atan2(cz - p[1], cx - p[0]) : 0
  return [p[0], s.deck, p[1], yaw]
}
export const J = { req: null as [number, number, number, number] | null }
