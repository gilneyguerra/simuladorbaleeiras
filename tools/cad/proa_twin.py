"""Proa do casco do Laguna Twin e do Amaralina Twin (de x = 176 m ate a roda de proa), como superficie lisa.

Antes (12/12/2026, manha) a proa do twin era costurada caverna a caverna com triangulos retos, a partir das linhas do HY-04
interpoladas em linha reta entre os niveis lidos. Perto da roda de proa as linhas d'agua digitalizadas sao ruidosas e, na
caverna 124 (197,6 m), a borda do castelo saltava cerca de 2 m: dai as dobras e os triangulos torcidos no bico.

Agora: cada linha d'agua lida do HY-04 (2,8 / 7,3 / 13,7 / 19,6 m e a borda do castelo) vira uma curva lisa e monotona
(pontos a cada 2 m, sem os pontos ruidosos dos ultimos 2,5 m antes da roda), terminando na roda de proa (rosto(z): pe
arredondado, a prumo ate 14,4 m e inclinada acima). Entre os niveis, a meia-boca segue uma cubica monotona na altura (nao
ondula nem passa dos valores lidos); abaixo de 2,8 m, o arco do bojo do navio. Sobre essa grade o CAD ajusta uma superficie
B-spline cubica com suavizacao (fica a cerca de 2,5 mm da grade), da qual a malha do twin e amostrada com as normais da propria superficie. (Um loft direto das linhas
d'agua ondulava: os niveis do desenho sao muito desiguais.) A borda do castelo passa de prumo (como o casario, a re) para a abertura
do castelo entre 186 e 198 m, sem salto.

Medidas do twin: alturas acima de 19,0 m apertadas para o castelo de 19,0 a 23,5 m (borda do navio a 28,1 m), como em
navio_casco_twin.py. Unidades do modelo: mm; x para vante a partir da PP de re, y para boreste, z para cima.

Gerar:  cad run tools/cad/proa_twin.py            (abre no visor)
        cad run tools/cad/proa_twin.py amostra    (grava navio/proa_twin.json, que navio_casco_twin.py junta ao casco)
"""
import json, math, os
import numpy as np
import build123d as bd
from cad import model

AQUI = os.path.dirname(os.path.abspath(__file__))
import sys; sys.path.insert(0, AQUI)
import navio_laguna_star as N

X0, Z_CONVES, Z_CASTELO, Z_BORDA = 176.0, 19.0, 23.5, 28.1
X_FLARE0, X_FLARE1 = 186.0, 198.2          # trecho em que a borda passa de prumo para a abertura do castelo
PASSO, FOLGA = 2.0, 2.5                    # pontos das curvas a cada 2 m, ate 2,5 m antes da roda
NIVEIS = [2.8, 7.3, 13.7, 19.6, Z_BORDA]  # linhas d'agua lidas do HY-04 (altura do navio, m); abaixo de 2,8 m, o bojo
NS, NZ = 64, 44                            # grade para o ajuste da superficie


def aperta(z):
    return z if z <= Z_CONVES else Z_CONVES + (z - Z_CONVES) * (Z_CASTELO - Z_CONVES) / (Z_BORDA - Z_CONVES)


def solta(zt):
    return zt if zt <= Z_CONVES else Z_CONVES + (zt - Z_CONVES) * (Z_BORDA - Z_CONVES) / (Z_CASTELO - Z_CONVES)


def suave(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def pchip(xs, ys):
    """Interpolacao cubica monotona (Fritsch-Carlson): passa pelos pontos e nao ultrapassa os valores vizinhos."""
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    h = np.diff(xs); d = np.diff(ys) / h; m = np.zeros_like(ys)
    m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(ys) - 1):
        if d[i - 1] * d[i] > 0:
            w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i])
    def f(x):
        x = min(max(x, xs[0]), xs[-1]); i = min(max(np.searchsorted(xs, x) - 1, 0), len(xs) - 2)
        t = (x - xs[i]) / h[i]; t2, t3 = t * t, t * t * t
        return float((2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h[i] * m[i + 1])
    return f


def meia(x, z):
    """Meia-boca lida do navio em (x, z), com a borda do castelo sem salto."""
    if z < Z_BORDA - 1e-6:
        return N.meia_boca(z, x)
    b19 = N.meia_boca(19.6, x)
    if x >= X_FLARE1:
        return N.hb(x, Z_BORDA)
    d1 = N.hb(X_FLARE1, Z_BORDA) - N.meia_boca(19.6, X_FLARE1)
    return b19 + d1 * suave((x - X_FLARE0) / (X_FLARE1 - X_FLARE0))


def curva_do_nivel(z):
    """Linha d'agua z como funcao lisa de s (0 a re, 1 na roda de proa). O traco digitalizado tem ruido de cerca de 0,1 m:
    amostra a cada 0,5 m, media movel de 6 m (mais curta perto das pontas), pontos a cada 2 m e cubica monotona.
    Os ultimos 2,5 m antes da roda (traco ruidoso) ficam de fora: a curva fecha na roda."""
    xr = N.rosto(z); xf = xr - FOLGA
    xa = np.arange(X0, xf + 1e-6, 0.5); ya = np.array([meia(x, z) for x in xa])
    lisa = []
    for i, x in enumerate(xa):
        r = min(6.0, 2 * (x - X0), 2 * (xf - x)) / 2                # meia janela; zero nas pontas (ficam como lidas)
        m = np.abs(xa - x) <= r + 1e-9
        lisa.append(float(ya[m].mean()))
    xs = list(np.arange(X0, xf + 1e-6, PASSO))
    ys = [float(np.interp(x, xa, lisa)) for x in xs]
    ss = [(x - X0) / (xr - X0) for x in xs] + [1.0]
    return pchip(ss, ys + [0.0])


CURVAS = {z: curva_do_nivel(z) for z in NIVEIS}
Z_BOJO = [0.0, 0.25, 0.6, 1.05, 1.6, 2.2, 2.8]                    # nos do arco do bojo


def ponto(s, zt):
    """Ponto do costado (x, y, z do twin) no parametro s (0 a re, 1 na roda) e na altura zt do twin. Na altura, uma so cubica
    monotona passa pelos nos do arco do bojo e pelas linhas d'agua: sem vinco a 2,8 m, sem ondas e sem passar dos valores lidos."""
    z = solta(zt); xr = N.rosto(z); x = X0 + s * (xr - X0)
    w28 = CURVAS[2.8](s); q = w28 - 2.2; b0 = 0.4 * math.log1p(math.exp(q / 0.4)) if q < 8 else q   # fundo chato: sem o vinco de max(0, ...) onde ele acaba
    zs = Z_BOJO + [aperta(n) for n in NIVEIS[1:]]
    ys = [b0 + (w28 - b0) * math.sqrt(max(0.0, 1 - (1 - q / 2.8) ** 2)) for q in Z_BOJO] + [CURVAS[n](s) for n in NIVEIS[1:]]
    return x, max(0.0, pchip(zs, ys)(zt)), zt


def grade():
    ss = [0.5 - 0.5 * math.cos(math.pi * k / NS) for k in range(NS + 1)]
    zts = [Z_CASTELO * (0.5 - 0.5 * math.cos(math.pi * k / NZ)) for k in range(NZ + 1)]
    return [[ponto(s, zt) for s in ss] for zt in zts]


def superficie():
    """Costado de proa do twin, de x = 176 m a roda: superficie B-spline ajustada as linhas d'agua do HY-04 (bombordo espelhado)."""
    g = [[bd.Vector(x * 1000, y * 1000, z * 1000) for x, y, z in linha] for linha in grade()]
    f = bd.Face.make_surface_from_array_of_points(g, tol=20.0, smoothing=(1.0, 0.6, 0.2), min_deg=3, max_deg=3)   # ajuste com suavizacao: fica a 2,5 mm da grade, sem ondas nas bordas
    f.label, f.color = "costado_boreste", "#b9bec4"
    m = f.mirror(bd.Plane.XZ); m.label, m.color = "costado_bombordo", "#b9bec4"
    return bd.Compound(children=[f, m], label="proa_twin")


@model
def proa_twin():
    """Costado de proa do twin (boreste e bombordo), para ver no visor."""
    return superficie()


def costado(s):
    return [c for c in s.children if c.label == "costado_boreste"][0]


def amostra(nu=90, caminho=None):
    """Grade do costado em linhas d'agua de z constante (o mesmo z em toda a linha, para a pintura cair numa so linha)."""
    f = costado(superficie())
    P = lambda u, v: f.position_at(u, v)
    trocado = abs(P(0.5, 0.02).Z - P(0.5, 0.98).Z) < abs(P(0.02, 0.5).Z - P(0.98, 0.5).Z)
    at = (lambda u, v: f.position_at(v, u)) if trocado else P
    nt = (lambda u, v: f.normal_at(v, u)) if trocado else (lambda u, v: f.normal_at(u, v))
    if at(0.0, 0.5).X > at(1.0, 0.5).X:                                     # u = 0 a re, u = 1 na roda
        at0, nt0 = at, nt; at = lambda u, v: at0(1 - u, v); nt = lambda u, v: nt0(1 - u, v)
    sobe = at(0.3, 1.0).Z > at(0.3, 0.0).Z
    def v_de(u, zt):
        a, b = 0.0, 1.0
        for _ in range(48):
            m = (a + b) / 2
            if (at(u, m).Z < zt) == sobe: a = m
            else: b = m
        return (a + b) / 2
    zs = sorted(set([0.0, 0.12, 0.35, 0.65, 1.0, 1.4, 1.8, 2.3, 2.8] + [round(z, 2) for z in np.arange(3.5, 12.0, 0.85)] + [12.0]
                    + [round(z, 2) for z in np.arange(12.8, 19.0, 0.8)] + [19.0, 19.6, 20.3, 21.0, 21.7, 22.4, 23.0, Z_CASTELO]))
    us = [0.5 - 0.5 * math.cos(math.pi * k / nu) for k in range(nu + 1)]   # mais denso nas duas pontas
    pos, nor = [], []
    for z in zs:
        zt = min(max(z * 1000, 1e-3), Z_CASTELO * 1000 - 1e-3)
        lp, ln = [], []
        for u in us:
            uu = min(max(u, 1e-5), 1 - 1e-5)
            v = v_de(uu, zt); p = at(uu, v); n = nt(uu, v)
            lp.append([round(p.X / 1000, 3), round(max(p.Y, 0) / 1000, 3), round(z, 3)])
            if n.Y < 0: n = -n                                              # normal para fora (boreste)
            ln.append([round(n.X, 4), round(n.Y, 4), round(n.Z, 4)])
        lp[0][0] = X0; lp[-1][1] = 0.0
        pos.append(lp); nor.append(ln)
    dados = {"x0": X0, "z": zs, "nu": nu, "pos": pos, "nor": nor}
    if caminho:
        json.dump(dados, open(caminho, "w"), separators=(",", ":"))
    return dados


if __name__ == "__main__":
    s = proa_twin()
    if "amostra" in sys.argv:
        d = amostra(caminho=os.path.join(AQUI, "navio", "proa_twin.json"))
        print(len(d["z"]), "linhas x", d["nu"] + 1, "pontos")
