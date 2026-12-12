"""Estacao da baleeira n. 2 montada (VIP1000 + W80 + KISS1000), na posicao estivada, para consulta fora do simulador.

Mesmas posicoes do simulador (src/sim/dims.ts e src/scene/Station.tsx), em mm, no referencial do simulador
(x a vante, z para fora, y para cima; origem no conves, a meia distancia entre as torres, no costado):
  torre de vante em x = +5170 e de re em x = -5170 (espelho da de vante), pivo do braco principal a 2570 do costado;
  guincho W80 1290 a vante da torre de RE (fotos de bordo de 11/12/2026; antes, a re da torre de vante); baleeira estivada com a quilha a 1380 do conves e o centro a 1412 do costado;
  casas de polias dupla junto as torres e polia ajustavel no caminho do cabo de re.
Gerar: cad run tools/cad/estacao_montada.py; exportar: cad model export <id> modelos/estacao-baleeira-montada.glb
"""
import build123d as bd
from cad import model

from turco_vip1000 import turco_vip1000
from guincho_w80 import guincho_w80, moitao_flutuante, casa_polias_dupla, polia_ajustavel
from baleeira_kiss1000 import baleeira_kiss1000
from comum import P

TX, PIVO_Z = 5170.0, -2570.0
W80_X, W80_Z = -(TX - 1290.0), PIVO_Z - 65.0      # junto a torre de RE (fotos de bordo, Gilney 11/12/2026)
QUILHA_Y, BOTE_Z, GATO_Y = 1380.0, -1412.0, 3110.0


def _forma(m):
    """Forma de um modelo de outro arquivo, sem registrar o modelo de novo (funcao original do @model)."""
    return m.function()


def colocado(obj, loc, nome):
    o = loc * obj
    o.label = nome
    return o


@model
def estacao_baleeira_montada():
    torre = _forma(turco_vip1000)
    re = bd.mirror(torre, about=bd.Plane.YZ)
    filhos = [
        colocado(torre, bd.Pos(*P(TX, PIVO_Z, 0)), "TURCO_VANTE"),
        colocado(re, bd.Pos(*P(-TX, PIVO_Z, 0)), "TURCO_RE"),
        colocado(_forma(guincho_w80), bd.Pos(*P(W80_X, W80_Z, 0)), "GUINCHO_W80"),
        colocado(_forma(baleeira_kiss1000), bd.Pos(*P(0, BOTE_Z, QUILHA_Y)), "BALEEIRA_KISS1000"),
        colocado(_forma(moitao_flutuante), bd.Pos(*P(TX, BOTE_Z, GATO_Y)), "MOITAO_VANTE"),
        colocado(_forma(moitao_flutuante), bd.Pos(*P(-TX, BOTE_Z, GATO_Y)), "MOITAO_RE"),
        colocado(_forma(casa_polias_dupla), bd.Pos(*P(TX - 490, W80_Z - 600, 0)), "CASA_POLIAS_VANTE"),
        colocado(_forma(casa_polias_dupla), bd.Pos(*P(-TX + 570, W80_Z + 55, 0)), "CASA_POLIAS_RE"),
        colocado(_forma(polia_ajustavel), bd.Pos(*P(TX - 1250, W80_Z - 540, 0)), "POLIA_AJUSTAVEL"),
    ]
    c = bd.Compound(children=filhos)
    c.label = "estacao_baleeira_montada"
    return c


if __name__ == "__main__":
    estacao_baleeira_montada()
