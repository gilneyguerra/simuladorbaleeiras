"""Tripulante com EPI (boneco do simulador): corpo, cabeca com o relevo do rosto, capacete, abafadores, luvas e botas.

Cada peca e modelada NO REFERENCIAL DA SUA JUNTA (o mesmo de src/scene/operario.ts), para o simulador continuar
movendo as mesmas juntas: quadril, joelho, tornozelo, tronco, cabeca, ombro, cotovelo, punho e dedos.
Referencial do boneco: x para o lado, y para cima, z para a frente (m); no CAD: (x, -z, y) em mm.
Pecas M_ = homem, F_ = mulher; as demais servem aos dois (a mulher usa bracos e canelas afinados pelo simulador).
Gerar: cad run tools/cad/tripulante.py ; exportar: ver docs/MODELOS-3D.md
"""
import math
import build123d as bd
from cad import model
from cad.build123d import memo

from corpo import corpo, angulos, g

PELE, PANO, LUVA, BOTA, SOLA, BRANCO, CINZA, PRETO, VERM, FIO = "#c98f6c", "#b3231c", "#30312e", "#232323", "#0e0e0e", "#f4f5f6", "#9ea3a7", "#151515", "#b5201a", "#2a2c2e"


def S(x, y, z):
    """Ponto do boneco (m) -> CAD (mm)."""
    return (x * 1000, -z * 1000, y * 1000)


def pinta(s, nome, cor):
    s.label = nome
    s.color = cor
    return s


# ---------------------------------------------------------------- tronco, pescoco e membros
TRONCO_M = [[-.085, .100, .075, .080, 0], [-.05, .150, .104, .112, 0], [0, .176, .118, .128, 0], [.08, .160, .116, .108, .004],
            [.18, .164, .122, .106, .006], [.30, .180, .134, .112, .008], [.40, .188, .130, .118, .004], [.455, .198, .110, .110, 0],
            [.495, .190, .092, .096, 0], [.525, .150, .082, .088, 0], [.555, .096, .072, .078, 0], [.585, .064, .062, .066, .002]]
TRONCO_F = [[-.085, .104, .078, .084, 0], [-.05, .156, .108, .116, 0], [0, .188, .124, .134, 0], [.07, .170, .116, .112, 0],
            [.17, .134, .100, .096, .004], [.25, .146, .112, .100, .008], [.32, .160, .134, .104, .014], [.385, .164, .132, .108, .012],
            [.44, .168, .110, .106, .004], [.47, .176, .098, .098, 0], [.50, .166, .086, .090, 0], [.528, .130, .078, .084, 0], [.555, .086, .068, .074, 0], [.585, .058, .058, .060, .002]]
COXA_M = [[-.42, .066, .072], [-.30, .078, .086], [-.12, .091, .100], [0, .088, .098]]
COXA_F = [[-.42, .058, .064], [-.30, .074, .080], [-.12, .094, .100], [0, .094, .102]]
CANELA = [[-.42, .060, .064, .064], [-.36, .058, .062, .062], [-.28, .060, .060, .068], [-.16, .066, .064, .078], [-.05, .064, .068, .070], [0, .066, .072, .072]]
BRACO = [[-.29, .046, .048], [-.26, .047, .049], [-.16, .053, .056], [-.07, .059, .062], [0, .055, .058]]
ANTEBR = [[-.255, .036, .038], [-.18, .040, .043], [-.07, .048, .051], [0, .046, .048]]
PUNHO = [[-.272, .040, .040], [-.25, .043, .046], [-.20, .048, .051], [-.12, .056, .059], [-.10, .059, .062]]
PESCOCO = [[-.07, .060, .058, .062], [-.02, .051, .050, .054], [.03, .050, .050, .054], [.07, .054, .054, .058]]


def sb(v, a, b, w):
    """Degrau suave: 1 entre a e b, com bordas de largura w."""
    return 0.5 * (math.tanh((v - a) / w) - math.tanh((v - b) / w))


def dobras(ys, amp):
    """Dobras do tecido em volta de um membro (cotovelo, joelho): aneis rasos, mais fundos de um lado."""
    def r(t, y):
        return sum(amp * g(y, yi, .007) * (.55 + .45 * math.cos(t + 1.3 * i)) for i, yi in enumerate(ys))
    return r


def relevo_tronco(t, y):
    a = abs(t)
    d = .0032 * sb(a, .30, .83, .05) * sb(y, .272, .388, .008)           # bolsos do peito
    d += .0016 * sb(a, .28, .85, .05) * sb(y, .352, .392, .006)          # abas dos bolsos
    d -= .0040 * g(y, .088, .011)                                         # elastico da cintura
    d += .0030 * g(y, .125, .026) + .0025 * g(y, .05, .02)                # folga do tecido acima e abaixo do elastico
    d += .0012 * g(y, .20, .01) * (.5 + .5 * math.cos(2 * t)) + .0012 * g(y, .245, .01) * (.5 + .5 * math.cos(2 * t + 1.9))   # dobras
    return d * min(1.0, (.585 - y) / .03)


def relevo_coxa(t, y):
    return .0045 * sb(abs(t), -1, 1.30, .10) * sb(y, -.50, -.382, .008) + dobras((-.335, -.36), .0020)(t + math.pi, y)   # comeco da joelheira; dobras atras do joelho


def relevo_canela(t, y):
    return (.0050 * sb(abs(t), -1, 1.30, .10) * sb(y, -.172, .06, .008)   # joelheira
            + dobras((-.335, -.365, -.39), .0022)(t, y))                  # tecido franzido sobre o cano da bota


@memo
def tronco(fem):
    return corpo(TRONCO_F if fem else TRONCO_M, passo=0.008, ts=angulos(48, 0, math.pi), base=0.03, n=2.3, relevo=relevo_tronco)


@memo
def membro(nome):
    c, kw = {"coxa_m": (COXA_M, dict(topo=.06, base=.04, relevo=relevo_coxa)), "coxa_f": (COXA_F, dict(topo=.06, base=.04, relevo=relevo_coxa)), "canela": (CANELA, dict(topo=.04, relevo=relevo_canela)),
             "braco": (BRACO, dict(topo=.028, base=.04, relevo=dobras((-.245, -.215, -.19), .0022))), "antebr": (ANTEBR, dict(topo=.04, relevo=dobras((-.035, -.065), .0020))), "punho": (PUNHO, {}), "pescoco": (PESCOCO, dict(passo=.014))}[nome]
    return corpo(c, **{"passo": 0.008 if "relevo" in kw else 0.02, **kw})


# ---------------------------------------------------------------- cabeca: cranio e relevo do rosto
CABECA_M = [[-.108, .030, .040, .030, .032], [-.094, .045, .058, .044, .024], [-.075, .058, .073, .058, .015], [-.050, .068, .082, .073, .008],
            [-.02, .075, .088, .085, .004], [.02, .0765, .090, .092, 0], [.055, .077, .092, .096, 0], [.09, .072, .086, .092, 0], [.115, .054, .064, .070, 0]]
CABECA_F = [[-.108, .026, .036, .028, .032], [-.094, .040, .053, .042, .024], [-.075, .054, .069, .056, .015], [-.050, .065, .079, .071, .008],
            [-.02, .073, .086, .084, .004], [.02, .075, .089, .091, 0], [.055, .076, .091, .095, 0], [.09, .071, .085, .091, 0], [.115, .053, .063, .069, 0]]


def relevo_rosto(fem):
    kn, kb, kq = (.82, .35, .5) if fem else (1.0, 1.0, 1.0)      # nariz, arcada da sobrancelha, queixo
    kl = 1.25 if fem else 1.0                                     # labios

    def r(t, y):
        a, d = abs(t), 0.0
        if -.040 < y < .026:                                      # nariz: dorso do nasio a ponta e a base, por baixo
            if y > -.027:
                k = (.026 - y) / .053
                h, w = .0235 * kn * k ** 1.3, .070 + .050 * k
            else:
                k = (y + .040) / .013
                h, w = .0235 * kn * k ** .55, .120 - .02 * (1 - k)
            d += h * math.exp(-(a / w) ** 2.4)
        d += .0062 * kn * g(a, .128, .052) * g(y, -.0295, .0072)   # asas do nariz
        d += .0045 * kb * g(y, .041, .011) * g(a, .34, .30)        # arcada da sobrancelha
        d -= .0020 * g(y, .023, .008) * g(a, 0, .12)               # nasio
        d -= .0078 * g(a, .375, .17) * g(y, .012, .0145)           # orbitas
        d += .0044 * g(a, .375, .105) * g(y, .012, .0078)          # globo e palpebras
        d += .0036 * g(a, .66, .24) * g(y, -.010, .022)            # macas do rosto
        d += .0035 * g(a, 0, .36) * g(y, -.053, .020)              # volume da boca
        d += .0040 * kl * g(a, 0, .185) * g(y, -.0478, .0046)      # labio de cima
        d += .0046 * kl * g(a, 0, .16) * g(y, -.0597, .0056)       # labio de baixo
        d -= .0030 * g(a, 0, .24) * g(y, -.0535, .0028)            # linha da boca
        d -= .0014 * g(a, 0, .035) * g(y, -.0425, .0042)           # filtro
        d -= .0030 * g(a, 0, .20) * g(y, -.0705, .0062)            # sulco sob o labio
        d += .0055 * kq * g(a, 0, .24) * g(y, -.092, .014)         # queixo
        d -= .0012 * g(a, .275, .05) * g(y, -.046, .012)           # sulco nasolabial
        d -= .0020 * g(a, 1.05, .25) * g(y, .03, .03)              # temporas
        return d * min(1.0, (y + .108) / .012, (.115 - y) / .012)   # some nas pontas, onde as calotas fecham
    return r


def angulos_rosto(n=72, k=0.68):
    """Pontos mais juntos na frente (rosto) e emenda nas costas."""
    us = [-math.pi + 2 * math.pi * i / n for i in range(n)]
    return [u - k * math.sin(u) for u in us]


@memo
def cabeca(fem):
    return corpo(CABECA_F if fem else CABECA_M, passo=0.0025, ts=angulos_rosto(), relevo=relevo_rosto(fem), topo=0.013, base=0.010)


# ---------------------------------------------------------------- mao (luva): palma, dedos e polegar
@memo
def mao(nome):
    if nome == "palma":    # espessura em x, largura em z
        return bd.Pos(*S(0, 0, .004)) * corpo([[-.092, .0125, .040], [-.07, .0160, .044], [-.035, .0190, .042], [0, .0215, .032], [.012, .021, .030]], passo=.008, base=.008, n=2.6)
    c = {"dedo1": [[-.046, .0095, .0098], [-.02, .0102, .0105], [0, .0108, .011]], "dedo2": [[-.036, .0078, .008], [-.015, .0088, .009], [0, .0095, .0098]],
         "polegar1": [[-.044, .0110, .0115], [-.02, .0125, .013], [0, .0135, .014]], "polegar2": [[-.034, .0095, .010], [-.015, .0105, .011], [0, .0112, .0115]]}[nome]
    return corpo(c, passo=.008, ts=angulos(12, 0, math.pi), topo=.007, base=.008)


# ---------------------------------------------------------------- bota: cano com biqueira e sola
def _zz(rows):
    return [[y, rx, (z1 - z0) / 2, (z1 - z0) / 2, (z0 + z1) / 2] for y, rx, z0, z1 in rows]


@memo
def bota(nome):
    if nome == "sola":
        s = corpo(_zz([[-.080, .0510, -.097, .188], [-.068, .0540, -.100, .192], [-.055, .0545, -.100, .193]]), passo=.0125, ts=angulos(32, 0, math.pi), n=2.5)
        return s - (bd.Pos(*S(0, -.0795, .025)) * bd.Box(140, 55, 9))      # rebaixo entre o salto e a planta
    c = corpo(_zz([[-.056, .0520, -.096, .189], [-.035, .0520, -.097, .189], [-.012, .0500, -.095, .176], [.005, .0480, -.090, .134],
                   [.022, .0470, -.082, .086], [.045, .0460, -.068, .050], [.09, .0460, -.062, .046]]), passo=.0073, ts=angulos(32, 0, math.pi), n=2.4)
    return c


def bota_inteira():
    return bota("cano")


# ---------------------------------------------------------------- capacete (referencial do grupo do capacete)
@memo
def capacete(leve=False):
    fora = [(0, 158), (45, 153), (80, 137), (103, 110), (114, 80), (118, 52)]
    dentro = [(114.5, 52), (110.5, 80), (99.5, 108), (77, 133.5), (44, 149.5), (0, 154.5)]
    pl = bd.Plane.XZ
    e1 = bd.Spline(*[pl.from_local_coords(p) for p in fora], tangents=[(1, 0, 0), (0, 0, -1)])
    aba = bd.Polyline(*[pl.from_local_coords(p) for p in [(118, 52), (121, 45), (133, 41.5), (136.5, 39), (135.5, 36), (119, 39.5), (114.5, 46), (114.5, 52)]])
    e3 = bd.Spline(*[pl.from_local_coords(p) for p in dentro], tangents=[(0, 0, 1), (-1, 0, 0)])
    e4 = bd.Line(pl.from_local_coords((0, 154.5)), pl.from_local_coords((0, 158)))
    casco = bd.revolve(bd.Face(bd.Wire([e1, *aba.edges(), e3, e4])), bd.Axis.Z)
    # pala: meia elipse a frente, levemente caida, com as bordas arredondadas
    el = bd.Plane.XY * bd.Ellipse(116, 60)
    meia = bd.extrude(el & (bd.Pos(0, -40, 0) * bd.Rectangle(300, 80)), amount=5)
    if not leve:
        try:
            meia = bd.fillet(meia.edges(), 2.0)
        except Exception:
            pass
    pala = bd.Pos(*S(0, .0365, .083)) * bd.Rot(-6, 0, 0) * meia
    pecas = [casco, pala]
    if leve:
        return bd.Compound(children=pecas)
    for x, R, rr in ((0, 113.5, 5.2), (-42, 105.5, 4.6), (42, 105.5, 4.6)):   # nervuras do casco
        t = bd.Pos(x, 0, 46) * bd.Rot(0, 90, 0) * bd.Torus(R, rr)
        pecas.append(t & (bd.Pos(x, 0, 46 + 100) * bd.Box(40, 300, 200)))
    for sx in (-1, 1):                                                     # encaixes laterais dos abafadores
        b = bd.Box(10, 36, 22)
        try:
            b = bd.fillet(b.edges(), 3)
        except Exception:
            pass
        pecas.append(bd.Pos(*S(sx * .119, .058, 0)) * b)
    return bd.Compound(children=pecas)


# ---------------------------------------------------------------- abafador de ouvido (lado +x; referencial da cabeca)
@memo
def abafador(nome, leve=False):
    cx, cy, cz = .112, -.012, -.004
    if nome == "concha":
        pl = bd.Plane.XZ   # local: (x para fora, raio)
        sp = bd.Spline(*[pl.from_local_coords(p) for p in [(-4, 50), (9, 49), (19, 40.5), (24.5, 23), (26.5, 0)]], tangents=[(1, 0, 0), (0, 0, -1)])
        face = bd.Face(bd.Wire([sp, *bd.Polyline(pl.from_local_coords((26.5, 0)), pl.from_local_coords((-4, 0)), pl.from_local_coords((-4, 50))).edges()]))
        c = bd.revolve(face, bd.Axis.X)
        tampa = bd.Pos(25, 0, 0) * bd.Rot(0, 90, 0) * bd.Cylinder(15, 5)
        try:
            tampa = bd.fillet(tampa.edges(), 1.8)
        except Exception:
            pass
        c = bd.scale(c if leve else bd.Compound(children=[c, tampa]), by=(1, .98, 1.18))
        return bd.Pos(*S(cx - .012, cy, cz)) * c
    if nome == "almofada":
        return bd.Pos(*S(.090, cy, cz)) * bd.scale(bd.Rot(0, 90, 0) * bd.Torus(36, 15), by=(1, 1, 1.18))
    if nome == "friso":
        return bd.Pos(*S(.0985, cy, cz)) * bd.scale(bd.Rot(0, 90, 0) * bd.Torus(46.5, 3.4), by=(1, .98, 1.18))
    if leve:
        return bd.Compound(children=[bd.Pos(*S(.1345, .034, cz + dz)) * bd.Rot(0, 7, 0) * bd.Cylinder(3.2, 90) for dz in (-.014, .014)]
                           + [bd.Pos(*S(.1395, cy, cz)) * bd.Rot(0, 90, 0) * bd.Cylinder(8.5, 9), bd.Pos(*S(.1245, .082, cz)) * bd.Box(15, 36, 34)])
    pecas = []                                                             # haste: garfo de arame, pino e presilha
    for dz in (-.014, .014):
        cam = bd.Spline(S(.127, .078, cz + dz), S(.1345, .045, cz + dz), S(.1395, .008, cz + dz), S(.139, cy, cz + dz * .25))
        pecas.append(bd.sweep(bd.Plane(origin=cam @ 0, z_dir=cam % 0) * bd.Circle(3.2), path=cam))
    pecas.append(bd.Pos(*S(.1395, cy, cz)) * bd.Rot(0, 90, 0) * bd.Cylinder(8.5, 9))
    b = bd.Box(15, 36, 34)
    try:
        b = bd.fillet(b.edges(), 4)
    except Exception:
        pass
    pecas.append(bd.Pos(*S(.1245, .082, cz)) * b)
    return bd.Compound(children=pecas)


# ---------------------------------------------------------------- gola com lapelas e bolso da coxa
@memo
def gola(leve=False):
    pl = bd.Plane.XZ   # (raio, altura) no referencial do tronco
    perfil = bd.Face(bd.Wire.make_polygon([pl.from_local_coords(p) for p in [(99, 520), (104, 522), (79, 590), (73, 589)]], close=True))
    banda = bd.Rot(0, 0, -90 + 26) * bd.revolve(perfil, bd.Axis.Z, revolution_arc=308)   # aberta na frente (-Y do CAD)
    pecas = [banda]
    for sx in (-1, 1):
        lp = bd.Box(58, 70, 8)
        try:
            if leve:
                raise ValueError
            lp = bd.fillet(lp.edges(), 3.5)
        except Exception:
            pass
        # rotacoes do simulador (x .55, y -sx*.5, z sx*.25) no CAD: x -> X, y -> Z, z -> -Y
        loc = bd.Pos(*S(sx * .047, .528, .083)) * bd.Rot(0, 0, math.degrees(-sx * .42)) * bd.Rot(math.degrees(1.02), 0, 0) * bd.Rot(0, math.degrees(-sx * .2), 0)
        pecas.append(loc * lp)
    return bd.Compound(children=pecas)


@memo
def bolso(nome, leve=False):
    b = bd.Box(30, 130, 150) if nome == "bolso" else bd.Pos(0, 0, 0) * bd.Box(36, 136, 45)
    try:
        if leve:
            raise ValueError
        b = bd.fillet(b.edges(), 9 if nome == "bolso" else 6)
    except Exception:
        pass
    return b


# ---------------------------------------------------------------- lista das pecas e exportacao
# nome, forma, cor, tipo ("loft" ou "duro"), grade fina (nu, nv), grade leve, referencia do UV (rx, rz, cz, y0, y1), tampas (base, topo)
def pecas(leve=False):
    L, D = "loft", "duro"
    P = [
        ("M_TRONCO", tronco(False), PANO, L, (64, 72), (24, 22), (.18, .12, 0, -.06, .57), (0, 1)),
        ("F_TRONCO", tronco(True), PANO, L, (64, 72), (24, 22), (.18, .12, 0, -.06, .57), (0, 1)),
        ("PESCOCO", membro("pescoco"), PELE, L, (24, 8), (10, 3), None, (0, 0)),
        ("GOLA", gola(leve), PANO, D, (.6, .4), (1.5, .5), None, None),
        ("M_CABECA", cabeca(False), PELE, L, (80, 100), (28, 32), (.0765, .090, 0, -.115, .128), (0, 0)),
        ("F_CABECA", cabeca(True), PELE, L, (80, 100), (28, 32), (.075, .089, 0, -.115, .128), (0, 0)),
        ("M_COXA", membro("coxa_m"), PANO, L, (28, 40), (12, 10), (.085, .09, 0, -.44, .05), (0, 0)),
        ("F_COXA", membro("coxa_f"), PANO, L, (28, 40), (12, 10), (.085, .09, 0, -.44, .05), (0, 0)),
        ("CANELA", membro("canela"), PANO, L, (28, 40), (12, 10), (.07, .075, 0, -.42, .03), (1, 0)),
        ("BRACO", membro("braco"), PANO, L, (24, 32), (10, 8), (.055, .057, 0, -.30, .03), (0, 0)),
        ("ANTEBRACO", membro("antebr"), PANO, L, (22, 28), (10, 6), (.045, .047, 0, -.25, .02), (1, 0)),
        ("PUNHO_DA_LUVA", membro("punho"), LUVA, L, (22, 8), (10, 3), (.05, .052, 0, -.272, -.1), (1, 1)),
        ("PALMA", mao("palma"), LUVA, L, (20, 12), (8, 4), None, (0, 1)),
        ("DEDO_1", mao("dedo1"), LUVA, L, (10, 6), (5, 2), None, (0, 0)), ("DEDO_2", mao("dedo2"), LUVA, L, (10, 6), (5, 2), None, (0, 0)),
        ("POLEGAR_1", mao("polegar1"), LUVA, L, (10, 6), (5, 2), None, (0, 0)), ("POLEGAR_2", mao("polegar2"), LUVA, L, (10, 6), (5, 2), None, (0, 0)),
        ("BOTA", bota_inteira(), BOTA, L, (44, 26), (16, 8), None, (0, 1)),
        ("BOTA_SOLA", bota("sola"), SOLA, D, (.4, .3), (2.0, .9), None, None),
        ("CAPACETE", capacete(leve), BRANCO, D, (.8, .42), (1.0, .34), None, None),
        ("ABAFADOR_CONCHA", abafador("concha"), CINZA, D, (.4, .4), (1.2, .5), None, None),
        ("ABAFADOR_ALMOFADA", abafador("almofada"), PRETO, D, (.5, .5), (1.5, .62), None, None),
        ("ABAFADOR_FRISO", abafador("friso"), VERM, D, (.6, .7), None, None, None),
        ("ABAFADOR_HASTE", abafador("haste", leve), FIO, D, (.5, .7), (1.0, 1.0), None, None),
        ("BOLSO_DA_COXA", bolso("bolso", leve), PANO, D, (1.0, .7), (2.0, 1.0), None, None),
        ("ABA_DO_BOLSO", bolso("aba", leve), PANO, D, (1.0, .7), (2.0, 1.0), None, None),
    ]
    return [p for p in P if p[5 if leve else 4] is not None]


def exporta(pasta):
    import os
    import numpy as np
    from corpo import malha_loft, malha_dura, grava_glb
    for nivel, arq in ((0, "tripulante.glb"), (1, "tripulante-leve.glb")):
        out, tot = [], 0
        for nome, forma, cor, tipo, fina, leve, uv, tampas in pecas(bool(nivel)):
            gr = leve if nivel else fina
            if tipo == "loft":
                pos, nor, uvs, tri = malha_loft(forma, gr[0], gr[1], uv, bool(tampas[0]), bool(tampas[1]))
            else:
                pos, nor, uvs, tri = malha_dura(forma, gr[0], gr[1])
            if nome == "BOTA":                                             # biqueira: os triangulos a frente do corte
                cz = pos[tri].mean(axis=1)[:, 2]
                for nm, sel in (("BOTA_CANO", cz <= .112), ("BOTA_BIQUEIRA", cz > .112)):
                    out.append((nm, pos, nor, uvs, tri[sel])); tot += int(sel.sum())
                continue
            out.append((nome, pos, nor, uvs, tri)); tot += len(tri)
            print(f"  {nome}: {len(tri)}")
        grava_glb(os.path.join(pasta, arq), out)
        print(arq, "triangulos de todas as pecas:", tot)


@model
def tripulante():
    filhos = []
    for nome, s, cor, *_ in pecas():
        if isinstance(s, bd.Compound) and len(s.children):
            for c in s.children:
                c.color = cor
        filhos.append(pinta(s, nome, cor))
    return bd.Compound(children=filhos, label="tripulante")


if __name__ == "__main__":
    import os, sys
    tripulante()
    if "exporta" in sys.argv:
        exporta(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "modelos"))
