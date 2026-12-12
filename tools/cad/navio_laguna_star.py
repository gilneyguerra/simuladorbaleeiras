"""Navio-sonda Laguna Star (Samsung, casco 1908, IMO 9534884): casco e conveses a partir dos desenhos de construcao.

Fonte: HY-04 "Construction Profile & Deck Plans" (SB00310, 1:200), paginas 3 a 9. As curvas foram digitalizadas das
imagens escaneadas (400 dpi: 1 pixel = 12,7 mm no navio) e estao em tools/cad/navio/linhas_hy04.json:
  linhas d'agua de proa nas alturas 2,8 m (duplo-fundo), 7,3 m (escoa n. 2), 13,7 m (escoa n. 1), 19,6 m (conves principal)
  e 26,9 m (castelo); rampas da popa na linha de centro e a 6,24 m e 18,72 m da linha de centro.
Cotas lidas do desenho: comprimento entre perpendiculares 209,6 m; boca 42,0 m; pontal 19,0 m; cavernas de 800 mm ate a
56 e da 97 para vante, de 3200 mm entre a 56 e a 97; conves principal a 19,0 m no costado e 19,6 m no centro (sem
abaulamento da caverna 97 para vante); castelo a 26,9 m; conves A a 23,1 m; borda-falsa de 1,4 m na proa.

Referencial do modelo (metros): x a partir da perpendicular de re, para vante; y para cima, a partir da linha de base;
z para boreste, a partir da linha de centro.

O topside (conveses elevados, modulos, torre, guindastes, queimadores, casario e heliponto) vem dos Plot Plans do
projeto 7088 e esta em tools/cad/navio_topside.py.
PROVISORIO: larguras e recortes do casario de vante (falta o HY-12) e posicao transversal das descargas dos motores.
NAO ESTA NO MODELO: turcos, baleeiras, bote de resgate, balsas e os equipamentos dentro dos modulos.

Uso: python tools/cad/navio_laguna_star.py  ->  modelos/navio-laguna-star.glb
"""
import json, math, os, struct
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(AQUI, "navio", "linhas_hy04.json")))

LPP, HB, PONTAL, ZC, CAST, BORDA = 209.6, 21.0, 19.0, 19.6, 26.9, 28.3
CALADO = 12.0                     # calado de operacao: limite da pintura das obras vivas no modelo
def cav(n):
    """Posicao (m, a partir da PP de re) da caverna n."""
    return n * 0.8 if n <= 56 else 44.8 + (n - 56) * 3.2 if n <= 97 else 176.0 + (n - 97) * 0.8
X_CASARIO_RE, X_CASARIO_RE2, X_CASARIO_VANTE = cav(96), cav(97), cav(124)      # 172,8 / 176,0 / 197,6 m
sys_path = __import__('sys').path; sys_path.insert(0, AQUI)
ROSTO_Z0, ROSTO_INCL = 14.4, 0.614          # roda de proa: vertical na PP de vante ate 14,4 m; acima, 0,614 m por metro


def curva(nome, eixo=0):
    p = np.array(sorted(set(map(tuple, L[nome]))))
    x, i = np.unique(p[:, 0], return_index=True)
    return x, p[i, 1]

_WL = {2.8: curva("ib_2800"), 7.3: curva("str2_7300"), 13.7: curva("str1_13700"), 19.6: curva("udk_19600"), 26.9: curva("fcle_26900")}
_RC, _R6, _R18 = curva("rampa_cl"), curva("rampa_6240"), curva("rampa_18720")


def meia_boca(nivel, x):
    xs, ys = _WL[nivel]
    if x <= xs[0]:
        return HB if nivel < 26 else ys[0]
    return float(np.interp(x, xs, ys, right=0.0))


def rosto(z):
    """x da roda de proa na altura z."""
    if z < 2.5:
        return 208.1 + 1.5 * math.sin(math.pi / 2 * z / 2.5)
    return LPP if z <= ROSTO_Z0 else LPP + (z - ROSTO_Z0) * ROSTO_INCL


def topo(x):
    """Altura da borda do costado."""
    if x >= X_CASARIO_VANTE:
        return BORDA - 0.2
    return PONTAL if x <= X_CASARIO_RE else PONTAL + (ZC - PONTAL) * min(1.0, (x - X_CASARIO_RE) / 3.2)


def hb(x, z):
    """Meia-boca do casco de proa (x > 150) na altura z."""
    b28 = meia_boca(2.8, x)
    if z <= 2.8:
        b0 = max(0.0, b28 - 2.2)
        return b0 + (b28 - b0) * math.sqrt(max(0.0, 1 - (1 - z / 2.8) ** 2))
    niv = [2.8, 7.3, 13.7, 19.6] + ([26.9] if x >= X_CASARIO_VANTE else [])
    val = [meia_boca(n, x) for n in niv]
    if x >= X_CASARIO_VANTE:
        niv.append(BORDA); val.append(val[-1] + (val[-1] - val[-2]) * (BORDA - 26.9) / 7.3 * 0.5)
    return float(np.interp(z, niv, val))


def fundo_popa(x, y):
    """Altura do fundo na popa e no corpo paralelo (x <= 150), a y da linha de centro."""
    zc = float(np.interp(x, *_RC)) if x >= 9.0 else 4.0 + (9.0 - x) * 0.27
    z6, z18 = float(np.interp(x, *_R6)), float(np.interp(x, *_R18))
    z21 = z18 + min(1.6, (z18 - z6) * 0.3)
    zb = float(np.interp(y, [0, 6.24, 18.72, 21.0], [zc, z6, z18, z21]))
    ze = 2.8 * (1 - math.sqrt(max(0.0, 1 - ((y - 18.8) / 2.2) ** 2))) if y > 18.8 else 0.0
    return max(zb, ze)


# ---------------------------------------------------------------- malhas
class Malha:
    def __init__(self):
        self.v, self.t = [], []

    def grade(self, filas, inverte=False):
        """Fecha uma grade de filas de pontos (todas do mesmo tamanho)."""
        b = len(self.v); n = len(filas[0])
        for f in filas:
            self.v.extend(f)
        for i in range(len(filas) - 1):
            for j in range(n - 1):
                a, c, d, e = b + i * n + j, b + i * n + j + 1, b + (i + 1) * n + j, b + (i + 1) * n + j + 1
                self.t += [(a, d, c), (c, d, e)] if not inverte else [(a, c, d), (c, e, d)]

    def quad(self, p, q, r, s):
        b = len(self.v); self.v += [p, q, r, s]; self.t += [(b, b + 1, b + 2), (b, b + 2, b + 3)]

    def caixa(self, x0, x1, y0, y1, z0, z1):
        P = lambda x, y, z: (x, y, z)
        for a in ((P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1)), (P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)),
                  (P(x0, y0, z0), P(x0, y0, z1), P(x1, y0, z1), P(x1, y0, z0)), (P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)),
                  (P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)), (P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1))):
            self.quad(*a)

    def prisma(self, poli, y0, y1):
        """Prisma vertical de base poligonal convexa ou em faixa (lista de (x, z)), de y0 a y1, com tampa."""
        n = len(poli)
        for i in range(n):
            (xa, za), (xb, zb) = poli[i], poli[(i + 1) % n]
            self.quad((xa, y0, za), (xb, y0, zb), (xb, y1, zb), (xa, y1, za))
        b = len(self.v); self.v += [(x, y1, z) for x, z in poli]
        for i in range(1, n - 1):
            self.t.append((b, b + i, b + i + 1))

    def cilindro(self, x, z, r, y0, y1, n=24):
        self.prisma([(x + r * math.cos(2 * math.pi * k / n), z + r * math.sin(2 * math.pi * k / n)) for k in range(n)], y0, y1)

    def dados(self):
        v = np.array(self.v, dtype="f4"); t = np.array(self.t, dtype=np.uint32)
        nor = np.zeros_like(v); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
        for k in range(3):
            np.add.at(nor, t[:, k], f)
        m = np.linalg.norm(nor, axis=1); m[m == 0] = 1
        return v, nor / m[:, None], t


def reamostra(pts, n):
    p = np.array(pts, dtype=float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    if d[-1] < 1e-9:
        return [tuple(p[0])] * n
    s = np.linspace(0, d[-1], n)
    return list(zip(np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])))


def secao(x):
    """Meia secao em x: (baixo, cima) = listas de (y, z) do centro do fundo ate a pintura e da pintura ate a borda."""
    zt = topo(x)
    if x <= 150.0:
        fundo = [(y, fundo_popa(x, y)) for y in np.linspace(0, HB, 43)]
        z21 = fundo[-1][1]
        baixo = fundo + [(HB, z) for z in np.linspace(z21, CALADO, 8)[1:]] if z21 < CALADO else fundo
        cima = [(HB, z) for z in np.linspace(max(z21, CALADO), zt, 8)]
        return baixo, cima
    zl = 0.0 if x <= 208.1 else 2.5 * (2 / math.pi) * math.asin(min(1.0, (x - 208.1) / 1.5)) if x < LPP else ROSTO_Z0 + (x - LPP) / ROSTO_INCL
    b0 = max(0.0, meia_boca(2.8, x) - 2.2) if x <= 208.1 else 0.0
    if zl < CALADO:
        baixo = [(y, 0.0) for y in np.linspace(0, b0, 12)] + [(hb(x, z), z) for z in np.linspace(zl, CALADO, 30)[(1 if b0 > 0 or zl == 0 else 0):]]
        baixo[0] = (0.0, zl)
        cima = [(hb(x, z), z) for z in np.linspace(CALADO, zt, 26)]
    else:
        baixo = None
        cima = [(0.0, zl)] + [(hb(x, z), z) for z in np.linspace(zl, zt, 26)[1:]]
    return baixo, cima


def casco():
    xs = sorted(set(list(np.arange(0, 62.01, 1.0)) + [80, 100, 120, 140, 150] ))
    xp = sorted(set(list(np.arange(150, 208.0, 0.8)) + list(np.arange(208.0, LPP + 0.001, 0.2)) + list(np.arange(LPP, 218.3, 0.4))))
    viva, costado = Malha(), Malha()
    for lista, corta in ((xs, False), (xp, True)):
        fb, fc = {1: [], -1: []}, {1: [], -1: []}
        for x in lista:
            baixo, cima = secao(float(x))
            for s in (1, -1):
                if baixo is not None:
                    fb[s].append([(float(x), z, s * y) for y, z in reamostra(baixo, 64)])
                fc[s].append([(float(x), z, s * y) for y, z in reamostra(cima, 26)])
        for s in (1, -1):
            if len(fb[s]) > 1:
                viva.grade(fb[s], inverte=s < 0)
            costado.grade(fc[s], inverte=s < 0)
    # espelho de popa: do fundo ate o conves, em x = 0
    esp = Malha()
    ys = np.linspace(-HB, HB, 61)
    esp.grade([[(0.0, fundo_popa(0.0, abs(y)), y) for y in ys], [(0.0, PONTAL, y) for y in ys]])
    return viva, costado, esp


def conves():
    """Conves principal (com as aberturas do moonpool e da area rebaixada), castelo e pisos internos das aberturas."""
    cv, cast, poco = Malha(), Malha(), Malha()
    MP0, MP1, RB1 = cav(66), 117.2, 129.3          # area do moonpool: cav. 66 a 78,5; area rebaixada ate a cav. 82,4
    def z_conv(x, y):
        k = 0.0 if x >= X_CASARIO_RE2 else 1.0 if x <= X_CASARIO_RE else 1 - (x - X_CASARIO_RE) / 3.2
        return ZC - k * 0.6 * (y / HB) ** 2
    def lado(x):
        return HB if x <= 150 else hb(x, ZC)
    xs = sorted(set([0, 20, 40, 60, MP0, 89.6, 100, MP1, RB1, 140, 150] + list(np.arange(150, 212.7, 0.8)) + [X_CASARIO_RE, X_CASARIO_RE2]))
    for xa, xb in zip(xs, xs[1:]):
        xm = (xa + xb) / 2
        furo = 5.34 if MP0 <= xm <= MP1 else 10.92 if MP1 < xm <= RB1 else 0.0
        for s in (1, -1):
            fr = np.linspace(0, 1, 9)
            A = [(xa, 0, s * (furo + f * (lado(xa) - furo))) for f in fr]
            B = [(xb, 0, s * (furo + f * (lado(xb) - furo))) for f in fr]
            A = [(x, z_conv(x, abs(z)), z) for x, _, z in A]; B = [(x, z_conv(x, abs(z)), z) for x, _, z in B]
            cv.grade([A, B], inverte=s > 0)
    # castelo de proa: piso a 26,9 m da caverna 124 ate a roda; antepara de re do castelo
    xc = [X_CASARIO_VANTE] + list(np.arange(198.2, 217.1, 0.6)) + [217.09]
    for s in (1, -1):
        cast.grade([[(x, CAST, s * f * hb(x, CAST)) for f in np.linspace(0, 1, 7)] for x in xc], inverte=s > 0)
        cast.grade([[(X_CASARIO_VANTE, z, s * f * hb(X_CASARIO_VANTE, z)) for f in np.linspace(0, 1, 7)] for z in (ZC, 23.1, CAST)], inverte=s < 0)
    # paredes e pisos das aberturas: moonpool passante entre as cavernas 70 e 78 (89,6 a 115,2 m), conves do cellar a 11,5 m
    # entre as cavernas 66 e 70 e area rebaixada a 16,9 m
    def paredes(x0, x1, w, z0):
        poco.quad((x0, z0, -w), (x0, ZC, -w), (x1, ZC, -w), (x1, z0, -w)); poco.quad((x0, z0, w), (x1, z0, w), (x1, ZC, w), (x0, ZC, w))
        poco.quad((x0, z0, -w), (x0, z0, w), (x0, ZC, w), (x0, ZC, -w)); poco.quad((x1, z0, -w), (x1, ZC, -w), (x1, ZC, w), (x1, z0, w))
    paredes(MP0, 89.6, 5.34, 11.5); poco.quad((MP0, 11.5, -5.34), (89.6, 11.5, -5.34), (89.6, 11.5, 5.34), (MP0, 11.5, 5.34))
    paredes(89.6, 115.2, 5.34, 0.0)
    paredes(115.2, MP1, 5.34, 11.5); poco.quad((115.2, 11.5, -5.34), (MP1, 11.5, -5.34), (MP1, 11.5, 5.34), (115.2, 11.5, 5.34))
    paredes(MP1, RB1, 10.92, 16.9); poco.quad((MP1, 16.9, -10.92), (RB1, 16.9, -10.92), (RB1, 16.9, 10.92), (MP1, 16.9, 10.92))
    return cv, cast, poco


def superestrutura():
    """Assentos dos pedestais dos queimadores nos cantos da popa (HY-04). O resto do topside vem de navio_topside.py."""
    ped = Malha()
    for s in (-1, 1):
        ped.caixa(0.0, 2.4, PONTAL, PONTAL + 0.6, s * 17.7 - 1.6, s * 17.7 + 1.6)
    return ped


def grava(caminho, pecas):
    """GLB com um no por peca e material de cor lisa. pecas: [(nome, malha, cor_hex, rugosidade)]."""
    buf = bytearray(); views, accs, meshes, nodes, mats = [], [], [], [], []
    def acc(arr, tipo, comp, alvo, mm=False):
        while len(buf) % 4:
            buf.append(0)
        views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": arr.nbytes, "target": alvo}); buf.extend(arr.tobytes())
        a = {"bufferView": len(views) - 1, "componentType": comp, "count": int(arr.shape[0]) if arr.ndim > 1 else int(arr.size), "type": tipo}
        if mm:
            a["min"], a["max"] = arr.min(axis=0).tolist(), arr.max(axis=0).tolist()
        accs.append(a); return len(accs) - 1
    for nome, m, cor, rug in pecas:
        v, n, t = m.dados()
        c = [int(cor[i:i + 2], 16) / 255 for i in (1, 3, 5)]
        mats.append({"name": nome, "doubleSided": True, "pbrMetallicRoughness": {"baseColorFactor": [k ** 2.2 for k in c] + [1.0], "metallicFactor": 0.0, "roughnessFactor": rug}})
        at = {"POSITION": acc(np.ascontiguousarray(v), "VEC3", 5126, 34962, True), "NORMAL": acc(np.ascontiguousarray(n.astype("f4")), "VEC3", 5126, 34962)}
        ix = acc(np.ascontiguousarray(t).reshape(-1), "SCALAR", 5125, 34963)
        meshes.append({"name": nome, "primitives": [{"attributes": at, "indices": ix, "material": len(mats) - 1}]}); nodes.append({"name": nome, "mesh": len(meshes) - 1})
    while len(buf) % 4:
        buf.append(0)
    js = json.dumps({"asset": {"version": "2.0", "generator": "tools/cad/navio_laguna_star.py"}, "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}],
                     "nodes": nodes, "meshes": meshes, "materials": mats, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    with open(caminho, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(buf))); fh.write(struct.pack("<I4s", len(js), b"JSON")); fh.write(js)
        fh.write(struct.pack("<I4s", len(buf), b"BIN\0")); fh.write(bytes(buf))


_trap = getattr(np, 'trapezoid', None) or np.trapz


def volume_ate(calado, passo=1.0):
    """Volume moldado ate o calado (m3), por integracao das secoes; confere a forma com o deslocamento conhecido."""
    vol = 0.0
    for x in np.arange(passo / 2, 218.0, passo):
        if x <= 150:
            ys = np.linspace(0, HB, 200); a = 2 * _trap([max(0.0, calado - fundo_popa(x, y)) for y in ys], ys)
        else:
            zs = np.linspace(0, calado, 120); a = 2 * _trap([hb(x, z) if x <= rosto(z) else 0.0 for z in zs], zs)
        vol += a * passo
    return vol


CORES = {"ESTRUTURA_DE_APOIO": "#8f979d", "CONVES_EL_23000": "#5f7a66", "LANCAS_DOS_QUEIMADORES": "#c8321e", "DESCARGAS_DOS_MOTORES_PROVISORIO": "#2a3038",
         "PLATAFORMA_DO_ARAME_EL_37800": "#6b737a", "CONVESES_DOS_ROV_E_CONTEINERES": "#9aa3a8", "ESTRUTURA_DE_VENTILACAO_A_RE": "#b7bdc1", "RISERS": "#e8e3d2",
         "BERCOS_E_PORTICO_DOS_RISERS": "#e9b700", "GUINDASTES_DE_RE": "#f0f2f3", "GUINDASTES_DE_VANTE": "#f0f2f3", "ESTRUTURA_DE_APOIO_A_VANTE": "#8f979d", "PORTICO_E_BOP": "#e9b700", "MODULOS_LATERAIS": "#dfe3e6",
         "PISO_DE_PERFURACAO_EL_37000": "#6b737a", "CABINE_DO_SONDADOR_E_TETO_EL_42300": "#f2f4f5", "TENSIONADORES_DE_RISER": "#c9ccce", "TORRE": "#d7dadd",
         "COROAMENTO_E_PLATAFORMAS_DA_TORRE": "#b7bdc1", "PAINEIS_DE_VENTO_DA_TORRE": "#eceeef", "TOP_DRIVES": "#e9b700", "TRILHOS_E_COLUNAS_DE_PERFURACAO": "#5a6168",
         "MODULO_DE_LAMA_E_SACARIA": "#dfe3e6", "CONVES_DE_TUBOS_EL_36000": "#5f7a66", "TUBOS_E_REVESTIMENTOS": "#7b8187", "PASSARELAS_PARA_O_CASARIO": "#e9b700",
         "CONVES_DO_BOTE_DE_RESGATE_PROVISORIO": "#5f7a66"}


def monta():
    import navio_topside as T
    viva, costado, esp = casco()
    cv, cast, poco = conves()
    ped = superestrutura()
    pecas = [("CASCO_OBRAS_VIVAS", viva, "#8a2f24", 0.85), ("CASCO_COSTADO", costado, "#c9cbc9", 0.9), ("ESPELHO_DE_POPA", esp, "#c9cbc9", 0.9),
             ("CONVES_PRINCIPAL", cv, "#5f7a66", 0.95), ("CASTELO_DE_PROA", cast, "#5f7a66", 0.95), ("MOONPOOL_E_AREA_REBAIXADA", poco, "#3c4247", 0.9),
             ("ASSENTOS_DOS_QUEIMADORES", ped, "#8f979d", 0.8)]
    for nome, malha in T.monta(Malha).items():
        pecas.append((nome, malha, CORES.get(nome, "#b0b4b8"), 0.85))
    cas, pas, mas, hel, esc = T.casario(Malha, hb, ZC)
    pecas += [("CASARIO_PROVISORIO", cas, "#f2f4f5", 0.9), ("PASSADICO_PROVISORIO", pas, "#f2f4f5", 0.9), ("MASTRO", mas, "#f2f4f5", 0.8),
              ("HELIPONTO", hel, "#3f6b4f", 0.9), ("TORRE_DE_ESCADAS_DO_CASARIO", esc, "#dfe3e6", 0.9)]
    return pecas


if __name__ == "__main__":
    pecas = monta()
    saida = os.path.join(AQUI, "..", "..", "modelos", "navio-laguna-star.glb")
    grava(saida, pecas)
    tudo = np.vstack([m.dados()[0] for _, m, _, _ in pecas])
    print("gravado", os.path.normpath(saida), os.path.getsize(saida), "bytes;", sum(len(m.t) for _, m, _, _ in pecas), "triangulos")
    print("limites (m): x %.1f a %.1f; y %.1f a %.1f; z %.1f a %.1f" % (tudo[:, 0].min(), tudo[:, 0].max(), tudo[:, 1].min(), tudo[:, 1].max(), tudo[:, 2].min(), tudo[:, 2].max()))
    for t in (9.0, 12.0):
        v = volume_ate(t); print("volume moldado a %.1f m: %.0f m3 (%.0f t em agua salgada); coef. de bloco %.3f" % (t, v, v * 1.025, v / (LPP * 42.0 * t)))
