"""Guindastes do Laguna Star.

1) guindaste_oc3932kce(): os 4 guindastes de conves, knuckle boom NOV OC3932KCE-(20-85)-(42-18)(27): 85 t a 20 m, 18 t a
   42 m. Fonte: arranjo geral iQ0400418-G0001 rev. 0 (National Oilwell Varco Norway, 21/01/2010, 1:50), 1 folha, posicao de
   estiva. Cotas escritas no desenho: comprimento total ca. 32 500 mm; do ponto de referencia (centro do rolamento de giro)
   a ponta ca. 28 300 mm; topo 8 749 mm acima da interface do pedestal; ponto de referencia 2 500 mm acima da interface
   (trecho do pedestal fornecido pela NOV); descanso da lanca recomendado a 20 300 mm; raio da cauda R 5 900; largura total
   7 326 mm, com 5 025 mm para o lado da cabine; centro de gravidade estivado em x = 10,18 m, z = 1,79 m; moitao de 5 pernas
   SWL 85 t. O resto (alturas dos pisos, forma da lanca e do jib, cilindros) foi medido na imagem, 1 pixel = 8,78 mm.
   Gilney (13/12/2026) confirmou este desenho para os 4 guindastes; o manual SMST 0619510 e de outro navio (Frontier Phoenix).
2) guindaste_helideck(): guindaste de servico do helideck / de provisoes, Dongnam Marine Crane, SWL 10 t, raio de 5,2 a
   23,5 m. Fonte: OY-21 / DF38160 "Outfitting Arr't of Helideck Service Crane" (Samsung, casco 1907/08, 6 folhas): pedestal de
   2 090 mm de diametro; plataforma de giro 8 300 mm e lanca 10 910 mm acima do NAVI deck; descanso do jib no teto do passadico.

Origem: OC3932KCE no ponto de referencia (centro do rolamento de giro); helideck no pe do pedestal, no NAVI deck. A lanca
estivada aponta para +x. Grupos: PEDESTAL (fixo), GIRO, LANCA, JIB, MOITAO, DESCANSO.
PROVISORIO: diametro do pedestal do OC3932KCE (3,85 m, do HY-04), casa de maquinas e cabine em volumes, secoes da lanca e do jib,
altura do descanso (depende de onde cada guindaste apoia no navio), detalhes do guindaste do helideck fora das cotas acima.
Gerar: cad run tools/cad/guindastes.py ; cad model export <id> src/modelos/guindaste-oc3932kce.glb (e guindaste-helideck.glb)
"""
import math
import build123d as bd
from cad import model
from comum import P, caixa, barra, pinta, polia, BRANCO, BRANCO2, GALV, ESCURO, CABO, AMARELO

VIDRO, GRADE, PRETO = "#1c3550", "#3f6b4f", "#16191c"


def _grupo(pecas, nome, loc=None):
    g = bd.Compound(children=pecas, label=nome)
    if loc is not None:
        g = loc * g
    g.label = nome
    return g


def _viga(pts, larg0, larg1, nome, cor):
    """Viga caixao de perfil (x, y) variavel e largura variando linearmente de larg0 (primeira secao) a larg1 (ultima).
    pts = [(x, y_baixo, y_cima), ...] ao longo de x."""
    n = len(pts); secs = []
    for i, (x, y0, y1) in enumerate(pts):
        w = larg0 + (larg1 - larg0) * i / (n - 1)
        pl = bd.Plane(origin=P(x, 0, (y0 + y1) / 2), x_dir=(0, 1, 0), z_dir=(1, 0, 0))
        secs.append(pl * bd.Rectangle(w, y1 - y0))
    return pinta(bd.loft([s.face() if hasattr(s, "face") else s for s in secs], ruled=True), nome, cor)


def _guarda_corpo(x0, x1, y, z, n, pref):
    out = [pinta(barra(P(x0, z, y + 1100), P(x1, z, y + 1100), 22), f"{pref}_corrimao", AMARELO), pinta(barra(P(x0, z, y + 550), P(x1, z, y + 550), 16), f"{pref}_travessa", AMARELO)]
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        out.append(pinta(barra(P(x, z, y), P(x, z, y + 1100), 20), f"{pref}_montante_{i}", AMARELO))
    return out


def _anel_guarda_corpo(r, y, n, pref, cx=0.0, cz=0.0):
    out = [pinta(bd.Pos(*P(cx, cz, y + h)) * bd.Torus(r, 20), f"{pref}_aro_{k}", AMARELO) for k, h in enumerate((1100, 550))]
    for i in range(n):
        a = 2 * math.pi * i / n
        out.append(pinta(barra(P(cx + r * math.cos(a), cz + r * math.sin(a), y), P(cx + r * math.cos(a), cz + r * math.sin(a), y + 1100), 20), f"{pref}_montante_{i}", AMARELO))
    return out


def _cilindro(a, b, r, nome):
    va, vb = bd.Vector(*a), bd.Vector(*b); m = va + (vb - va) * 0.58
    return [pinta(barra(a, tuple(m), r), f"{nome}_camisa", BRANCO2), pinta(barra(tuple(m), b, r * 0.55), f"{nome}_haste", GALV)]


def _moitao(x, y_topo, queda, nome="moitao"):
    return [pinta(barra(P(x, 0, y_topo), P(x, 0, y_topo - queda), 14), f"{nome}_cabo", CABO),
            pinta(caixa(360, 1150, 620, (x, y_topo - queda - 575, 0)), f"{nome}_caixa_das_roldanas", AMARELO),
            pinta(polia(330, 420, P(x, 0, y_topo - queda - 430), eixo=(0, 1, 0)), f"{nome}_roldanas", ESCURO),
            pinta(barra(P(x, 0, y_topo - queda - 1150), P(x, 0, y_topo - queda - 1500), 70), f"{nome}_tornel", GALV),
            pinta(bd.Pos(*P(x, 0, y_topo - queda - 1750)) * bd.Rot(90, 0, 0) * bd.Torus(230, 75), f"{nome}_gato", GALV)]


@model
def guindaste_oc3932kce():
    # pedestal: 2,5 m do escopo NOV abaixo do ponto de referencia, com a plataforma de acesso em volta
    ped = [pinta(bd.Pos(*P(0, 0, -2500)) * bd.Cylinder(1925, 2200, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), "pedestal_escopo_nov", BRANCO),
           pinta(bd.Pos(*P(0, 0, -300)) * bd.Cylinder(2250, 300, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), "rolamento_de_giro", ESCURO),
           pinta(bd.Pos(*P(0, 0, -520)) * (bd.Cylinder(3550, 60, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)) - bd.Cylinder(1925, 60, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN))), "plataforma_de_acesso_do_pedestal", GRADE)]
    ped += _anel_guarda_corpo(3500, -460, 20, "plataforma_do_pedestal")
    # parte que gira: mesa, coluna, casa de maquinas, cabine a 5 025 mm do centro (lado da cabine), plataforma de servico
    giro = [pinta(bd.Pos(*P(0, 0, 0)) * bd.Cylinder(2150, 420, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), "mesa_de_giro", AMARELO),
            pinta(caixa(7400, 120, 4600, (-500, 1660, 0)), "piso_da_plataforma_de_servico", GRADE),
            pinta(caixa(2300, 4700, 2300, (-250, 2770, 0)), "coluna", AMARELO),
            pinta(caixa(3000, 2900, 3300, (-2700, 3170, 0)), "casa_de_maquinas", BRANCO),
            pinta(caixa(40, 1400, 900, (-4215, 3000, 0)), "porta_da_casa_de_maquinas", BRANCO2),
            pinta(caixa(2400, 2300, 2000, (1000, 2870, 3700)), "cabine_do_operador", BRANCO),
            pinta(caixa(60, 1300, 1700, (2215, 3150, 3700)), "vidro_de_frente_da_cabine", VIDRO),
            pinta(caixa(2000, 1300, 60, (1000, 3150, 4715)), "vidro_lateral_da_cabine", VIDRO),
            pinta(caixa(2600, 120, 2100, (1000, 1660, 3350)), "piso_da_cabine", GRADE),
            pinta(caixa(1500, 100, 2300, (-3250, 5170, 0)), "plataforma_do_topo", GRADE),
            pinta(polia(520, 1300, P(150, 0, 4350), eixo=(0, 1, 0)), "guincho_principal", ESCURO),
            pinta(barra(P(-3700, 0, 5220), P(-3700, 0, 6249), 45), "mastro_da_luz_de_obstaculo", GALV),
            pinta(bd.Pos(*P(-3700, 0, 6249)) * bd.Sphere(110), "luz_de_obstaculo", "#c41e1e")]
    for z in (-2300, 2300):
        giro += _guarda_corpo(-4200, 3200, 1720, z, 8, f"plataforma_de_servico_{'bb' if z > 0 else 'be'}")
    giro += _guarda_corpo(-4000, -2500, 5220, 1150, 2, "plataforma_do_topo_a") + _guarda_corpo(-4000, -2500, 5220, -1150, 2, "plataforma_do_topo_b")
    # lanca principal: caixao com o banzo de cima reto a 4,6 m, barriga onde entram os cilindros, 27,0 m ate a articulacao do jib
    PIV = (600.0, 4000.0)
    lanca = [_viga([(-300, -700, 600), (2500, -1300, 600), (7400, -2100, 600), (14000, -1500, 600), (21000, -900, 600), (26000, -500, 600), (26800, -350, 500)], 2500, 1300, "lanca_principal", AMARELO),
             pinta(caixa(25600, 50, 800, (13300, 640, 0)), "passadico_da_lanca", GRADE),
             pinta(polia(300, 700, P(26400, 0, 250), eixo=(0, 1, 0)), "roldanas_da_articulacao", ESCURO),
             ]
    for z in (-420, 420):
        lanca += _guarda_corpo(500, 26000, 665, z, 22, f"passadico_da_lanca_{'bb' if z > 0 else 'be'}")
    cil = []
    for z in (-900, 900):                                # cilindros de elevacao: do pe da coluna a barriga da lanca
        cil += _cilindro(P(1900, z, 960), P(600 + 7400, z, 4000 - 2000), 190, f"cilindro_de_elevacao_{'bb' if z > 0 else 'be'}")
    # jib dobrado por baixo: da articulacao (27,0; 4,3) a ponta (7,84; -3,08): 20,5 m
    KN = (27000.0, 4300.0); TIP = (7840.0, -3080.0); L = math.hypot(KN[0] - TIP[0], KN[1] - TIP[1]); ang = math.degrees(math.atan2(TIP[1] - KN[1], TIP[0] - KN[0]))
    jib_loc = bd.Pos(*P(KN[0], 0, KN[1])) * bd.Rot(0, -ang, 0)
    jib = [_viga([(0, -900, 500), (1500, -1900, 450), (5500, -1500, 400), (12000, -950, 350), (L - 600, -520, 250), (L, -350, 200)], 1250, 800, "jib", AMARELO),
           pinta(polia(330, 620, P(L - 150, 0, -100), eixo=(0, 1, 0)), "roldanas_da_ponta", ESCURO)]
    for z in (-520, 520):                                # cilindros do jib: da barriga da lanca ao jib, junto a articulacao
        lanca += _cilindro(P(19300, z, -1200), P(24300, z, -1050), 150, f"cilindro_do_jib_{'bb' if z > 0 else 'be'}")
    return bd.Compound(children=[
        _grupo(ped, "PEDESTAL"), _grupo(giro + cil, "GIRO"),
        _grupo(lanca, "LANCA", bd.Pos(*P(PIV[0], 0, PIV[1]))),
        _grupo(jib, "JIB", jib_loc),
        _grupo(_moitao(TIP[0] + 150, TIP[1] - 430, 450), "MOITAO"),
        # descanso da lanca: portico sobre a rota de fuga do conves (Gilney, 13/12/2026: fica sobre a rota, com abertura por baixo
        # para passar caminhando). Duas colunas a 1,0 m de cada lado do eixo, travessa a 4,5 m do conves, sela por cima e maos
        # francesas no alto; sem chapa de base atravessando o piso. PROVISORIO: todas as medidas do portico.
        _grupo([pinta(caixa(220, 4500, 220, (20300, -6500 + 2250, s * 1000)), f"descanso_coluna_{i}", BRANCO) for i, s in enumerate((-1, 1))]
               + [pinta(caixa(420, 25, 420, (20300, -6500 + 12, s * 1000)), f"descanso_sapata_{i}", BRANCO) for i, s in enumerate((-1, 1))]
               + [pinta(barra(P(20300, s * 1000, -6500 + 3500), P(20300, s * 350, -1900), 60), f"descanso_mao_francesa_{i}", BRANCO) for i, s in enumerate((-1, 1))]
               + [pinta(caixa(300, 300, 2220, (20300, -1850, 0)), "descanso_travessa", BRANCO),
                  pinta(caixa(700, 1500, 1500, (20300, -950, 0)), "descanso_sela", BRANCO)], "DESCANSO"),
    ], label="guindaste_oc3932kce")


@model
def guindaste_helideck():
    H, HB, R = 8300.0, 10910.0, 23500.0
    ped = [pinta(bd.Cylinder(1045, H, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), "pedestal_d2090", BRANCO),
           pinta(bd.Pos(*P(0, 0, H - 60)) * bd.Cylinder(2000, 60, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), "plataforma_de_giro", GRADE),
           pinta(caixa(160, H - 200, 500, (1125, (H - 200) / 2, 0)), "escada_vertical_do_pedestal", AMARELO)]
    ped += _anel_guarda_corpo(1950, H, 14, "plataforma_de_giro")
    giro = [pinta(bd.Pos(*P(0, 0, H)) * bd.Cylinder(760, 380, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), "mesa_de_giro", BRANCO2),
            pinta(caixa(1250, 2900, 1250, (0, H + 1830, 0)), "coluna", BRANCO),
            pinta(caixa(1500, 1900, 1300, (-150, H + 1400, 1300)), "cabine_e_comando", BRANCO),
            pinta(caixa(50, 800, 1000, (625, H + 1700, 1300)), "vidro_da_cabine", VIDRO),
            pinta(caixa(1500, 1100, 1100, (-300, H + 1000, -1250)), "unidade_hidraulica", BRANCO2)]
    PIV = (300.0, HB + 420.0)
    lanca = [_viga([(-500, -420, 420), (3000, -480, 420), (9000, -430, 380), (16000, -340, 300), (22600, -240, 220), (R - 300, -200, 180)], 820, 480, "lanca", BRANCO),
             pinta(caixa(20800, 40, 600, (11700, 440, 560)), "passadico_da_lanca", GRADE),
             pinta(polia(330, 520, P(1500, 0, 800), eixo=(0, 1, 0)), "guincho", ESCURO),
             pinta(polia(260, 300, P(R - 450, 0, -40), eixo=(0, 1, 0)), "roldanas_da_ponta", ESCURO)]
    for k in range(4):                                   # passadico com guarda-corpo em 4 lances, como no perfil
        x0 = 2200 + k * 5050
        lanca += _guarda_corpo(x0, x0 + 4700, 460, 860, 5, f"guarda_corpo_da_lanca_{k + 1}")
    cil = _cilindro(P(450, 0, H + 700), P(300 + 4300, 0, HB + 420 - 470), 130, "cilindro_de_elevacao")
    return bd.Compound(children=[
        _grupo(ped, "PEDESTAL"), _grupo(giro + cil, "GIRO"),
        _grupo(lanca, "LANCA", bd.Pos(*P(PIV[0], 0, PIV[1]))),
        _grupo(_moitao(R - 150, HB + 60, 1700), "MOITAO"),
        _grupo([pinta(barra(P(18800 - 500, s * 500, 3150), P(18800, 0, HB - 120), 80), f"descanso_perna_{i}", BRANCO) for i, s in enumerate((-1, 1))]
               + [pinta(barra(P(18800 + 500, s * 500, 3150), P(18800, 0, HB - 120), 80), f"descanso_perna_{i + 2}", BRANCO) for i, s in enumerate((-1, 1))]
               + [pinta(caixa(500, 200, 1200, (18800, HB - 110, 0)), "descanso_sela", BRANCO)], "DESCANSO"),
    ], label="guindaste_helideck")


if __name__ == "__main__":
    guindaste_oc3932kce()
    guindaste_helideck()
