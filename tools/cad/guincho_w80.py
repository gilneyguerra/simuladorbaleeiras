"""Guincho W 80 LLD, moitao flutuante e casas de polias do conves da baleeira.

Fontes (Final Drawings.PDF):
- NB5672 / NB5714 (p. 30-31, 1:10): ~2 118 x ~780 x ~1 212 mm; bloco do freio 558 mm; tambores 681 e 628 mm, d457;
  motor 7BA 160 M-6 em cima, ao lado do bloco, com o adaptador da manivela (6) para o lado dos tambores;
  braco do freio (9) com contrapeso na ponta do bloco; acumulador (19); controle remoto (16); fim de curso (10).
- NB5694 (p. 21, 1:25): o guincho fica junto a torre de VANTE, com o eixo dos tambores ATRAVESSADO (ao longo da boca);
  o bloco do freio do lado de FORA (costado); centro dos tambores 1,29 m a re do eixo da torre de vante, a 0,46 m do
  conves; o tambor de dentro manda o cabo de re pelo conves ate a torre de re (L=111 m) e o de fora manda o de vante
  (L=103 m). Fundacao N83839 (p. 32): 1 310 x 410, chapas de 12 mm, ~150 mm de altura.
- N73770 (p. 25): cabo de controle remoto preso ao tambor; no bombordo vai a torre de RE.

Referencial: origem no conves, sob o eixo dos tambores, no meio do comprimento da base; X a vante, -Y para fora
(costado), Z para cima. Pecas moveis: TAMBOR (gira no eixo dos tambores, Y), ALAVANCA_DO_FREIO (gira em X),
ALAVANCA_DA_BOMBA (gira em X).
"""
import math
import build123d as bd
from cad import model

from comum import (P, chapa_yz, chapa_xy, chapa_xz, barra, caixa, polia, pinta,
                   BRANCO, BRANCO2, GALV, INOX, ESCURO, CABO, AMARELO, VERMELHO, VERDE, BORRACHA, LARANJA)

FUND = 150.0          # altura da fundacao
EIXO_Y = FUND + 320.0  # eixo dos tambores
Z_BLOCO = (395.0, 953.0)
Z_T1 = (-286.0, 395.0)    # tambor de fora (cabo de vante)
Z_T2 = (-914.0, -286.0)   # tambor de dentro (cabo de re)
R_TAMBOR, R_FLANGE = 228.0, 380.0
X0, X1 = -322.0, 450.0    # base: 322 para re e 450 para vante do eixo
PIVO_BOMBA = (X0 - 180.0, FUND + 1040.0, 600.0)   # bomba manual do acumulador, na face de re (eixo da alavanca)
TOPO = FUND + 1212.0


def tambor():
    """Tambor duplo com flanges e cabo enrolado, origem no eixo."""
    pecas = []
    eixo = (0, -1, 0)
    for nome, (z0, z1) in (("tambor_fora_cabo_de_vante", Z_T1), ("tambor_dentro_cabo_de_re", Z_T2)):
        zc, L = (z0 + z1) / 2, z1 - z0
        pecas.append(pinta(bd.Pos(*P(0, zc, 0)) * bd.Rot(90, 0, 0) * bd.Cylinder(R_TAMBOR, L - 20), nome, ESCURO))
        # duas camadas de cabo d19 enrolado
        pecas.append(pinta(bd.Pos(*P(0, zc, 0)) * bd.Rot(90, 0, 0) * bd.Cylinder(R_TAMBOR + 30, L - 60), nome + "_cabo_enrolado", CABO))
    for i, z in enumerate((Z_T2[0], Z_T1[0], Z_T1[1])):
        pecas.append(pinta(bd.Pos(*P(0, z, 0)) * bd.Rot(90, 0, 0) * bd.Cylinder(R_FLANGE, 25), f"flange_{i + 1}", BRANCO2))
        for k in range(8):
            a = k * math.pi / 4
            pecas.append(pinta(bd.Pos(*P(300 * math.cos(a), z + 15, 300 * math.sin(a))) * bd.Rot(90, 0, 0) * bd.Cylinder(12, 20), f"parafuso_flange_{i + 1}_{k + 1}", GALV))
    # grampo do cabo (14) e cunha (15) no tambor; ponto de fixacao do cabo remoto (N73770: M6 e terminal)
    pecas.append(pinta(bd.Pos(*P(0, Z_T1[0] + 40, R_TAMBOR + 40)) * bd.Box(60, 40, 40), "grampo_do_cabo", GALV))
    return pecas


def alavanca_freio():
    """Braco do freio com contrapeso, refeito pelas fotos de bordo enviadas por Gilney em 11/12/2026 (guincho visto de vante,
    com o braco destacado a caneta amarela): barra chata na horizontal, na face de VANTE do bloco, ATRAVESSADA (ao longo
    da boca); o contrapeso cilindrico fica na ponta de FORA (lado do mar) e a ponta de DENTRO, junto ao flange do motor,
    recebe o cabo de acionamento, que desce dali para a roldana do conves. O pivo fica entre os dois: puxar o cabo abaixa
    a ponta de dentro, LEVANTA o contrapeso e solta o freio. E por isso que quem puxa o triangulo, na proa da baleeira e de
    frente para a popa, ve o contrapeso trabalhar. Origem no pivo; gira em torno do eixo longitudinal (X).
    PROVISORIO: medidas tiradas das fotos por proporcao (barra de 700 x 50 x 12 mm, 450 mm para fora e 250 mm para dentro
    do pivo; contrapeso de 190 mm de diametro por 110 mm); nao ha cotas."""
    return [pinta(bd.Rot(0, 90, 0) * bd.Cylinder(30, 30), "cubo_do_braco_do_freio", GALV),
            pinta(caixa(12, 50, 700, (0, 0, 100)), "braco_do_freio_barra_chata", BRANCO2),
            pinta(bd.Pos(*P(8, 120, 0)) * bd.Rot(0, 90, 0) * bd.Cylinder(9, 12), "pino_do_braco_1", GALV),
            pinta(bd.Pos(*P(8, 250, 0)) * bd.Rot(0, 90, 0) * bd.Cylinder(9, 12), "pino_do_braco_2", GALV),
            pinta(barra(P(0, 450, 0), P(0, 520, 0), 22), "pescoco_do_contrapeso", BRANCO2),
            pinta(bd.Pos(*P(0, 600, 0)) * bd.Rot(0, 90, 0) * bd.Cylinder(95, 110), "contrapeso_do_freio", BRANCO2),
            pinta(caixa(34, 44, 30, (0, -18, -232)), "presilha_do_cabo_remoto", GALV)]


def alavanca_bomba():
    """Alavanca da bomba manual do acumulador. Correcao de Gilney (11/12/2026): a alavanca anterior subia para o costado e
    atravessava o casco da baleeira estivada. Agora e mais curta e aponta para DENTRO do navio, quase na horizontal, do lado
    de quem opera. PROVISORIO: comprimento (400 mm) e direcao; o desenho da bomba nao esta no arquivo."""
    return [pinta(barra(P(0, 0, 0), P(0, -380, 120), 15), "haste_da_bomba_manual", ESCURO),
            pinta(bd.Pos(*P(0, -380, 120)) * bd.Rot(0, 90, 0) * bd.Cylinder(22, 120), "punho_da_bomba", BORRACHA)]


def estrutura():
    pecas = []
    # fundacao N83839 (yard supply): duas longarinas e travessas
    for s in (1, -1):
        pecas.append(pinta(caixa(12, FUND, 1310, (s * 205, FUND / 2, 0)), f"fundacao_longarina_{'vante' if s > 0 else 're'}", "#6f6a60"))
    for z in (-600, 600):
        pecas.append(pinta(caixa(410, FUND, 12, (0, FUND / 2, z)), f"fundacao_travessa_{'fora' if z > 0 else 'dentro'}", "#6f6a60"))
    pecas.append(pinta(caixa(X1 - X0, 20, 1907, ((X0 + X1) / 2, FUND + 10, 0)), "base_do_guincho", BRANCO))
    for i, (x, z) in enumerate([(-155, -560), (155, -560), (-155, 560), (155, 560)]):
        pecas.append(pinta(bd.Pos(*P(x, z, FUND + 20)) * bd.Cylinder(25, 30, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), f"parafuso_4xd32_{i + 1}", ESCURO))
    # mancais laterais (lados do tambor)
    for i, z in enumerate((Z_T2[0] - 25, Z_T1[0], Z_T1[1] + 15)):
        pts = [(-330, FUND + 20), (330, FUND + 20), (260, EIXO_Y + 60), (100, EIXO_Y + 140), (-100, EIXO_Y + 140), (-260, EIXO_Y + 60)]
        pecas.append(pinta(chapa_xz(pts, 25, z), f"mancal_lateral_{i + 1}", BRANCO))
    pecas.append(pinta(bd.Pos(*P(0, (Z_T2[0] + Z_BLOCO[0]) / 2 - 150, EIXO_Y)) * bd.Rot(90, 0, 0) * bd.Cylinder(50, 1650), "eixo_principal_73179", GALV))
    # bloco do freio / transmissao, do lado de fora (costado)
    zb = (Z_BLOCO[0] + Z_BLOCO[1]) / 2
    pecas.append(pinta(caixa(560, 1180, Z_BLOCO[1] - Z_BLOCO[0], (64, FUND + 20 + 590, zb)), "bloco_do_freio_e_transmissao", BRANCO))
    pecas.append(pinta(bd.Pos(*P(64, Z_BLOCO[1] + 30, EIXO_Y)) * bd.Rot(90, 0, 0) * bd.Cylinder(210, 60), "tampa_do_freio_multidisco", BRANCO2))
    for k in range(10):
        a = k * math.pi / 5
        pecas.append(pinta(bd.Pos(*P(64 + 175 * math.cos(a), Z_BLOCO[1] + 60, EIXO_Y + 175 * math.sin(a))) * bd.Rot(90, 0, 0) * bd.Cylinder(14, 20), f"parafuso_tampa_{k + 1}", GALV))
    for i, (x, z) in enumerate([(200, 560), (-80, 760)]):
        pecas.append(pinta(bd.Pos(*P(x, z, TOPO)) * bd.Cylinder(35, 60, align=(bd.Align.CENTER, bd.Align.CENTER, bd.Align.MIN)), f"respiro_{i + 1}", ESCURO))
    # acumulador (19) com redutor (20), bomba do freio de arriamento e valvula corredica
    pecas.append(pinta(bd.Pos(*P(X0 - 70, 820, FUND + 700)) * bd.Cylinder(75, 380), "acumulador_N2_50bar", ESCURO))
    pecas.append(pinta(bd.Pos(*P(X0 - 70, 820, FUND + 890)) * bd.Sphere(75), "acumulador_topo", ESCURO))
    pecas.append(pinta(barra(P(X0 - 70, 820, FUND + 510), P(X0 + 10, 760, FUND + 450), 10), "tubo_do_acumulador", INOX))
    pecas.append(pinta(caixa(180, 200, 220, (X0 - 60, FUND + 320, 560)), "bomba_do_freio_de_arriamento", ESCURO))
    pecas.append(pinta(caixa(120, 120, 120, (X0 - 50, FUND + 1000, 520)), "valvula_corredica", INOX))
    # bomba manual do acumulador (corpo)
    # (na face de RE do bloco: a de vante fica a 0,4 m da torre de vante, sem espaco para o operador)
    pecas.append(pinta(caixa(150, 260, 150, (PIVO_BOMBA[0], FUND + 900, PIVO_BOMBA[2])), "bomba_manual_corpo", BRANCO2))
    pecas.append(pinta(caixa(110, 760, 110, (PIVO_BOMBA[0], FUND + 390, PIVO_BOMBA[2])), "pedestal_da_bomba_manual", ESCURO))
    # motor eletrico 7BA 160 M-6 (3), sobre os tambores, eixo ao longo do tambor; adaptador da manivela (6) para dentro
    mz0, mz1, my, mx = -150.0, 330.0, FUND + 870.0, 40.0
    pecas.append(pinta(bd.Pos(*P(mx, (mz0 + mz1) / 2, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(170, mz1 - mz0), "motor_eletrico_carcaca", "#c7c9c4"))
    for k in range(14):
        a = k * math.pi / 7
        pecas.append(pinta(bd.Pos(*P(mx + 180 * math.cos(a), (mz0 + mz1) / 2, my + 180 * math.sin(a))) * bd.Rot(90, 0, 0) * bd.Box(14, 30, mz1 - mz0 - 40), f"aleta_motor_{k + 1}", "#c7c9c4"))
    pecas.append(pinta(caixa(170, 100, 170, (mx, my + 215, 120)), "caixa_de_ligacao_do_motor", "#c7c9c4"))
    pecas.append(pinta(bd.Pos(*P(mx, mz1 + 30, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(215, 60), "flange_do_motor", BRANCO2))
    pecas.append(pinta(bd.Pos(*P(mx, mz0 - 50, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(150, 100), "tampa_do_ventilador", "#c7c9c4"))
    pecas.append(pinta(bd.Pos(*P(mx, mz0 - 160, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(50, 120), "adaptador_da_manivela_64922", AMARELO))
    pecas.append(pinta(bd.Pos(*P(mx, mz0 - 245, my)) * bd.Rot(90, 0, 0) * bd.Cylinder(25, 50), "ponta_do_eixo_do_motor", INOX))
    pecas.append(pinta(caixa(300, 70, 380, (mx, my - 200, (mz0 + mz1) / 2)), "pe_do_motor", BRANCO))
    # fim de curso do guincho (10, N83757), junto ao adaptador: corta o motor com a manivela encaixada
    pecas.append(pinta(caixa(100, 160, 100, (mx + 210, my, mz0 - 150)), "fim_de_curso_do_guincho", ESCURO))
    # controle remoto (16, 65046) e roldana do cabo, na face de fora do bloco
    pecas.append(pinta(caixa(160, 220, 60, (X0 + 40, FUND + 980, Z_BLOCO[1] + 30)), "suporte_do_controle_remoto", BRANCO2))
    pecas.append(pinta(polia(45, 22, P(X0 + 40, Z_BLOCO[1] + 70, FUND + 900), eixo=(0, 1, 0)), "roldana_do_controle_remoto", ESCURO))
    # manivela 83133 guardada num suporte na base (FD p. 338: retirar sempre que nao estiver em uso)
    pecas.append(pinta(caixa(50, 260, 50, (X1 - 40, FUND + 150, -760)), "suporte_da_manivela", BRANCO))
    pecas.append(pinta(barra(P(X1 - 40, -760, FUND + 280), P(X1 - 40, -760 + 380, FUND + 280), 18), "manivela_haste", VERMELHO))
    pecas.append(pinta(barra(P(X1 - 40, -380, FUND + 280), P(X1 - 40, -380, FUND + 560), 18), "manivela_braco", VERMELHO))
    pecas.append(pinta(barra(P(X1 - 40, -380, FUND + 560), P(X1 + 80, -380, FUND + 560), 24), "manivela_punho", BORRACHA))
    # placa CE e plaqueta de teste
    pecas.append(pinta(caixa(4, 120, 160, (X1 + 2, FUND + 600, 640)), "placa_CE", INOX))
    return pecas


PIVO_FREIO = (575.0, FUND + 650.0, 500.0)      # (x, y, z) ja no guincho espelhado: face de vante do bloco, a 0,80 m do conves


def _espelha(pecas):
    """Espelha as pecas no plano transversal (troca vante por re), mantendo nome e cor."""
    return [pinta(bd.mirror(p, about=bd.Plane.YZ), p.label, p.color) for p in pecas]


@model
def guincho_w80():
    """Gilney, 11/12/2026 (fotos de bordo): o guincho, o motor e o contrapeso ficam perto da POPA da baleeira (junto a torre de
    RE) e o triangulo do cabo de acionamento fica na PROA. O desenho NB5694 foi lido antes com o guincho junto a torre de
    vante; aqui o conjunto inteiro e espelhado (vante <-> re) e o braco do freio e refeito pelas fotos."""
    def colocado(loc, pecas, nome):
        g = loc * bd.Compound(children=pecas, label=nome)
        g.label = nome
        return g
    fixo = _espelha(estrutura()) + [
        pinta(caixa(60, 110, 110, (540, FUND + 650, 400)), "orelha_do_braco_do_freio", BRANCO2),
        pinta(caixa(330, 110, 60, (380, FUND + 650, 370)), "suporte_do_braco_do_freio", BRANCO2),
        pinta(caixa(60, 20, 60, (575, FUND + 595, 1100)), "batente_do_braco_do_freio", BORRACHA),
        pinta(barra(P(575, 1100, FUND + 150), P(575, 1100, FUND + 585), 16), "pe_do_batente_do_braco", BRANCO2),
        pinta(polia(40, 20, P(575, 268, 45), eixo=(1, 0, 0)), "roldana_do_cabo_remoto_no_pe_do_guincho", ESCURO)]
    return bd.Compound(children=[
        bd.Compound(children=fixo, label="ESTRUTURA"),
        colocado(bd.Pos(*P(0, (Z_T2[0] + Z_T1[1]) / 2, EIXO_Y)), _espelha([bd.Pos(*P(0, -(Z_T2[0] + Z_T1[1]) / 2, 0)) * p for p in tambor()]), "TAMBOR"),
        colocado(bd.Pos(*P(PIVO_FREIO[0], PIVO_FREIO[2], PIVO_FREIO[1])), alavanca_freio(), "ALAVANCA_DO_FREIO"),
        colocado(bd.Pos(*P(-PIVO_BOMBA[0], PIVO_BOMBA[2], PIVO_BOMBA[1])), _espelha(alavanca_bomba()), "ALAVANCA_DA_BOMBA"),
    ], label="guincho_w80")


@model
def moitao_flutuante():
    """Moitao flutuante (N73769): origem no elo que engata no gato da baleeira; o cabo de queda (soquete de cunha,
    NB5694 item 17) sai do topo, a 620 mm. O pino-guia (eixo em X) assenta no mordente da cabeca do turco."""
    pecas = []
    for s in (1, -1):
        pecas.append(pinta(chapa_yz([(-110, 120), (110, 120), (130, 380), (70, 470), (-70, 470), (-130, 380)], 25, s * 45), f"chapa_{'vante' if s > 0 else 're'}", GALV))
    pecas.append(pinta(caixa(65, 300, 200, (0, 290, 0)), "corpo_lastro", "#5d6368"))
    pecas.append(pinta(bd.Pos(*P(0, 0, 400)) * bd.Rot(0, 90, 0) * bd.Cylinder(28, 260), "pino_guia_do_mordente", INOX))
    # anelao amarelo (fotos de bordo de 11/12/2026): elo comprido que assenta no gato KH6.5; o pino de baixo do moitao passa nele
    from gato_kh65 import anelao
    pecas.append(anelao())
    pecas.append(pinta(bd.Pos(*P(0, 0, 200)) * bd.Rot(0, 90, 0) * bd.Cylinder(28, 150), "pino_do_anelao", INOX))
    pecas.append(pinta(bd.Pos(*P(0, 0, 540)) * bd.Box(90, 70, 150), "soquete_de_cunha_0740_02539", GALV))
    pecas.append(pinta(bd.Pos(*P(0, 0, 470)) * bd.Rot(0, 90, 0) * bd.Cylinder(20, 140), "pino_do_soquete", INOX))
    return bd.Compound(children=pecas, label="moitao_flutuante")


@model
def casa_polias_dupla():
    """Casa de polias dupla (NB5689): desvia o cabo de queda junto ao pe da torre. Origem no conves; cabo ao longo de X."""
    pecas = [pinta(caixa(520, 20, 260, (0, 10, 0)), "chapa_de_base", BRANCO)]
    for s in (1, -1):
        pecas.append(pinta(caixa(480, 300, 14, (0, 170, s * 60)), f"lateral_{'fora' if s > 0 else 'dentro'}", BRANCO))
    for i, x in enumerate((-120, 120)):
        pecas.append(pinta(polia(105, 50, P(x, 0, 170), eixo=(0, 1, 0)), f"polia_{i + 1}", ESCURO))
        pecas.append(pinta(bd.Pos(*P(x, 0, 170)) * bd.Rot(90, 0, 0) * bd.Cylinder(20, 150), f"eixo_{i + 1}", GALV))
    pecas.append(pinta(caixa(480, 14, 134, (0, 320, 0)), "tampa", BRANCO2))
    return bd.Compound(children=pecas, label="casa_polias_dupla")


@model
def polia_ajustavel():
    """Casa de polia ajustavel (N66010): desvio do cabo de re no conves, com esticador. Eixo da polia vertical."""
    pecas = [pinta(caixa(640, 20, 240, (0, 10, 0)), "chapa_de_base", BRANCO),
             pinta(caixa(220, 160, 200, (60, 100, 0)), "caixa_da_polia", BRANCO),
             pinta(polia(115, 45, P(60, 0, 120), eixo=(0, 0, 1)), "polia", ESCURO),
             pinta(barra(P(-280, 0, 110), P(-40, 0, 110), 14), "esticador_de_ajuste", GALV),
             pinta(caixa(40, 140, 140, (-290, 90, 0)), "batente_do_esticador", BRANCO2)]
    return bd.Compound(children=pecas, label="polia_ajustavel")


if __name__ == "__main__":
    guincho_w80()
    moitao_flutuante()
    casa_polias_dupla()
    polia_ajustavel()
