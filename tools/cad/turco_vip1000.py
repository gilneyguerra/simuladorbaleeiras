"""Turco VIP1000 (Umoe Schat-Harding) da baleeira KISS1000, uma torre.

Fontes (Final Drawings.PDF):
- NB5674 (p. 23, 1:10): conjunto do turco; itens 1 braco principal, 2 braco superior, 3 torre, 4 tirantes (2),
  5 eixo principal d90, 6 eixo braco superior d70, 7 eixos dos tirantes d60, 19/20 polias, 39 trava interna, 40 mordente.
- NB5677 (p. 26, 1:10): torre; 2 174 mm de altura, 540 mm de largura, chapas laterais com furo triangular e oval.
- NB5694 (p. 21, 1:25, bombordo): posicoes estivado e rebatido. Pontos medidos (mm, origem no conves sob o eixo
  principal; z para fora, y para cima):
    A eixo principal (0, 159); B tirante na torre (16, 1127); C braco superior no principal, estivado (-143, 4143);
    D cauda do braco superior, estivado (-635, 4127); H polia de cabeca, estivado (1038, 4143).
  Rebatido (braco principal a 55,2 graus) o mecanismo de 4 barras A-C-D-B leva H a (4 449, 2 338); medido (4 388, 2 153).
- N73770 (p. 25): moitoes do cabo remoto na cabeca do turco.

Referencial do modelo: origem no conves, sob o eixo principal; X ao longo do navio (a torre de VANTE: a face +X da para
proa; a de re e o espelho), -Y para fora (costado), Z para cima. Pecas moveis, cada uma com a origem no seu eixo:
  BRACO_PRINCIPAL (eixo A, gira em X), BRACO_SUPERIOR (eixo C, gira em X), TIRANTE (eixo B, gira em X),
  PINO_SEGURANCA, PEIA.
"""
import math
import build123d as bd
from cad import model

from comum import (P, chapa_yz, chapa_xy, barra, caixa, tubo_caixao, polia, pinta,
                   BRANCO, BRANCO2, GALV, INOX, ESCURO, CABO, AMARELO, VERMELHO, BORRACHA)

A = (0.0, 159.0)
B = (16.0, 1127.0)
C = (-143.0, 4143.0)
D = (-635.0, 4127.0)
H = (1038.0, 4143.0)
TORRE_H = 2174.0        # NB5677
BASE_Y = 20.0           # chapa de base sobre o conves
FACE_IN = -577.0        # face de dentro da torre (NB5677: eixo principal a 577 da face de dentro)
PE_FORA = 291.0         # pe da chapa lateral, do lado de fora (NB5677: 291)
TOPO_FORA = -266.0      # topo da chapa lateral do lado de fora (NB5677: 311 de largura no topo)
VAO = 308.0             # vao entre as chapas laterais (NB5677, secao A-A)
R_POLIA = 140.0
POLIA_TOPO = (-565.0, 2360.0)   # polia (19) no alto da torre, NB5674
POLIA_PE = (-730.0, 450.0)      # polia (19) no pe da torre, NB5674


def zy(x, p):
    """Ponto (z, y) do desenho -> CAD, em x."""
    return P(x, p[0], p[1])


def rel(p, o):
    return (p[0] - o[0], p[1] - o[1])


def torre():
    pecas = []
    # fundacao (chapa de base sobre o conves, 4 x M30 por lado)
    base = chapa_xy([(-330, FACE_IN - 80), (330, FACE_IN - 80), (330, PE_FORA + 40), (-330, PE_FORA + 40)], BASE_Y)
    pecas.append(pinta(base, "fundacao", "#6f6a60"))
    for i, (x, z) in enumerate([(-260, FACE_IN - 30), (260, FACE_IN - 30), (-260, PE_FORA - 10), (260, PE_FORA - 10), (-260, -150), (260, -150)]):
        pecas.append(pinta(bd.Pos(*P(x, z, BASE_Y)) * bd.Cylinder(24, 30, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), f"parafuso_M30_{i + 1}", ESCURO))
    y0, y1 = BASE_Y, BASE_Y + TORRE_H
    perfil = [(FACE_IN, y0), (PE_FORA, y0), (PE_FORA, y0 + 60), (TOPO_FORA, y1 - 260), (TOPO_FORA, y1), (FACE_IN, y1)]
    # furos das chapas laterais (NB5677): triangulo de baixo, oval do meio e janela de cima
    tri = [(-350, y0 + 230), (160, y0 + 230), (-110, y0 + 550)]
    oval = [(-370 + 75 * math.cos(a), y0 + 1300 + 245 * math.sin(a)) for a in [i * math.pi / 10 for i in range(20)]]
    jan = [(-560, y0 + 1640), (-465, y0 + 1640), (-465, y0 + 1800), (-560, y0 + 1800)]
    for s, lado in [(1, "vante"), (-1, "re")]:
        x = s * (VAO / 2 + 5)
        pecas.append(pinta(chapa_yz(perfil, 10, x, furos=[tri, oval, jan]), f"chapa_lateral_{lado}", BRANCO))
        # flanges (enrijecedores de borda, item 4) e chapas do tirante (5, 6)
        pecas.append(pinta(chapa_yz([(PE_FORA - 30, y0 + 60), (PE_FORA, y0 + 60), (TOPO_FORA + 10, y1 - 250), (TOPO_FORA - 20, y1 - 250)], 76, s * (VAO / 2 + 48)), f"enrijecedor_frente_{lado}", BRANCO2))
        pecas.append(pinta(chapa_yz([(B[0] - 110, B[1] - 160), (B[0] + 90, B[1] - 60), (B[0] + 90, B[1] + 70), (B[0] - 60, B[1] + 130), (B[0] - 150, B[1])], 15, s * (VAO / 2 + 20)), f"chapa_do_tirante_{lado}", BRANCO2))
        pecas.append(pinta(bd.Pos(*zy(s * (VAO / 2 + 110), B)) * bd.Rot(0, 90, 0) * bd.Cylinder(55, 60), f"olhal_tirante_{lado}", BRANCO2))
        # chapas de articulacao de baixo (17), em volta do eixo principal
        pecas.append(pinta(chapa_yz([(-170, y0), (170, y0), (170, A[1] + 70), (90, A[1] + 150), (-90, A[1] + 150), (-170, A[1] + 70)], 20, s * (VAO / 2 - 12)), f"chapa_articulacao_{lado}", BRANCO2))
        pecas.append(pinta(bd.Pos(*zy(s * (VAO / 2 + 25), A)) * bd.Rot(0, 90, 0) * bd.Cylinder(60, 30), f"tampa_mancal_principal_{lado}", GALV))
    # chapa de tras (2), chapa da frente de baixo (3), enrijecedores transversais (15, 16)
    pecas.append(pinta(caixa(VAO + 20, TORRE_H, 12, (0, y0 + TORRE_H / 2, FACE_IN + 6)), "chapa_de_tras", BRANCO))
    pecas.append(pinta(caixa(540, 300, 12, (0, y0 + 150, PE_FORA - 40)), "chapa_frente_baixo", BRANCO))
    pecas.append(pinta(caixa(VAO, 12, 420, (0, y0 + 620, FACE_IN + 220)), "enrijecedor_transversal", BRANCO2))
    pecas.append(pinta(caixa(VAO, 12, 240, (0, y0 + 1720, FACE_IN + 130)), "enrijecedor_central", BRANCO2))
    # eixo principal d90 (5) e mancais
    pecas.append(pinta(bd.Pos(*zy(0, A)) * bd.Rot(0, 90, 0) * bd.Cylinder(45, 411), "eixo_principal_d90", GALV))
    # casa de polias do topo da torre (8, 9, 10, 13) com a polia do cabo de queda (19)
    pecas.append(pinta(caixa(560, 15, 330, (0, y1 + 7, FACE_IN + 160)), "chapa_de_topo", BRANCO))
    for s in (1, -1):
        pecas.append(pinta(chapa_yz([(FACE_IN, y1 - 300), (FACE_IN + 330, y1 - 300), (FACE_IN + 330, y1), (FACE_IN + 160, y1 + 260), (FACE_IN, y1 + 200)], 10, s * 60), f"casa_polias_topo_lado_{'vante' if s > 0 else 're'}", BRANCO2))
    pecas.append(pinta(polia(R_POLIA, 60, zy(0, POLIA_TOPO), eixo=(1, 0, 0)), "polia_topo_da_torre", ESCURO))
    pecas.append(pinta(bd.Pos(*zy(0, POLIA_TOPO)) * bd.Rot(0, 90, 0) * bd.Cylinder(25, 140), "eixo_polia_topo", GALV))
    # polia do pe da torre (19) e guia do cabo (19, 20, 21): recebe o cabo que vem do guincho pelo conves
    pecas.append(pinta(polia(R_POLIA, 60, P(-VAO / 2 - 70, POLIA_PE[0], POLIA_PE[1]), eixo=(0, 1, 0)), "polia_pe_da_torre", ESCURO))
    for s in (1, -1):
        pecas.append(pinta(bd.Pos(*P(-VAO / 2 - 70, POLIA_PE[0] + s * 48, POLIA_PE[1])) * bd.Box(260, 12, 320), f"orelha_polia_pe_{'fora' if s > 0 else 'dentro'}", BRANCO2))
    pecas.append(pinta(caixa(140, 40, 160, (-VAO / 2 - 70, POLIA_PE[1] - 190, POLIA_PE[0])), "guia_do_cabo", GALV))
    # cabo de queda dentro da torre: do pe ao topo
    pecas.append(pinta(barra(P(-VAO / 2 - 70 + R_POLIA * 0.0, POLIA_PE[0], POLIA_PE[1] + R_POLIA), P(0, POLIA_TOPO[0] - R_POLIA * 0.2, POLIA_TOPO[1] - R_POLIA * 0.9), 9.5), "cabo_de_queda_na_torre", CABO))
    # fim de curso do braco (N84867) na chapa de topo (11)
    fc = (0, y1 + 40, -330)
    pecas.append(pinta(caixa(120, 200, 110, (180, y1 - 80, -330)), "fim_de_curso_caixa", ESCURO))
    pecas.append(pinta(bd.Pos(*P(180, -275, y1 - 40)) * bd.Rot(90, 0, 0) * bd.Cylinder(18, 60), "fim_de_curso_sensor", AMARELO))
    # plaqueta de identificacao (24)
    pecas.append(pinta(caixa(4, 200, 140, (VAO / 2 + 12, y0 + 1500, -470)), "placa_de_identificacao", INOX))
    # pino de seguranca (fotos de bordo): na vertical, por 3 olhais empilhados na lateral da torre. O do meio e da torre (fixo);
    # os outros dois sao do braco principal. Guardado, fica pendurado em um suporte na mesma chapa, a cerca de 1,5 m do piso.
    olhal = bd.Pos(*P(PINO_X, PINO_Z - 35, PINO_Y)) * (bd.Box(110, 190, 20) - bd.Pos(0, -35, 0) * bd.Cylinder(22, 40))
    pecas.append(pinta(olhal, "olhal_fixo_do_pino", BRANCO2))
    pecas.append(pinta(caixa(8, 130, 120, (VAO / 2 + 22, GUARDA_Y + 30, GUARDA_Z)), "chapa_do_suporte_do_pino", AMARELO))
    pecas.append(pinta(bd.Pos(*P(PINO_X, GUARDA_Z, GUARDA_Y + 60)) * (bd.Cylinder(32, 70) - bd.Cylinder(22, 80)), "suporte_de_guarda_do_pino", BRANCO2))
    pecas.append(pinta(caixa(PINO_X - VAO / 2 - 40, 60, 12, ((PINO_X + VAO / 2) / 2, GUARDA_Y + 60, GUARDA_Z)), "braco_do_suporte_do_pino", BRANCO2))
    # caixa do batente no topo da torre, poste e braco do olhal da peia (fotos de bordo; NB5679)
    pecas.append(pinta(caixa(300, 230, 250, (-40, TORRE_H + 115, BAT_Z)), "caixa_do_batente", BRANCO))
    pecas.append(pinta(caixa(70, 330, 70, (-150, TORRE_H + 395, PEIA_Z)), "poste_do_olhal_da_peia", BRANCO))
    pecas.append(pinta(caixa(440, 24, 110, (-320, PEIA_Y, PEIA_Z)), "braco_do_olhal_da_peia", BRANCO))
    return pecas


PINO_X, PINO_Y, PINO_Z = 215.0, 2000.0, -170.0   # eixo do pino instalado: por fora da chapa lateral, a 2,0 m do conves
GUARDA_Y, GUARDA_Z = 1390.0, -380.0              # suporte onde o pino fica guardado (cerca de 1,5 m do piso)
BAT_Z = -330.0                                   # caixa do batente, no topo da torre
PEIA_Y, PEIA_Z = TORRE_H + 560.0, -230.0         # olhal da peia, na ponta do braco acima do batente
PEIA_X = -520.0


def braco_principal():
    """Braco principal (item 1), com origem no eixo A; feito estivado."""
    c = rel(C, A)
    pecas = []
    a = P(0, 0, 0)
    topo = P(0, c[0], c[1] - 180)
    pecas.append(pinta(tubo_caixao(P(0, 0, 150), topo, 240, 280), "braco_principal_caixao", BRANCO))
    pecas.append(pinta(bd.Pos(*a) * bd.Rot(0, 90, 0) * bd.Cylinder(105, VAO - 30), "cubo_do_eixo_principal", BRANCO2))
    pecas.append(pinta(chapa_yz([(-140, -40), (140, -40), (150, 250), (-150, 250)], VAO - 40, 0), "pe_do_braco", BRANCO2))
    # cabeca: bochechas em volta do eixo do braco superior (6), polia (20)
    for s in (1, -1):
        pecas.append(pinta(chapa_yz([(c[0] - 180, c[1] - 380), (c[0] + 160, c[1] - 380), (c[0] + 190, c[1] + 40), (c[0] + 60, c[1] + 170), (c[0] - 150, c[1] + 150)], 14, s * 125), f"bochecha_cabeca_principal_{'vante' if s > 0 else 're'}", BRANCO))
    pecas.append(pinta(polia(R_POLIA + 10, 70, P(0, c[0], c[1]), eixo=(1, 0, 0)), "polia_do_braco_principal", ESCURO))
    pecas.append(pinta(bd.Pos(*P(0, c[0], c[1])) * bd.Rot(0, 90, 0) * bd.Cylinder(35, 300), "eixo_braco_superior_d70", GALV))
    for i in range(1, 5):
        t = i / 5
        pecas.append(pinta(bd.Pos(*P(0, c[0] * t, 150 + (c[1] - 330) * t)) * bd.Box(270, 300, 14), f"nervura_{i}", BRANCO2))
    # batente do fim de curso e tubo para cabo (48)
    pecas.append(pinta(caixa(60, 80, 60, (150, 1900, -60)), "batente_fim_de_curso", ESCURO))
    pecas.append(pinta(barra(P(-140, -100, 400), P(-140, c[0] - 100, c[1] - 450), 11), "tubo_para_cabo", GALV))
    # furo do pino de seguranca (reforco)
    for k, dy in enumerate((-45, 45)):      # olhais do braco, acima e abaixo do olhal fixo da torre
        o = bd.Pos(*P(PINO_X - 45, PINO_Z - A[0], PINO_Y + dy - A[1])) * (bd.Box(200, 90, 20) - bd.Pos(45, 0, 0) * bd.Cylinder(22, 40))
        pecas.append(pinta(o, f"olhal_do_braco_para_o_pino_{k + 1}", BRANCO2))
    # graxeiras
    for i, s in enumerate((1, -1)):
        pecas.append(pinta(bd.Pos(*P(s * 160, 40, 60)) * bd.Cylinder(8, 30), f"graxeira_{i + 1}", "#d4a017"))
    return pecas


def braco_superior():
    """Braco superior (item 2), com origem no eixo C; feito estivado (na horizontal)."""
    d, h = rel(D, C), rel(H, C)
    pecas = []
    cauda, ponta = d[0] - 70, h[0] + 160
    pecas.append(pinta(tubo_caixao(P(0, cauda, 0), P(0, h[0] - 120, 0), 200, 240), "braco_superior_caixao", BRANCO))
    pecas.append(pinta(caixa(230, 16, ponta - cauda, (0, 128, (ponta + cauda) / 2)), "mesa_superior", BRANCO2))
    # olhal da cauda (tirante, eixo 7) e bochechas da cabeca (polia de cabeca 19)
    pecas.append(pinta(bd.Pos(*P(0, d[0], d[1])) * bd.Rot(0, 90, 0) * bd.Cylinder(60, 340), "olhal_da_cauda_eixo_d60", BRANCO2))
    for s in (1, -1):
        lado = "vante" if s > 0 else "re"
        pecas.append(pinta(chapa_yz([(h[0] - 330, -130), (h[0] - 80, -230), (h[0] + 170, -150), (h[0] + 230, 60), (h[0] + 80, 190), (h[0] - 330, 140)], 14, s * 100), f"bochecha_cabeca_{lado}", BRANCO))
        # mordente (40, "Jaw 1000"): garra que recebe o pino do moitao flutuante quando estivado
        pecas.append(pinta(chapa_yz([(h[0] + 20, -180), (h[0] + 230, -170), (h[0] + 260, -330), (h[0] + 190, -470), (h[0] + 130, -470), (h[0] + 150, -330), (h[0] + 60, -300)], 25, s * 72), f"mordente_{lado}", GALV))
    pecas.append(pinta(polia(R_POLIA, 60, P(0, h[0], h[1]), eixo=(1, 0, 0)), "polia_de_cabeca", ESCURO))
    pecas.append(pinta(bd.Pos(*P(0, h[0], h[1])) * bd.Rot(0, 90, 0) * bd.Cylinder(25, 240), "eixo_polia_cabeca_d50", GALV))
    # trava interna (39) e elos da trava (16, 17, 41), mola (23)
    pecas.append(pinta(barra(P(0, -150, -200), P(0, h[0] - 120, -260), 18), "trava_interna", ESCURO))
    pecas.append(pinta(barra(P(60, h[0] - 120, -260), P(60, h[0] - 40, -380), 14), "elo_da_trava", ESCURO))
    pecas.append(pinta(barra(P(0, h[0] - 40, 60), P(0, h[0] - 30, 230), 12), "mola_da_trava", AMARELO))
    # olhal de hanging-off (27) e moitoes do cabo de controle remoto (N73770 itens 3, 4, 5)
    pecas.append(pinta(bd.Pos(*P(0, h[0] - 260, -200)) * bd.Rot(0, 90, 0) * bd.Torus(45, 15), "olhal_hanging_off", GALV))
    pecas.append(pinta(caixa(240, 14, 300, (0, 150, h[0] - 380)), "suporte_cabo_remoto", BRANCO2))
    for i, dz in enumerate((-260, -460)):
        pecas.append(pinta(polia(55, 25, P(160, h[0] + dz, 170), eixo=(1, 0, 0)), f"moitao_cabo_remoto_{i + 1}", ESCURO))
    # cabo de queda ao longo do braco superior: da polia do braco principal a polia de cabeca
    pecas.append(pinta(barra(P(0, 0, R_POLIA + 10), P(0, h[0], R_POLIA), 9.5), "cabo_de_queda_braco_superior", CABO))
    return pecas


def tirante():
    """Tirantes (item 4, 2 pecas), com origem no eixo B; apontam para D estivado."""
    d = rel(D, B)
    L = math.hypot(*d)
    pecas = []
    for s in (1, -1):
        lado = "vante" if s > 0 else "re"
        bar = bd.Pos(*P(s * 215, 0, 0)) * bd.Box(30, 90, L, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN))
        pecas.append(pinta(bar, f"tirante_{lado}", BRANCO))
        pecas.append(pinta(bd.Pos(*P(s * 215, 0, 0)) * bd.Rot(0, 90, 0) * bd.Cylinder(55, 40), f"olho_inferior_{lado}", BRANCO2))
        pecas.append(pinta(bd.Pos(*P(s * 215, 0, L)) * bd.Rot(0, 90, 0) * bd.Cylinder(55, 40), f"olho_superior_{lado}", BRANCO2))
    pecas.append(pinta(bd.Rot(0, 90, 0) * bd.Cylinder(30, 500), "eixo_do_tirante_d60", GALV))
    # gira o conjunto (feito ao longo de Z) para apontar de B a D
    ang = math.degrees(math.atan2(-d[0], d[1]))      # rotacao em X: Z -> direcao (z, y) do simulador (-Y e "para fora")
    return [bd.Rot(ang, 0, 0) * p for p in pecas], ang


def pino():
    """Pino de seguranca: barra redonda na vertical, com colar e alca de vergalhao dobrado (fotos de bordo)."""
    return [pinta(bd.Cylinder(19, 300), "pino_de_seguranca_N94064", ESCURO),
            pinta(bd.Pos(0, 0, 80) * bd.Cylinder(27, 12), "colar_do_pino", ESCURO),
            pinta(barra((0, 0, 150), (-35, 30, 255), 8), "alca_do_pino_1", BRANCO2),
            pinta(barra((-35, 30, 255), (-95, 60, 235), 8), "alca_do_pino_2", BRANCO2)]


PEIA_FIM = (-780.0, 70.0, -170.0)     # do olhal da torre ao gato de escape no verdugo do barco (CAD: x, -z, y)


def peia():
    """Peia (trapa lateral; fotos e video de bordo, NB5679): haste com olhal, esticador amarelo, manilha, corrente, manilha
    amarela e gato de escape preso a chapa do verdugo. Origem no olhal da torre; solta, gira para baixo e fica pendurada."""
    f = PEIA_FIM
    em = lambda t: (f[0] * t, f[1] * t, f[2] * t)
    pecas = [pinta(bd.Rot(90, 0, 0) * bd.Torus(26, 9), "olhal_da_haste", GALV),
             pinta(barra(em(.04), em(.2), 9), "haste_roscada", ESCURO),
             pinta(barra(em(.16), em(.38), 17), "esticador", AMARELO),
             pinta(barra(em(.36), em(.42), 9), "haste_do_esticador", ESCURO),
             pinta(bd.Pos(*em(.45)) * bd.Rot(90, 0, 0) * bd.Torus(24, 8), "manilha_do_esticador", AMARELO)]
    # corrente de elos ovais entrelacados (correcao de Gilney, 11/12/2026: o trecho do meio e uma corrente). Cada elo: dois
    # trechos retos e duas meias-voltas, em fio de 10 mm; elos alternados a 90 graus. PROVISORIO: bitola e numero de elos.
    d = bd.Vector(*f).normalized()
    lado = bd.Vector(0, 0, 1).cross(d).normalized()

    def elo(r=5.0, R=13.0, L=24.0):
        ps = [bd.Pos(0, s * R, 0) * bd.Rot(0, 90, 0) * bd.Cylinder(r, L) for s in (1, -1)]
        ps.append(bd.Pos(L / 2, 0, 0) * bd.Rot(0, 0, -90) * bd.Torus(R, r, major_angle=180))
        ps.append(bd.Pos(-L / 2, 0, 0) * bd.Rot(0, 0, 90) * bd.Torus(R, r, major_angle=180))
        return bd.Compound(children=ps)

    n = 9
    for i in range(n):
        t = .49 + .34 * i / (n - 1)
        pl = bd.Plane(origin=em(t), x_dir=d, z_dir=lado if i % 2 else d.cross(lado))
        pecas.append(pinta(pl.location * elo(), f"elo_da_corrente_{i + 1}", ESCURO))
    pecas.append(pinta(bd.Pos(*em(.865)) * bd.Rot(90, 0, 0) * bd.Torus(22, 7), "manilha_do_gato", AMARELO))
    # gato de escape: corpo, trava que o triangulo abre e o gancho que entra no olhal soldado no verdugo da baleeira
    pecas.append(pinta(barra(em(.885), em(.965), 15), "gato_de_escape_corpo", ESCURO))
    pecas.append(pinta(bd.Pos(*em(.93)) * bd.Box(60, 14, 44), "gato_de_escape_trava", GALV))
    pecas.append(pinta(bd.Plane(origin=em(1.0), x_dir=d, z_dir=lado).location * bd.Rot(0, 0, 150) * bd.Torus(24, 7, major_angle=250), "gato_de_escape_gancho", GALV))
    return pecas


def triangulo_da_peia():
    """Triangulo amarelo com o cabo fino que abre o gato de escape (origem no gato). Puxar o triangulo solta a peia."""
    h = 520.0
    pecas = [pinta(barra((0, 0, 0), (0, 0, -h), 2.5), "cabo_do_triangulo", GALV)]
    v = [(0, 0, -h), (-75, 0, -h - 130), (75, 0, -h - 130)]
    for i in range(3):
        pecas.append(pinta(barra(v[i], v[(i + 1) % 3], 7), f"triangulo_lado_{i + 1}", AMARELO))
    return pecas


def batente():
    """Batente lateral (fotos de bordo): tubo que sai da caixa no topo da torre, corre ao longo do barco e dobra para fora,
    com a sapata quadrada apoiada no costado, na altura do verdugo. Origem na face da caixa."""
    cam = bd.Wire([bd.Line((0, 0, 0), (-400, 0, 0)), bd.TangentArc((-400, 0, 0), (-540, -140, 0), tangent=(-1, 0, 0)), bd.Line((-540, -140, 0), (-540, -215, 0))])
    tubo = bd.sweep(bd.Plane.YZ * bd.Circle(55), path=cam)
    sap = bd.Pos(-540, -232, 0) * bd.Box(300, 34, 300)
    try:
        sap = bd.fillet(sap.edges().filter_by(bd.Axis.Y), 25)
    except Exception:
        pass
    return [pinta(tubo, "tubo_do_batente", BRANCO), pinta(sap, "sapata_do_batente", BRANCO),
            pinta(bd.Pos(-540, -256, 0) * bd.Box(280, 14, 280), "borracha_da_sapata", BORRACHA)]


def grupo(pecas, nome):
    return bd.Compound(children=pecas, label=nome)


@model
def turco_vip1000():
    def colocado(loc, pecas, nome):
        g = loc * grupo(pecas, nome)
        g.label = nome
        return g
    pt, _ = tirante()
    filhos = [grupo(torre(), "TORRE"),
              colocado(bd.Pos(*zy(0, A)), braco_principal(), "BRACO_PRINCIPAL"),
              colocado(bd.Pos(*zy(0, C)), braco_superior(), "BRACO_SUPERIOR"),
              colocado(bd.Pos(*zy(0, B)), pt, "TIRANTE"),
              colocado(bd.Pos(*P(PINO_X, PINO_Z, PINO_Y)), pino(), "PINO_SEGURANCA"),
              colocado(bd.Pos(*P(PEIA_X, PEIA_Z, PEIA_Y)), peia(), "PEIA"),
              colocado(bd.Pos(*P(PEIA_X, PEIA_Z, PEIA_Y)) * bd.Pos(*PEIA_FIM), triangulo_da_peia(), "TRIANGULO_DA_PEIA"),
              colocado(bd.Pos(*P(-190, BAT_Z, TORRE_H + 115)), batente(), "BATENTE")]
    return bd.Compound(children=filhos, label="turco_vip1000")


if __name__ == "__main__":
    turco_vip1000()
