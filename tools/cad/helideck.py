"""Helideck do Laguna Star: estrutura de apoio em aco e armacao de aluminio.

Fonte: AY-06 (1-3) "Arrangement & Detail of Helicopter Deck", Bayards Aluminium Constructies, projeto 10112, cascos
HN 1907/08 (o desenho traz o nome do navio-irmao, Amaralina Star). Folhas lidas:
  10112-0001 arranjo geral; 10112-0002 marcacao; 10112-2001 armacao de aluminio; 10112-3001 planta em EL +46800;
  10112-3002 planta em EL +43250; 10112-3003 plantas em EL +36600 e +31615; 10112-3004 elevacao das fileiras 1 e 2;
  10112-3005 a 3008 elevacoes das fileiras A, B, D, E, F e G; 10112-5001 rede de protecao; 10112-6001/6002 acessos.

Cotas escritas nos desenhos (mm):
  fileiras transversais C D B E A F G: 3200, 3200, 3600, 3600, 3200, 3600; C = antepara de vante do casario (caverna 124);
  centro do helideck 1522 a vante da fileira E (322 a vante da caverna 138); fileiras 1 e 2 a 5840 do eixo;
  elevacoes: topo do helideck +47450; topo do aco +46800; conves de recepcao +43250 (eixo dos tubos +43050);
  conves E +36600; +31615; conves B (castelo de proa) +26400, subindo 2,41 graus para vante;
  aluminio: octogono de 22 000 entre eixos, vigas I470x180; pranchas ate 22 200; aco de cima: octogono de 21 800;
  perfis: J80 H800x300x14x26 (4 colunas, nas fileiras B e A com 1 e 2), J40 H400x400x13x21, tubos de 355,6, 323,8 e 168,3.

Origem: centro do helideck, no topo do piso (EL +47450). x a vante, y para cima.
Grupos: ESTRUTURA_DE_ACO, ARMACAO_DE_ALUMINIO.
PROVISORIO: posicao exata de cada diagonal dentro do vao (lida do desenho, sem as cotas das juntas), chapas de no, olhais,
calha de drenagem, pranchas (o simulador desenha o piso verde), passarelas e patamares (continuam os do simulador).
Gerar: cad run tools/cad/helideck.py ; cad model export <id> src/modelos/helideck.glb
"""
import math
import build123d as bd
from cad import model
from comum import P, barra, pinta, BRANCO, GALV

X = dict(C=-11522, D=-8322, B=-5122, E=-1522, A=2078, F=5278, G=8878)
Z1 = 5840
Y_TOS, Y_REC, Y_COP, Y_E, Y_L, Y_B = -650, -4200, -4400, -10850, -15835, -21050
INCLINADO = False


def conves_b(x):
    """Altura do castelo de proa sob a estrutura. No desenho 10112-3004 o conves sobe 2,41 graus para vante (+265 mm na
    fileira B e +567 mm na A). O castelo do simulador ainda e plano em +26400; com INCLINADO = True vale o desenho."""
    return Y_B + (265 + (x - X['B']) * (567 - 265) / (X['A'] - X['B']) if INCLINADO else 0)


def perfil_h(a, b, h, w, tf, tw):
    """Perfil H entre dois pontos do simulador (x, y, z), alma no plano vertical."""
    va, vb = bd.Vector(*P(a[0], a[2], a[1])), bd.Vector(*P(b[0], b[2], b[1]))
    d = vb - va
    cima = bd.Vector(0, 0, 1)
    if abs(d.normalized().dot(cima)) > 0.95:
        cima = bd.Vector(1, 0, 0)
    xdir = d.cross(cima).normalized()
    pl = bd.Plane(origin=va, x_dir=xdir, z_dir=d)
    sec = bd.Rectangle(w, tf).move(bd.Location((0, h / 2 - tf / 2))) + bd.Rectangle(w, tf).move(bd.Location((0, -h / 2 + tf / 2))) + bd.Rectangle(tw, h - 2 * tf)
    return bd.extrude(pl * sec, amount=d.length)


def tubo(a, b, d):
    return barra(P(a[0], a[2], a[1]), P(b[0], b[2], b[1]), d / 2)


def j40(a, b): return perfil_h(a, b, 400, 400, 21, 13)


def octogono(meia, y, fn):
    """Oito lados de um octogono regular com 2*meia entre faces, na altura y."""
    c = meia * math.tan(math.pi / 8)
    v = [(meia, c), (c, meia), (-c, meia), (-meia, c), (-meia, -c), (-c, -meia), (c, -meia), (meia, -c)]
    return [fn((v[i][0], y, v[i][1]), (v[(i + 1) % 8][0], y, v[(i + 1) % 8][1])) for i in range(8)]


def meia_largura(x, meia):
    """Meia largura do octogono (entre faces 2*meia) na posicao x."""
    c = meia * math.tan(math.pi / 8)
    return meia if abs(x) <= c else max(0.0, meia - (abs(x) - c))


def estrutura():
    p = []
    yt, yb = Y_TOS - 200, Y_COP            # eixos das vigas de cima e de baixo da trelica
    # ---- plano de cima (EL +46800): octogono de 21 800, fileiras 1 e 2, transversais D B E A F ----
    p += octogono(10900, yt, j40)
    for s in (1, -1):
        p.append(j40((X['C'] + 622, yt, s * Z1), (X['G'] + 2022, yt, s * Z1)))
    for k in 'DBEAF':
        w = meia_largura(X[k], 10900)
        p.append(j40((X[k], yt, -w), (X[k], yt, w)))
    # ---- plano de baixo (EL +43250): fileiras 1 e 2 de C a G, transversais, contraventamento em planta ----
    for s in (1, -1):
        p.append(j40((X['C'], yb, s * Z1), (X['G'], yb, s * Z1)))
    for k in 'CDBEAFG':
        w = 6700 if k in 'BEAF' else Z1
        p.append(j40((X[k], yb, -w), (X[k], yb, w)))
    ordem = 'CDBEAFG'
    for i in range(6):
        for s in (1, -1):
            p.append(tubo((X[ordem[i]], yb, s * (Z1 - 350)), (X[ordem[i + 1]], yb, s * 400), 168.3))
    # ---- trelicas longitudinais (fileiras 1 e 2): montantes e diagonais em ziguezague ----
    for s in (1, -1):
        z = s * Z1
        for k in 'DBEAFG':
            p.append(tubo((X[k], yb, z), (X[k], yt, z), 323.8))
        for a, b, d in (('C', 'D', 323.8), ('B', 'D', 323.8), ('B', 'E', 168.3), ('A', 'E', 168.3), ('A', 'F', 168.3), ('G', 'F', 168.3)):
            p.append(tubo((X[a], yb, z), (X[b], yt, z), d))
    # ---- trelicas transversais (fileiras D B E A F G): montantes no eixo, V internos e maos francesas para fora ----
    for k in 'DBEAFG':
        x = X[k]
        for s in (1, -1):
            p.append(tubo((x, yb, s * 800), (x, yt, s * 800), 168.3))
            p.append(tubo((x, yb, s * Z1), (x, yt, s * (Z1 - 2575)), 168.3))
            p.append(tubo((x, yb, s * 800), (x, yt, s * (Z1 - 2575)), 168.3))
            if k in 'BEAF':
                p.append(tubo((x, yb, s * 6340), (x, yt, s * 10840), 323.8))
    # ---- quatro colunas J80, das fileiras B e A ate o castelo de proa ----
    for k in 'BA':
        for s in (1, -1):
            p.append(perfil_h((X[k], conves_b(X[k]), s * Z1), (X[k], yb - 200, s * Z1), 800, 300, 26, 14))
            p.append(bd.Pos(*P(X[k], s * Z1, conves_b(X[k]) + 15)) * bd.Box(1000, 1100, 30))
    # ---- quadros de tubos de 355,6 em EL +36600 e +31615 ----
    for y in (Y_E, Y_L):
        for s in (1, -1):
            p.append(tubo((X['B'], y, s * Z1), (X['A'], y, s * Z1), 355.6))
            p.append(tubo((X['E'], y, s * Z1), (X['B'], y, s * 400), 323.8))
            p.append(tubo((X['E'], y, s * Z1), (X['A'], y, s * 400), 323.8))
        p.append(tubo((X['B'], y, 0), (X['A'], y, 0), 355.6))
        for k in 'BA':
            p.append(tubo((X[k], y, -Z1), (X[k], y, Z1), 355.6))
    for s in (1, -1):                       # amarracao na antepara de vante do casario, no conves E
        p.append(tubo((X['B'], Y_E, s * Z1), (X['C'], Y_E, s * 6240), 355.6))
    # ---- contraventamento nas elevacoes das fileiras 1 e 2 ----
    for s in (1, -1):
        z = s * Z1
        p.append(tubo((X['B'], Y_E, z), (X['E'], yb, z), 355.6))
        p.append(tubo((X['A'], Y_E, z), (X['E'], yb, z), 355.6))
        p.append(tubo((X['A'], Y_E, z), (X['G'], yb, z), 355.6))
        p.append(tubo((X['B'], Y_B + 3585, z), (X['B'] + 2400, conves_b(X['B'] + 2400), z), 355.6))
    # ---- contraventamento nas elevacoes das fileiras B e A ----
    for k in 'BA':
        x = X[k]
        for s in (1, -1):
            p.append(tubo((x, yb - 200, s * Z1), (x, Y_E, -s * Z1), 323.8))       # X de cima
            p.append(tubo((x, Y_E, s * Z1), (x, Y_L, s * 50), 323.8))            # V para o centro em +31615
            p.append(tubo((x, Y_L, s * 50), (x, Y_L - 1815, s * Z1), 323.8))
        p.append(tubo((x, Y_E, 0), (x, Y_L, 0), 168.3))
    return bd.Compound(children=[pinta(s, 'aco', BRANCO) for s in p], label='ESTRUTURA_DE_ACO')


def aluminio():
    i470 = lambda a, b: perfil_h(a, b, 470, 180, 11.5, 7.5)
    y = -150 - 235                          # sob as pranchas (PROVISORIO: 150 mm de prancha)
    p = octogono(11000, y, i470)
    for z in (0, 3650, -3650, 7300, -7300):
        w = meia_largura(z, 11000)
        p.append(i470((-w, y, z), (w, y, z)))
    for s in (1, -1):                       # travessas curtas Q1-2018 junto das fileiras B e F
        for x in (X['B'] - 675, X['B'] + 675, X['F'] - 675, X['F'] + 675):
            p.append(i470((x, y, s * 3650), (x, y, s * 7300)))
    return bd.Compound(children=[pinta(s, 'aluminio', GALV) for s in p], label='ARMACAO_DE_ALUMINIO')


@model
def helideck():
    return bd.Compound(children=[estrutura(), aluminio()], label='HELIDECK')


if __name__ == '__main__':
    helideck()
