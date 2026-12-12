"""Cabo de energia (carga das baterias, 42 V) da baleeira KISS1000, pelas fotos de bordo de 11/12/2026 (Gilney).

O que as fotos mostram: a baleeira tem um passa-cabo na capota, ao lado do canto de cima da escotilha lateral (lado de re),
de onde desce um rabicho com o conector da baleeira. A extensao chega pelo guarda-corpo de cima da plataforma de embarque,
presa com fita amarela, e termina num plugue de borracha com abracadeiras, que fica ligado no conector da baleeira. No
montante do guarda-corpo ha uma caixa de inox com a etiqueta laranja "42V".

Modelos:
  tomada_da_baleeira(meia_boca) - pecas que ficam NA BALEEIRA (passa-cabo, rabicho, conector com abracadeira e corrente de
                                  retencao). Entram no baleeira-kiss1000.glb (no TOMADA_DE_CARGA).
  cabo_de_energia               - pecas da ESTACAO, no referencial da baleeira estivada: CAIXA_42V, CABO_NO_GUARDA_CORPO,
                                  PLUGUE_LIGADO (extensao ate a tomada), PLUGUE_SOLTO (extensao pendurada no guarda-corpo) e o texto
                                  da etiqueta em duas versoes (TEXTO_42V e TEXTO_42V_ESPELHADO).
  cabo_de_energia_conferencia   - os dois juntos, com o montante e o guarda-corpo, so para conferir.

Referencial: o da baleeira (x a vante, y acima da quilha, z para bombordo; a escotilha fica em z negativo), em mm.
PROVISORIO: nenhuma peca tem cota em desenho; as medidas foram tiradas das fotos por proporcao (a tira da moldura da
escotilha tem cerca de 60 mm de largura).
"""
import math

import build123d as bd
from cad import model

from comum import P, pinta, INOX, AMARELO, BORRACHA

X_TOM, Y_PASSA = -650.0, 2200.0          # passa-cabo: 100 mm a re da tampa da escotilha, na altura das dobradicas
Y_ENGATE = 1880.0                        # plano de engate entre o conector da baleeira e o plugue da extensao
# guarda-corpo da plataforma de embarque (Station.tsx: trecho de x = -0,45, de z = -4,20 a -3,05, pe a 2,64 m), aqui no
# referencial da baleeira estivada (quilha a 1,380 m do conves e centro a 1,412 m do costado)
POSTE_X, POSTE_Z, POSTE_Z2 = -450.0, -1638.0, -2788.0
PE_Y, TOPO_Y, MEIO_Y, R_POSTE, R_TUBO = 1260.0, 2360.0, 1865.0, 30.0, 28.0
CX = dict(x=-590.0, y=1980.0, z=-1638.0, l=200.0, h=200.0, p=110.0)      # caixa de 42 V: centro, largura, altura, profundidade
R_CABO = 8.0
PRETO, BRONZE, LARANJA_ETQ, FITA = "#15171a", "#8a6a3a", "#f07a1e", "#e9c21a"


def Q(x, y, z):
    """Ponto (x, y, z) do referencial da baleeira -> CAD."""
    return P(x, z, y)


def _tubo(caminho, r):
    o, t = caminho @ 0, caminho % 0
    return bd.sweep(bd.Plane(origin=o, z_dir=t) * bd.Circle(r), path=caminho)


def cabo(pts, r=R_CABO, raio=45.0):
    """Cabo por uma poligonal com os cantos arredondados."""
    return _tubo(bd.FilletPolyline(*[bd.Vector(*p) for p in pts], radius=raio), r)


def cabo_curvo(pts, t0=None, t1=None, r=R_CABO):
    """Cabo frouxo: curva suave pelos pontos, com as tangentes das pontas."""
    tg = None if t0 is None else [bd.Vector(*t0), bd.Vector(*t1)]
    return _tubo(bd.Spline(*[bd.Vector(*p) for p in pts], tangents=tg), r)


def abracadeira(r, z, larg=13.0, ang=0.0):
    """Abracadeira de fita com parafuso sem-fim, em volta do eixo Z local, na altura z."""
    fita = bd.Pos(0, 0, z) * (bd.Cylinder(r + 1.2, larg) - bd.Cylinder(r - 0.5, larg + 2))
    casa = bd.Rot(0, 0, ang) * (bd.Pos(r + 5, 0, z) * bd.Box(11, 15, larg + 1))
    paraf = bd.Rot(0, 0, ang) * (bd.Pos(r + 5, 0, z) * bd.Rot(90, 0, 0) * bd.Cylinder(3.2, 26))
    return [pinta(fita, "abracadeira_fita", INOX), pinta(casa, "abracadeira_caixa_do_parafuso", INOX), pinta(paraf, "abracadeira_parafuso", "#aeb3b8")]


def conector_da_baleeira():
    """Conector do rabicho da baleeira. Eixo Z local para cima (para o passa-cabo); o engate fica em z = 0."""
    p = [pinta(bd.Pos(0, 0, 4) * bd.Cylinder(24, 8), "conector_aba", BORRACHA),
         pinta(bd.Pos(0, 0, 41) * bd.Cylinder(21, 66), "conector_corpo", BORRACHA),
         pinta(bd.Pos(0, 0, 87) * bd.Cone(21, 10.5, 26), "conector_luva", BORRACHA)]
    p += abracadeira(21, 52, ang=200)
    # corrente de retencao: da abracadeira pequena do rabicho ate o arame que segura o plugue engatado
    p += [q for q in abracadeira(10.5, 112, 9, ang=180)]
    for i in range(4):
        elo = bd.Pos(-27, 0, 100 - i * 13) * bd.Rot(90, 0, 90 * (i % 2)) * bd.Torus(6.2, 1.5)
        p.append(pinta(elo, f"corrente_elo_{i + 1}", INOX))
    arame = bd.Wire([bd.Line((-27, 0, 56), (-29, 0, 6)), bd.Line((-29, 0, 6), (-33, 0, -14)), bd.Line((-33, 0, -14), (-27, 0, -24))])
    p.append(pinta(bd.sweep(bd.Plane(origin=(-27, 0, 56), z_dir=(0, 0, -1)) * bd.Circle(1.8), path=arame, transition=bd.Transition.ROUND), "arame_de_retencao", INOX))
    return p


def plugue_da_extensao():
    """Plugue de borracha da extensao. Eixo Z local aponta para o engate (z = 0); o cabo sai em z = -158."""
    corpo = bd.Pos(0, 0, -9) * bd.Cylinder(27, 18)
    try:
        corpo = bd.fillet(corpo.edges().filter_by(bd.GeomType.CIRCLE), 5)
    except Exception:
        pass
    p = [pinta(corpo, "plugue_sino", BORRACHA), pinta(bd.Pos(0, 0, -65.5) * bd.Cylinder(22.5, 95), "plugue_corpo", BORRACHA),
         pinta(bd.Pos(0, 0, -135.5) * bd.Cone(11.5, 22.5, 45), "plugue_luva", BORRACHA)]
    for i, z in enumerate((-30, -44, -96)):
        p.append(pinta(bd.Pos(0, 0, z) * bd.Cylinder(24.6, 7), f"plugue_friso_{i + 1}", "#22262a"))
    p += abracadeira(24.6, -70, 14, ang=150)
    p += abracadeira(13, -150, 10, ang=150)
    # cabinho de aco de seguranca, com a luva preta, preso na abracadeira grande
    p.append(pinta(bd.Pos(-30, 0, -70) * bd.Rot(90, 0, 0) * bd.Torus(5, 1.6), "olhal_do_cabinho", INOX))
    fio = bd.Wire([bd.Line((-31, 0, -75), (-24, 0, -150)), bd.Line((-24, 0, -150), (-17, 0, -250))])
    p.append(pinta(bd.sweep(bd.Plane(origin=(-31, 0, -75), z_dir=(7, 0, -75)) * bd.Circle(1.5), path=fio, transition=bd.Transition.ROUND), "cabinho_de_aco", "#b9bdc1"))
    p.append(pinta(bd.Plane(origin=(-22.5, 0, -172), z_dir=(7, 0, -100)).location * bd.Cylinder(4.2, 58), "luva_do_cabinho", PRETO))
    return p


class Capota:
    """Superficie da capota na secao da tomada: z(y) do lado da escotilha, normal para fora e tangente para cima."""
    def __init__(self, meia_boca):
        self.mb = meia_boca

    def z(self, y):
        return -self.mb(X_TOM, y)

    def nt(self, y):
        d = (self.z(y + 15) - self.z(y - 15)) / 30
        k = math.hypot(1, d)
        return (d / k, -1 / k), (1 / k, d / k)          # normal (ny, nz) e tangente (ty, tz)

    def p(self, y, fora, x=X_TOM):
        (ny, nz), _ = self.nt(y)
        return Q(x, y + ny * fora, self.z(y) + nz * fora)

    def eixo(self):
        """Eixo dos conectores: corda apoiada na capota entre as duas pontas do conjunto, a 30 mm da superficie."""
        a, b = bd.Vector(*self.p(Y_ENGATE - 190, 30)), bd.Vector(*self.p(Y_ENGATE + 100, 30))
        u = (b - a).normalized()
        o = a + u * 190
        return o, u


def _poe(pl, pecas):
    out = []
    for s in pecas:
        m = pl.location * s
        m.label, m.color = s.label, s.color
        out.append(m)
    return out


def tomada_da_baleeira(meia_boca):
    """Pecas da tomada que ficam na baleeira (lista de solidos pintados, no referencial da baleeira)."""
    c = Capota(meia_boca)
    (ny, nz), _ = c.nt(Y_PASSA)
    n = bd.Vector(0, -nz, ny)
    base = bd.Plane(origin=c.p(Y_PASSA, 0), x_dir=(1, 0, 0), z_dir=n)
    pecas = _poe(base, [pinta(bd.extrude(bd.SlotOverall(66, 28), 7), "passa_cabo_base", BRONZE),
                        pinta(bd.Pos(-22, 0, 7) * bd.Cylinder(4.2, 3), "passa_cabo_parafuso_1", INOX), pinta(bd.Pos(22, 0, 7) * bd.Cylinder(4.2, 3), "passa_cabo_parafuso_2", INOX),
                        pinta(bd.Pos(0, 0, 12) * bd.Cylinder(11, 12), "passa_cabo_prensa", BRONZE), pinta(bd.Pos(0, 0, 19) * bd.Sphere(12.5), "passa_cabo_vedacao", "#4a3a2c")])
    o, u = c.eixo()
    eixo = bd.Plane(origin=o, x_dir=(1, 0, 0), z_dir=u)
    pecas += _poe(eixo, conector_da_baleeira())
    # rabicho: sai do passa-cabo, acompanha a curva da capota e entra no conector
    topo = o + u * 100
    pts = [c.p(Y_PASSA, 21), c.p(Y_PASSA - 55, 15), c.p(Y_PASSA - 125, 13), tuple(topo + u * 50), tuple(topo)]
    (_, _), (ty, tz) = c.nt(Y_PASSA)
    rab = cabo_curvo(pts, t0=(0, tz, -ty), t1=tuple(-u), r=7)
    pecas.append(pinta(rab, "rabicho", PRETO))
    pecas.append(pinta(bd.Plane(origin=tuple(topo + u * 32), z_dir=u).location * bd.Cylinder(9.5, 64), "rabicho_termocontratil", "#1d2024"))
    return pecas


def _plugue_ligado(c):
    o, u = c.eixo()
    eixo = bd.Plane(origin=o, x_dir=(1, 0, 0), z_dir=u)
    pecas = _poe(eixo, plugue_da_extensao())
    fim = o - u * 158
    a = Q(POSTE_X - 2, TOPO_Y + R_TUBO + R_CABO + 2, POSTE_Z + 6)
    pts = [a, Q(POSTE_X - 8, TOPO_Y - 70, POSTE_Z + 66), Q(POSTE_X - 22, 1950, POSTE_Z + 96), Q(-545, 1650, -1485), Q(-622, 1558, -1415), tuple(fim - u * 45), tuple(fim)]
    pecas.append(pinta(cabo_curvo(pts, t0=(0, -1, 0.15), t1=tuple(u)), "extensao", PRETO))
    return pecas


def _plugue_solto():
    """Extensao desligada: passa por cima do guarda-corpo e fica pendurada do lado da baleeira, com o plugue para baixo."""
    a = Q(POSTE_X - 2, TOPO_Y + R_TUBO + R_CABO + 2, POSTE_Z + 6)
    zc, x = POSTE_Z + 78, POSTE_X - 12
    y_fim = 1520.0
    pecas = [pinta(cabo_curvo([a, Q(x - 2, TOPO_Y - 40, zc - 14), Q(x, TOPO_Y - 260, zc), Q(x, y_fim, zc)], t0=(0, -1, 0.15), t1=(0, 0, -1)), "extensao", PRETO)]
    pl = bd.Plane(origin=Q(x, y_fim - 158, zc), x_dir=(1, 0, 0), z_dir=(0, 0, -1))
    return pecas + _poe(pl, plugue_da_extensao())


def _caixa():
    l, h, p = CX["l"], CX["h"], CX["p"]
    frente = CX["z"] - p / 2                      # a face com a tampa fica virada para a plataforma (z negativo)
    corpo = bd.Pos(*Q(CX["x"], CX["y"], CX["z"])) * bd.Box(l, p, h)
    tampa = bd.Pos(*Q(CX["x"], CX["y"], frente - 5)) * bd.Box(l + 8, 10, h + 8)
    try:
        tampa = bd.fillet(tampa.edges().filter_by(bd.Axis.Y), 10)
    except Exception:
        pass
    pecas = [pinta(corpo, "caixa_corpo", INOX), pinta(tampa, "caixa_tampa", "#d3d6d9")]
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (-1, 1), (1, 1))):
        pecas.append(pinta(bd.Pos(*Q(CX["x"] + sx * (l / 2 - 12), CX["y"] + sy * (h / 2 - 12), frente - 11)) * bd.Rot(90, 0, 0) * bd.Cylinder(5, 4), f"caixa_parafuso_{i + 1}", "#8e9499"))
    # etiqueta laranja "42V" e adesivo de aviso (fotos): no canto de baixo e no meio da tampa
    ex, ey = CX["x"] - 48, CX["y"] - 62
    pecas.append(pinta(bd.Pos(*Q(ex, ey, frente - 10.6)) * bd.Box(84, 1.2, 46), "etiqueta_42V", LARANJA_ETQ))
    pecas.append(pinta(bd.Pos(*Q(CX["x"] + 30, CX["y"] + 28, frente - 10.5)) * bd.Box(78, 1, 62), "adesivo_de_aviso", "#f4f4f2"))
    pecas.append(pinta(bd.Pos(*Q(CX["x"] + 30, CX["y"] + 54, frente - 10.9)) * bd.Box(78, 1, 10), "adesivo_faixa", "#c62222"))
    tri = bd.Plane(origin=Q(CX["x"] + 30, CX["y"] + 20, frente - 11), x_dir=(-1, 0, 0), z_dir=(0, 1, 0)) * bd.RegularPolygon(19, 3, rotation=90)
    pecas.append(pinta(bd.extrude(tri, 0.8), "adesivo_triangulo", "#e9b90c"))
    # suporte: duas barras chatas presas ao montante por grampos U
    for i, dy in enumerate((-70, 70)):
        pecas.append(pinta(bd.Pos(*Q((POSTE_X + CX["x"] - l / 2) / 2 + 10, CX["y"] + dy, CX["z"] + p / 2 + 4)) * bd.Box(abs(POSTE_X - (CX["x"] - l / 2)) + 60, 8, 40), f"suporte_barra_{i + 1}", AMARELO))
        gr = bd.Pos(*Q(POSTE_X, CX["y"] + dy, POSTE_Z)) * (bd.Cylinder(R_POSTE + 7, 12) - bd.Cylinder(R_POSTE + 1, 14))
        pecas.append(pinta(gr, f"grampo_u_{i + 1}", "#9ea4a9"))
    # prensa-cabos de baixo: 1 = alimentacao (vem pelo guarda-corpo), 2 = extensao para a baleeira
    for i, dx in enumerate((-45, 45)):
        pecas.append(pinta(bd.Pos(*Q(CX["x"] + dx, CX["y"] - h / 2 - 12, CX["z"])) * bd.Cylinder(13, 24), f"prensa_cabo_{i + 1}", "#2a2d30"))
        pecas.append(pinta(bd.Pos(*Q(CX["x"] + dx, CX["y"] - h / 2 - 8, CX["z"])) * bd.extrude(bd.RegularPolygon(17, 6), 8), f"prensa_cabo_porca_{i + 1}", "#3a3e42"))
    return pecas


def _texto_42v(espelhado):
    """Texto da etiqueta. O simulador desenha bombordo espelhado: la vale o texto espelhado; a boreste, o normal."""
    frente = CX["z"] - CX["p"] / 2
    ex, ey = CX["x"] - 48, CX["y"] - 62
    txt = bd.extrude(bd.Plane(origin=Q(ex, ey, frente - 11.2), x_dir=(-1, 0, 0), z_dir=(0, 1, 0)) * bd.Text("42V", font_size=34, font_style=bd.FontStyle.BOLD), 1.2)
    if espelhado:
        txt = bd.mirror(txt, about=bd.Plane(origin=Q(ex, ey, 0), z_dir=(1, 0, 0)))
    return [pinta(txt, "etiqueta_texto_42V", "#141414")]


def _cabo_no_guarda_corpo():
    """Cabos fixos: a alimentacao chega pelo guarda-corpo de cima, presa com fita, e desce ate a caixa; a extensao sai da
    caixa, faz a volta por baixo e sobe pelo montante ate o topo, de onde segue para a baleeira."""
    yb = CX["y"] - CX["h"] / 2 - 24
    xr, yr = POSTE_X - 27, TOPO_Y + 27            # cabo deitado no tubo de cima, do lado de re
    zt = CX["z"] + CX["p"] / 2 + 28               # atras da caixa (lado da baleeira)
    pecas = []
    ali = [Q(xr - 12, PE_Y + 12, POSTE_Z2), Q(xr - 12, TOPO_Y - 60, POSTE_Z2), Q(xr, yr, POSTE_Z2 + 90), Q(xr, yr, POSTE_Z - 150),
           Q(CX["x"] + 45, TOPO_Y - 130, zt), Q(CX["x"] + 45, yb - 95, zt), Q(CX["x"] + 45, yb - 95, CX["z"]), Q(CX["x"] + 45, yb, CX["z"])]
    pecas.append(pinta(cabo(ali, raio=42), "cabo_de_alimentacao", PRETO))
    a = Q(POSTE_X - 2, TOPO_Y + R_TUBO + R_CABO + 2, POSTE_Z + 6)
    ext = [Q(CX["x"] - 45, yb, CX["z"]), Q(CX["x"] - 45, yb - 120, CX["z"]), Q(CX["x"] - 45, yb - 120, zt + 22), Q(CX["x"] - 45, TOPO_Y - 150, zt + 22),
           Q(POSTE_X - 30, TOPO_Y + 20, POSTE_Z - 30), a]
    try:
        pecas.append(pinta(cabo(ext, raio=40), "extensao_da_caixa_ao_guarda_corpo", PRETO))
    except Exception:
        pecas.append(pinta(cabo(ext, raio=25), "extensao_da_caixa_ao_guarda_corpo", PRETO))
    # fitas amarelas: quatro no tubo de cima e duas no topo do montante
    for i, z in enumerate((POSTE_Z - 190, POSTE_Z - 480, POSTE_Z - 780, POSTE_Z2 + 130)):
        pecas.append(pinta(bd.Pos(*Q(POSTE_X - 12, TOPO_Y + 12, z)) * bd.Rot(90, 0, 0) * bd.Cylinder(46, 48), f"fita_{i + 1}", FITA))
    pecas.append(pinta(bd.Pos(*Q(POSTE_X - 4, TOPO_Y + 12, POSTE_Z + 2)) * bd.Rot(0, 90, 0) * bd.Cylinder(44, 44), "fita_do_topo", FITA))
    return pecas


def _capota_do_barco():
    import baleeira_kiss1000 as B
    return Capota(B.meia_boca_capota)


def _g(pecas, nome):
    return bd.Compound(children=pecas, label=nome)


@model
def cabo_de_energia():
    c = _capota_do_barco()
    return bd.Compound(children=[_g(_caixa(), "CAIXA_42V"), _g(_cabo_no_guarda_corpo(), "CABO_NO_GUARDA_CORPO"),
                                 _g(_plugue_ligado(c), "PLUGUE_LIGADO"), _g(_plugue_solto(), "PLUGUE_SOLTO"),
                                 _g(_texto_42v(False), "TEXTO_42V"), _g(_texto_42v(True), "TEXTO_42V_ESPELHADO")], label="cabo_de_energia")


@model
def cabo_de_energia_conferencia():
    """Tudo junto, com a tomada da baleeira, um pedaco da capota e o guarda-corpo, para conferir as posicoes."""
    import baleeira_kiss1000 as B
    c = Capota(B.meia_boca_capota)
    ys = [1250, 1500, 1900, 2060, 2200, 2320]
    pele = bd.Solid.make_loft([bd.Wire.make_polygon([Q(x, y, -B.meia_boca_capota(x, y)) for y in ys] + [Q(x, ys[-1], -700), Q(x, ys[0], -700)], close=True) for x in (-1100, -650, -200)])
    gc = [bd.Pos(*Q(POSTE_X, (PE_Y + TOPO_Y) / 2, z)) * bd.Cylinder(R_POSTE, TOPO_Y - PE_Y) for z in (POSTE_Z, POSTE_Z2)]
    gc += [bd.Pos(*Q(POSTE_X, y, (POSTE_Z + POSTE_Z2) / 2)) * bd.Rot(90, 0, 0) * bd.Cylinder(R_TUBO, POSTE_Z - POSTE_Z2) for y in (TOPO_Y, MEIO_Y)]
    return bd.Compound(children=[_g([pinta(pele, "capota", "#f06a2a")], "CAPOTA"), _g([pinta(s, f"tubo_{i}", AMARELO) for i, s in enumerate(gc)], "GUARDA_CORPO"),
                                 _g(tomada_da_baleeira(B.meia_boca_capota), "TOMADA_DE_CARGA"), _g(_caixa(), "CAIXA_42V"), _g(_cabo_no_guarda_corpo(), "CABO_NO_GUARDA_CORPO"),
                                 _g(_plugue_ligado(c), "PLUGUE_LIGADO"), _g(_plugue_solto(), "PLUGUE_SOLTO")], label="cabo_de_energia_conferencia")


def gen():
    cabo_de_energia()
    cabo_de_energia_conferencia()


if __name__ == "__main__":
    gen()
