"""Sistema de fundeio do Laguna Star (HN1908): amarra, ferro e mordente.

Fontes (enviadas por Gilney em 13/12/2026):
- Anchor Chain Cable, Dai Han Anchor Chain SS-1907-01-1 (24/02/2011): amarra com malhete de 111 mm, grau 3, 385 000 mm por
  bordo = tornel (3 570) + 23 930 + 13 quarteis de 27 500 mm; elo comum 666 x 399,6; elo alargado 122,1 (732,6 x 439,6); elo
  final 133,2 sem malhete (749,3 x 444); manilha do ferro 155,4 (965,7 x 577,2); manilha Kenter 666 x 466,2 x 168,7, pintada de
  VERMELHO; tornel 699,3 x 521,7 com olhal de 161; carga de ruptura 8 482,8 kN.
- Bow Anchor, Kum Hwa KHC-15000 (12/06/2012): ferro sem cepo de alto poder de garra, 15 000 kg; altura total 5 418; haste
  3 926 entre pinos; cruz 3 560 (3 261) x 1 069 x 658; unhas a 1 896 uma da outra, 777 entre as faces de dentro; as patas
  abrem 35 graus para cada lado; manilha de 174, raio interno 298, 660 de comprimento; pintura preta.
- Anchor Chain Cable Stopper, JB1907-0327-A03 (27/03/2012), tamanho 114 (amarra de 111 e 114): rolete D 1 140; L 1 330;
  L1 677; L2 390; L3 595; L4 482; H1 490; H2 285; H3 180; l 1 040; l1 607; B 598; b 1 270; T 40; eixo do rolete a 949 do
  conves; 5 164 kg. A barra atravessada (dog) gira num pino longitudinal de um lado e e presa do outro pelo pino trava, com
  contrapino na corrente; contrapeso num braco.
NAO ENCONTRADO nestes tres documentos: guincho do ferro (molinete) e escovem. Ficam como estao no simulador ate chegar desenho.
PROVISORIO: raios e espessuras nao cotados (malhete, patas, cruz, haste), tirados da imagem por proporcao.
Eixos: comum.P(x, z, y). Elos: comprimento em x, largura em y. Ferro: origem no topo da manilha, haste para -y, pino da cruz em z.
Gerar: cad run tools/cad/ancora.py ; cad model export <id> src/modelos/<nome>.glb
"""
import math
import build123d as bd
from cad import model
from comum import P, caixa, barra, pinta, chapa_yz, BRANCO, GALV, ESCURO, AMARELO, VERMELHO

FERRO, AMARRA = "#2a2d31", "#4a3a30"


def _g(pecas, nome, loc=None):
    g = bd.Compound(children=pecas, label=nome)
    if loc is not None:
        g = loc * g
    g.label = nome
    return g


def _anel(comp, larg, d):
    """Elo: anel em forma de pista (dois semicirculos e dois trechos retos), no plano x-y do simulador, bitola d."""
    r = (larg - d) / 2; a = (comp - larg) / 2
    path = bd.Wire([bd.Edge.make_line(P(-a, 0, -r), P(a, 0, -r)), bd.Edge.make_three_point_arc(P(a, 0, -r), P(a + r, 0, 0), P(a, 0, r)),
                    bd.Edge.make_line(P(a, 0, r), P(-a, 0, r)), bd.Edge.make_three_point_arc(P(-a, 0, r), P(-a - r, 0, 0), P(-a, 0, -r))])
    pl = bd.Plane(origin=P(0, 0, -r), z_dir=(1, 0, 0))
    return bd.sweep(pl * bd.Circle(d / 2), path)


def _elo(comp, larg, d, malhete, nome, cor):
    s = _anel(comp, larg, d)
    if malhete:
        s = s + barra(P(0, 0, -(larg - d) / 2), P(0, 0, (larg - d) / 2), d * 0.42)
    return pinta(s, nome, cor)


@model
def amarra_d111():
    kenter = _anel(666, 466.2, 111) + caixa(170, 300, 150, (0, 0, 0))
    manilha = _anel(965.7 + 80, 577.2, 155.4) - caixa(400, 800, 400, (-(965.7 + 80) / 2, 0, 0))
    manilha = manilha + barra(P(-330, 0, -330), P(-330, 0, 330), 85)
    tornel = _anel(520, 521.7, 133.2) + barra(P(-340, 0, 0), P(60, 0, 0), 80) + (bd.Pos(*P(-350, 0, 0)) * bd.Rot(90, 0, 0) * (bd.Cylinder(190, 160) - bd.Cylinder(80, 200)))
    pecas = [_g([_elo(666, 399.6, 111, True, "elo_comum_d111", AMARRA)], "ELO_COMUM"),
             _g([_elo(732.6, 439.6, 122.1, True, "elo_alargado_d122", AMARRA)], "ELO_ALARGADO", bd.Pos(*P(900, 0, 0))),
             _g([_elo(749.3, 444, 133.2, False, "elo_final_d133", AMARRA)], "ELO_FINAL", bd.Pos(*P(1800, 0, 0))),
             _g([pinta(kenter, "manilha_kenter", VERMELHO)], "KENTER", bd.Pos(*P(2700, 0, 0))),
             _g([pinta(manilha, "manilha_do_ferro_d155", AMARRA)], "MANILHA_DO_FERRO", bd.Pos(*P(3800, 0, 0))),
             _g([pinta(tornel, "tornel", AMARRA)], "TORNEL", bd.Pos(*P(4900, 0, 0)))]
    return bd.Compound(children=pecas, label="amarra_d111")


@model
def ancora_15t():
    Y_PH, Y_PC, Y_FUNDO = -747.0, -747.0 - 3926.0, -5418.0 + 87.0      # pino da haste, pino da cruz, fundo da cruz
    # manilha (D): bitola 174, raio interno 298, 660 do pino ao fundo do arco
    man = _anel(660 + 298 + 174, 2 * 298 + 174, 174) - caixa(700, 1000, 500, (-(660 + 298 + 174) / 2, 0, 0))
    man = bd.Pos(*P(0, 0, -(660 + 298 + 174) / 2 + 87)) * bd.Rot(0, 0, 0) * (bd.Rot(0, -90, 0) * man)
    haste = bd.loft([bd.Plane(origin=P(0, 0, Y_PC + 150), z_dir=(0, 0, 1)) * bd.Rectangle(330, 430), bd.Plane(origin=P(0, 0, Y_PH - 250), z_dir=(0, 0, 1)) * bd.Rectangle(230, 260)], ruled=True)
    hp = [pinta(haste, "haste", FERRO), pinta(bd.Pos(*P(0, 0, Y_PH)) * bd.Rot(90, 0, 0) * bd.Cylinder(200, 250), "olhal_da_haste", FERRO),
          pinta(barra(P(0, -320, Y_PH), P(0, 320, Y_PH), 80), "pino_da_manilha", GALV), pinta(man, "manilha_d174", FERRO),
          pinta(bd.Pos(*P(0, 0, Y_PC)) * bd.Rot(90, 0, 0) * bd.Cylinder(230, 380), "cabeca_da_haste", FERRO)]
    # cruz: 3 560 de largura, 1 069 na base, 658 de altura; duas patas de 2,40 m que abrem 35 graus para cada lado
    yb = Y_FUNDO - Y_PC
    cruz = chapa_yz([(-534, yb), (534, yb), (300, 120), (-300, 120)], 3560)        # perfil (profundidade, altura), extrudado na largura
    cruz = bd.Rot(0, 0, 90) * cruz
    cab = [pinta(cruz - caixa(700, 500, 520, (0, 0, 0)), "cruz", FERRO), pinta(barra(P(0, -700, 0), P(0, 700, 0), 95), "pino_da_cruz", GALV)]
    for s in (-1, 1):
        f = bd.Face(bd.Wire.make_polygon([P(0, s * 388, -60), P(0, s * 388, 1620), P(0, s * 948, 2400), P(0, s * 1160, 0), P(0, s * 1250, -60)], close=True))
        pata = bd.extrude(f, amount=130, both=True)
        cab.append(pinta(pata, f"pata_{'bb' if s > 0 else 'be'}", FERRO))
    return bd.Compound(children=[_g(hp, "HASTE"), _g(cab, "CABECA", bd.Pos(*P(0, 0, Y_PC)))], label="ancora_15t")


@model
def mordente_114():
    D, L, L3, H, H1, H2, l, B, b, T = 1140.0, 1330.0, 595.0, 949.0, 490.0, 285.0, 1040.0, 598.0, 1270.0, 40.0
    topo = H + H1
    base = [pinta(caixa(L + 200, 40, b + 100, (0, 20, 0)), "chapa_de_base", ESCURO)]
    for s in (-1, 1):
        z = s * (B / 2 + T / 2)
        f = bd.Face(bd.Wire.make_polygon([P(-L / 2, z, 40), P(L / 2, z, 40), P(L / 2, z, 420), P(L3, z, topo), P(-120, z, topo), P(-L / 2, z, 520)], close=True))
        base.append(pinta(bd.extrude(f, amount=T / 2, both=True), f"face_lateral_{'bb' if s > 0 else 'be'}", ESCURO))
        for x in (-L / 3, 0, L / 3):
            base.append(pinta(caixa(T, 500, (b - B) / 2 - T, (x, 290, s * (B / 2 + T + (b - B) / 4 - T / 2))), f"nervura_{'bb' if s > 0 else 'be'}_{int(x)}", ESCURO))
        base.append(pinta(caixa(160, 200, 90, (L3 - 60, topo + 60, s * (l / 2 - 30))), f"orelha_do_pino_{'bb' if s > 0 else 'be'}", ESCURO))
    rol = bd.Pos(*P(0, 0, H)) * bd.Rot(90, 0, 0) * (bd.Cylinder(D / 2, B - 30) - bd.Torus(D / 2 + 40, 150))
    rolete = [pinta(rol, "rolete_d1140", GALV), pinta(barra(P(0, -(B / 2 + T + 60), H), P(0, B / 2 + T + 60, H), 70), "eixo_do_rolete", GALV)]
    # barra atravessada (dog): gira no pino longitudinal de bombordo; do outro lado, pino trava e contrapino na corrente
    PIV = (L3 - 60.0, topo + 60.0, l / 2 - 30.0)
    barra_ = [pinta(caixa(150, 130, l, (0, 0, -l / 2 + 30)), "barra_atravessada", ESCURO), pinta(caixa(260, 420, 60, (0, -260, -l / 2 + 30)), "chapa_que_desce_entre_os_elos", ESCURO),
              pinta(barra(P(0, 60, 0), P(0, 760, 420), 26), "braco_do_contrapeso", GALV), pinta(bd.Pos(*P(0, 800, 445)) * bd.Sphere(110), "contrapeso", AMARELO),
              pinta(barra(P(0, -l + 60, 0), P(0, -l - 380, 60), 24), "punho_da_barra", AMARELO)]
    pino = [pinta(barra(P(PIV[0] - 220, -(l / 2 - 30), topo + 60), P(PIV[0] + 220, -(l / 2 - 30), topo + 60), 34), "pino_trava", "#c8ccd0"),
            pinta(bd.Pos(*P(PIV[0] + 240, -(l / 2 - 30), topo + 60)) * bd.Rot(90, 0, 0) * bd.Torus(45, 9), "argola_do_pino_trava", "#c8ccd0")]
    return bd.Compound(children=[_g(base, "BASE"), _g(rolete, "ROLETE"), _g(barra_, "BARRA", bd.Pos(*P(*[PIV[0], PIV[2], PIV[1]]))), _g(pino, "PINO_TRAVA")], label="mordente_114")


if __name__ == "__main__":
    amarra_d111(); ancora_15t(); mordente_114()
