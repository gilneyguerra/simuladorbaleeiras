"""Casco do Laguna Star / Amaralina Star para o Laguna Twin e o Amaralina Twin: gera app/casco-hy04.js.

Forma: a mesma de tools/cad/navio_laguna_star.py (linhas do HY-04, cascos 1907 e 1908). O que e do Twin fica como no Twin,
para nao tirar do lugar nada do que ja esta montado sobre o casco:
  - conves principal a 19,0 m e castelo de proa de 19,0 a 23,5 m a partir de x = 176 m (alturas do modelo do Twin). No navio a
    borda do castelo fica a 28,1 m: a forma entre 19,0 e 28,1 m e apertada na altura para caber entre 19,0 e 23,5 m, de modo
    que o contorno de cima e o comprimento total (218,0 m) sao os do navio;
  - abertura do moonpool no fundo (SHIP.moonpool: 89,6 a 115,2 m, 6 m para cada bordo), aberta aqui nas cavernas.
O arquivo traz so as cavernas (meia secao de cada uma); o index.html do Twin monta as chapas, os conveses e o moonpool.
Cada caverna: [x, [y, z, y, z, ...] da linha de centro do fundo ate a linha da pintura (12 m), [y, z, ...] da pintura a borda].

Uso: python tools/cad/navio_casco_twin.py saida.js
"""
import json, math, sys
import numpy as np
import navio_laguna_star as N

Z_CONVES, Z_CASTELO, X_CASTELO, PINTURA = 19.0, 23.5, 176.0, 12.0
MOON = (89.6, 115.2, 6.0)
Z_BORDA = 28.1                                   # borda falsa do castelo no navio (HY-04)
aperta = lambda z: z if z <= Z_CONVES else Z_CONVES + (z - Z_CONVES) * (Z_CASTELO - Z_CONVES) / (Z_BORDA - Z_CONVES)
N1, N2 = 40, 10

N.topo = lambda x: Z_CONVES if x < X_CASTELO else Z_CASTELO


def reamostra(p, n):
    p = np.array(p, float)
    if len(p) == 1:
        return np.repeat(p, n, axis=0)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    if d[-1] < 1e-9:
        return np.repeat(p[:1], n, axis=0)
    t = np.linspace(0, d[-1], n)
    return np.stack([np.interp(t, d, p[:, 0]), np.interp(t, d, p[:, 1])], axis=1)


def caverna(x, topo, furo=False):
    N.topo = lambda _x: topo if topo == Z_CONVES else Z_BORDA
    baixo, cima = N.secao(float(x))
    cima = [(float(y), aperta(float(z))) for y, z in cima]
    if baixo is None:
        baixo = [cima[0]]
    else:
        baixo = [(float(y), aperta(float(z))) for y, z in baixo]
        if baixo[-1][1] < PINTURA - 1e-6:                       # a meia secao de baixo termina na pintura
            baixo.append((cima[0][0], PINTURA))
        if furo:                                                # fundo aberto no moonpool: a chapa comeca na borda da abertura
            baixo = [(MOON[2], 0.0)] + [q for q in baixo if q[0] > MOON[2]]
    cima[0] = (baixo[-1][0], max(cima[0][1], baixo[-1][1])) if baixo[-1][1] >= PINTURA - 1e-6 else cima[0]
    return [round(float(x), 2), [round(float(v), 2) for v in reamostra(baixo, N1).reshape(-1)], [round(float(v), 2) for v in reamostra(cima, N2).reshape(-1)]]


def monta():
    xs = list(np.arange(0, 62.01, 1.0)) + [70.0, 77.4, 80.0] + [100.0] + [118.2, 130.0, 140.0] + list(np.arange(150, 208.0, 1.0)) + list(np.arange(208.0, N.LPP + 0.001, 0.2)) + list(np.arange(N.LPP + 0.4, 218.3, 0.4))
    cav = []
    for x in sorted(set(round(float(v), 2) for v in xs)):
        if x < MOON[0] or x > MOON[1]:
            if abs(x - X_CASTELO) < 1e-6:
                cav.append(caverna(x, Z_CONVES)); cav.append(caverna(x, Z_CASTELO)); continue
            topo = Z_CONVES if x < X_CASTELO else Z_CASTELO
            zl = N.ROSTO_Z0 + (x - N.LPP) / N.ROSTO_INCL if x > N.LPP else 0.0
            if zl >= Z_BORDA - 0.05:
                break
            cav.append(caverna(x, topo))
        else:
            cav.append(caverna(x, Z_CONVES, True))
        if x == 80.0:                                           # bordas da abertura: a caverna cheia e a aberta na mesma posicao
            cav.append(caverna(MOON[0], Z_CONVES)); cav.append(caverna(MOON[0], Z_CONVES, True))
        if x == 100.0:
            cav.append(caverna(MOON[1], Z_CONVES, True)); cav.append(caverna(MOON[1], Z_CONVES))
    # roda de proa: na PP de vante ela sobe a prumo ate 14,4 m; a caverna ali entra duas vezes, a primeira com esse trecho
    k = next(i for i, c in enumerate(cav) if abs(c[0] - round(N.LPP, 2)) < 1e-6)
    a = json.loads(json.dumps(cav[k])); pts = [(0.0, PINTURA)] + [(a[2][2 * i], a[2][2 * i + 1]) for i in range(N2)]
    a[1] = [0.0, PINTURA] * N1; a[2] = [round(float(v), 2) for v in reamostra(pts, N2).reshape(-1)]; cav.insert(k, a)
    # bico: a ultima caverna fecha num ponto, onde a roda de proa chega a altura do castelo
    xf = round(N.LPP + (Z_BORDA - N.ROSTO_Z0) * N.ROSTO_INCL, 2)
    cav.append([xf, [0.0, Z_CASTELO] * N1, [0.0, Z_CASTELO] * N2])
    return cav


if __name__ == "__main__":
    cav = monta()
    dados = {"fonte": "Linhas do HY-04 (Samsung, cascos 1907 e 1908), digitalizadas em tools/cad/navio_laguna_star.py do Simulador de Baleeiras",
             "conves": Z_CONVES, "castelo": Z_CASTELO, "x_castelo": X_CASTELO, "pintura": PINTURA, "n1": N1, "n2": N2, "cavernas": cav}
    txt = ("// Casco pelas linhas do HY-04. Gerado por tools/cad/navio_casco_twin.py (Simulador de Baleeiras); nao editar a mao.\n"
           "// Cada caverna: [x a partir da PP de re, meia secao do fundo ate a pintura (y, z, y, z, ...), meia secao da pintura a borda].\n"
           "window.CASCO_HY04 = " + json.dumps(dados, ensure_ascii=False, separators=(",", ":")) + ";\n")
    open(sys.argv[1], "w", encoding="utf-8").write(txt)
    print(len(cav), "cavernas;", len(txt), "bytes; ultima em x =", cav[-1][0])
