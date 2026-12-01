# Levantamento no Laguna TWIN — baleeira e turco

Data: 30/11/2026. Pasta pesquisada: `Desktop/laguna-twin` (commit 12cd9ed),
118 arquivos, incluindo os 6 zips de `Claude outputs/`, o histórico do git e o
PDF `Manual do usuario - Laguna Twin.pdf`.

Termos pesquisados: lifeboat, life boat, davit, baleeira, turco, winch,
guincho, brake, freio, remote control wire, rescue boat, bote de resgate,
liferaft, balsa, salvatagem, survival craft, LSA, Schat, Harding, KISS1000,
VIP1000, W80L, Final Drawing, NB5813 e outros fabricantes.

## 1. Manuais

- Manual da baleeira: **NÃO ENCONTRADO**.
- Manual do turco / guincho: **NÃO ENCONTRADO**.
- O único PDF da pasta é o manual do usuário do próprio Laguna TWIN, que não
  menciona baleeira nem turco.
- Também não há arquivo com esses nomes solto na área de trabalho (busca por
  nome de arquivo, até 6 níveis).
- Nada foi copiado para `docs/referencias/`.

## 2. Onde a baleeira aparece

Um único lugar com dados: `app/index.html`, linhas 816 a 833 (bloco que
desenha as 4 baleeiras no modelo 3D).

Linha 816 (comentário):
> Baleeiras KISS1000 (Schat-Harding): 4 estações no convés EL 29700; 1 e 3 a
> boreste, 2 e 4 a bombordo; 1 e 2 a vante (Final Drawing, arranjo NB5813)

Linha 819 (texto exibido ao clicar na baleeira):
> Baleeira totalmente fechada KISS1000 (Schat-Harding), 90 pessoas,
> 10,79 x 2,91 x 2,85 m, 12,4 t carregada. Turco VIP1000 e guincho W80L.
> Botoeira AVS na estação.

Linha 829 (comentário):
> turco VIP1000: torre, braço e talha em cada gato (distância entre gatos
> 10,34 m)

Outras menções, sem dimensão:
- `app/data/firezones.json` linha 72 e `app/data/bundle.js`: botoeiras de
  abandono (AVS) no passadiço, DCR e estações de baleeiras BB e BE.
- `app/index.html` linhas 935 e 936: bote de resgate Stinger 630, turco SA3,5
  e guincho W50RS (outro equipamento, fora do escopo do simulador).

## 3. O que NÃO serve como dimensão

As medidas usadas para desenhar a baleeira e o turco no Twin (linhas 822 a
832: raios das cápsulas, torre de 5,0 m, braço de 2,7 m, plataforma de
11,6 m) são formas de desenho, sem fonte declarada. O próprio `ship.json`
informa precisão de cerca de 2 m no modelo. Não usar como dimensão real.

Posição das estações no modelo (mesma ressalva de precisão):

| Estação | x a partir da popa | y (+ boreste) | Giro |
|---|---|---|---|
| 1 | 190,6 m | +20,9 m | 0,17 rad |
| 2 | 190,6 m | -20,9 m | 0,17 rad |
| 3 | 178,6 m | +22,0 m | 0,10 rad |
| 4 | 178,6 m | -22,0 m | 0,10 rad |

Altura de desenho: 30,2 m acima da quilha.

## 4. Dados do navio úteis para a altura de descida

`app/data/ship.json` (fontes declaradas no arquivo: GY-04 PF10110 General
Arrangement, DP Ops Manual Parte 3, Carta ABS 22/08/2012):

- Calado de trânsito 9,0 m; de operação 12,0 m; de escantilhão 13,0 m.
- Boca 42,0 m; pontal 19,0 m.
- Elevação "topside_2": 30,0 m.

Conta, não dado encontrado: se EL 29700 for 29,7 m acima da quilha, o convés
das baleeiras fica a 17,7 m da água no calado de operação e a 20,7 m no de
trânsito. A referência da cota EL precisa ser confirmada, e a altura real de
arriamento depende de onde a quilha da baleeira fica em relação ao convés.
