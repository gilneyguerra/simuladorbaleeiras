"""Escada quebra-peito (escada de embarque de cabo e degraus de madeira) da estacao das balsas, pelas fotos de referencia
enviadas por Gilney em 11/12/2026 e pelo padrao desse tipo de escada (ISO 799 / SOLAS): degraus de madeira de lei de
525 x 115 x 28 mm, com ranhuras antiderrapantes, a cada 310 mm; dois cabos de fibra torcida de 20 mm de cada lado, passando
por furos do degrau; calcos com amarracao acima e abaixo de cada degrau; os 4 degraus de baixo em borracha; travessoes de
1,8 m para a escada nao torcer; sapatilhas e manilhas no alto.

Pecas soltas, cada uma na sua origem (m, y para cima, x ao longo do degrau, z para fora do costado); o simulador as repete
para montar a escada ENROLADA (pilha sob a lona) e ABERTA (pendurada no costado): src/scene/Route.tsx.
Gerar: cad run tools/cad/escada_quebra_peito.py exporta   -> src/modelos/escada-quebra-peito.glb
"""
import math
import build123d as bd
from cad import model
from cad.build123d import memo

PASSO, COMP, LARG, ESP, COMP_TRAV = 310.0, 525.0, 115.0, 28.0, 1800.0
XC, ZC, RC = 200.0, 24.0, 10.0                      # furos dos cabos: meia distancia em x, em z, e raio do cabo
MADEIRA, BORRACHA, CABO, ACO, LONA = "#8a4a3a", "#1c1c1e", "#c8ad74", "#b9bcc0", "#d9682c"


def pinta(s, nome, cor):
    s.label, s.color = nome, cor
    return s


def _furos(s, esp):
    for sx in (-1, 1):
        for sz in (-1, 1):
            s = s - bd.Pos(sx * XC, sz * ZC, 0) * bd.Cylinder(RC + 1.5, esp + 10)
    return s


@memo
def degrau(comp=COMP):
    """Degrau de madeira (ou travessao): cantos arredondados, 5 ranhuras antiderrapantes em cima, 4 furos dos cabos."""
    s = bd.Box(comp, LARG, ESP)
    try:
        s = bd.fillet(s.edges().filter_by(bd.Axis.X), 5)
    except Exception:
        pass
    for i in range(5):
        s = s - bd.Pos(0, -40 + i * 20, ESP / 2) * bd.Box(comp + 10, 5, 5)
    return _furos(s, ESP)


@memo
def degrau_borracha():
    """Degrau de borracha moldada (os 4 de baixo): mais espesso, pontas arredondadas e frisos atravessados."""
    s = bd.Box(COMP, LARG, 34)
    try:
        s = bd.fillet(s.edges().filter_by(bd.Axis.Z), 22)
    except Exception:
        pass
    for i in range(13):
        s = s - bd.Pos(-150 + i * 25, 0, 17) * bd.Box(8, LARG - 24, 6)
    return _furos(s, 34)


@memo
def calcos():
    """Calcos dos dois lados: cunha entre os dois cabos, acima e abaixo do degrau, com a amarracao em volta dos cabos."""
    pecas = []
    for sx in (-1, 1):
        pecas.append(bd.Pos(sx * XC, 0, ESP / 2 + 26) * bd.Box(30, 2 * ZC - 2 * RC + 4, 52))
        pecas.append(bd.Pos(sx * XC, 0, -ESP / 2 - 20) * bd.Box(30, 2 * ZC - 2 * RC + 4, 40))
        for z in (ESP / 2 + 44, ESP / 2 + 14, -ESP / 2 - 26):
            am = bd.Pos(sx * XC, 0, z) * (bd.Box(2 * RC + 10, 2 * ZC + 2 * RC + 8, 12) - bd.Box(2 * RC - 2, 2 * ZC + 2 * RC - 4, 20))
            pecas.append(am)
    return bd.Compound(children=pecas)


@memo
def cabo(comp=PASSO):
    """Trecho de cabo de 3 pernas torcidas: secao de 3 lobulos que gira ao longo do comprimento (loft). Origem na base."""
    objs, n = [], round(comp / 10)
    for i in range(n + 1):
        z = comp * i / n
        fi = 2 * math.pi * z / 95.0
        pts = [((RC * (.84 + .16 * math.cos(3 * (t - fi)))) * math.cos(t), (RC * (.84 + .16 * math.cos(3 * (t - fi)))) * math.sin(t), z)
               for t in [2 * math.pi * k / 18 for k in range(18)]]
        objs.append(bd.Wire([bd.Spline(*pts, periodic=True)]))
    return bd.Solid.make_loft(objs)


@memo
def alca():
    """Meia volta de cabo que liga um degrau ao seguinte na pilha enrolada. Origem no centro da volta."""
    return bd.Rot(90, 0, 0) * bd.Torus(26, RC) & (bd.Pos(40, 0, 0) * bd.Box(80, 60, 120))


@memo
def manilha():
    """Manilha curva com pino, presa ao olhal da borda. Origem no pino."""
    u = bd.Pos(0, 0, 55) * bd.Rot(90, 0, 0) * bd.Torus(30, 9) & (bd.Pos(0, 0, 100) * bd.Box(120, 40, 90))
    pernas = [bd.Pos(sx * 30, 0, 27.5) * bd.Cylinder(9, 55) for sx in (-1, 1)]
    pino = bd.Rot(0, 90, 0) * bd.Cylinder(8, 96)
    return bd.Compound(children=[u, *pernas, pino, bd.Pos(46, 0, 0) * bd.Rot(0, 90, 0) * bd.Cylinder(13, 10)])


@memo
def sapatilha():
    """Olhal do cabo com sapatilha de aco (alto de cada cabo). Origem no centro do olhal."""
    return bd.Rot(90, 0, 0) * bd.Torus(26, 6)


@memo
def lona():
    """Lona laranja que cobre a escada enrolada: capa de cantos arredondados, com saia e duas cintas. Origem no centro da base."""
    c = bd.Pos(0, 0, 480) * bd.Box(1050, 900, 960)
    try:
        c = bd.fillet(c.edges().group_by(bd.Axis.Z)[-1], 90)
        c = bd.fillet(c.edges().filter_by(bd.Axis.Z), 70)
    except Exception:
        pass
    saia = bd.Pos(40, 30, 110) * bd.Box(1020, 960, 220)
    try:
        saia = bd.fillet(saia.edges().filter_by(bd.Axis.Z), 60)
    except Exception:
        pass
    return bd.Compound(children=[c, saia])


@memo
def cintas():
    return bd.Compound(children=[bd.Pos(0, 0, z) * (bd.Box(1066, 916, 40) - bd.Box(1040, 890, 60)) for z in (300, 640)])


def pecas():
    L, D = "loft", "duro"
    return [("DEGRAU", degrau(), MADEIRA, D), ("DEGRAU_DE_BORRACHA", degrau_borracha(), BORRACHA, D), ("TRAVESSAO", degrau(COMP_TRAV), MADEIRA, D),
            ("CALCOS", calcos(), "#6b3a2c", D), ("CABO", cabo(), CABO, L), ("ALCA_DE_CABO", alca(), CABO, D), ("MANILHA", manilha(), ACO, D),
            ("SAPATILHA", sapatilha(), ACO, D), ("LONA", lona(), LONA, D), ("CINTAS_DA_LONA", cintas(), "#17191b", D)]


def exporta(pasta):
    import os
    from corpo import malha_loft, malha_dura, grava_glb
    out = []
    for nome, forma, cor, tipo in pecas():
        pos, nor, uv, tri = malha_loft(forma, 9, 31) if tipo == "loft" else malha_dura(forma, 0.5, 0.5)
        out.append((nome, pos, nor, uv, tri)); print(f"  {nome}: {len(tri)}")
    grava_glb(os.path.join(pasta, "escada-quebra-peito.glb"), out)


@model
def escada_quebra_peito():
    """Trecho montado para conferencia: 6 degraus (2 de borracha, 1 travessao) com cabos e calcos."""
    filhos = []
    for j in range(6):
        loc = bd.Pos(0, 0, j * PASSO)
        d = degrau_borracha() if j < 2 else degrau(COMP_TRAV) if j == 4 else degrau()
        filhos.append(pinta(loc * d, f"degrau_{j + 1}", BORRACHA if j < 2 else MADEIRA))
        filhos.append(pinta(loc * calcos(), f"calcos_{j + 1}", "#6b3a2c"))
        for sx in (-1, 1):
            for sz in (-1, 1):
                filhos.append(pinta(loc * bd.Pos(sx * XC, sz * ZC, 0) * cabo(), f"cabo_{j + 1}_{sx}_{sz}", CABO))
    return bd.Compound(children=filhos, label="escada_quebra_peito")


if __name__ == "__main__":
    import os, sys
    escada_quebra_peito()
    if "exporta" in sys.argv:
        exporta(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "modelos"))
