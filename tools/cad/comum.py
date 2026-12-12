"""Ferramentas comuns dos modelos CAD (build123d) do Simulador de Baleeiras.

Convencao de eixos: os modelos sao feitos no referencial do simulador, com
    X = x do simulador (a vante), Y = -z do simulador, Z = y do simulador (para cima), em mm.
O GLB exportado pelo cad fica com Y para cima e em metros, e cai direto no referencial do simulador.
Nos turcos, z do simulador e "para fora" (para o costado); entao "para fora" e -Y aqui.
"""
import build123d as bd


def P(x=0.0, z=0.0, y=0.0):
    """Ponto no referencial do simulador (x a vante, z para fora/bombordo, y para cima) -> CAD."""
    return (x, -z, y)


def chapa_yz(pts_zy, esp, x=0.0, furos=()):
    """Chapa no plano transversal (z, y), com espessura em x, centrada em x. pts_zy em mm."""
    pl = bd.Plane(origin=(x, 0, 0), x_dir=(0, -1, 0), z_dir=(-1, 0, 0))
    f = bd.Face(bd.Wire.make_polygon([pl.from_local_coords((z, y)) for z, y in pts_zy], close=True))
    s = bd.extrude(f, amount=esp / 2, both=True)
    for fu in furos:
        hf = bd.Face(bd.Wire.make_polygon([pl.from_local_coords((z, y)) for z, y in fu], close=True))
        s = s - bd.extrude(hf, amount=esp, both=True)
    return s


def chapa_xy(pts_xy, esp, y=0.0):
    """Chapa horizontal (planta x, z do simulador) com espessura vertical, a partir da altura y."""
    f = bd.Face(bd.Wire.make_polygon([(x, -z, y) for x, z in pts_xy], close=True))
    return bd.extrude(f, amount=esp, dir=(0, 0, 1))


def chapa_xz(pts_xy, esp, z=0.0):
    """Chapa no plano longitudinal (x, y do simulador), espessura em z, centrada em z."""
    pl = bd.Plane(origin=(0, -z, 0), x_dir=(1, 0, 0), z_dir=(0, -1, 0))
    f = bd.Face(bd.Wire.make_polygon([pl.from_local_coords((x, y)) for x, y in pts_xy], close=True))
    return bd.extrude(f, amount=esp / 2, both=True)


def barra(a, b, r):
    """Cilindro entre dois pontos CAD."""
    va, vb = bd.Vector(*a), bd.Vector(*b)
    d = vb - va
    return bd.Solid.make_cylinder(r, d.length, bd.Plane(origin=va, z_dir=d))


def caixa(sx, sy, sz, c):
    """Caixa com tamanhos em x, y(para cima), z do simulador, centrada no ponto c = (x, y, z) do simulador."""
    return bd.Pos(*P(c[0], c[2], c[1])) * bd.Box(sx, sz, sy)


def tubo_caixao(a, b, w, h, esp=None):
    """Viga caixao entre dois pontos CAD: largura w em x, altura h no plano (perpendicular), opcionalmente oca."""
    va, vb = bd.Vector(*a), bd.Vector(*b)
    d = vb - va
    pl = bd.Plane(origin=va, x_dir=(1, 0, 0), z_dir=d)
    s = bd.extrude(pl * bd.Rectangle(w, h), amount=d.length)
    if esp:
        s = s - bd.extrude(pl * bd.Rectangle(w - 2 * esp, h - 2 * esp), amount=d.length)
    return s


def polia(r, larg, centro, eixo=(1, 0, 0), furo=0.0):
    """Polia com canal (perfil em V), eixo dado (CAD), centro no ponto CAD."""
    pl = bd.Plane(origin=centro, z_dir=eixo)
    meia = larg / 2
    perfil = [(furo or r * 0.18, -meia), (r, -meia), (r, -meia * 0.55), (r * 0.82, 0), (r, meia * 0.55), (r, meia), (furo or r * 0.18, meia)]
    # revolve do perfil (raio, altura ao longo do eixo) em torno do eixo local z
    loc = bd.Plane(origin=(0, 0, 0), x_dir=(1, 0, 0), z_dir=(0, -1, 0))
    f = bd.Face(bd.Wire.make_polygon([loc.from_local_coords((rr, hh)) for rr, hh in perfil], close=True))
    s = bd.revolve(f, bd.Axis.Z)
    return pl.location * s


def pinta(s, nome, cor):
    s.label = nome
    s.color = cor
    return s


BRANCO = "#e7e2d4"
BRANCO2 = "#d6d1c2"
GALV = "#9ea4a9"
INOX = "#c8ccd0"
ESCURO = "#3e444a"
CABO = "#2a2d30"
AMARELO = "#f2c20a"
VERMELHO = "#c41e1e"
VERDE = "#1f9d4d"
BORRACHA = "#16191c"
LARANJA = "#e05a1a"
