"""Topside do Laguna Star: conveses elevados, modulos, torre com os top drives, guindastes, queimadores, casario e heliponto.

Fonte: "00 - PLOT PLANS - TOP SIDE" (Samsung, projeto 7088, casco HN1908, as-built de 31/08/2012), 31 desenhos:
  7088-MBAA0B1-001 a 003: plantas nas elevacoes 23000, 30000 e 36000 (1:250); -005: corte longitudinal e corte na caverna 69 (1:400);
  MBAB (modulo de controle submarino), MBAC (processo de lama), MBAD e MBAE (moonpool, piso de perfuracao, torre),
  MBAF (tubos e revestimentos), MBAG (risers), MBAI (graneis), MBAL (bombas de lama, cimentacao, sacaria), MBAW (teste de poco).
As medidas foram lidas dos desenhos (vetoriais) com uma grade em metros sobreposta: x a partir da PP de re (regua de
cavernas), elevacao a partir da linha de base, y a partir da linha de centro. Erro de leitura: cerca de 0,3 m.

Aqui: x para vante, y para cima (elevacao), z para BORESTE. Nas plantas, bombordo fica em cima.
Nivel de detalhe: volumes e estruturas principais. Equipamentos dentro dos modulos nao sao modelados.
PROVISORIO: casario (so ha o corte longitudinal; falta o HY-12), chamines de descarga (posicao transversal), detalhes da torre.
"""
import math


def monta(Malha):
    P = {}
    def m(nome):
        if nome not in P:
            P[nome] = Malha()
        return P[nome]

    def barra(g, a, b, lado=0.5):
        """Viga de secao quadrada entre dois pontos (x, elev, z)."""
        ax, ay, az = a; bx, by, bz = b
        d = (bx - ax, by - ay, bz - az); L = math.sqrt(sum(k * k for k in d))
        if L < 1e-6:
            return
        u = tuple(k / L for k in d)
        r = (0.0, 1.0, 0.0) if abs(u[1]) < 0.9 else (1.0, 0.0, 0.0)
        v = (u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]); n = math.sqrt(sum(k * k for k in v)); v = tuple(k / n for k in v)
        w = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
        h = lado / 2
        def pt(o, s, t):
            return (o[0] + v[0] * s + w[0] * t, o[1] + v[1] * s + w[1] * t, o[2] + v[2] * s + w[2] * t)
        qa = [pt(a, -h, -h), pt(a, h, -h), pt(a, h, h), pt(a, -h, h)]; qb = [pt(b, -h, -h), pt(b, h, -h), pt(b, h, h), pt(b, -h, h)]
        for i in range(4):
            j = (i + 1) % 4
            g.quad(qa[i], qa[j], qb[j], qb[i])
        g.quad(*qa); g.quad(*qb)

    def cil_x(g, x0, x1, y, z, r, n=10):
        pa = [(x0, y + r * math.cos(2 * math.pi * k / n), z + r * math.sin(2 * math.pi * k / n)) for k in range(n)]
        pb = [(x1, p[1], p[2]) for p in pa]
        for k in range(n):
            j = (k + 1) % n
            g.quad(pa[k], pa[j], pb[j], pb[k])
        b = len(g.v); g.v += pa; g.t += [(b, b + k, b + k + 1) for k in range(1, n - 1)]
        b = len(g.v); g.v += pb; g.t += [(b, b + k + 1, b + k) for k in range(1, n - 1)]

    def laje(g, x0, x1, z0, z1, el, esp=0.3):
        g.caixa(x0, x1, el - esp, el, z0, z1)

    def pes(g, xs, zs, y0, y1, lado=0.5):
        for x in xs:
            for z in zs:
                g.caixa(x - lado / 2, x + lado / 2, y0, y1, z - lado / 2, z + lado / 2)

    CONV, EST, ESTV = 19.6, m("ESTRUTURA_DE_APOIO"), m("ESTRUTURA_DE_APOIO_A_VANTE")

    # ------------------------------------------------ popa: conves a 19,6 m ate x = 19,2; dai para vante, conves a 23,0 m sobre pes
    d23 = m("CONVES_EL_23000")
    laje(d23, 19.2, 75.5, -20.8, 20.8, 23.0)
    pes(EST, [22, 28, 34, 40, 46, 52, 58, 64, 70, 74.5], [-19.5, -10, 0, 10, 19.5], CONV, 22.7)
    # queimadores (bombordo e boreste): lanca trelicada estivada levantada, com o pe junto ao espelho e a ponta a 38 m
    q = m("LANCAS_DOS_QUEIMADORES")
    for s in (-1, 1):
        z = s * 17.7
        q.caixa(0.3, 6.7, CONV, 27.2, z - 1.6, z + 1.6)
        for dz in (-1.3, 1.3):
            barra(q, (3.0, 21.5, z + dz), (17.0, 38.0, z + dz), 0.35); barra(q, (4.5, 20.3, z + dz), (18.5, 36.8, z + dz), 0.35)
        for k in range(8):
            t = k / 7; x, y = 3.0 + 14 * t, 21.5 + 16.5 * t
            barra(q, (x, y, z - 1.3), (x, y, z + 1.3), 0.2); barra(q, (x + 1.5, y - 1.2, z - 1.3), (x + 1.5, y - 1.2, z + 1.3), 0.2)
            barra(q, (x, y, z - 1.3), (x + 1.5, y - 1.2, z + 1.3), 0.15)
        q.caixa(16.0, 23.2, 37.0, 37.3, z - 1.6, z + 1.6); q.caixa(20.2, 23.0, 37.3, 39.0, z - 1.2, z + 1.2)
    # descargas dos motores (corte: x 9,5 a 17,5). PROVISORIO: a posicao transversal nao aparece nas plantas do topside
    ch = m("DESCARGAS_DOS_MOTORES_PROVISORIO")
    for s in (-1, 1):
        ch.caixa(9.5, 13.5, CONV, 36.3, s * 9.5 - 1.5, s * 9.5 + 1.5); ch.cilindro(13.4, s * 9.5, 0.9, 22.0, 28.3, 14); ch.caixa(15.0, 17.5, 21.5, 32.2, s * 9.5 - 1.2, s * 9.5 + 1.2)
    # area de teste de poco: plataforma do arame (EL 37800), conveses dos ROV, guinchos de umbilical, pilhas de conteineres
    wl = m("PLATAFORMA_DO_ARAME_EL_37800"); laje(wl, 34.0, 42.5, -2.3, 2.3, 37.8); pes(EST, [34.5, 42.0], [-1.9, 1.9], 23.0, 37.5, 0.4)
    rov = m("CONVESES_DOS_ROV_E_CONTEINERES")
    for s in (-1, 1):
        rov.caixa(30.0, 33.0, 23.0, 26.0, s * 18.0 - 2.7, s * 18.0 + 2.7); rov.caixa(29.3, 33.7, 23.0, 25.5, s * 12.6 - 2.4, s * 12.6 + 2.4)
        rov.caixa(38.0, 41.5, 23.0, 28.8, s * 11.1 - 3.8, s * 11.1 + 3.8)
    vent = m("ESTRUTURA_DE_VENTILACAO_A_RE"); vent.caixa(31.0, 37.0, 23.0, 31.5, -17.5, -12.5)

    # ------------------------------------------------ risers: quatro bancadas de x 45 a 72,6, de 23,3 a 33 m, e o portico por cima
    ris = m("RISERS")
    for z0, z1 in ((-15.0, -9.8), (-8.1, -2.9), (2.7, 7.9), (9.7, 15.0)):
        for c in range(4):
            for h in range(7):
                cil_x(ris, 45.0, 72.6, 24.0 + h * 1.38, z0 + 0.65 + c * 1.3, 0.64)
    rk = m("BERCOS_E_PORTICO_DOS_RISERS")
    for x in (45.5, 54.0, 63.0, 72.0):
        for z in (-15.3, -9.5, -8.4, -2.6, 2.4, 8.2, 9.4, 15.3):
            rk.caixa(x - 0.2, x + 0.2, 23.0, 33.3, z - 0.15, z + 0.15)
    for z in (-16.5, 16.5):
        rk.caixa(44.0, 74.5, 35.6, 36.4, z - 0.5, z + 0.5); rk.caixa(44.0, 74.5, 33.3, 33.8, z - 0.4, z + 0.4)
        for k in range(10):
            x = 44.0 + k * 3.05
            barra(rk, (x, 33.8, z), (x + 1.5, 35.6, z), 0.25); barra(rk, (x + 1.5, 35.6, z), (x + 3.05, 33.8, z), 0.25)
        pes(rk, [44.5, 54, 64, 74], [z], 23.0, 33.3, 0.6)
    for x in (44.5, 59.0, 74.0):
        rk.caixa(x - 0.4, x + 0.4, 35.6, 36.4, -16.5, 16.5)
    rk.caixa(43.0, 75.5, 36.0, 36.4, -2.0, 2.0)                                   # passarela de manuseio dos risers, na linha de centro

    # ------------------------------------------------ guindastes de lanca articulada: pedestal, plataforma, cabine e lanca em repouso
    # Os guindastes sao NOV OC3932KCE (tools/cad/guindastes.py, pelo arranjo geral iQ0400418-G0001). Aqui ficam os pedestais
    # (pecas PEDESTAIS_...) e um volume simples do guindaste (pecas GUINDASTES_...), que o simulador troca pelo modelo CAD.
    def guindaste(nome, x, z, plat, sentido, comp):
        p, g = m("PEDESTAIS_" + nome), m("GUINDASTES_" + nome)
        p.cilindro(x, z, 1.925, 19.0, plat - 2.0, 20)          # ate a interface com o trecho de 2,5 m do pedestal que vem com o guindaste
        g.cilindro(x, z, 1.5, plat + 0.3, plat + 4.0, 16); g.caixa(x - 2.2, x + 2.8 * sentido if sentido > 0 else x + 2.2, plat + 4.0, plat + 5.6, z - 1.6, z + 1.6)
        g.caixa(x - 3.2 * sentido - 1.2, x - 3.2 * sentido + 1.2, plat + 5.6, plat + 7.6, z - 1.3, z + 1.3)     # contrapeso
        a = (x + 1.0 * sentido, plat + 7.0, z); b = (x + sentido * comp * 0.55, plat + 4.6, z); c = (x + sentido * comp, plat + 7.2, z)
        barra(g, a, b, 1.5); barra(g, b, c, 1.1)
    guindaste("DE_RE", 40.4, -18.9, 35.5, 1, 28.3)          # n. 4 (bombordo, re): lanca sobre os risers
    guindaste("DE_RE", 78.0, 18.9, 35.5, -1, 28.3)          # n. 3 (boreste)
    guindaste("DE_VANTE", 127.1, -18.9, 40.3, 1, 28.3)      # n. 2 (bombordo, vante): lanca sobre o conves de tubos
    guindaste("DE_VANTE", 127.1, 18.9, 40.3, 1, 28.3)       # n. 1 (boreste, vante)

    # ------------------------------------------------ moonpool: portico do BOP, modulos laterais, piso de perfuracao
    bop = m("PORTICO_E_BOP")
    for x in (76.5, 85.0):
        for z in (-8.0, 8.0):
            bop.caixa(x - 0.5, x + 0.5, CONV, 43.0, z - 0.5, z + 0.5)
    bop.caixa(76.0, 85.6, 43.0, 47.0, -8.6, -7.4); bop.caixa(76.0, 85.6, 43.0, 47.0, 7.4, 8.6); bop.caixa(78.5, 85.8, 43.6, 46.4, -7.4, 7.4)
    bop.caixa(80.0, 83.0, 20.5, 36.0, -2.4, 2.4)
    mod = m("MODULOS_LATERAIS")
    mod.caixa(94.5, 113.5, 23.0, 33.6, -19.8, -10.0)        # controle submarino (bombordo): pisos a 23,0 / 27,26 / 30,42 e teto a 33,59
    mod.caixa(88.0, 94.5, 23.0, 30.4, -19.8, -10.0)         # oficina submarina
    mod.caixa(90.3, 113.5, 23.0, 33.6, 10.0, 19.8)          # processo de lama (boreste): pisos a 23,0 e 29,3
    pes(EST, [89, 95, 101, 107, 113], [-19.3, -10.5, 10.5, 19.3], CONV, 23.0, 0.7)
    pf = m("PISO_DE_PERFURACAO_EL_37000")
    laje(pf, 86.2, 116.3, -14.6, 14.6, 37.0, 0.6)
    for s in (-1, 1):
        laje(pf, 85.0, 110.5, s * 18.25 - 3.25, s * 18.25 + 3.25, 37.3, 0.3)
    pes(EST, [89.5, 113.5], [-8.5, 8.5], CONV, 36.4, 1.6)
    for x in (89.5, 113.5):
        barra(EST, (x, 23.5, -8.5), (x, 36.0, 0.0), 0.6); barra(EST, (x, 23.5, 8.5), (x, 36.0, 0.0), 0.6)
    for z in (-8.5, 8.5):
        barra(EST, (89.5, 23.5, z), (101.5, 36.0, z), 0.6); barra(EST, (113.5, 23.5, z), (101.5, 36.0, z), 0.6)
    cab = m("CABINE_DO_SONDADOR_E_TETO_EL_42300")
    cab.caixa(98.3, 106.0, 37.2, 40.4, 3.0, 9.8); laje(cab, 87.0, 111.0, -14.5, -3.0, 42.3, 0.3); pes(cab, [87.3, 99.0, 110.7], [-14.2, -3.3], 37.0, 42.0, 0.4)
    ten = m("TENSIONADORES_DE_RISER")
    for x in (88.5, 93.5, 98.5, 103.5):
        for z in (-17.0, 17.0):
            ten.cilindro(x, z, 0.75, 37.3, 45.5, 12)

    # ------------------------------------------------ torre de dupla atividade: base de 24 x 18,6 m no piso (37,0), coroamento a 100,8 m
    t = m("TORRE")
    def perna(y):                                  # meia-largura longitudinal e transversal na elevacao y
        kx = 12.0 if y <= 82.5 else 12.0 - 3.0 * (y - 82.5) / 18.3
        kz = 9.3 - 5.5 * (y - 37.0) / 63.8
        return kx, kz
    XC = 101.5
    niveis = [37.0, 45.0, 55.0, 62.0, 70.0, 76.5, 82.5, 88.5, 94.5, 100.8]
    for sx in (-1, 1):
        for sz in (-1, 1):
            for a, b in zip(niveis, niveis[1:]):
                (xa, za), (xb, zb) = perna(a), perna(b)
                barra(t, (XC + sx * xa, a, sz * za), (XC + sx * xb, b, sz * zb), 0.75)
    for k, y in enumerate(niveis[1:]):
        kx, kz = perna(y)
        for s in (-1, 1):
            barra(t, (XC - kx, y, s * kz), (XC + kx, y, s * kz), 0.45); barra(t, (XC + s * kx, y, -kz), (XC + s * kx, y, kz), 0.45)
    for a, b in zip(niveis, niveis[1:]):
        (xa, za), (xb, zb) = perna(a), perna(b)
        for s in (-1, 1):
            barra(t, (XC - xa, a, s * za), (XC, b, s * zb), 0.32); barra(t, (XC + xa, a, s * za), (XC, b, s * zb), 0.32)      # faces de bombordo e boreste: K
            barra(t, (XC + s * xa, a, -za), (XC + s * xb, b, zb), 0.32); barra(t, (XC + s * xa, a, za), (XC + s * xb, b, -zb), 0.32)   # faces de re e vante: X
    cr = m("COROAMENTO_E_PLATAFORMAS_DA_TORRE")
    laje(cr, 90.5, 112.2, -6.5, 6.5, 101.3, 0.5)
    for z in (-6.5, 6.5):
        cr.caixa(90.5, 112.2, 101.3, 105.7, z - 0.08, z + 0.08)
    for x in (90.5, 112.2):
        cr.caixa(x - 0.08, x + 0.08, 101.3, 105.7, -6.5, 6.5)
    for sx in (-1, 1):
        for sz in (-1, 1):
            barra(cr, (95.5 + sx * 4.2, 101.3, sz * 2.6), (95.5 + sx * 1.6, 118.0, sz * 1.2), 0.5)
    cr.caixa(93.3, 97.7, 117.5, 118.6, -2.2, 2.2); cr.caixa(105.5, 109.5, 105.0, 108.5, -1.8, 1.8)
    for z in (-0.7, 0.7):
        cr.caixa(95.3, 95.7, 118.6, 126.0, z - 0.15, z + 0.15)
    laje(cr, 87.5, 115.5, -7.3, 7.3, 83.0, 0.25); laje(cr, 89.5, 113.5, -8.6, 8.6, 55.0, 0.25)       # plataformas a 83 m e a 55 m
    for s in (-1, 1):
        laje(cr, 101.5 + s * 13.0 - 1.0, 101.5 + s * 13.0 + 1.0, -3.0, 3.0, 62.0, 0.25)             # plataformas dos torristas
    pv = m("PAINEIS_DE_VENTO_DA_TORRE")
    for z in (-7.6, 7.6):
        pv.caixa(86.5, 116.5, 70.0, 80.0, z - 0.06, z + 0.06)
    for x in (86.5, 116.5):
        pv.caixa(x - 0.06, x + 0.06, 70.0, 80.0, -7.6, 7.6)
    # top drives: principal no centro de poco de re (x = 95,9) e auxiliar no de vante (x = 108,2), com catarina e trilhos-guia
    td = m("TOP_DRIVES")
    for x, y0, y1, k in ((95.9, 85.0, 91.5, 1.0), (108.2, 88.0, 93.0, 0.8)):
        td.caixa(x - 1.3 * k, x + 1.3 * k, y0, y1, -1.1 * k, 1.1 * k); td.caixa(x - 0.5, x + 0.5, y0 - 1.6, y0, -0.5, 0.5)
        td.caixa(x - 1.0 * k, x + 1.0 * k, y1 + 1.5, y1 + 5.0, -0.9 * k, 0.9 * k)                   # catarina
    gt = m("TRILHOS_E_COLUNAS_DE_PERFURACAO")
    for x in (95.9, 108.2):
        for z in (-1.7, 1.7):
            gt.caixa(x + 1.6, x + 1.9, 37.0, 100.8, z - 0.15, z + 0.15)
        gt.cilindro(x, 0.0, 0.14, 37.0, 84.0, 8)
        for z in (-0.5, 0.5):
            gt.cilindro(x, z, 0.04, 96.5, 101.0, 6)

    # ------------------------------------------------ vante do moonpool: modulo das bombas de lama, cimentacao e sacaria; conves de tubos (36,0)
    mb = m("MODULO_DE_LAMA_E_SACARIA")
    mb.caixa(130.0, 160.3, 23.0, 35.6, -19.5, 19.5)
    pes(ESTV, [131, 137, 143, 149, 155, 159.5], [-19, -9.5, 0, 9.5, 19], CONV, 23.0, 0.7)
    mb.caixa(162.0, 170.0, 22.7, 23.0, 13.7, 19.3); mb.caixa(162.0, 170.0, 26.2, 26.5, 13.7, 19.3); pes(ESTV, [162.4, 169.6], [14.1, 18.9], CONV, 26.2, 0.3)
    cp = m("CONVES_DE_TUBOS_EL_36000")
    cp.prisma([(117.5, -20.3), (168.4, -20.3), (168.4, 13.3), (159.5, 13.3), (159.5, 20.3), (117.5, 20.3)][::-1], 35.6, 36.0)
    for s in (-1, 1):
        barra(ESTV, (118.0, 35.6, s * 19.0), (130.0, 24.0, s * 19.0), 0.6); barra(ESTV, (160.3, 30.0, s * 12.0), (168.0, 35.6, s * 12.0), 0.5)
    tb = m("TUBOS_E_REVESTIMENTOS")
    for x0, x1 in ((126.3, 140.0), (141.7, 154.0), (155.0, 167.2)):
        tb.caixa(x0, x1, 36.0, 39.2, -19.0, -2.5); tb.caixa(x0, x1, 36.0, 39.2, 2.5, 11.5 if x0 > 150 else 14.8)
    tb.caixa(117.0, 137.0, 36.0, 37.2, -1.2, 1.2)                                                 # catwalk de manuseio de tubos
    pass_ = m("PASSARELAS_PARA_O_CASARIO")
    for s in (-1, 1):
        laje(pass_, 168.4, 175.7, s * 7.0 - 0.75, s * 7.0 + 0.75, 36.0, 0.25)
    # conves do bote de resgate (so a bombordo), a 23,0 m, entre o modulo e o casario. PROVISORIO: so aparece no corte
    br = m("CONVES_DO_BOTE_DE_RESGATE_PROVISORIO"); laje(br, 163.5, 175.7, -20.4, -15.0, 23.0, 0.3); pes(ESTV, [164.0, 170.0, 175.2], [-20.0, -15.4], CONV, 22.7, 0.35)
    return P


def casario(Malha, hb, ZC):
    """Casario de vante e heliponto pelo corte longitudinal do 7088-MBAA0B1-005. PROVISORIO nas larguras (falta o HY-12)."""
    cas, pas, mas, hel, esc = Malha(), Malha(), Malha(), Malha(), Malha()
    X0, X1 = 175.7, 197.3
    def faixa(x0, x1, folga, teto=18.72, n=12):
        xs = [x0 + (x1 - x0) * k / (n - 1) for k in range(n)]
        return [(x, -min(teto, hb(x, ZC) - folga)) for x in xs] + [(x, min(teto, hb(x, ZC) - folga)) for x in xs[::-1]]
    cas.prisma(faixa(X0, X1, 0.0, 21.0), ZC, 26.3)          # ate o conves B, no costado
    cas.prisma(faixa(X0, X1, 0.0, 21.0), 26.3, 40.0)        # conveses C a E, ate o conves do passadico (40,0)
    pas.prisma([(177.0, -13.5), (195.5, -13.5), (197.0, -11.0), (197.0, 11.0), (195.5, 13.5), (177.0, 13.5)], 40.0, 43.4)
    pas.caixa(176.5, 183.2, 43.4, 45.8, -6.0, 6.0)
    mas.caixa(177.7, 179.0, 45.8, 61.0, -0.65, 0.65); mas.caixa(176.8, 180.6, 54.5, 54.8, -2.2, 2.2); mas.caixa(177.2, 181.5, 58.6, 58.8, -0.4, 0.4)
    esc.caixa(174.5, 175.7, ZC, 40.0, -3.0, 3.0)            # torre de escadas na face de re
    # heliponto: octogono com o piso a 46,9 m, centro a 208,5 m da PP de re, sobre o castelo de proa
    R, cx = 14.6, 208.5
    oct_ = [(cx + R * math.cos(math.radians(22.5 + 45 * k)), R * math.sin(math.radians(22.5 + 45 * k))) for k in range(8)]
    hel.prisma(oct_, 46.3, 46.9)
    def barra(a, b, lado):
        cas_ = hel
        ax, ay, az = a; bx, by, bz = b; L = math.dist(a, b); u = ((bx - ax) / L, (by - ay) / L, (bz - az) / L)
        r = (0.0, 1.0, 0.0) if abs(u[1]) < 0.9 else (1.0, 0.0, 0.0)
        v = (u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]); n = math.sqrt(sum(k * k for k in v)); v = tuple(k / n for k in v)
        w = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); h = lado / 2
        pt = lambda o, s, t: (o[0] + v[0] * s + w[0] * t, o[1] + v[1] * s + w[1] * t, o[2] + v[2] * s + w[2] * t)
        qa = [pt(a, -h, -h), pt(a, h, -h), pt(a, h, h), pt(a, -h, h)]; qb = [pt(b, -h, -h), pt(b, h, -h), pt(b, h, h), pt(b, -h, h)]
        for i in range(4):
            cas_.quad(qa[i], qa[(i + 1) % 4], qb[(i + 1) % 4], qb[i])
    for z in (-4.0, 4.0):
        for x in (203.5, 208.5):
            barra((x, 26.9, z), (x, 44.5, z), 0.5)
        barra((197.3, 40.0, z), (203.5, 44.5, z), 0.4); barra((208.5, 36.5, z), (219.0, 44.5, z), 0.4); barra((203.5, 36.5, z), (197.6, 44.5, z), 0.4)
        barra((195.5, 44.5, z), (221.0, 44.5, z), 0.5); barra((203.5, 36.5, z), (208.5, 36.5, z), 0.35); barra((203.5, 32.0, z), (208.5, 32.0, z), 0.35)
        for k in range(6):
            xa = 196.0 + k * 4.3
            barra((xa, 44.5, z), (xa + 2.15, 46.3, z), 0.25); barra((xa + 2.15, 46.3, z), (xa + 4.3, 44.5, z), 0.25)
    for x in (198.0, 203.5, 208.5, 214.0, 219.5):
        barra((x, 44.5, -10.5), (x, 44.5, 10.5), 0.4)
    return cas, pas, mas, hel, esc
