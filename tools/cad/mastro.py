"""Mastro do navio, sobre o teto da sala de briefing (TOP-DECK), Laguna Star.

Fonte: Samsung EF38150 rev. C, "Arrangement of Antenna & Magnetic Compass", cascos 1907/08, escala 1/150:
folha 1/6 (planta), 2/6 (vista de frente, olhando para re) e 3/6 (elevacao, olhando para bombordo).
Medidas tiradas por escala do desenho escaneado (1 m = 78,7 px a 300 dpi): nenhuma cota escrita no mastro, salvo os
conveses (N/B -> HELI-RECEPTION DECK 3100; HELI-RECEPTION -> TOP-DECK 3150). Tudo aqui e PROVISORIO dentro de +-0,2 m.

Alturas lidas acima do HELI-RECEPTION DECK (convés da sala de briefing) e passadas para acima do TOP-DECK (-3150):
  plataforma 1 (buzina, luzes N.U.C. e RAM)        6,3 m  -> 3150
  plataforma 2 (IALA nº 3, camera CCTV, RAM)       9,1 m  -> 5950
  plataforma do radar (radar banda X a boreste)    12,55 m -> 9400
  antena do radar banda S (torre a bombordo)       15,3 m -> 12150
  topo do mastro trelicado (luzes de topo)         18,4 m -> 15250
  antenas do topo (GPS, Inmarsat-C, sensor de vento) ate 20,7 m -> 17550
Larguras (transversal x longitudinal): tronco 1,4 x 1,3; plataformas 1 e 2: 3,6; plataforma do radar 6,2 x 3,7;
mastro trelicado 2,25 x 1,2 na base e 0,7 x 0,7 no topo, deslocado 1,1 m para re do eixo do tronco.
Na planta, o radar banda S fica a BOMBORDO e o banda X a BORESTE; a biruta fica a bombordo do mastro.

Origem: centro do tronco, no teto da sala de briefing. Referencial do simulador (x a vante, z para bombordo, y para cima), mm.
Grupos: TRONCO, PLATAFORMAS, GUARDA_CORPOS, ESCADA, MASTRO_TRELICADO, RADAR_X, RADAR_S, ANTENAS, LUZES.
Gerar: cad run tools/cad/mastro.py ; cad model export <id> src/modelos/mastro.glb --tolerance 3 --angle 20
"""
import math
import build123d as bd
from cad import model
from comum import P, barra, caixa, pinta, BRANCO, GALV, ESCURO, AMARELO, VERMELHO

PL1, PL2, PLR, TOPO = 3150, 5950, 9400, 15250
TX, TZ = 1300, 1400                 # tronco: longitudinal x transversal
LAT_X = -1100                       # mastro trelicado deslocado para re


def g(partes, nome, cor):
    return bd.Compound(children=[pinta(s, nome.lower(), cor) for s in partes], label=nome)


def tubo(a, b, r):
    return barra(P(a[0], a[2], a[1]), P(b[0], b[2], b[1]), r)


def tronco():
    p = [caixa(TX, PLR - 1000, TZ, (0, (PLR - 1000) / 2, 0))]
    # alargamento em cone sob a plataforma do radar (vista de frente e elevacao)
    base = bd.Plane(origin=P(0, 0, PLR - 1000)) * bd.Rectangle(TX, TZ)
    topo = bd.Plane(origin=P(0, 0, PLR - 60)) * bd.Rectangle(2600, 3400)
    p.append(bd.loft([base, topo]))
    # sapata no teto
    p.append(caixa(TX + 400, 40, TZ + 400, (0, 20, 0)))
    return g(p, 'TRONCO', BRANCO)


def guarda_corpo(x0, x1, z0, z1, y, abertura=None):
    """Guarda-corpo de 1,0 m em volta de um retangulo; abertura = (lado, centro, largura) para a chegada da escada."""
    p = []
    lados = [((x0, z0), (x1, z0)), ((x1, z0), (x1, z1)), ((x1, z1), (x0, z1)), ((x0, z1), (x0, z0))]
    for i, (a, b) in enumerate(lados):
        L = math.dist(a, b)
        n = max(1, round(L / 1200))
        for k in range(n + 1):
            t = k / n
            q = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
            if abertura and abertura[0] == i and abs((t - 0.5) * L - abertura[1]) < abertura[2] / 2:
                continue
            p.append(tubo((q[0], y, q[1]), (q[0], y + 1000, q[1]), 24))
        for h, r in ((1000, 24), (500, 16)):
            if abertura and abertura[0] == i:
                c, w = abertura[1], abertura[2]
                for s0, s1 in ((-L / 2, c - w / 2), (c + w / 2, L / 2)):
                    t0, t1 = s0 / L + 0.5, s1 / L + 0.5
                    pa = (a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0)
                    pb = (a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1)
                    p.append(tubo((pa[0], y + h, pa[1]), (pb[0], y + h, pb[1]), r))
            else:
                p.append(tubo((a[0], y + h, a[1]), (b[0], y + h, b[1]), r))
    return p


def plataformas():
    p, rail = [], []
    # (x0, x1, z0, z1, y): plataforma 1 e 2 em volta do tronco, plataforma do radar e plataforma de topo
    pls = [(-1500, 1500, -1800, 1800, PL1), (-700, 1300, -1800, 1800, PL2), (-1850, 1850, -3100, 3100, PLR),
           (LAT_X - 700, LAT_X + 700, -700, 700, TOPO)]
    for i, (x0, x1, z0, z1, y) in enumerate(pls):
        p.append(caixa(x1 - x0, 60, z1 - z0, ((x0 + x1) / 2, y - 30, (z0 + z1) / 2)))
        # chegada da escada pela face de re (lado 3 do retangulo vai de (x0, z1) a (x0, z0))
        rail += guarda_corpo(x0, x1, z0, z1, y, abertura=(3, 0, 700) if i < 3 else None)
        # mao-francesa sob a plataforma, do tronco a borda, nos quatro lados
        if i < 2:
            for zz in (z0 + 150, z1 - 150):
                p.append(tubo((0, y - 900, math.copysign(TZ / 2, zz)), (0, y - 60, zz), 45))
            for xx in (x0 + 150, x1 - 150):
                p.append(tubo((math.copysign(TX / 2, xx), y - 900, 0), (xx, y - 60, 0), 45))
    return g(p, 'PLATAFORMAS', GALV), g(rail, 'GUARDA_CORPOS', AMARELO)


def escada():
    """Escada de marinheiro na face de re do tronco, do teto a plataforma do radar, com gaiola acima de 2,5 m."""
    x, p = -TX / 2 - 180, []
    for zz in (-220, 220):
        p.append(tubo((x, 0, zz), (x, PLR + 1000, zz), 22))
    for y in range(300, PLR, 300):
        p.append(tubo((x, y, -220), (x, y, 220), 12))
    for y in range(2500, PLR, 900):
        aro = bd.Plane(origin=P(x - 350, 0, y)) * bd.Circle(370)
        p.append(bd.Solid.make_torus(370, 14, bd.Plane(origin=P(x - 350, 0, y))))
    for zz in (-370, 370, 0):
        xx = x - 350 + (370 if zz == 0 and False else 0)
        p.append(tubo((x - 350 - (370 if zz == 0 else 0), 2500, zz), (x - 350 - (370 if zz == 0 else 0), PLR - 100, zz), 12))
    return g(p, 'ESCADA', AMARELO)


def trelicado():
    """Mastro trelicado de 4 pernas, da plataforma do radar ao topo, com aneis e diagonais em X."""
    p = []
    def canto(t, sx, sz):
        hx = 600 + (350 - 600) * t
        hz = 1125 + (350 - 1125) * t
        return (LAT_X + sx * hx, PLR + (TOPO - PLR) * t, sz * hz)
    cantos = [(1, 1), (1, -1), (-1, -1), (-1, 1)]
    for sx, sz in cantos:
        p.append(tubo(canto(0, sx, sz), canto(1, sx, sz), 70))
    niveis = [0, 0.22, 0.44, 0.66, 0.85, 1.0]
    for t in niveis:
        for i in range(4):
            p.append(tubo(canto(t, *cantos[i]), canto(t, *cantos[(i + 1) % 4]), 35))
    for a, b in zip(niveis, niveis[1:]):
        for i in range(4):
            c0, c1 = cantos[i], cantos[(i + 1) % 4]
            p.append(tubo(canto(a, *c0), canto(b, *c1), 25))
            p.append(tubo(canto(a, *c1), canto(b, *c0), 25))
    return g(p, 'MASTRO_TRELICADO', BRANCO)


def radar(nome, z, y_ped, y_ant, comp, torre):
    p = []
    if torre:   # torre do radar banda S: 4 pernas da plataforma ate o pedestal
        for sx in (-1, 1):
            for sz in (-1, 1):
                p.append(tubo((300 + sx * 450, PLR, z + sz * 450), (300 + sx * 250, y_ped, z + sz * 250), 45))
        for y in (PLR + 900, y_ped - 50):
            p.append(caixa(1000 if y < y_ped - 100 else 600, 50, 1000 if y < y_ped - 100 else 600, (300, y, z)))
    p.append(caixa(650, 700, 650, (300, y_ped + 350, z)))                     # caixa de engrenagens
    corpo = g(p, nome + '_BASE', GALV)
    ant = [caixa(380, 300, comp, (300, y_ant, z)), caixa(60, 120, comp - 200, (300 + 220, y_ant, z))]
    return bd.Compound(children=[corpo, g(ant, nome, ESCURO)], label=nome + '_CONJUNTO')


def antenas():
    p = []
    # Inmarsat broadband: radome sobre mastro curto, a vante, no eixo
    p.append(tubo((900, PLR, 0), (900, 13600, 0), 60))
    p.append(bd.Pos(*P(900, 0, 13950)) * bd.Sphere(330))
    # topo: GPS, Inmarsat-C, GPS/GLONASS, sensores de vento
    for dx, dz, h in ((0, 0, 17550), (-350, 350, 16700), (350, -350, 16700), (-350, -350, 16400), (350, 350, 16400)):
        p.append(tubo((LAT_X + dx, TOPO, dz), (LAT_X + dx, h, dz), 30))
        p.append(bd.Pos(*P(LAT_X + dx, dz, h)) * bd.Cylinder(90, 180))
    # antenas VHF (chicotes) nos cantos da plataforma do radar e na plataforma 1
    for x, z, y0, y1 in ((1700, 2950, PLR, PLR + 3000), (1700, -2950, PLR, PLR + 3000), (1300, 1650, PL1, PL1 + 2600)):
        p.append(tubo((x, y0, z), (x, y1, z), 18))
    # camera CCTV e antena IALA na plataforma 2, a vante
    p.append(caixa(250, 200, 200, (1200, PL2 + 1300, 0)))
    p.append(tubo((1200, PL2, 1600), (1200, PL2 + 1800, 1600), 25))
    # buzina na plataforma 1
    p.append(bd.Pos(*P(1300, -1300, PL1 + 700)) * bd.Rotation(0, 90, 0) * bd.Cone(150, 50, 500))
    return g(p, 'ANTENAS', BRANCO)


def luzes():
    p = []
    for y, zz in ((PL1 + 1100, 1700), (PL1 + 1100, -1700), (PL2 + 1100, 1700), (PL2 + 1100, -1700)):
        p.append(bd.Pos(*P(0, zz, y)) * bd.Cylinder(110, 260))            # luzes N.U.C. (vermelhas)
    p += [bd.Pos(*P(LAT_X, 0, TOPO + 300)) * bd.Cylinder(110, 260)]          # luz de alerta de aeronave
    return g(p, 'LUZES', VERMELHO)


@model
def mastro():
    pl, rail = plataformas()
    return bd.Compound(children=[tronco(), pl, rail, escada(), trelicado(),
                                 radar('RADAR_X', -2600, PLR, PLR + 1500, 2600, False),
                                 radar('RADAR_S', 2150, 11450, 12150, 3000, True),
                                 antenas(), luzes()], label='MASTRO')


if __name__ == '__main__':
    mastro()
