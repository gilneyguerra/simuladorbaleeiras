"""Superficies organicas (corpo, cabeca, botas) por loft de secoes em spline, para os bonecos do simulador.

Referencial do boneco: x para a esquerda/direita, y para cima, z para a FRENTE, em metros; no CAD vira (x, -z, y) em mm.
Cada secao horizontal e uma curva fechada: superelipse de meia-largura rx (em x), meia-profundidade rzf na frente e rzb atras,
centro cz e expoente n (2 = elipse; maior = mais quadrada), com um deslocamento radial opcional d(t, y) para o relevo.
O perfil ao longo de y e interpolado sem ondulacao (PCHIP) e amostrado em passo uniforme antes do loft.
"""
import math
import build123d as bd
from scipy.interpolate import PchipInterpolator


def angulos(nf=28, nb=12, frente=1.0):
    """Angulos da secao: nf pontos na frente (|t| < frente) e nb atras, sem repetir o ponto inicial."""
    if frente >= math.pi:
        return [-math.pi + 2 * math.pi * i / nf for i in range(nf)]
    a = [-frente + 2 * frente * i / nf for i in range(nf + 1)]
    b = [frente + (2 * math.pi - 2 * frente) * i / (nb + 1) for i in range(1, nb + 1)]
    return a + b


def ponto(t, y, rx, rzf, rzb, cz, n, d=0.0):
    s, c = math.sin(t), math.cos(t)
    e = 2.0 / n
    x = rx * math.copysign(abs(s) ** e, s)
    z = (rzf if c >= 0 else rzb) * math.copysign(abs(c) ** e, c)
    return ((x + d * s) * 1000, -(cz + z + d * c) * 1000, y * 1000)


def secao(y, rx, rzf, rzb, cz, n, ts, relevo=None, k=1.0):
    pts = [ponto(t, y, rx * k, rzf * k, rzb * k, cz, n, (relevo(t, y) * k if relevo else 0.0)) for t in ts]
    return bd.Wire([bd.Spline(*pts, periodic=True)])


def corpo(ctrl, passo=0.02, ts=None, relevo=None, topo=0.0, base=0.0, n=2.0):
    """Solido por loft. ctrl: linhas [y, rx, rzf, rzb, cz] (y crescente; rzb e cz podem faltar).
    topo/base: altura da calota arredondada que fecha cada ponta (0 = corte plano).
    O nucleo CAD as vezes recusa um loft por causa do espacamento das secoes; nesse caso o passo e ajustado e tenta-se de novo."""
    erro = None
    for k in (1.0, 1.09, 0.92, 1.21, 0.84, 1.4):
        try:
            s = _corpo(ctrl, passo * k, ts, relevo, topo, base, n)
            if s.is_valid:
                return s
        except Exception as e:      # noqa: BLE001
            erro = e
    raise erro or RuntimeError("loft invalido")


def _corpo(ctrl, passo, ts, relevo, topo, base, n):
    ts = ts or angulos(24, 0, math.pi)
    C = [(r + [None] * 5)[:5] for r in ctrl]
    C = [[y, rx, rzf, rzf if rzb is None else rzb, cz or 0.0] for y, rx, rzf, rzb, cz in C]
    ys = [r[0] for r in C]
    f = [PchipInterpolator(ys, [r[i] for r in C]) for i in range(1, 5)]
    y0, y1 = ys[0], ys[-1]
    m = max(2, round((y1 - y0) / passo))
    linhas = [[y0 + (y1 - y0) * i / m] + [float(q(y0 + (y1 - y0) * i / m)) for q in f] for i in range(m + 1)]
    objs = []
    CAL = (25, 48, 66, 80)
    if base:      # nas calotas o relevo e o da ultima secao, encolhendo junto
        y, rx, rzf, rzb, cz = linhas[0]
        rel = (lambda t, _y: relevo(t, y)) if relevo else None
        objs.append(bd.Vertex(0, -cz * 1000, (y - base) * 1000))
        for a in reversed(CAL):
            objs.append(secao(y - base * math.sin(math.radians(a)), rx, rzf, rzb, cz, n, ts, rel, math.cos(math.radians(a))))
    for y, rx, rzf, rzb, cz in linhas:
        objs.append(secao(y, rx, rzf, rzb, cz, n, ts, relevo))
    if topo:
        y, rx, rzf, rzb, cz = linhas[-1]
        rel = (lambda t, _y: relevo(t, y)) if relevo else None
        for a in CAL:
            objs.append(secao(y + topo * math.sin(math.radians(a)), rx, rzf, rzb, cz, n, ts, rel, math.cos(math.radians(a))))
        objs.append(bd.Vertex(0, -cz * 1000, (y + topo) * 1000))
    return bd.Solid.make_loft(objs)


def g(v, c, s):
    """Gaussiana."""
    return math.exp(-((v - c) / s) ** 2)


# ---------------------------------------------------------------- malha de uma superficie de loft, com as normais da superficie
def malha_loft(solido, nu, nv, uv=None, tampa_base=False, tampa_topo=False):
    """Amostra a face lateral do loft em uma grade (nu x nv) e devolve (pos, nor, uv, tri) no referencial do boneco (m).
    As normais sao as da superficie CAD (lisas mesmo com poucos triangulos). uv = (rx, rz, cz, y0, y1) de referencia:
    u pelo angulo em torno do eixo (0,5 na frente, emenda nas costas), v pela altura."""
    import numpy as np
    f = max(solido.faces(), key=lambda q: q.area)
    def P(a, b):
        p = f.position_at(a, b)
        return np.array([p.X / 1000, p.Z / 1000, -p.Y / 1000])
    troca = abs(P(.3, .95)[1] - P(.3, .05)[1]) < abs(P(.95, .3)[1] - P(.05, .3)[1])    # qual parametro corre ao longo de y
    def PN(a, b):
        if troca:
            a, b = b, a
        p = f.position_at(a, b)
        try:
            n = f.normal_at(a, b)
            n = np.array([n.X, n.Z, -n.Y])
        except Exception:
            n = np.zeros(3)
        return np.array([p.X / 1000, p.Z / 1000, -p.Y / 1000]), n
    inv = PN(.5, .1)[0][1] > PN(.5, .9)[0][1]
    pos = np.zeros((nv + 1, nu + 1, 3)); nor = np.zeros((nv + 1, nu + 1, 3))
    for i in range(nv + 1):
        b = i / nv
        b = 1 - b if inv else b
        b = min(max(b, 1e-4), 1 - 1e-4)
        for j in range(nu + 1):
            pos[i, j], nor[i, j] = PN((j % nu) / nu, b)
    eixo = pos.mean(axis=1, keepdims=True)
    rad = pos - eixo; rad[:, :, 1] = 0
    if (nor * rad).sum() < 0:
        nor = -nor
    for i in (0, nv):                                    # polos: normal ao longo do eixo
        if np.ptp(pos[i], axis=0).max() < 2e-3:
            nor[i] = [0, -1 if i == 0 else 1, 0]
    ln = np.linalg.norm(nor, axis=2, keepdims=True); nor = np.where(ln > 1e-9, nor / np.maximum(ln, 1e-9), [0, 1, 0])
    rx, rz, cz, y0, y1 = uv or (1, 1, 0, pos[0, 0, 1], pos[nv, 0, 1])
    ang = np.unwrap(np.arctan2(pos[:, :, 0] / rx, (pos[:, :, 2] - cz) / rz), axis=1)
    meio = ang[:, nu // 2:nu // 2 + 1]
    ang -= 2 * np.pi * np.round(meio / (2 * np.pi))       # o meio da volta (a frente) fica em torno de 0
    if ang[nv // 2, -1] < ang[nv // 2, 0]:
        pos, nor, ang = pos[:, ::-1], nor[:, ::-1], ang[:, ::-1]
    for i in (0, nv):
        if np.ptp(pos[i], axis=0).max() < 2e-3:
            ang[i] = ang[1 if i == 0 else nv - 1]
    u = (ang + np.pi) / (2 * np.pi)
    v = (pos[:, :, 1] - y0) / (y1 - y0)
    W = nu + 1
    tri = []
    for i in range(nv):
        for j in range(nu):
            a, b, c, d = i * W + j, i * W + j + 1, (i + 1) * W + j, (i + 1) * W + j + 1
            tri += [(a, b, c), (b, d, c)]
    P3, N3, UV = pos.reshape(-1, 3), nor.reshape(-1, 3), np.stack([u, v], axis=2).reshape(-1, 2)
    tri = np.array(tri, dtype=np.uint32)
    # orientacao dos triangulos de acordo com as normais
    t0 = tri[len(tri) // 2]
    if np.dot(np.cross(P3[t0[1]] - P3[t0[0]], P3[t0[2]] - P3[t0[0]]), N3[t0[0]]) < 0:
        tri = tri[:, ::-1]
    extra_p, extra_n, extra_uv, extra_t = [], [], [], []
    for lig, i, ny in ((tampa_base, 0, -1.0), (tampa_topo, nv, 1.0)):   # tampas planas
        if not lig:
            continue
        b0 = len(P3) + sum(len(q) for q in extra_p)
        anel = pos[i]
        c = anel[:-1].mean(axis=0)
        extra_p.append(np.vstack([anel, c[None]])); extra_n.append(np.tile([0, ny, 0], (W + 1, 1)))
        extra_uv.append(np.vstack([np.stack([u[i], v[i]], axis=1), [[.5, v[i, 0]]]]))
        for j in range(nu):
            t = (b0 + j, b0 + j + 1, b0 + W)
            if np.dot(np.cross(anel[j + 1] - anel[j], c - anel[j]), [0, ny, 0]) < 0:
                t = (t[1], t[0], t[2])
            extra_t.append(t)
    if extra_p:
        P3 = np.vstack([P3] + extra_p); N3 = np.vstack([N3] + extra_n); UV = np.vstack([UV] + extra_uv); tri = np.vstack([tri, np.array(extra_t, dtype=np.uint32)])
    return P3.astype('f4'), N3.astype('f4'), UV.astype('f4'), tri


def malha_dura(forma, tol=0.4, ang=0.35):
    """Pecas rigidas (capacete, abafador...): triangulacao do CAD; as normais sao feitas no simulador (com vincos)."""
    import numpy as np
    vs, ts = forma.tessellate(tol, ang)
    P3 = np.array([[p.X / 1000, p.Z / 1000, -p.Y / 1000] for p in vs], dtype='f4')
    return P3, None, None, np.array(ts, dtype=np.uint32)


def grava_glb(caminho, pecas):
    """GLB minimo: um no por peca (nome), com POSITION, NORMAL e TEXCOORD_0 quando houver. pecas: [(nome, pos, nor, uv, tri)]."""
    import json, struct
    import numpy as np
    buf = bytearray(); views, accs, meshes, nodes = [], [], [], []
    def acc(arr, tipo, comp, alvo=None, mm=False):
        while len(buf) % 4:
            buf.append(0)
        views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": arr.nbytes, **({"target": alvo} if alvo else {})}); buf.extend(arr.tobytes())
        a = {"bufferView": len(views) - 1, "componentType": comp, "count": int(arr.shape[0]) if arr.ndim > 1 else int(arr.size), "type": tipo}
        if mm:
            a["min"], a["max"] = arr.min(axis=0).tolist(), arr.max(axis=0).tolist()
        accs.append(a); return len(accs) - 1
    for nome, pos, nor, uv, tri in pecas:
        at = {"POSITION": acc(np.ascontiguousarray(pos, dtype='f4'), "VEC3", 5126, 34962, True)}
        if nor is not None:
            at["NORMAL"] = acc(np.ascontiguousarray(nor, dtype='f4'), "VEC3", 5126, 34962)
        if uv is not None:
            at["TEXCOORD_0"] = acc(np.ascontiguousarray(uv, dtype='f4'), "VEC2", 5126, 34962)
        ix = acc(np.ascontiguousarray(tri, dtype=np.uint32).reshape(-1), "SCALAR", 5125, 34963)
        meshes.append({"name": nome, "primitives": [{"attributes": at, "indices": ix}]}); nodes.append({"name": nome, "mesh": len(meshes) - 1})
    while len(buf) % 4:
        buf.append(0)
    js = json.dumps({"asset": {"version": "2.0", "generator": "Simulador de Baleeiras: tools/cad/tripulante.py"}, "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}],
                     "nodes": nodes, "meshes": meshes, "accessors": accs, "bufferViews": views, "buffers": [{"byteLength": len(buf)}]}).encode()
    js += b" " * ((4 - len(js) % 4) % 4)
    with open(caminho, "wb") as fh:
        fh.write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(js) + 8 + len(buf))); fh.write(struct.pack("<I4s", len(js), b"JSON")); fh.write(js)
        fh.write(struct.pack("<I4s", len(buf), b"BIN\0")); fh.write(bytes(buf))
