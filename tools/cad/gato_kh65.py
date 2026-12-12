"""Gato de liberacao da baleeira (Schat-Harding KH6.5) e o sistema de liberacao com trava hidrostatica.

Fontes: "Installation, Operation and Maintenance Manual - Hook type KH6.5" (doc. K781.000.510) e fotos de bordo de
11/12/2026 (Gilney), tiradas pela escotilha de proa.

Como funciona (manual, cap. 4 e 6):
  - ha dois gatos iguais, um a vante e um a re, que abrem JUNTOS. O gato (1) gira no eixo (5) e segura o elo comprido
    (anelao amarelo) do moitao; a cauda dele, com um rolete, fica presa dentro da TRAVA DE TORCAO (eixo meio cortado).
    Como o elo puxa fora do centro do eixo, basta girar a trava de torcao 110 graus para o gato rodar e largar o elo;
  - a TRAVA DO ELO ("lock for link"), com mola, fecha a boca do gato: deixa o elo entrar com o gato fechado e nao o deixa sair;
  - a ALAVANCA DE LIBERACAO fica junto ao gato de re, por dentro: liga direto na trava de torcao de re e, por um cabo
    teleflex, na de vante. Puxar a alavanca toda para baixo abre os dois gatos; empurrar para cima fecha;
  - a alavanca fica presa na TRAVA DA ALAVANCA ("interlock"), e por uma cinta de seguranca. No fundo do casco ha um ATUADOR
    HIDROSTATICO (diafragma): com a baleeira na agua, a pressao empurra o diafragma, um cabo teleflex levanta a LINGUETA
    ("pawl") e ela aparece na trava (zona verde). So entao se tira a cinta, levanta-se a lingueta com a mao e puxa-se a alavanca;
  - emergencia (lingueta nao apareceu ou liberacao com carga): quebrar o vidro de protecao e levantar o pino com a mao;
  - para rearmar: girar os gatos com a mao ate a cauda entrar na trava de torcao, levantar a alavanca ate engatar na trava,
    recolocar a cinta e conferir as marcas de posicao.

Referencial local de um gato: origem no elo (onde o anelao assenta), u = X para o lado da cabine (trava de torcao),
w = Y transversal, v = Z para cima. O gato de vante e o mesmo, girado 180 graus em Z.
PROVISORIO: o manual nao traz cotas; as medidas sao proporcoes das fotos (parafusos da base e barra do anelao como escala).
"""
import math

import build123d as bd
from cad import model

from comum import pinta, INOX, GALV, AMARELO, VERMELHO, BORRACHA, ESCURO

ACO, ACO2, PRETO = "#aeb3b7", "#8e9499", "#17191c"
EIXO = (-78.0, 16.0)             # eixo do gato, em relacao ao elo (u, v)
TORC_V = -94.0                   # altura do eixo da trava de torcao, em relacao ao eixo do gato
U0, U1 = -135.0, 250.0           # extremos das chapas laterais (ponta do barco, lado da cabine), em relacao ao eixo do gato
ESP_GATO, W_CHAPA, ESP_CHAPA = 56.0, 39.5, 15.0
ANG_GATO, ANG_TORCAO, ANG_ALAVANCA = 1.7, 1.92, 1.0      # cursos (rad) usados pelo simulador


def C(u, v, r):
    return bd.Pos(u, v) * bd.Circle(r)


def casco2d(*formas):
    s = formas[0]
    for f in formas[1:]:
        s = s + f
    return bd.make_hull(s.edges())


def chapa(sk, esp, w=0.0):
    """Extrusao de um perfil (u, v) na transversal, centrada em w."""
    return bd.Pos(0, w, 0) * bd.extrude(bd.Plane.XZ * sk, esp / 2, both=True)


def cil_w(u, v, r, larg, w=0.0):
    return bd.Pos(u, w, v) * bd.Rot(90, 0, 0) * bd.Cylinder(r, larg)


def cil_u(u, v, r, comp, w=0.0):
    """Cilindro ao longo de u, comecando em u."""
    return bd.Pos(u + comp / 2, w, v) * bd.Rot(0, 90, 0) * bd.Cylinder(r, comp)


def sextavado(u, w, v, r=14.0, h=12.0, eixo="v"):
    s = bd.extrude(bd.RegularPolygon(r, 6), h)
    if eixo == "w":
        s = bd.Rot(-90 if w > 0 else 90, 0, 0) * s
    elif eixo == "u":
        s = bd.Rot(0, 90, 0) * s
    return bd.Pos(u, w, v) * s


def _no_elo(pecas):
    """Passa as pecas do referencial do eixo do gato para o do elo."""
    out = []
    for p in pecas:
        m = bd.Pos(EIXO[0], 0, EIXO[1]) * p
        m.label, m.color = p.label, p.color
        out.append(m)
    return out


def perfil_do_gato():
    corpo = casco2d(C(0, 0, 52), C(85, 22, 80)) + casco2d(C(5, -55, 26), C(212, -118, 19))
    boca = casco2d(C(78, -16, 23), C(190, -62, 30))
    return corpo - boca


def gato():
    """Gato (peca que gira), no referencial do proprio eixo: fechado, com a cauda dentro da trava de torcao."""
    p = [pinta(chapa(perfil_do_gato(), ESP_GATO), "gato", "#7d8388"),
         pinta(cil_w(212, -118, 21, 44), "rolete_da_cauda", INOX),
         pinta(cil_w(212, -118, 8, 62), "pino_do_rolete", ACO2),
         pinta(bd.Pos(196, 0, -99) * bd.Box(14, 8, 3), "marca_de_posicao_da_cauda", VERMELHO)]
    return p


def trava_de_torcao(com_braco=True):
    """Trava de torcao (gira 110 graus em torno de u), no referencial do proprio eixo, com origem na chapa de ponta."""
    meio = cil_u(-62, 0, 38, 62) - bd.Pos(-31, 0, -19) * bd.Box(70, 90, 44)
    p = [pinta(meio, "trava_de_torcao", ACO), pinta(cil_u(0, 0, 22, 95), "eixo_da_trava_de_torcao", INOX),
         pinta(bd.Pos(-50, 0, 39) * bd.Box(14, 8, 3), "marca_de_posicao_da_trava", VERMELHO)]
    if com_braco:
        p.append(pinta(bd.Pos(82, -42, -36) * bd.Rot(0, 0, 0) * bd.Rot(50, 0, 0) * bd.Box(10, 34, 150), "braco_de_torcao", ACO2))
    return p


def corpo_do_gato():
    """Partes fixas do gato, no referencial do eixo do gato."""
    p = []
    perfil = (bd.Polygon((U0, -175), (U1, -175), (U1, -48), (U0, -48), align=None)
              + casco2d(C(0, 0, 56), bd.Polygon((U0, -48), (50, -48), (U0, 14), align=None))
              + casco2d(C(203, -22, 30), bd.Polygon((150, -48), (U1, -48), (U1, -30), align=None)))
    for s in (1, -1):
        p.append(pinta(chapa(perfil, ESP_CHAPA, s * W_CHAPA), f"chapa_lateral_{s}", ACO))
        ext = s * (W_CHAPA + ESP_CHAPA / 2)
        p.append(pinta(cil_w(0, 0, 36, 10, ext + s * 5), f"cabeca_do_eixo_{s}", INOX))
        p.append(pinta(bd.Pos(0, ext + s * 4, -62) * bd.Box(84, 8, 38), f"chapa_de_retencao_do_eixo_{s}", ACO2))
        for du in (-24, 24):
            p.append(pinta(sextavado(du, ext + s * 8, -62, 9, 8, "w"), f"parafuso_da_retencao_{s}_{du}", INOX))
        # trava do elo: dois bracos com mola, por fora da chapa, que fecham a boca do gato dos dois lados do elo
        wb = ext + s * 7
        p.append(pinta(chapa(casco2d(C(203, -18, 22), C(122, -6, 11)) + casco2d(C(122, -6, 11), C(112, -22, 7)), 12, wb), f"trava_do_elo_de_cima_{s}", "#9a9fa4"))
        p.append(pinta(chapa(casco2d(C(214, -64, 20), C(160, -60, 22)) + casco2d(C(160, -60, 18), C(124, -40, 9)), 12, wb), f"trava_do_elo_de_baixo_{s}", "#8b9095"))
        p.append(pinta(cil_w(203, -18, 20, 8, wb + s * 10), f"pivo_da_trava_do_elo_{s}", INOX))
        p.append(pinta(cil_w(214, -64, 18, 8, wb + s * 10), f"pivo_de_baixo_da_trava_do_elo_{s}", INOX))
        p.append(pinta(sextavado(165, wb + s * 6, -62, 10, 9, "w"), f"parafuso_da_trava_do_elo_{s}", INOX))
        # fila de parafusos da base
        for k, u in enumerate((-90, 0, 90, 180)):
            if s > 0 and u == 180:
                continue            # ali fica a caixa do indicador
            p.append(pinta(bd.Pos(u, s * 78, -175) * bd.Cylinder(17, 3), f"arruela_da_base_{s}_{k}", ACO2))
            p.append(pinta(sextavado(u, s * 78, -173, 13, 11), f"parafuso_da_base_{s}_{k}", ACO2))
    p.append(pinta(cil_w(0, 0, 24, 2 * W_CHAPA + ESP_CHAPA), "eixo_do_gato", INOX))
    p.append(pinta(bd.Pos((U0 + U1) / 2, 0, -185) * bd.Box(U1 - U0, 200, 20), "base", ACO))
    # olhais de hanging-off: chapa de ponta com um rasgo de cada lado (manual, fig. 28: so estes olhais servem para isso)
    ponta = bd.Pos(U0 + 8, 0, -78) * bd.Box(16, 264, 194)
    try:
        ponta = bd.fillet(ponta.edges().filter_by(bd.Axis.X), 34)
    except Exception:
        pass
    for s in (1, -1):
        rasgo = bd.Pos(U0 + 8, s * 98, -70) * bd.Rot(0, 90, 0) * bd.extrude(bd.SlotOverall(96, 34), 30, both=True)
        ponta = ponta - rasgo
    p.append(pinta(ponta, "olhais_de_hanging_off", ACO))
    # chapa de ponta do lado da cabine, com a caixa da trava de torcao
    p.append(pinta(bd.Pos(U1 + 7, 0, TORC_V) * bd.Box(14, 176, 176) - cil_u(U1 - 5, TORC_V, 30, 30), "chapa_de_ponta", ACO))
    p.append(pinta(cil_u(U1 + 14, TORC_V, 48, 40) - cil_u(U1 + 10, TORC_V, 23, 50), "caixa_da_trava_de_torcao", ACO2))
    for sw in (1, -1):
        for sv in (1, -1):
            p.append(pinta(sextavado(U1 + 14, sw * 70, TORC_V + sv * 70, 9, 8, "u"), f"parafuso_da_chapa_de_ponta_{sw}_{sv}", INOX))
    p.append(pinta(bd.Pos(U1 + 34, 0, TORC_V + 50) * bd.Cylinder(4, 10), "graxeira_de_dentro", "#c9a227"))
    p.append(pinta(bd.Pos(-30, W_CHAPA + 12, 40) * bd.Cylinder(4, 10), "graxeira_de_fora", "#c9a227"))
    # indicador ABERTO / FECHADO (fotos): caixa com disco verde e vermelho e ponteiro amarelo
    p.append(pinta(bd.Pos(196, 82, -128) * bd.Box(84, 62, 94), "caixa_do_indicador", "#b9b08a"))
    p.append(pinta(cil_w(196, -128, 31, 3, 114.5), "indicador_fundo_verde", "#1f9d4d"))
    meio = cil_w(196, -128, 31, 3, 116) - bd.Pos(196 + 40, 116, -128) * bd.Box(80, 10, 80)
    p.append(pinta(meio, "indicador_metade_vermelha", "#c62222"))
    p.append(pinta(cil_w(196, -128, 17, 4, 118), "indicador_ponteiro", "#f2c20a"))
    p.append(pinta(sextavado(196, 119, -128, 6, 5, "w"), "indicador_parafuso", INOX))
    # mola amarela da trava do elo (foto) e plaqueta de identificacao
    for k in range(6):
        p.append(pinta(bd.Pos(176, -84, -166 + k * 11) * bd.Torus(19, 5), f"mola_espira_{k + 1}", "#e9c21a"))
    p.append(pinta(bd.Pos(60, W_CHAPA + ESP_CHAPA / 2 + 1, -112) * bd.Box(150, 2, 60), "plaqueta_de_identificacao", "#c9ccce"))
    return p


def anelao():
    """Elo comprido do moitao (anelao amarelo): origem no meio da barra de baixo, que assenta no gato; plano transversal."""
    R, reto = 85.0, 76.0
    cam = bd.Wire([bd.Line((0, R, R), (0, R, R + reto)), bd.ThreePointArc((0, R, R + reto), (0, 0, 2 * R + reto), (0, -R, R + reto)),
                   bd.Line((0, -R, R + reto), (0, -R, R)), bd.ThreePointArc((0, -R, R), (0, 0, 0), (0, R, R))])
    return pinta(bd.sweep(bd.Plane(origin=(0, R, R), z_dir=(0, 0, 1)) * bd.Circle(18), path=cam), "anelao", AMARELO)


# ---------------------------------------------------------------- liberacao (so no gato de re)
PIVO = (60.0, 150.0)             # pivo da alavanca (w, v), em relacao ao eixo da trava de torcao
DOBRA = (-140.0, 420.0)          # dobra da alavanca
PUNHO = (-400.0, 440.0)          # ponta do punho


def alavanca():
    """Alavanca de liberacao, no referencial do proprio pivo (gira em torno de u). Posicao: travada (para cima)."""
    a, b, c = (0, 0, 0), (0, DOBRA[0] - PIVO[0], DOBRA[1] - PIVO[1]), (0, PUNHO[0] - PIVO[0], PUNHO[1] - PIVO[1])
    cam = bd.FilletPolyline(bd.Vector(*a), bd.Vector(*b), bd.Vector(*c), radius=45)
    tubo = bd.sweep(bd.Plane(origin=a, z_dir=cam % 0) * bd.Circle(17), path=cam)
    vb, vc = bd.Vector(*b), bd.Vector(*c)
    d = (vc - vb).normalized()
    punho = bd.Plane(origin=tuple(vc - d * 125), z_dir=d).location * bd.Cylinder(20.5, 250)
    p = [pinta(tubo, "alavanca_tubo", VERMELHO), pinta(punho, "alavanca_punho", BORRACHA),
         pinta(cil_u(-12, 0, 30, 24), "alavanca_cubo", ACO2), pinta(sextavado(12, 0, 0, 16, 10, "u"), "alavanca_parafuso_do_pivo", INOX),
         pinta(bd.Pos(0, 38, -18) * bd.Rot(-62, 0, 0) * bd.Box(10, 30, 100), "alavanca_braco_das_hastes", ACO2),
         # gancho da alavanca: engata no pino do braco da trava, dentro da caixa
         pinta(bd.Plane(origin=(0, -118, 172), x_dir=(1, 0, 0), z_dir=(0, 0.59, 0.81)).location * bd.Box(10, 26, 46), "gancho_da_alavanca", ACO2)]
    return p


def trava_da_alavanca():
    """Trava da alavanca ("interlock"), fixa: caixa com vidro de protecao, pino de emergencia e suporte.
    Referencial: eixo da trava de torcao (w, v), no plano da alavanca."""
    ang = math.degrees(math.atan2(-(DOBRA[0] - PIVO[0]), DOBRA[1] - PIVO[1]))      # inclinacao do braco da alavanca
    centro = (-58.0, 330.0)
    cx = bd.Pos(34, centro[0], centro[1]) * bd.Rot(ang, 0, 0) * bd.Box(64, 112, 236)
    try:
        cx = bd.fillet(cx.edges().filter_by(bd.Axis.X), 14)
    except Exception:
        pass
    p = [pinta(cx, "trava_caixa", "#d9dcde"),
         pinta(cil_u(64, 392, 37, 5, -98), "trava_vidro_de_protecao", "#9fd0e6"), pinta(cil_u(62, 392, 41, 4, -98), "trava_aro_do_vidro", ACO2),
         pinta(cil_u(64, 392, 9, 9, -98), "trava_pino_de_emergencia", "#c62222"),
         pinta(cil_u(64, 318, 9, 4, -52), "trava_parafuso_da_tampa", ACO2),
         pinta(bd.Pos(20, 34, 318) * bd.Rot(ang, 0, 0) * bd.Box(10, 76, 120), "trava_suporte", ACO)]
    for k, (dw, dv) in enumerate(((22, 352), (50, 330), (6, 300), (34, 278))):
        p.append(pinta(sextavado(25, dw + 12, dv, 8, 7, "u"), f"trava_parafuso_do_suporte_{k + 1}", INOX))
    # zonas vermelha (fora da agua) e verde (na agua) ao lado da janela da lingueta
    p.append(pinta(bd.Pos(66.5, -122, 318) * bd.Rot(ang, 0, 0) * bd.Box(2, 14, 34), "trava_zona_verde", "#1f9d4d"))
    p.append(pinta(bd.Pos(66.5, -104, 292) * bd.Rot(ang, 0, 0) * bd.Box(2, 14, 34), "trava_zona_vermelha", "#c62222"))
    return p


def lingueta():
    """Lingueta hidrostatica ("pawl"), na posicao 'baleeira na agua': aparece na borda de baixo da caixa da trava."""
    ang = math.degrees(math.atan2(-(DOBRA[0] - PIVO[0]), DOBRA[1] - PIVO[1]))
    cunha = bd.extrude(bd.Polygon((0, 0), (58, 0), (58, 30), (22, 62), (0, 62), align=None), 9, both=True)
    return [pinta(bd.Pos(34, -134, 268) * bd.Rot(ang, 0, 0) * bd.Rot(0, 90, 0) * bd.Rot(0, 0, 90) * cunha, "lingueta_hidrostatica", PRETO)]


def cinta_de_seguranca():
    """Cinta de seguranca: laco em volta da alavanca, junto da dobra, com mosquetao, presa por cima."""
    w, v = DOBRA[0] - 60, DOBRA[1] + 6
    p = [pinta(bd.Pos(0, w, v) * bd.Rot(0, 0, 0) * bd.Rot(90, 0, 0) * bd.Torus(24, 4), "cinta_laco", "#e9c21a"),
         pinta(bd.Pos(0, w, v + 46) * bd.Rot(0, 90, 0) * bd.Torus(15, 3.5), "cinta_mosquetao", INOX),
         pinta(bd.Pos(0, w, v + 46 + 15 + 70) * bd.Box(4, 22, 140), "cinta_fita", "#e9c21a")]
    return p


def hastes_e_suporte(dist):
    """Suporte da alavanca na antepara e as duas hastes ate o braco de torcao (posicao fechada).
    dist = distancia da chapa de ponta do gato ate o plano da alavanca."""
    p = [pinta(bd.Pos(-26, 52, 150) * bd.Box(12, 190, 380), "suporte_da_alavanca", ACO),
         pinta(cil_u(-22, PIVO[1], 14, 30, PIVO[0]), "eixo_do_pivo", INOX)]
    a, b = bd.Vector(0, 118, 100), bd.Vector(-14, -88, -86)
    for k, (x0, x1) in enumerate(((a, bd.Vector(-14, 40, -20)), (bd.Vector(-14, 40, -20), b))):
        d = x1 - x0
        p.append(pinta(bd.Plane(origin=tuple(x0 + d * 0.5), z_dir=d).location * bd.Cylinder(7, d.length), f"haste_{k + 1}", ACO2))
    for k, x in enumerate((a, bd.Vector(-14, 40, -20), b)):
        p.append(pinta(bd.Pos(*x) * bd.Rot(0, 90, 0) * bd.Cylinder(11, 16), f"olhal_da_haste_{k + 1}", INOX))
    return p


def atuador_hidrostatico():
    """Atuador hidrostatico (manual, fig. 29): origem na face de dentro do casco, eixo vertical.
    1 cabo, 2 prato, 3 diafragma, 4 fixacao no casco, 5 parafusos, 6 parte de cima, 7 parte de baixo, 9 respiro, 10 entrada."""
    p = [pinta(bd.Pos(0, 0, -38) * bd.Cylinder(31, 76) - bd.Pos(0, 0, -44) * bd.Cylinder(24, 70), "hidrostato_entrada", "#8a6a3a"),
         pinta(bd.Pos(0, 0, 7) * bd.Cylinder(70, 14), "hidrostato_fixacao_no_casco", ACO2),
         pinta(bd.Pos(0, 0, 14 + 24) * bd.Cone(52, 124, 48), "hidrostato_parte_de_baixo", "#6f757a"),
         pinta(bd.Pos(0, 0, 66) * bd.Cylinder(136, 8), "hidrostato_flange_de_baixo", "#6f757a"),
         pinta(bd.Pos(0, 0, 72) * bd.Cylinder(140, 4), "hidrostato_diafragma", PRETO),
         pinta(bd.Pos(0, 0, 78) * bd.Cylinder(136, 8), "hidrostato_flange_de_cima", "#7c8287"),
         pinta(bd.Pos(0, 0, 82 + 40) * bd.Cone(124, 46, 80), "hidrostato_parte_de_cima", "#7c8287"),
         pinta(bd.Pos(0, 0, 162 + 45) * bd.Cylinder(40, 90), "hidrostato_torre", "#7c8287"),
         pinta(bd.Pos(0, 0, 252 + 9) * bd.extrude(bd.RegularPolygon(20, 6), 18, both=True), "hidrostato_porca_do_cabo", INOX),
         pinta(bd.Pos(0, 0, 270 + 30) * bd.Cylinder(9, 60), "hidrostato_guia_do_cabo", ACO2)]
    for k in range(8):
        a = math.radians(45 * k + 22.5)
        p.append(pinta(sextavado(128 * math.cos(a), 128 * math.sin(a), 82, 8, 7), f"hidrostato_parafuso_{k + 1}", INOX))
        p.append(pinta(sextavado(60 * math.cos(a), 60 * math.sin(a), 14, 7, 5), f"hidrostato_parafuso_do_casco_{k + 1}", INOX)) if k % 2 == 0 else None
    # respiro: mangueira que sobe pelo menos 300 mm acima da linha d'agua carregada e termina em bengala
    cam = bd.Wire([bd.Line((96, 0, 86), (96, 0, 560)), bd.ThreePointArc((96, 0, 560), (136, 0, 600), (176, 0, 560)), bd.Line((176, 0, 560), (176, 0, 520))])
    p.append(pinta(bd.sweep(bd.Plane(origin=(96, 0, 86), z_dir=(0, 0, 1)) * bd.Circle(10), path=cam), "hidrostato_respiro", "#2a2d30"))
    return [q for q in p if q is not None]


# ---------------------------------------------------------------- montagem para a baleeira
def _gira(pecas, vante):
    if not vante:
        return pecas
    out = []
    for p in pecas:
        m = bd.Rot(0, 0, 180) * p
        m.label, m.color = p.label, p.color
        out.append(m)
    return out


def _move(pecas, dx=0.0, dy=0.0, dz=0.0):
    out = []
    for p in pecas:
        m = bd.Pos(dx, dy, dz) * p
        m.label, m.color = p.label, p.color
        out.append(m)
    return out


def conjunto(vante, dist=0.0):
    """Pecas de um gato, no referencial do elo. Devolve (fixas, {no movel: (origem, pecas)}).
    No gato de re (vante=False) entram a alavanca, a trava da alavanca, a lingueta e a cinta; dist e a distancia da chapa
    de ponta ate o plano da alavanca (a antepara de re fica entre os dois)."""
    s = -1.0 if vante else 1.0
    fixas = _gira(_no_elo(corpo_do_gato()), vante)
    tx, tz = EIXO[0] + U1 + 14, EIXO[1] + TORC_V                 # origem da trava de torcao, no referencial do elo
    moveis = {"GATO": ((s * EIXO[0], 0, EIXO[1]), _gira(gato(), vante)),
              "TRAVA_DE_TORCAO": ((s * tx, 0, tz), _gira(trava_de_torcao(com_braco=vante), vante))}
    if not vante:
        ua = tx + dist                                           # plano da alavanca
        prol = [pinta(cil_u(0, 0, 22, dist + 10), "eixo_da_trava_de_torcao_prolongado", INOX),
                pinta(bd.Pos(dist, -34, -30) * bd.Rot(48, 0, 0) * bd.Box(10, 34, 130), "braco_de_torcao", ACO2)]
        moveis["TRAVA_DE_TORCAO"][1].extend(prol)
        fixas += _move(trava_da_alavanca() + hastes_e_suporte(dist), ua, 0, tz)
        moveis["ALAVANCA"] = ((ua, PIVO[0], tz + PIVO[1]), alavanca())
        moveis["LINGUETA"] = ((ua, 0, tz), lingueta())
        moveis["CINTA"] = ((ua, 0, tz), cinta_de_seguranca())
    return fixas, moveis


@model
def gato_kh65():
    """Gato de re completo, fechado, com o anelao e o sistema de liberacao (para consulta e conferencia)."""
    fixas, mov = conjunto(False, 175.0)
    filhos = [bd.Compound(children=fixas, label="CORPO"), bd.Compound(children=[anelao()], label="ANELAO")]
    for nome, (o, pecas) in mov.items():
        g = bd.Pos(*o) * bd.Compound(children=pecas)
        for a, b in zip(g.children, pecas):
            a.label, a.color = b.label, b.color
        g.label = nome
        filhos.append(g)
    h = bd.Pos(700, 0, -600) * bd.Compound(children=atuador_hidrostatico())
    for a, b in zip(h.children, atuador_hidrostatico()):
        a.label, a.color = b.label, b.color
    h.label = "ATUADOR_HIDROSTATICO"
    filhos.append(h)
    return bd.Compound(children=filhos, label="gato_kh65")


def gen():
    gato_kh65()


if __name__ == "__main__":
    gen()
