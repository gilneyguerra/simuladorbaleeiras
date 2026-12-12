"""Equipamentos da manobra que ficam fora do turco e do guincho, modelados pelos videos e fotos de bordo (dez/2026):
  armario_da_botoeira  - armario de aco na antepara, com porta, onde fica guardada a botoeira de icamento (parada de
                         emergencia vermelha e botao verde SUBIR) com o cabo enrolado, que da mobilidade ao operador;
  punho_do_cabo_remoto - triangulo vermelho com gancho, pendurado no guarda-corpo da borda (cabo de acionamento externo);
  roldana_de_conves    - roldana em pedestal que desvia o cabo de acionamento na entrada e na saida do tubo do conves.
Referencial: P(x, z, y) do comum.py. Armario: origem na antepara, no meio da base; z para fora da antepara.
"""
import build123d as bd
from cad import model

from comum import P, barra, caixa, polia, pinta, BRANCO, BRANCO2, GALV, INOX, ESCURO, AMARELO, VERMELHO, BORRACHA

L, H, D, T = 450.0, 560.0, 250.0, 4.0
VERDE, CINZA = "#1f9d4d", "#5b6064"


def colocado(loc, pecas, nome):
    c = bd.Compound(children=[loc * p if False else p for p in pecas])
    for a, b in zip(c.children, pecas):
        a.label, a.color = b.label, b.color
    c = loc * c
    c.label = nome
    return c


@model
def armario_da_botoeira():
    corpo = [pinta(caixa(L, H, T, (0, H / 2, T / 2)), "fundo", BRANCO), pinta(caixa(T, H, D, (-L / 2 + T / 2, H / 2, D / 2)), "lateral_esquerda", BRANCO),
             pinta(caixa(T, H, D, (L / 2 - T / 2, H / 2, D / 2)), "lateral_direita", BRANCO), pinta(caixa(L, T, D, (0, H - T / 2, D / 2)), "teto", BRANCO),
             pinta(caixa(L, T, D, (0, T / 2, D / 2)), "base", BRANCO), pinta(caixa(L - 2 * T, 18, D - 20, (0, 70, D / 2 - 6)), "prateleira", "#d8d2c2"),
             pinta(barra(P(-120, 30, H - 90), P(-120, 110, H - 90), 7), "gancho_do_cabo", GALV)]
    for i in range(5):      # cabo enrolado, pendurado no gancho
        r = bd.Pos(*P(-120, 62 + i * 13, H - 215)) * bd.Rot(90, 0, 0) * bd.Torus(118 - (i % 2) * 6, 7)
        corpo.append(pinta(r, f"cabo_enrolado_{i + 1}", "#141414"))
    corpo.append(pinta(barra(P(-120, 90, H - 330), P(40, 150, 100), 7), "cabo_ate_a_botoeira", "#141414"))
    # botoeira: caixa cinza com a parada de emergencia (cogumelo vermelho) e o botao verde SUBIR, prensa-cabo e tomada
    b0 = (95, 79 + 35, 120)
    bot = [pinta(bd.fillet(caixa(80, 70, 160, b0).edges().filter_by(bd.Axis.Z), 8), "caixa_da_botoeira", CINZA),
           pinta(bd.Pos(*P(b0[0], b0[2] - 38, b0[1] + 35 + 6)) * bd.Cylinder(21, 12), "colar_da_emergencia", "#1b1b1b"),
           pinta(bd.Pos(*P(b0[0], b0[2] - 38, b0[1] + 35 + 26)) * bd.Cylinder(20, 30), "parada_de_emergencia", "#c41e1e"),
           pinta(bd.Pos(*P(b0[0], b0[2] + 32, b0[1] + 35 + 5)) * bd.Cylinder(19, 10), "colar_do_botao", "#1b1b1b"),
           pinta(bd.Pos(*P(b0[0], b0[2] + 32, b0[1] + 35 + 12)) * bd.Cylinder(15, 8), "botao_verde_SUBIR", VERDE),
           pinta(caixa(34, 1.5, 12, (b0[0], b0[1] + 35.5, b0[2] + 62)), "etiqueta_SUBIR", "#f2f2ee"),
           pinta(bd.Pos(*P(b0[0], b0[2] + 95, b0[1])) * bd.Rot(90, 0, 0) * bd.Cylinder(15, 34), "prensa_cabo", "#1b1b1b"),
           pinta(bd.Pos(*P(b0[0] - 70, b0[2] - 40, b0[1] + 10)) * bd.Sphere(42), "tomada_estanque", "#3a3d3f")]
    # porta: dobradicas na borda esquerda; origem no eixo das dobradicas
    porta = [pinta(caixa(L, H, T, (L / 2, 0, 0)), "folha_da_porta", BRANCO),
             pinta(caixa(150, 200, 2, (L - 130, 40, 3)), "placa_verde_de_salvatagem", VERDE),
             pinta(caixa(90, 70, 1.5, (L - 130, 40, 4.5)), "simbolo_da_placa", "#f2f2ee"),
             pinta(caixa(150, 34, 3, (L - 130, 190, 3)), "plaqueta_de_identificacao", "#d7d9d6"),
             pinta(caixa(26, 70, 30, (L - 30, -20, 16)), "fecho_da_porta", BRANCO2),
             pinta(bd.Pos(*P(0, 0, H * .32)) * bd.Cylinder(9, 70), "dobradica_1", GALV), pinta(bd.Pos(*P(0, 0, -H * .32)) * bd.Cylinder(9, 70), "dobradica_2", GALV)]
    filhos = [colocado(bd.Pos(0, 0, 0), corpo, "CORPO"), colocado(bd.Pos(0, 0, 0), bot, "BOTOEIRA"),
              colocado(bd.Pos(*P(-L / 2, D + T / 2, H / 2)), porta, "PORTA")]
    return bd.Compound(children=filhos, label="armario_da_botoeira")


@model
def punho_do_cabo_remoto():
    """Origem no alto do gancho (onde apoia no corrimao). O cabo fino sai do vertice de baixo."""
    g = bd.Pos(0, 0, -28) * bd.Rot(90, 0, 0) * bd.Torus(28, 6)
    g = g & (bd.Pos(0, 0, -10) * bd.Box(80, 30, 40))
    v = [(0, 0, -45), (-85, 0, -190), (85, 0, -190)]
    pecas = [pinta(g, "gancho", VERMELHO)] + [pinta(barra(v[i], v[(i + 1) % 3], 7), f"lado_{i + 1}", VERMELHO) for i in range(3)]
    pecas.append(pinta(bd.Pos(0, 0, -200) * bd.Cylinder(6, 22), "presilha_do_cabo", GALV))
    return bd.Compound(children=pecas, label="punho_do_cabo_remoto")


@model
def roldana_de_conves():
    pecas = [pinta(caixa(70, 34, 70, (0, 17, 0)), "pedestal", BRANCO2), pinta(barra(P(0, 0, 34), P(0, 0, 62), 6), "eixo", GALV),
             pinta(polia(32, 16, P(0, 0, 52), eixo=(0, 0, 1)), "roldana", ESCURO)]
    return bd.Compound(children=pecas, label="roldana_de_conves")


if __name__ == "__main__":
    armario_da_botoeira(); punho_do_cabo_remoto(); roldana_de_conves()
