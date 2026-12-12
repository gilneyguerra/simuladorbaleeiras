"""Baleeira Schat-Harding KISS1000, totalmente fechada, 90 pessoas.

Fontes (Final Drawings.PDF):
- NB5680 (p. 6, 1:25): LOA 10 790, BOA 2 910 (2 840 no casco), HOA 2 920, gatos a 10 340 (225 mm das pontas) e a 1 730
  da quilha (947 + 783); verdugo a 947 da quilha; escotilha lateral de 860 com o eixo a 5 250 do gato de vante; tomada de
  carga 150 a re; 4 patins a 2 620 / 1 367 / 2 367 / 1 566 da popa; escotilha de vante; duas escotilhas de re com cruz;
  tubulao da helice (12); faixas "Reflex"; cabo salva-vidas em seios.
  Secoes lidas na vista de proa e de popa (por escala): costado da capota quase vertical ate ~1,9 m, ombro arredondado
  e teto plano a ~2,42 m; casco com costado vertical ate ~0,55 m, bojo e fundo em V.
- N13067 (p. 8): arranjo interno; p. 108 (posto do timoneiro), p. 143 (gatos KH6.5).

Referencial: x a vante, y acima da quilha, z negativo = bordo de embarque; CAD: (x, -z, y) em mm.
Pecas moveis (origem no proprio eixo): ESCOTILHA_LATERAL, GATO_VANTE_LINGUA, GATO_RE_LINGUA, TRAVA_DE_TORCAO_VANTE,
TRAVA_DE_TORCAO_RE, CINTA_DE_SEGURANCA,
ESLINGA_DE_MANUTENCAO, HELICE, ALAVANCA_DE_LIBERACAO, LINGUETA_HIDROSTATICA, PUNHO_CABO_REMOTO.
"""
import math
import build123d as bd
from cad import model
from cad.build123d import memo

from comum import P, caixa, barra, chapa_yz, chapa_xz, chapa_xy, polia, pinta, INOX, GALV, BORRACHA, AMARELO, VERMELHO, ESCURO

LOA, HB = 10790.0, 1420.0
HALF = LOA / 2
VERD = 950.0          # topo do casco (verdugo), a partir da quilha
TETO = 2420.0
HOOK_X, HOOK_Y = 5170.0, 1730.0
HATCH = dict(x=-80.0, w=860.0, y0=1300.0, y1=2250.0)
TOWER = dict(x0=-4500.0, x1=-3700.0, hw=420.0)
PLUG = (-660.0, 2160.0, -980.0)
HANDLE = (-3860.0, 2460.0, -280.0)
RELEASE = (-3850.0, 1750.0, -620.0)
BATTERY = (-2400.0, 950.0, -280.0)
HELM_X = -4100.0
SKATES = (-2775.0, -1408.0, 959.0, 2525.0)
# Popa (NB5694, planta e vista de topo): a capota e a boca toda do casco terminam 0,55 m antes do fim; o ultimo trecho e um
# conves de popa estreito (meia-boca 1,05 m) na altura do verdugo, onde fica o gato de re sobre um pedestal. As torres do
# turco, a 1,16 m da linha de centro, encaixam nesses cantos recortados.
POPA_X, POPA_HB = -LOA / 2 + 550.0, 980.0
PORTA_RE = dict(z=620.0, y=1560.0, w=570.0, h=900.0)      # portas de re (abrem para fora): centro, largura e altura
LARANJA_CASCO, LARANJA_CAPOTA, BRANCO_INT = "#e2551f", "#f06a2a", "#f1efe9"


def sm(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def fw(x):
    """Meia-boca relativa em planta: proa arredondada no ultimo 1,7 m; popa quase na boca toda."""
    u = x / HALF
    if x > HALF - 1900:      # proa: a 0,5 m do bico a meia-boca e de 0,90 m (planta do NB5694), para a torre de vante passar ao lado
        t = (x - (HALF - 1900)) / 1900
        return max(0.06, math.sqrt(max(0.0, 1 - t ** 1.685)))
    if u < -0.96:
        return 1 - 0.06 * ((-u - 0.96) / 0.04)
    return 1.0


def quilha(x):
    if x > HALF - 1500:
        t = (x - (HALF - 1500)) / 1500
        return 820 * t ** 2.2
    if x < -HALF + 600:
        return 280 * ((-HALF + 600 - x) / 600) ** 2
    return 0.0


def teto(x):
    if x > 2900:
        return TETO - (TETO - (HOOK_Y - 120)) * sm((x - 2900) / (HALF - 2900 - 80))
    return TETO


# meia secao do casco: (altura relativa entre a quilha e o verdugo, meia-boca relativa)
CASCO = [(0.0, 0.04), (0.04, 0.12), (0.2, 0.4), (0.36, 0.64), (0.47, 0.82), (0.55, 0.93), (0.63, 0.99), (0.75, 1.0), (1.0, 1.0)]
# meia secao da capota: (altura absoluta no meio do barco, meia-boca relativa a HB)
CAPOTA = [(VERD, 0.975), (1500, 0.965), (1900, 0.945), (2060, 0.9), (2200, 0.81), (2320, 0.68), (2390, 0.52), (TETO, 0.34), (TETO, 0.0)]


def secao_casco(x, dentro=0.0):
    k, f = quilha(x), fw(x)
    meio = []
    for h, w in CASCO:
        y = k + h * (VERD - k)
        z = max(4.0, w * HB * f - dentro)
        meio.append((z, max(y, k + dentro * 0.7) if dentro else y))
    # anel: bombordo de cima para baixo, boreste de baixo para cima
    pts = [P(x, -z, y) for z, y in reversed(meio)] + [P(x, z, y) for z, y in meio[1:]]
    return pts


def meia_boca_capota(x, y):
    """Meia-boca da capota (mm) na altura y da secao x: a secao e a poligonal da tabela CAPOTA."""
    f, t = fw(x), teto(x)
    pts = [(VERD + (h - VERD) / (TETO - VERD) * (t - VERD), w * HB * f) for h, w in CAPOTA[:-1]]
    for (y0, w0), (y1, w1) in zip(pts, pts[1:]):
        if y0 <= y <= y1:
            return w0 + (w1 - w0) * (y - y0) / (y1 - y0)
    return pts[0][1] if y < pts[0][0] else pts[-1][1]


def secao_capota(x, dentro=0.0):
    f, t = fw(x), teto(x)
    meio = []
    for h, w in CAPOTA:
        y = VERD + (h - VERD) / (TETO - VERD) * (t - VERD)
        z = max(4.0, w * HB * f - dentro) if w > 0 else 0.0
        meio.append((z, y - (dentro if h >= 2300 else 0)))
    pts = [P(x, z, y) for z, y in meio[:-1]] + [P(x, 0, meio[-1][1])] + [P(x, -z, y) for z, y in reversed(meio[:-1])]
    return pts


ESTACOES = [-HALF + 1, -HALF + 80] + [float(x) for x in range(int(-HALF + 250), int(HALF - 250), 250)] + [HALF - 170, HALF - 90, HALF - 25]


def cantos_de_popa(folga=0.0, z0=-600.0, z1=3600.0):
    """Blocos que recortam os dois cantos da popa (fora da meia-boca do conves de popa)."""
    x1 = POPA_X + folga
    return [bd.Pos((-HALF - 300 + x1) / 2, sy * ((POPA_HB - folga) + 600), (z0 + z1) / 2) * bd.Box(x1 + HALF + 300, 1200, z1 - z0) for sy in (-1, 1)]


def sem_cantos(s, folga=0.0):
    for b in cantos_de_popa(folga):
        s = s - b
    return s


def loft_fechado(secs):
    faces = [bd.Face(bd.Wire.make_polygon(s, close=True)) for s in secs]
    return bd.Solid.make_loft([f.outer_wire() for f in faces], ruled=False)


@memo
def casco_solido():
    fora = loft_fechado([secao_casco(x) for x in ESTACOES])
    dentro = loft_fechado([secao_casco(x, 45) for x in ESTACOES[2:-3]])
    # abre o topo do casco (o "convés" e o piso interno sao pecas proprias)
    topo = bd.Pos(0, 0, VERD + 300) * bd.Box(LOA + 200, 2 * HB + 200, 600)
    return sem_cantos(fora) - sem_cantos(dentro.translate((0, 0, 60)), 45) - topo


@memo
def capota_solida():
    fora = loft_fechado([secao_capota(x) for x in ESTACOES])
    dentro = loft_fechado([secao_capota(x, 40) for x in ESTACOES[2:-3]])
    s = fora - dentro.translate((0, 0, -50))
    # abertura da torre do timoneiro e vao da escotilha lateral (bordo de embarque, -z do simulador = +Y aqui)
    s = s - bd.Pos((TOWER["x0"] + TOWER["x1"]) / 2, 0, TETO) * bd.Box(TOWER["x1"] - TOWER["x0"] - 60, 2 * TOWER["hw"] - 60, 400)
    s = s - bd.Pos(HATCH["x"], 1300, (HATCH["y0"] + HATCH["y1"]) / 2) * bd.Box(HATCH["w"] - 40, 400, HATCH["y1"] - HATCH["y0"] - 40)
    # vao inferior do casco fechado por baixo: corta a capota abaixo do verdugo
    s = s - bd.Pos(0, 0, VERD - 200) * bd.Box(LOA + 200, 2 * HB + 200, 400)
    # a capota termina na face de re, a 0,55 m do fim do barco: corta o que passa e fecha com a antepara de re
    s = s - bd.Pos((-HALF - 300 + POPA_X) / 2, 0, 2000) * bd.Box(POPA_X + HALF + 300, 2 * HB + 400, 4000)
    antepara = bd.extrude(bd.Face(bd.Wire.make_polygon(secao_capota(POPA_X), close=True)), amount=40, dir=(1, 0, 0))
    for sy in (-1, 1):      # vaos das duas portas de re
        antepara = antepara - bd.Pos(POPA_X + 20, sy * PORTA_RE["z"], PORTA_RE["y"]) * bd.Box(200, PORTA_RE["w"] - 50, PORTA_RE["h"] - 50)
    return bd.Compound(children=[s, antepara])


def casco_e_capota():
    pecas = [pinta(casco_solido(), "casco_FRP", LARANJA_CASCO), pinta(capota_solida(), "capota_FRP", LARANJA_CAPOTA)]
    # verdugo (defensa) em toda a volta, de 880 a 990 mm
    xs = [POPA_X + 20 + i * (HALF - 750 - POPA_X - 20) / 48 for i in range(49)]
    for sy, lado in ((1, "BB"), (-1, "BE")):      # verdugo (defensa) so nos costados: da face de re da capota ate 0,75 m do bico
        pts = [bd.Vector(*P(x, sy * (fw(x) * HB + 30), 935)) for x in xs]
        trilho = bd.Wire.make_polygon(pts, close=False)
        perfil = bd.Plane(origin=pts[0], z_dir=(pts[1] - pts[0])) * bd.Rectangle(70, 110)
        pecas.append(pinta(bd.sweep(perfil, path=trilho, transition=bd.Transition.RIGHT), f"verdugo_defensa_{lado}", BORRACHA))
        for k, xp in enumerate((-3870.0, 3870.0)):      # chapas onde engatam os gatos de escape das peias (fotos de bordo)
            # olhal soldado no verdugo, onde entra o gancho do gato de escape da peia (Gilney, 11/12/2026): chapa de base e
            # argola em pe, no plano do comprimento do barco. PROVISORIO: medidas; a altura acompanha a ponta da peia do turco.
            pecas.append(pinta(bd.Pos(*P(xp, sy * (fw(xp) * HB + 20), 1100)) * bd.Box(120, 60, 220), f"base_do_olhal_da_peia_{lado}_{k + 1}", INOX))
            pecas.append(pinta(bd.Pos(*P(xp, sy * (fw(xp) * HB + 20), 1195)) * bd.Rot(90, 0, 0) * bd.Torus(26, 9), f"olhal_soldado_da_peia_{lado}_{k + 1}", INOX))
    # piso interno, quilha e skeg
    piso = [(x, fw(x) * HB * 0.78) for x in (-4700, -3000, 0, 3000, 4100)]
    pecas.append(pinta(chapa_xy([(x, z) for x, z in piso] + [(x, -z) for x, z in reversed(piso)], 50, 530), "piso_interno", "#c9cbc8"))
    pecas.append(pinta(chapa_xz([(-HALF + 750, 0), (-HALF + 2300, 0), (-HALF + 2300, 40), (-HALF + 900, 420), (-HALF + 750, 420)], 80, 0), "skeg_de_re", LARANJA_CASCO))
    pecas.append(pinta(bd.Pos(*P(-1000, 180, 30)) * bd.Cylinder(35, 30), "bujao_de_drenagem", "#8a6a2c"))
    cx = (-HALF + 15 + POPA_X + 40) / 2
    pecas.append(pinta(bd.Pos(*P(cx, 0, VERD - 20)) * bd.Box(POPA_X + 40 + HALF - 15, 2 * POPA_HB - 20, 40), "conves_de_popa", LARANJA_CASCO))
    ped = bd.Pos(*P(-HOOK_X, 0, (VERD + HOOK_Y - 170) / 2)) * bd.Box(300, 420, HOOK_Y - 170 - VERD)
    pecas.append(pinta(ped, "pedestal_do_gato_de_re", LARANJA_CASCO))
    return pecas


def acessorios():
    pecas = []
    lados = ((1, "BB"), (-1, "BE"))
    # faixas refletivas "Reflex" (NB5680): fiada de baixo no costado da capota e fiada de cima
    for s, lado in lados:
        for i, x in enumerate([-4400 + k * 800 for k in range(12)]):
            if abs(x - HATCH["x"]) < 500:
                continue
            pecas.append(pinta(bd.Pos(*P(x, s * (0.97 * HB * fw(x) + 8), 1080)) * bd.Box(300, 10, 50), f"reflex_baixo_{lado}_{i + 1}", "#e8ecee"))
        for i, x in enumerate([-3000 + k * 800 for k in range(9)]):
            if abs(x - HATCH["x"]) < 500:
                continue
            y = 2060
            z = 0.9 * HB * fw(x) + 6
            pecas.append(pinta(bd.Pos(*P(x, s * z, y)) * bd.Box(300, 10, 50), f"reflex_alto_{lado}_{i + 1}", "#e8ecee"))
        # cabo salva-vidas em seios, com olhais, abaixo do verdugo
        for i, x in enumerate([-4600 + k * 620 for k in range(15)]):
            pecas.append(pinta(bd.Pos(*P(x + 310, s * (HB * fw(x) + 70), 870)) * bd.Rot(90, 0, 0) * bd.Torus(290, 12).split(bd.Plane.XZ, keep=bd.Keep.BOTTOM), f"seio_salva_vidas_{lado}_{i + 1}", "#e9e4d4"))
            pecas.append(pinta(bd.Pos(*P(x, s * (HB * fw(x) + 60), 880)) * bd.Box(50, 50, 50), f"olhal_salva_vidas_{lado}_{i + 1}", INOX))
    # patins (NB5680/NB5686), no bordo de embarque: sapatas trapezoidais sob o verdugo
    for i, x in enumerate(SKATES):
        pecas.append(pinta(chapa_xz([(-130, 640), (130, 640), (170, 900), (-170, 900)], 110, -(HB + 55)).translate((x, 0, 0)), f"patim_{i + 1}", BORRACHA))
    # boca e olhal de reboque na proa
    pecas.append(pinta(bd.Pos(*P(HALF - 380, 0, 1560)) * bd.Cylinder(35, 180), "cabeco_de_reboque", INOX))
    pecas.append(pinta(bd.Pos(*P(HALF - 260, 0, 1600)) * bd.Rot(0, 90, 0) * bd.Torus(50, 12), "olhal_da_boca", INOX))
    return pecas


def teto_e_torre():
    pecas = []
    # cruzes brancas e juntas dos paineis do teto (NB5680, planta)
    for i, x in enumerate([-2900 + k * 820 for k in range(9)]):
        pecas.append(pinta(bd.Pos(*P(x, 0, teto(x) + 2)) * bd.Box(320, 70, 6), f"cruz_{i + 1}_a", "#f3f2ee"))
        pecas.append(pinta(bd.Pos(*P(x, 0, teto(x) + 2)) * bd.Box(70, 320, 6), f"cruz_{i + 1}_b", "#f3f2ee"))
    for i, x in enumerate([-3350, -2490, -1640, -820, 0, 820, 1640, 2490, 3300]):
        pecas.append(pinta(bd.Pos(*P(x, 0, teto(x) + 2)) * bd.Box(30, 1300, 10), f"junta_painel_teto_{i + 1}", "#30363c"))
    # corrimaos do teto e tubo do aspersor no eixo (NB5680: "Sprinkler pipe")
    for s, lado in ((1, "BB"), (-1, "BE")):
        pts = [P(x, s * 620, teto(x) + 150) for x in (-3600, -1000, 1500, 3300, 3900)]
        for a, b in zip(pts[:-1], pts[1:]):
            pecas.append(pinta(barra(a, b, 16), f"corrimao_teto_{lado}_{len(pecas)}", "#c9ccd0"))
        for k, x in enumerate((-3500, -2300, -1100, 100, 1300, 2500, 3700)):
            pecas.append(pinta(barra(P(x, s * 620, teto(x) - 10), P(x, s * 620, teto(x) + 150), 12), f"montante_corrimao_{lado}_{k + 1}", "#c9ccd0"))
    asp = [P(x, 0, teto(x) + 200) for x in (-4560, -3000, 0, 2900, 3700, 4400, 4900)]
    for i, (a, b) in enumerate(zip(asp[:-1], asp[1:])):
        pecas.append(pinta(barra(a, b, 20), f"tubo_aspersor_{i + 1}", GALV))
    for k, x in enumerate((-3200, -1600, 0, 1600, 3200)):
        pecas.append(pinta(bd.Pos(*P(x, 0, teto(x) + 200)) * bd.Cylinder(30, 50), f"bico_aspersor_{k + 1}", "#8a6a2c"))
    pecas.append(pinta(bd.Pos(*P(-4560, -350, TETO + 130)) * bd.Cylinder(32, 120), "conector_linha_de_lavagem", "#8a6a2c"))
    # escotilha de vante (na descida da capota) e as duas de re, com cruz, na face de re (NB5680)
    xv = 4300
    pecas.append(pinta(bd.Pos(*P(xv, 0, teto(xv) + 30)) * bd.Rot(0, -24, 0) * bd.Box(650, 650, 40), "escotilha_de_vante", LARANJA_CAPOTA))
    pecas.append(pinta(bd.Pos(*P(xv + 120, 0, teto(xv) + 55)) * bd.Rot(0, -24, 0) * bd.Box(140, 30, 30), "punho_escotilha_de_vante", INOX))
    # torre do timoneiro com vidros em toda a volta (FD p. 6 e p. 100)
    tx, tl, hw, hoa = (TOWER["x0"] + TOWER["x1"]) / 2, TOWER["x1"] - TOWER["x0"], TOWER["hw"], 2920.0
    # Correcao de Gilney (11/12/2026): o timoneiro fica sob um DOMO todo de acrilico, com visao nos 360 graus; sentado, ele ve
    # o lado de fora da baleeira. Aro de base na cor da capota e domo transparente por cima (a cor "#bfe3f3" e tornada
    # transparente pelo simulador, em src/scene/modelos.ts). PROVISORIO: a forma (tronco de piramide de cantos vivos) e as
    # medidas continuam as da torre anterior, lidas por escala no NB5680.
    aro = bd.Pos(tx, 0, TETO - 40) * (bd.extrude(bd.Rectangle(tl + 60, 2 * hw + 60), amount=110) - bd.extrude(bd.Rectangle(tl - 40, 2 * hw - 40), amount=110))
    pecas.append(pinta(aro, "aro_do_domo", LARANJA_CAPOTA))
    base = bd.Pos(tx, 0, TETO + 70) * bd.extrude(bd.Rectangle(tl + 30, 2 * hw + 30), amount=hoa - TETO - 70, taper=7)
    oca = bd.Pos(tx, 0, TETO + 60) * bd.extrude(bd.Rectangle(tl + 10, 2 * hw + 10), amount=hoa - TETO - 80, taper=7)
    pecas.append(pinta(base - oca, "domo_de_acrilico", "#bfe3f3"))
    pecas.append(pinta(bd.Pos(tx + 100, 0, hoa + 40) * bd.Cylinder(45, 80), "lanterna_de_topo", "#fffbe8"))
    pecas.append(pinta(barra((tx - 250, 250, hoa), (tx - 250, 250, hoa + 600), 6), "antena_VHF", "#16191c"))
    return pecas


def gatos():
    """Gatos de liberacao KH6.5 (tools/cad/gato_kh65.py): corpo fixo, gato e trava de torcao moveis; no de re, a alavanca de
    liberacao com a trava, a lingueta hidrostatica e a cinta, por dentro da antepara de re. No fundo do casco, o atuador
    hidrostatico, ligado a trava por um cabo teleflex; outro teleflex leva o comando ao gato de vante."""
    import gato_kh65 as G
    from cabo_de_energia import cabo
    pecas, moveis = [], {}
    dist = (POPA_X + 85) - (-HOOK_X + G.EIXO[0] + G.U1 + 14)       # da chapa de ponta do gato de re ao plano da alavanca
    for s, nome in ((1, "VANTE"), (-1, "RE")):
        fixas, mov = G.conjunto(s > 0, dist)
        for q in fixas:
            m = bd.Pos(*P(s * HOOK_X, 0, HOOK_Y)) * q
            pecas.append(pinta(m, f"gato_{nome.lower()}_{q.label}", q.color))
        for k, (o, pp) in mov.items():
            no = {"GATO": f"GATO_{nome}_LINGUA", "TRAVA_DE_TORCAO": f"TRAVA_DE_TORCAO_{nome}", "ALAVANCA": "ALAVANCA_DE_LIBERACAO",
                  "LINGUETA": "LINGUETA_HIDROSTATICA", "CINTA": "CINTA_DE_SEGURANCA"}[k]
            moveis[no] = (bd.Pos(s * HOOK_X + o[0], o[1], HOOK_Y + o[2]), pp)
    # atuador hidrostatico no fundo do casco, a meia-nau para re (manual, fig. 2, pos. 4), e os cabos teleflex
    hx, hw, hy = -1500.0, -120.0, 25.0
    for q in G.atuador_hidrostatico():
        pecas.append(pinta(bd.Pos(hx, hw, hy) * q, q.label, q.color))
    xa, ya = POPA_X + 85, HOOK_Y + G.EIXO[1] + G.TORC_V
    pecas.append(pinta(cabo([(hx, hw, hy + 330), (hx, hw, 520), (xa + 60, hw, 520), (xa + 60, 40, 520), (xa + 60, 40, ya + 235)], r=6, raio=60), "cabo_teleflex_do_hidrostato", ESCURO))
    pecas.append(pinta(cabo([(xa - 14, -88, ya - 86), (xa - 14, -88, 560), (xa + 120, -200, 560), (HOOK_X - 420, -200, 560), (HOOK_X - 420, -60, 560),
                             (HOOK_X - 420, -60, HOOK_Y - 190), (HOOK_X - 330, -42, HOOK_Y - 150)], r=6, raio=50), "cabo_teleflex_do_gato_de_vante", ESCURO))
    esl = []
    for s in (1, -1):
        x = s * (HOOK_X + 205)
        esl += [pinta(bd.Pos(*P(x, 98, HOOK_Y - 40)) * bd.Rot(0, 90, 0) * bd.Torus(40, 12), f"manilha_inferior_{s}", AMARELO),
                pinta(bd.Pos(*P(x, 98, HOOK_Y + 390)) * bd.Box(50, 50, 700), f"pendente_{s}", GALV),
                pinta(bd.Pos(*P(x, 98, HOOK_Y + 790)) * bd.Rot(0, 90, 0) * bd.Torus(40, 12), f"manilha_superior_{s}", AMARELO)]
    moveis["ESLINGA_DE_MANUTENCAO"] = (bd.Pos(0, 0, 0), esl)
    return pecas, moveis


def escotilha():
    hr0 = 0.33
    tampa = [pinta(bd.Pos(*P(0, -30, -520)) * bd.Box(HATCH["w"] + 80, 45, 1040), "escotilha_tampa", LARANJA_CAPOTA),
             pinta(bd.Pos(*P(0, 5, -520)) * bd.Box(HATCH["w"] - 20, 20, 940), "escotilha_forro", BRANCO_INT),
             pinta(bd.Pos(*P(0, -70, -920)) * bd.Box(300, 30, 50), "escotilha_punho", INOX),
             pinta(bd.Pos(*P(0, -56, -300)) * bd.Box(500, 10, 12), "escotilha_reflex", "#e8ecee")]
    for i, x in enumerate((-300, 300)):
        tampa.append(pinta(bd.Pos(*P(x, -30, 0)) * bd.Rot(0, 90, 0) * bd.Cylinder(22, 120), f"escotilha_dobradica_{i + 1}", INOX))
    loc = bd.Pos(*P(HATCH["x"], -1100, 2240)) * bd.Rot(math.degrees(hr0), 0, 0)
    return loc, tampa


def interior():
    pecas = []
    # bancos laterais e central, encostos (N13067) e marcas de assento com cintos azul/laranja
    for s, lado in ((1, "BB"), (-1, "BE")):
        pecas.append(pinta(caixa(6400, 420, 420, (450, 780, s * 920)), f"banco_lateral_{lado}", BRANCO_INT))
        pecas.append(pinta(caixa(6400, 750, 50, (450, 1380, s * 1125)), f"encosto_lateral_{lado}", BRANCO_INT))
    pecas.append(pinta(caixa(5600, 420, 700, (900, 780, 0)), "banco_central", BRANCO_INT))
    pecas.append(pinta(caixa(5600, 750, 60, (900, 1380, 0)), "encosto_central", BRANCO_INT))
    k = 0
    for zc, face in ((-1100, 1), (1100, -1), (30, 1), (-30, -1)):
        for x in range(-2500, 3401, 500):
            k += 1
            pecas.append(pinta(caixa(50, 620, 8, (x, 1320, zc + face * 30)), f"cinto_{k}", "#1f4f9c" if k % 2 else "#ef7a1e"))
    for s in (1, -1):
        pecas.append(pinta(barra(P(-2600, s * 450, TETO - 200), P(3400, s * 450, TETO - 200), 14), f"corrimao_teto_interno_{s}", INOX))
    # compartimento do motor (SABB L3.139, 29 HP), tanque 215 L, baterias 2 x 12 V
    pecas.append(pinta(caixa(2100, 620, 800, (-3450, 880, 0)), "capo_do_motor", BRANCO_INT))
    pecas.append(pinta(caixa(800, 380, 400, (-2200, 750, 750)), "tanque_de_combustivel_215L", "#d9d3c0"))
    for i, x in enumerate((-2450, -2150)):
        pecas.append(pinta(caixa(260, 220, 170, (x, 720, -750)), f"bateria_{i + 1}", BORRACHA))
    pecas.append(pinta(caixa(30, 160, 160, (BATTERY[0] + 10, BATTERY[1], BATTERY[2])), "chave_das_baterias_caixa", "#30363c"))
    pecas.append(pinta(bd.Pos(*P(BATTERY[0] + 40, BATTERY[2], BATTERY[1])) * bd.Rot(0, 90, 0) * bd.Cylinder(45, 40), "chave_das_baterias_manopla", VERMELHO))
    # posto do timoneiro (FD p. 108): assento, painel de chaves, agulha, manete, cana do leme, caixa de liberacao
    tw1 = TOWER["x1"]
    pecas += [pinta(caixa(500, 500, 500, (HELM_X - 200, 1430, 0)), "pedestal_assento_timoneiro", "#2a2f35"),
              pinta(caixa(480, 80, 480, (HELM_X - 200, 1720, 0)), "assento_timoneiro", BORRACHA),
              pinta(caixa(100, 500, 500, (HELM_X - 420, 1950, 0)), "encosto_timoneiro", BORRACHA),
              pinta(caixa(50, 180, 600, (tw1 - 60, 2300, 0)), "painel_de_chaves", "#30363c"),
              pinta(bd.Pos(*P(tw1 - 100, -80, 2330)) * bd.Rot(0, 90, 0) * bd.Cylinder(60, 30), "agulha_magnetica", "#e9e9e2"),
              pinta(barra(P(HELM_X + 100, -320, 1860), P(HELM_X + 180, -320, 2040), 15), "manete_do_acelerador", BORRACHA),
              pinta(barra(P(HELM_X - 350, -120, 1800), P(HELM_X + 250, -120, 1800), 18), "cana_do_leme", GALV),
              pinta(bd.Pos(*P(BATTERY[0] + 0, 0, 0)) * bd.Box(1, 1, 1), "_marca", "#3a4047")]
    # volante e console do timoneiro (Gilney, 11/12/2026: painel com volante e demais elementos). PROVISORIO: forma e medidas;
    # o desenho do posto (FD p. 108) nao foi relido para isto.
    pecas += [pinta(caixa(160, 420, 620, (HELM_X + 420, 2010, 0)), "console_do_timoneiro", "#30363c"),
              pinta(barra(P(HELM_X + 340, 0, 2080), P(HELM_X + 250, 0, 2130), 16), "coluna_do_volante", GALV),
              pinta(bd.Pos(*P(HELM_X + 250, 0, 2130)) * bd.Rot(0, -62, 0) * bd.Torus(165, 14), "volante", BORRACHA),
              pinta(bd.Pos(*P(HELM_X + 250, 0, 2130)) * bd.Rot(0, -62, 0) * bd.Box(320, 22, 14), "raio_do_volante_1", GALV),
              pinta(bd.Pos(*P(HELM_X + 250, 0, 2130)) * bd.Rot(0, -62, 0) * bd.Box(22, 320, 14), "raio_do_volante_2", GALV),
              pinta(caixa(20, 60, 60, (HELM_X + 335, 2180, 200)), "botao_de_partida", "#1f9d4d"),
              pinta(caixa(20, 90, 140, (HELM_X + 335, 2170, -180)), "instrumentos", "#e9e9e2")]
    pecas.append(pinta(bd.Pos(*P(HANDLE[0], HANDLE[2], TETO + 20)) * bd.Cylinder(35, 80), "passagem_cabo_remoto_no_teto", GALV))
    pecas.append(pinta(caixa(360, 240, 120, (3600, 1700, -1050)), "caixa_primeiros_socorros", "#f3f2ee"))
    pecas.append(pinta(bd.Pos(*P(2900, 1120, 1300)) * bd.Cylinder(70, 420), "extintor", VERMELHO))
    for i, x in enumerate((-1500, 500, 2500)):
        pecas.append(pinta(caixa(300, 30, 100, (x, TETO - 90, 0)), f"luminaria_{i + 1}", "#fffbe8"))
    return [p for p in pecas if p.label != "_marca"]


@model
def baleeira_kiss1000():
    def colocado(loc, pecas, nome):
        g = loc * bd.Compound(children=pecas, label=nome)
        g.label = nome
        return g
    filhos = [bd.Compound(children=casco_e_capota(), label="CASCO_E_CAPOTA"),
              bd.Compound(children=acessorios(), label="ACESSORIOS_EXTERNOS"),
              bd.Compound(children=teto_e_torre(), label="TETO_E_TORRE"),
              bd.Compound(children=interior(), label="INTERIOR")]
    pg, moveis = gatos()
    filhos.append(bd.Compound(children=pg, label="GATOS"))
    for nome, (loc, pecas) in moveis.items():
        if nome.startswith("GATO_"):
            filhos.append(colocado(loc, pecas, nome))
        else:
            filhos.append(colocado(loc, pecas, nome))
    # portas de re: as duas "cruzes" da face de re sao portas que abrem para fora, com dobradicas na borda de fora; por
    # elas se alcanca o gato de re e o turco de re (informacao de bordo). Origem na linha das dobradicas.
    for sy, lado in ((1, "BB"), (-1, "BE")):
        w, h = PORTA_RE["w"], PORTA_RE["h"]
        m = -sy * w / 2          # do eixo das dobradicas para o centro da folha (no CAD, Y = -z)
        folha = bd.Pos(0, -m, 0) * bd.Box(34, w, h)
        try:
            folha = bd.fillet(folha.edges().filter_by(bd.Axis.X), 60)
        except Exception:
            pass
        pp = [pinta(folha, "folha", LARANJA_CAPOTA),
              pinta(bd.Pos(-20, -m, 0) * bd.Box(8, 70, 350), "cruz_a", "#f3f2ee"), pinta(bd.Pos(-20, -m, 0) * bd.Box(8, 350, 70), "cruz_b", "#f3f2ee"),
              pinta(bd.Pos(-34, -2 * m * .86, 0) * bd.Box(40, 30, 150), "punho", INOX),
              pinta(bd.Pos(-10, 0, h * .32) * bd.Cylinder(14, 90), "dobradica_1", INOX), pinta(bd.Pos(-10, 0, -h * .32) * bd.Cylinder(14, 90), "dobradica_2", INOX)]
        filhos.append(colocado(bd.Pos(POPA_X - 12, -sy * (PORTA_RE["z"] + w / 2), PORTA_RE["y"]), pp, f"PORTA_DE_RE_{lado}"))
    loc, tampa = escotilha()
    filhos.append(colocado(loc, tampa, "ESCOTILHA_LATERAL"))
    # tomada de carga das baterias (42 V): passa-cabo ao lado da escotilha, rabicho e conector (tools/cad/cabo_de_energia.py)
    from cabo_de_energia import tomada_da_baleeira
    filhos.append(bd.Compound(children=tomada_da_baleeira(meia_boca_capota), label="TOMADA_DE_CARGA"))
    # helice em tubulao com protecao (12) e leme
    xh = -HALF + 560
    filhos.append(pinta(bd.Pos(xh, 0, 420) * bd.Rot(0, 90, 0) * bd.Torus(340, 60), "TUBULAO_DA_HELICE", GALV))
    filhos.append(pinta(chapa_xz([(-320, -300), (0, -300), (0, 300), (-300, 300)], 30, 0).translate((-HALF + 400, 0, 420)), "LEME", GALV))
    filhos.append(colocado(bd.Pos(xh, 0, 420), [pinta(bd.Rot(0, 90, 0) * bd.Cylinder(60, 140), "cubo", "#8a6a2c")] +
                           [pinta(bd.Rot(k * 120, 0, 0) * bd.Pos(0, 0, 150) * bd.Rot(0, 20, 0) * bd.Box(40, 100, 270), f"pa_{k + 1}", "#8a6a2c") for k in range(3)], "HELICE"))
    # posto do timoneiro: alavanca de liberacao e lingueta (moveis), punho do cabo remoto
    # alca do cabo de acionamento interno (desenho do cabo de controle remoto do turco, enviado por Gilney em 11/12/2026):
    # argola oval (item 20), presilha (item 19) e sete bolas de peso (item 2) enfiadas no cabo, que facilitam a puxada.
    # Origem no centro da argola. PROVISORIO: medidas tiradas do desenho por proporcao (argola de 280 x 130 mm em fio de
    # 8 mm, bolas de 30 mm); a cor amarela da argola nao vem do desenho.
    arg = bd.Edge.make_ellipse(140, 65, bd.Plane(origin=(0, 0, 0), x_dir=(0, 0, 1), z_dir=(1, 0, 0)))
    punho = [pinta(bd.sweep(bd.Plane(origin=arg @ 0, z_dir=arg % 0) * bd.Circle(4), path=arg), "argola_da_alca", AMARELO),
             pinta(bd.Pos(0, 0, 152) * bd.Cylinder(9, 26), "presilha_da_argola", GALV)]
    punho += [pinta(bd.Pos(0, 0, 186 + i * 34) * bd.Sphere(15), f"bola_de_peso_{i + 1}", "#6a7077") for i in range(7)]
    punho.append(pinta(bd.Pos(0, 0, (165 + 660) / 2) * bd.Cylinder(3, 660 - 165), "cabo_remoto_3mm", GALV))
    filhos.append(colocado(bd.Pos(*P(HANDLE[0], HANDLE[2], HANDLE[1])), punho, "PUNHO_CABO_REMOTO"))
    return bd.Compound(children=filhos, label="baleeira_kiss1000")


if __name__ == "__main__":
    baleeira_kiss1000()
