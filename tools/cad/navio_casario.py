"""Casario de vante do Laguna Star pelo Arranjo Geral GY-04 / PF10110 (Samsung, 07/03/2012, 1:400).

Entrou no lugar do casario PROVISORIO (uma caixa pelo corte dos Plot Plans). Medidas tiradas da imagem de 400 dpi
(1 pixel = 25,4 mm no navio) e conferidas pela regua de cavernas; erro de cerca de 0,2 m. Levantamento e tabela em
docs/NAVIO-GA-CASARIO.md. x a partir da PP de re, y da linha de base, z para boreste (metros).

O que o desenho mostra e esta aqui:
- elevacoes (corte tipico): Deck B 26,4; C 29,8; D 33,2; E 36,6; NAV 40,1; teto do passadico 43,25; heliponto 46,2;
- o costado sobe ate o Deck C; a borda dos Decks B e C e a mesma curva, que afina para a proa (BORDA_C);
- casario das cavernas 97 a 124 (176,0 a 197,6 m), meia-largura de 12,3 m (B) e 12,45 m (C, D, E);
- Decks D e E: so passadicos em volta do casario; Deck E com as passarelas para o topside (EL 36,0);
- Deck NAV: retangulo de 174,7 a 197,7 m, com as asas ate a boca toda entre 184,3 e 189,0 m; passadico de 180,9 a 190,5 m
  com a frente chanfrada ate 192,8 m.
PROVISORIO: as aberturas do costado entre os Decks B e C (aqui, borda-falsa de 1,1 m, pilares e viga sob o Deck C: e a
galeria por onde saem as balsas; o perfil mostra tambem trechos fechados com vigias); recortes de re dos conveses;
escadas externas; nada do interior. Faltam ler as 41 folhas do HY-12.
"""
import math
import numpy as np

EL = {"B": 26.4, "C": 29.8, "D": 33.2, "E": 36.6, "NAV": 40.1, "TETO": 43.25, "HELI": 46.2}
X97, X124 = 176.0, 197.6
# Borda dos Decks B e C: (x, meia-boca), tracada na planta do Deck C do GY-04
_BX = [171.89, 173.1, 174.32, 175.54, 176.76, 177.98, 179.2, 180.42, 181.64, 182.86, 184.08, 185.3, 186.52, 187.73, 188.95, 190.17, 191.39, 192.61, 193.83, 195.05, 196.27, 197.49, 198.1]
_BY = [20.75, 20.70, 20.62, 20.57, 20.50, 20.42, 20.32, 20.22, 20.12, 19.99, 19.84, 19.69, 19.51, 19.33, 19.13, 18.90, 18.64, 18.39, 18.11, 17.78, 17.42, 17.04, 16.84]
X_RE, X_RE_DENTRO, Z_DEGRAU, X_VANTE_C = 171.9, 173.7, 14.3, 198.6


def borda_c(x):
    """Meia-boca da borda dos Decks B e C na posicao x."""
    return float(np.interp(x, _BX, _BY))


def tangente_c(x):
    """Angulo (graus) da borda com a linha de centro: positivo = afina para a proa."""
    return math.degrees(math.atan((borda_c(x - 0.5) - borda_c(x + 0.5)) / 1.0))


# Baleeiras no Deck C (planta do GY-04): meio da baleeira (x, distancia do eixo a linha de centro) e angulo com a linha de centro
BALEEIRAS = {"re": {"x": 178.7, "z": 18.8, "ang": 4.0}, "vante": {"x": 192.0, "z": 16.85, "ang": 11.5}}


def casario(Malha, hb, ZC):
    cos, conv, ant, pas, mas, hel, esc = Malha(), Malha(), Malha(), Malha(), Malha(), Malha(), Malha()
    xs = [X_RE] + [x for x in np.arange(172.5, X_VANTE_C, 0.6)] + [X_VANTE_C]

    def laje(g, x0, x1, el, borda, esp=0.25, re_dentro=None):
        """Laje de x0 a x1 ate a borda(x) nos dois bordos; re_dentro = x do recorte de re entre os dois degraus."""
        px = [x for x in xs if x0 < x < x1]; px = [x0] + px + [x1]
        for y, inv in ((el, False), (el - esp, True)):
            for s in (1, -1):
                g.grade([[(max(x, re_dentro) if (re_dentro and f * borda(x) < Z_DEGRAU) else x, y, s * f * borda(x)) for f in np.linspace(0, 1, 9)] for x in px], inverte=(s > 0) != inv)
        for s in (1, -1):                                   # testa da laje
            g.grade([[(x, y, s * borda(x)) for y in (el - esp, el)] for x in px], inverte=s < 0)

    # costado do conves principal ate o Deck B, com borda-falsa de 1,1 m; dai ao Deck C, pilares e viga (galeria das balsas)
    yb = EL["B"] + 1.1
    def lado(x, y):
        k = (y - ZC) / (EL["C"] - ZC); return hb(x, ZC) + (borda_c(x) - hb(x, ZC)) * k
    px = [x for x in xs if x <= X124 + 0.01]
    for s in (1, -1):
        cos.grade([[(x, y, s * lado(x, y)) for y in np.linspace(ZC, yb, 6)] for x in px], inverte=s < 0)
        cos.grade([[(x, y, s * lado(x, y)) for y in (EL["C"] - 0.75, EL["C"] - 0.25)] for x in px], inverte=s < 0)
        cos.grade([[(X_RE, y, s * f * lado(X_RE, y)) for f in (Z_DEGRAU / 20.75, 1.0)] for y in np.linspace(ZC, yb, 4)], inverte=s > 0)
        for x in np.arange(173.2, X124, 3.2):
            z = lado(x, EL["C"] - 0.5); cos.caixa(x - 0.15, x + 0.15, yb, EL["C"] - 0.75, s * z - 0.15 if s > 0 else s * z - 0.15, s * z + 0.15)
    laje(conv, X_RE, X124, EL["B"], lambda x: lado(x, EL["B"]), re_dentro=X_RE_DENTRO)
    laje(conv, X_RE, X_VANTE_C, EL["C"], borda_c, re_dentro=X_RE_DENTRO)
    # antepara de vante do casario entre o conves principal e o Deck B (fecha o bloco do Deck A) e face de re
    for s in (1, -1):
        ant.grade([[(X124, y, s * f * lado(X124, y)) for f in np.linspace(0, 1, 5)] for y in (ZC, EL["B"])], inverte=s > 0)
        ant.grade([[(X_RE_DENTRO, y, s * f * Z_DEGRAU) for f in np.linspace(0, 1, 5)] for y in (ZC, EL["B"])], inverte=s < 0)
    # casario: um bloco por pavimento
    ant.caixa(X97, X124, EL["B"] + 0.02, EL["C"] - 0.27, -12.3, 12.3)
    ant.caixa(X97, X124, EL["C"] + 0.02, EL["NAV"] - 0.27, -12.45, 12.45)
    # Decks D e E: passadicos em volta do casario (2,0 m a re, 0,9 m nos bordos); E com as passarelas para o topside
    for d in ("D", "E"):
        conv.caixa(X97 - 2.0, X124 + 0.02, EL[d] - 0.2, EL[d], -13.35, 13.35)
    for z in (-6.9, 6.9):
        conv.caixa(168.4, X97 - 2.0, EL["E"] - 0.6, EL["E"] - 0.4, z - 0.6, z + 0.6)      # o topside fica a 36,0 m
    # Deck NAV com as asas ate a boca toda
    conv.caixa(174.7, 197.7, EL["NAV"] - 0.25, EL["NAV"], -12.47, 12.47)
    for s in (1, -1):
        conv.prisma([(185.4, s * 12.47), (189.0, s * 12.47), (189.0, s * 21.0), (184.3, s * 21.0)][:: s], EL["NAV"] - 0.25, EL["NAV"])
    pas.prisma([(180.9, -10.1), (190.5, -10.1), (192.8, -4.2), (192.8, 4.2), (190.5, 10.1), (180.9, 10.1)], EL["NAV"], EL["TETO"])
    pas.caixa(178.5, 180.9, EL["NAV"], EL["TETO"], -6.2, 3.4)                             # troncos e escada a re do passadico
    mas.caixa(177.7, 179.0, EL["TETO"], 61.0, -0.65, 0.65); mas.caixa(176.8, 180.6, 54.5, 54.8, -2.2, 2.2); mas.caixa(177.2, 181.5, 58.6, 58.8, -0.4, 0.4)
    # escadas externas da face de re: duas por bordo, de 7,3 a 10,8 m da linha de centro (Decks B a E)
    for s in (1, -1):
        esc.caixa(X97 - 1.1, X97, EL["B"], EL["E"], s * 9.05 - 1.75, s * 9.05 + 1.75)
    # heliponto: octogono com o piso a 46,2 m (GY-04), centro a 208,5 m da PP de re, em trelica sobre o castelo de proa
    R, cx, yh = 14.6, 208.5, EL["HELI"]
    hel.prisma([(cx + R * math.cos(math.radians(22.5 + 45 * k)), R * math.sin(math.radians(22.5 + 45 * k))) for k in range(8)], yh - 0.6, yh)

    def barra(a, b, lado_):
        ax, ay, az = a; bx, by, bz = b; L = math.dist(a, b); u = ((bx - ax) / L, (by - ay) / L, (bz - az) / L)
        r = (0.0, 1.0, 0.0) if abs(u[1]) < 0.9 else (1.0, 0.0, 0.0)
        v = (u[1] * r[2] - u[2] * r[1], u[2] * r[0] - u[0] * r[2], u[0] * r[1] - u[1] * r[0]); n = math.sqrt(sum(k * k for k in v)); v = tuple(k / n for k in v)
        w = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); h = lado_ / 2
        pt = lambda o, s, t: (o[0] + v[0] * s + w[0] * t, o[1] + v[1] * s + w[1] * t, o[2] + v[2] * s + w[2] * t)
        qa = [pt(a, -h, -h), pt(a, h, -h), pt(a, h, h), pt(a, -h, h)]; qb = [pt(b, -h, -h), pt(b, h, -h), pt(b, h, h), pt(b, -h, h)]
        for i in range(4):
            hel.quad(qa[i], qa[(i + 1) % 4], qb[(i + 1) % 4], qb[i])
    yt = yh - 2.4
    for z in (-4.0, 4.0):
        for x in (203.5, 208.5):
            barra((x, 26.9, z), (x, yt, z), 0.5)
        barra((197.6, EL["NAV"], z), (203.5, yt, z), 0.4); barra((208.5, 36.5, z), (219.0, yt, z), 0.4); barra((203.5, 36.5, z), (197.6, yt, z), 0.4)
        barra((195.5, yt, z), (221.0, yt, z), 0.5); barra((203.5, 36.5, z), (208.5, 36.5, z), 0.35); barra((203.5, 32.0, z), (208.5, 32.0, z), 0.35)
        for k in range(6):
            xa = 196.0 + k * 4.3
            barra((xa, yt, z), (xa + 2.15, yh - 0.6, z), 0.25); barra((xa + 2.15, yh - 0.6, z), (xa + 4.3, yt, z), 0.25)
    for x in (198.0, 203.5, 208.5, 214.0, 219.5):
        barra((x, yt, -10.5), (x, yt, 10.5), 0.4)
    return {"CASARIO_COSTADO_ATE_O_DECK_C": (cos, "#c9cbc9"), "CASARIO_CONVESES": (conv, "#5f7a66"), "CASARIO_ANTEPARAS": (ant, "#f2f4f5"),
            "PASSADICO": (pas, "#f2f4f5"), "MASTRO": (mas, "#f2f4f5"), "HELIPONTO": (hel, "#3f6b4f"), "ESCADAS_DA_FACE_DE_RE": (esc, "#e9b700")}
