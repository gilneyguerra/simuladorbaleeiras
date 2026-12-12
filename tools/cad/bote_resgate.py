"""Bote de resgate Stinger Jet 6,35 m, turco SA3,5 e guincho W 50 RS (Umoe Schat-Harding).

Fontes (Final Drawings.PDF):
- NB5719 (p. 48, 1:20, bombordo): bote 6 350 x 2 300 x 2 550, gato a 2 060 da quilha e a 3 745 da proa; quilha a 960 do
  conves sobre os bercos; cabeca do turco a 4 175 do conves; tirantes/molas (3) e guias do bote (2, 4) a 1 020 de cada lado
  do turco; guincho W50RS a 4 405 a vante do turco, com o eixo do tambor ATRAVESSADO e o cabo de queda (9) correndo pelo
  conves ate as polias da fundacao do turco.
- 64659 (p. 50, 1:10): turco SA3,5: braco (01) dobrado, fundacao com casa de polias (02), molas (03), guias (04, 05),
  polias (06), suportes do cabo remoto (23, 24), pino de trava (29, 30) "Locking bolt in stored position".
- NB5715 (p. 51, 1:10): W50RS ~1 618 x ~780 x ~1 187; bloco do freio 558; tambor 560 com eixo a 310 da base; motor 7BA 160
  em cima, adaptador (6) e manivela (9) na ponta oposta ao bloco; braco do freio com contrapeso (11); controle remoto (12).
- NB5194 (p. 39) e manual do bote p. 378-391: console, assentos jockey, arco de re com bolsa de autoadricamento.
O braco do turco segue a geometria ja usada no simulador (src/sim/nav.ts, RSC), ajustada por Gilney com fotos e video.
Referenciais: (x a vante, y para cima, z para fora/bombordo) do simulador; CAD (x, -z, y), mm.
"""
import math
import build123d as bd
from cad import model
from cad.build123d import memo

from comum import (P, chapa_yz, chapa_xz, chapa_xy, barra, caixa, polia, pinta, tubo_caixao,
                   BRANCO, BRANCO2, GALV, INOX, ESCURO, CABO, AMARELO, VERMELHO, VERDE, BORRACHA, LARANJA)

# ---------------- Bote Stinger ----------------
LOA, BOA, HGT, HOOK_Y, HOOK_X, DECK_Y, SHEER = 6350.0, 2300.0, 2550.0, 2060.0, -570.0, 620.0, 950.0
HALF, HW = LOA / 2, BOA / 2 - 130
OR, ORESC = "#ef4a17", "#e2521c"


def sm(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def fw(u):
    return max(0.03, 1 - ((u - 0.05) / 0.95) ** 2.3) if u > 0.05 else 0.96 + 0.04 * sm((u + 1) / 0.5)


def keel(u):
    return 800 * ((u - 0.45) / 0.55) ** 2.2 if u > 0.45 else 0.0


def sheer(u):
    return SHEER + 420 * sm((u - 0.1) / 0.9)


SEC = [(0.0, 0.0), (0.08, 0.2), (0.26, 0.6), (0.3, 0.7), (0.32, 0.86), (0.55, 0.98), (1.0, 1.0)]


def secao_bote(u, dentro=0.0):
    x, k, s, f = u * HALF, keel(u), sheer(u), fw(u)
    meio = [(max(3.0, w * HW * f - dentro), k + h * (s - k) + (dentro if h < 0.1 else 0)) for h, w in SEC]
    return [P(x, -z, y) for z, y in reversed(meio)] + [P(x, z, y) for z, y in meio[1:]]


@memo
def casco_bote():
    us = [-1 + i / 30 for i in range(0, 61)]
    us[0], us[-1] = -0.9999, 0.995
    fora = bd.Solid.make_loft([bd.Wire.make_polygon(secao_bote(u), close=True) for u in us], ruled=False)
    dentro = bd.Solid.make_loft([bd.Wire.make_polygon(secao_bote(u, 40), close=True) for u in us[1:-3]], ruled=False)
    return fora - dentro.translate((0, 0, 60))


def bote_pecas():
    pecas = [pinta(casco_bote(), "casco_FRP", OR)]
    # conves autoesgotante e cobertura de proa
    pts = [(u * HALF, HW * fw(u) - 40) for u in [-0.98 + i * 0.05 for i in range(31)] if u <= 0.55]
    pecas.append(pinta(chapa_xy(pts + [(x, -z) for x, z in reversed(pts)], 30, DECK_Y - 30), "conves", ORESC))
    for u0 in (0.42,):
        bow = [(u * HALF, HW * fw(u) - 5) for u in [u0 + i * (0.99 - u0) / 14 for i in range(15)]]
        pecas.append(pinta(chapa_xy(bow + [(x, -z) for x, z in reversed(bow)], 30, sheer(0.6) + 20), "cobertura_de_proa", OR))
    pecas.append(pinta(caixa(40, 520, 1500, (0.42 * HALF, DECK_Y + 260, 0)), "antepara_de_proa", OR))
    # defensa de espuma com capa de PVC em toda a volta (sweep de um circulo)
    caminho = []
    for i in range(0, 41):
        u = -1 + i / 20
        if u > 0.985:
            u = 0.985
        caminho.append(bd.Vector(*P(u * HALF + (60 if u > 0.95 else 0), HW * fw(u) + 100, sheer(u) - 100)))
    volta = caminho + [bd.Vector(v.X, -v.Y, v.Z) for v in reversed(caminho)]
    trilho = bd.Wire.make_polygon(volta, close=True)
    perfil = bd.Plane(origin=volta[0], z_dir=(volta[1] - volta[0])) * bd.Circle(170)
    pecas.append(pinta(bd.sweep(perfil, path=trilho, transition=bd.Transition.ROUND), "defensa_de_espuma", "#17191b"))
    # cabo de mao e refletores na defensa
    for s, lado in ((1, "BB"), (-1, "BE")):
        for i, x in enumerate([-2600 + k * 550 for k in range(8)]):
            u = x / HALF
            pecas.append(pinta(bd.Pos(*P(x, s * (HW * fw(u) + 280), sheer(u) + 40)) * bd.Box(50, 40, 40), f"olhal_cabo_de_mao_{lado}_{i + 1}", "#22262a"))
        for i, x in enumerate((-2200, -1200, -200, 800)):
            u = x / HALF
            pecas.append(pinta(bd.Pos(*P(x, s * (HW * fw(u) + 272), sheer(u) - 100)) * bd.Box(200, 10, 60), f"refletor_{lado}_{i + 1}", "#f4f6f7"))
    # console de governo (manual p. 378, 381) - mesma posicao usada pelo simulador (volante, cambio, partida)
    cx = -950
    pecas += [pinta(caixa(600, 950, 780, (cx, DECK_Y + 475, 0)), "console", OR),
              pinta(caixa(500, 60, 820, (cx - 20, DECK_Y + 980, 0)), "painel_do_console", "#22262a"),
              pinta(bd.Pos(*P(cx + 220, 0, DECK_Y + 1200)) * bd.Rot(0, -20, 0) * bd.Box(20, 740, 420), "para_brisa", "#9fc4d6"),
              pinta(caixa(220, 20, 300, (cx - 100, DECK_Y + 1020, -200)), "painel_de_instrumentos", "#3a4047"),
              pinta(bd.Pos(*P(cx + 20, 100, DECK_Y + 1040)) * bd.Cylinder(50, 50), "agulha", "#e9e9e2"),
              pinta(caixa(140, 60, 180, (cx + 50, DECK_Y + 1040, 280)), "radio_VHF", "#22262a"),
              pinta(caixa(50, 160, 50, (cx - 310, DECK_Y + 550, -300)), "liberador_do_gato", VERMELHO),
              pinta(bd.Pos(*P(cx + 100, -320, DECK_Y + 1120)) * bd.Rot(0, 90, 0) * bd.Cylinder(60, 100), "holofote", "#22262a")]
    for z in (-336, 336):
        pecas.append(pinta(barra(P(cx + 320, z, DECK_Y + 350), P(cx + 320, z, DECK_Y + 850), 14), f"corrimao_console_{z}", INOX))
    for i, z in enumerate((-280, 280)):
        g = cx - 850
        pecas += [pinta(caixa(420, 520, 400, (g, DECK_Y + 260, z)), f"assento_jockey_{i + 1}", OR),
                  pinta(caixa(420, 70, 400, (g, DECK_Y + 550, z)), f"estofado_{i + 1}", "#22262a"),
                  pinta(bd.Pos(*P(g - 200, z, DECK_Y + 800)) * bd.Rot(0, 7, 0) * bd.Box(70, 400, 420), f"encosto_{i + 1}", "#22262a")]
    # motor (Steyr 236 HP) com hidrojato: tampa e bocal no espelho
    pecas.append(pinta(caixa(1150, 220, 1000, (-HALF + 850, DECK_Y + 110, 0)), "tampa_do_motor", OR))
    pecas.append(pinta(bd.Pos(*P(-HALF - 120, 0, 300)) * bd.Rot(0, 90, 0) * bd.Cylinder(170, 340), "bocal_do_hidrojato", "#8b8f93"))
    pecas.append(pinta(caixa(100, 300, 360, (-HALF - 300, 330, 0)), "defletor_de_re", "#6a7077"))
    # arco de re (aluminio) com bolsa de autoadricamento, CO2, luzes, refletor radar e antena
    for s in (1, -1):
        pecas.append(pinta(barra(P(-HALF + 450, s * 780, DECK_Y), P(-HALF + 620, s * 780, HGT - 300), 30), f"arco_perna_re_{s}", "#c5c9cd"))
        pecas.append(pinta(barra(P(-HALF + 1100, s * 780, DECK_Y), P(-HALF + 820, s * 780, HGT - 300), 30), f"arco_perna_vante_{s}", "#c5c9cd"))
        pecas.append(pinta(barra(P(-HALF + 520, s * 780, DECK_Y + 900), P(-HALF + 1000, s * 780, DECK_Y + 900), 22), f"arco_travessa_{s}", "#c5c9cd"))
    pecas.append(pinta(caixa(620, 50, 1660, (-HALF + 720, HGT - 300, 0)), "arco_plataforma", "#c5c9cd"))
    pecas.append(pinta(bd.Pos(*P(-HALF + 720, 0, HGT - 140)) * bd.Rot(90, 0, 0) * bd.Cylinder(140, 1300), "bolsa_de_autoadricamento", "#f08a1c"))
    pecas.append(pinta(bd.Pos(*P(-HALF + 950, 600, DECK_Y + 1150)) * bd.Cylinder(60, 500), "garrafa_CO2", "#3a4047"))
    pecas.append(pinta(bd.Pos(*P(-HALF + 720, 0, HGT + 30)) * bd.Cylinder(35, 100), "lanterna_de_topo", "#fffbe8"))
    pecas.append(pinta(caixa(50, 80, 50, (-HALF + 720, HGT - 340, 860)), "luz_BB", VERMELHO))
    pecas.append(pinta(caixa(50, 80, 50, (-HALF + 720, HGT - 340, -860)), "luz_BE", VERDE))
    pecas.append(pinta(bd.Pos(*P(-HALF + 450, -500, HGT - 20)) * bd.Rot(35, 35, 0) * bd.Box(170, 170, 170), "refletor_radar", "#c5c9cd"))
    pecas.append(pinta(barra(P(-HALF + 950, 600, HGT - 280), P(-HALF + 950, 600, HGT + 600), 6), "antena", "#22262a"))
    # arranjo de icamento: pe de galinha em tubo e gato CAR-F35 a 2 060 da quilha
    topo = P(HOOK_X, 0, HOOK_Y - 120)
    for i, (dx, dz) in enumerate(((-500, -450), (-500, 450), (500, -450), (500, 450))):
        pecas.append(pinta(barra(P(HOOK_X + dx, dz, DECK_Y), topo, 22), f"perna_de_icamento_{i + 1}", "#c5c9cd"))
    pecas.append(pinta(bd.Pos(*topo) * bd.Box(160, 160, 60), "placa_de_cabeca", INOX))
    pecas.append(pinta(bd.Pos(*P(HOOK_X, 0, HOOK_Y - 60)) * bd.Box(120, 60, 200), "gato_CAR_F35", INOX))
    pecas.append(pinta(bd.Pos(*P(HOOK_X, 0, HOOK_Y + 100)) * bd.Rot(0, 90, 0) * bd.Torus(70, 18), "anel_do_gato", INOX))
    # proa: corrimao, gato de boca/reboque com liberacao remota
    pecas.append(pinta(barra(P(2000, -310, sheer(0.63) + 420), P(2000, 310, sheer(0.63) + 420), 16), "corrimao_de_proa", "#c5c9cd"))
    pecas.append(pinta(caixa(140, 100, 80, (HALF - 320, sheer(0.9) + 140, 0)), "gato_de_boca", INOX))
    # remos e equipamento
    for s in (1, -1):
        pecas.append(pinta(barra(P(-350, s * HW * 0.82, DECK_Y + 280), P(1550, s * HW * 0.82, DECK_Y + 280), 18), f"remo_{s}", "#d8b27a"))
    pecas.append(pinta(caixa(500, 300, 350, (100, DECK_Y + 150, 550)), "caixa_estanque", "#e8c21a"))
    return pecas


@model
def bote_stinger():
    return bd.Compound(children=bote_pecas(), label="bote_stinger")


# ---------------- Turco SA3,5 ----------------
# braco no referencial do pino de giro (z para fora, y para cima), estivado: mesmo desenho do simulador
HEAD = (1000.0, 3725.0)
JOELHO = (-750.0, 2050.0)


def braco_sa35():
    pecas = [pinta(tubo_caixao(P(0, 0, 0), P(0, JOELHO[0], JOELHO[1]), 300, 360), "braco_trecho_de_baixo", BRANCO),
             pinta(tubo_caixao(P(0, JOELHO[0] + 40, JOELHO[1] - 120), P(0, HEAD[0] + 50, HEAD[1] + 100), 280, 330), "braco_trecho_de_cima", BRANCO),
             pinta(bd.Pos(*P(0, JOELHO[0], JOELHO[1])) * bd.Rot(0, 90, 0) * bd.Cylinder(190, 300), "cotovelo", BRANCO2),
             pinta(bd.Rot(0, 90, 0) * bd.Cylinder(120, 300), "cubo_do_pino_de_giro", BRANCO2)]
    # cabeca: bochechas, polia de cabeca e guia (sino) do gato
    for s in (1, -1):
        pecas.append(pinta(chapa_yz([(HEAD[0] - 260, HEAD[1] - 200), (HEAD[0] + 230, HEAD[1] - 230), (HEAD[0] + 300, HEAD[1] + 60), (HEAD[0] + 120, HEAD[1] + 260), (HEAD[0] - 260, HEAD[1] + 230)], 14, s * 165), f"bochecha_cabeca_{s}", BRANCO))
    pecas.append(pinta(polia(200, 70, P(0, HEAD[0], HEAD[1]), eixo=(1, 0, 0)), "polia_de_cabeca", ESCURO))
    pecas.append(pinta(bd.Pos(*P(0, HEAD[0], HEAD[1])) * bd.Rot(0, 90, 0) * bd.Cylinder(25, 360), "eixo_da_cabeca", GALV))
    pecas.append(pinta(bd.Pos(*P(0, HEAD[0] + 210, HEAD[1] - 250)) * bd.Rot(0, 0, 0) * bd.Box(260, 60, 120), "guia_do_gato", GALV))
    # polias do cabo remoto (N73265; suportes 23 no braco): na cabeca e no pe do braco
    pecas.append(pinta(polia(50, 25, P(-220, HEAD[0] - 160, HEAD[1] - 20), eixo=(1, 0, 0)), "roldana_cabo_remoto_cabeca", "#1b1d20"))
    pecas.append(pinta(polia(50, 25, P(-220, -300, 320), eixo=(1, 0, 0)), "roldana_cabo_remoto_pe", "#1b1d20"))
    pecas.append(pinta(caixa(60, 120, 120, (-190, HEAD[1] - 20, HEAD[0] - 160)), "suporte_23_cabeca", BRANCO2))
    # cabo de queda ao longo do braco
    pecas.append(pinta(barra(P(110, 150, 300), P(110, JOELHO[0] + 60, JOELHO[1] - 40), 9), "cabo_de_queda_baixo", CABO))
    pecas.append(pinta(barra(P(110, JOELHO[0] + 60, JOELHO[1] - 40), P(110, HEAD[0] - 120, HEAD[1] + 150), 9), "cabo_de_queda_cima", CABO))
    pecas.append(pinta(caixa(320, 340, 50, (0, 1360, -310)), "batente_da_defensa", "#6a7077"))
    return pecas


def fundacao_sa35():
    pecas = [pinta(caixa(900, 80, 900, (0, -410, 0)), "chapa_de_base", "#8c9094")]
    for s in (1, -1):
        pecas.append(pinta(chapa_yz([(-450, -370), (450, -370), (300, 80), (100, 200), (-100, 200), (-300, 80)], 40, s * 200), f"chapa_da_fundacao_{s}", BRANCO))
    for i, (z, y) in enumerate(((-250, -200), (150, -230), (0, -40))):
        pecas.append(pinta(polia(150, 60, P(0, z, y), eixo=(1, 0, 0)), f"polia_06_{i + 1}", ESCURO))
    pecas.append(pinta(bd.Rot(0, 90, 0) * bd.Cylinder(35, 440), "eixo_07_d70", GALV))
    pecas.append(pinta(caixa(120, 200, 120, (260, -250, -380)), "fim_de_curso", ESCURO))
    pecas.append(pinta(bd.Pos(*P(260, -320, -110)) * bd.Rot(90, 0, 0) * bd.Cylinder(20, 50), "sensor_fim_de_curso", AMARELO))
    return pecas


@model
def turco_sa35():
    """Origem no pino de giro (07). BRACO gira em X."""
    g = bd.Compound(children=braco_sa35(), label="BRACO")
    return bd.Compound(children=[bd.Compound(children=fundacao_sa35(), label="FUNDACAO"), g], label="turco_sa35")


# ---------------- Guincho W 50 RS ----------------
WFUND = 60.0
WEIXO = WFUND + 310.0


def w50_estrutura():
    pecas = [pinta(caixa(780, WFUND, 1200, (73, WFUND / 2, 0)), "fundacao_N83168", "#8c9094")]
    # bloco do freio (558) no lado de fora; tambor 560 no meio; motor por cima, com a ponta da manivela para dentro
    pecas.append(pinta(caixa(560, 1120, 558, (60, WFUND + 560, 530)), "bloco_do_freio", BRANCO))
    pecas.append(pinta(bd.Pos(*P(60, 809 + 30, WEIXO)) * bd.Rot(90, 0, 0) * bd.Cylinder(200, 60), "tampa_do_freio", BRANCO2))
    for i, z in enumerate((251, -309)):
        pecas.append(pinta(chapa_xz([(-300, WFUND), (300, WFUND), (240, WEIXO + 80), (90, WEIXO + 160), (-90, WEIXO + 160), (-240, WEIXO + 80)], 25, z), f"mancal_{i + 1}", BRANCO))
    pecas.append(pinta(caixa(560, 120, 600, (0, WFUND + 60, -30)), "berco_do_tambor", BRANCO))
    my, mz0, mz1 = WFUND + 840, -340, 230
    pecas.append(pinta(bd.Pos(*P(0, (mz0 + mz1) / 2, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(170, mz1 - mz0), "motor_eletrico_7BA160", BRANCO))
    for k in range(12):
        a = k * math.pi / 6
        pecas.append(pinta(bd.Pos(*P(180 * math.cos(a), (mz0 + mz1) / 2, my + 180 * math.sin(a))) * bd.Rot(90, 0, 0) * bd.Box(14, 30, mz1 - mz0 - 40), f"aleta_{k + 1}", "#dedcd5"))
    pecas.append(pinta(caixa(300, 140, 500, (50, my - 230, (mz0 + mz1) / 2)), "pe_do_motor", BRANCO))
    pecas.append(pinta(bd.Pos(*P(0, mz0 - 150, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(60, 300), "adaptador_da_manivela", BRANCO))
    pecas.append(pinta(bd.Pos(*P(0, mz0 - 320, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(65, 50), "ponta_do_eixo_amarela", AMARELO))
    pecas.append(pinta(bd.Pos(*P(60, mz1 + 25, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(200, 50), "flange_do_motor", BRANCO2))
    # protecao laranja do tambor (fotos de bordo) e plaqueta de perigo
    cap = bd.Pos(*P(0, -30, WEIXO)) * bd.Rot(90, 0, 0) * (bd.Cylinder(420, 520) - bd.Cylinder(400, 540))
    cap = cap - bd.Pos(*P(0, -30, WEIXO - 300)) * bd.Box(900, 700, 600)
    pecas.append(pinta(cap, "protecao_laranja_do_tambor", LARANJA))
    # acumulador, bomba e controle remoto (12) no bloco
    pecas.append(pinta(bd.Pos(*P(-330, 620, WFUND + 700)) * bd.Cylinder(70, 360), "acumulador", ESCURO))
    pecas.append(pinta(caixa(140, 220, 60, (-200, WFUND + 980, 830)), "controle_remoto_65046", BRANCO2))
    pecas.append(pinta(polia(45, 22, P(-280, 860, WFUND + 60), eixo=(1, 0, 0)), "roldana_do_cabo_remoto", "#1b1d20"))
    pecas.append(pinta(caixa(120, 60, 120, (-200, WFUND + 1140, 560)), "fim_de_curso_e_lampada", ESCURO))
    # suporte da manivela, junto a ponta do eixo
    pecas.append(pinta(caixa(50, 300, 50, (-300, WFUND + 650, -760)), "suporte_da_manivela", BRANCO))
    return pecas


def w50_tambor():
    pecas = [pinta(bd.Rot(90, 0, 0) * bd.Cylinder(200, 500), "tambor", BRANCO),
             pinta(bd.Rot(90, 0, 0) * bd.Cylinder(225, 440), "cabo_enrolado", CABO)]
    for i, z in enumerate((-260, 260)):
        pecas.append(pinta(bd.Pos(*P(0, z, 0)) * bd.Rot(90, 0, 0) * bd.Cylinder(330, 25), f"flange_{i + 1}", BRANCO2))
    return pecas


def w50_contrapeso():
    """Braco do freio (11) com contrapeso: pivo no topo do bloco, braco para fora."""
    return [pinta(bd.Rot(0, 90, 0) * bd.Cylinder(35, 80), "cubo", GALV),
            pinta(barra(P(0, 0, 0), P(0, 450, -40), 20), "braco_do_freio", ESCURO),
            pinta(bd.Pos(*P(0, 480, -40)) * bd.Rot(0, 90, 0) * bd.Cylinder(110, 90), "contrapeso", BRANCO)]


@model
def guincho_w50rs():
    """Origem no conves, no meio do guincho; eixo do tambor ao longo de z (atravessado); bloco do freio para fora (+z do
    simulador), ponta do motor (manivela) para dentro. Moveis: TAMBOR (gira em z), CONTRAPESO (gira em x)."""
    def colocado(loc, pecas, nome):
        g = loc * bd.Compound(children=pecas, label=nome)
        g.label = nome
        return g
    return bd.Compound(children=[bd.Compound(children=w50_estrutura(), label="ESTRUTURA"),
                                 colocado(bd.Pos(*P(0, -30, WEIXO)), w50_tambor(), "TAMBOR"),
                                 colocado(bd.Pos(*P(-200, 700, WFUND + 1150)), w50_contrapeso(), "CONTRAPESO")], label="guincho_w50rs")


if __name__ == "__main__":
    bote_stinger()
    turco_sa35()
    guincho_w50rs()
