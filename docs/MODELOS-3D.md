# Modelos 3D (GLB): baleeira, bote de resgate, turcos, guinchos e polias

Os modelos são feitos em CAD paramétrico (build123d, pelo `cad` da skill text-to-cad), peça por peça, a partir dos
desenhos do `Final Drawings.PDF` (medidos nas páginas renderizadas a 200 dpi, pela escala de cada desenho), do
`Turco - Spare parts.pdf` e das renderizações da pasta `assets`. Os scripts estão em `tools/cad/`. Cada peça é um nó
com nome próprio dentro do seu conjunto, para ser achada no Blender ou no simulador.

## Arquivos

| Arquivo (`modelos/`; os mesmos em `src/modelos/`, menos a estação montada) | Script | Conteúdo | Peças |
|---|---|---|---|
| `estacao-baleeira-montada.glb` | `estacao_montada.py` | Estação da baleeira nº 2 estivada: as duas torres, o guincho, os moitões, as casas de polias, a polia ajustável e a baleeira | 549 |
| `baleeira-kiss1000.glb` | `baleeira_kiss1000.py` | Baleeira Schat-Harding KISS1000, 90 pessoas | 312 |
| `turco-vip1000.glb` | `turco_vip1000.py` | Uma torre do turco VIP1000: torre, braço principal, braço superior, tirantes, pino de segurança, peia | 99 |
| `guincho-w80.glb` | `guincho_w80.py` | Guincho W 80 LLD | 102 |
| `moitao-flutuante.glb` | `guincho_w80.py` | Moitão flutuante N73769 | 7 |
| `cabo-de-energia.glb` | `cabo_de_energia.py` | Cabo de energia de 42 V: caixa no guarda-corpo, cabos e plugue da extensão (fotos de 11/12/2026) | 4 |
| `gato-kh65.glb` (só em `modelos/`, consulta) | `gato_kh65.py` | Gato de ré KH6.5 com anelão, alavanca, trava e atuador hidrostático | 5 |
| `casa-polias-dupla.glb` | `guincho_w80.py` | Casa de polias dupla do convés | 8 |
| `polia-ajustavel.glb` | `guincho_w80.py` | Polia ajustável do cabo de ré | 5 |
| `bote-resgate-stinger.glb` | `bote_resgate.py` | Bote de resgate Stinger | 74 |
| `turco-sa35.glb` | `bote_resgate.py` | Turco SA 3,5 do bote (fundação e braço em cotovelo) | 24 |
| `guincho-w50rs.glb` | `bote_resgate.py` | Guincho W50RS do bote | 36 |

Unidades em metros, y para cima, x a vante, z para fora do navio (no referencial do simulador). Abrem em qualquer
programa que leia glTF 2.0 (Blender: File > Import > glTF 2.0; Windows: Visualizador 3D). Para ver no navegador,
girando com o mouse: `npm run visor`.

## Como regerar

```
uv tool install cad            # uma vez
cad server start               # deixar rodando
cad run tools/cad/turco_vip1000.py        # imprime o id de cada modelo
cad model export <id> src/modelos/turco-vip1000.glb --tolerance 2 --angle 12
cad model snapshot <id> vista.png --camera iso
```

Depois de exportar, copie os GLB para `modelos/` e rode `npm run build`.

## Posições que mudam a simulação (lidas nos desenhos)

**Turco VIP1000 (NB5674, NB5677, NB5694)**: mecanismo de quatro barras. Pontos no referencial da torre (m; origem no
convés sob o eixo principal, z para fora): eixo principal A (0; 0,159), olhal do tirante na torre B (0,016; 1,127);
estivado: articulação do braço superior C (−0,143; 4,143), cauda do braço superior D (−0,635; 4,127), polia de cabeça
H (1,038; 4,143). Braço principal de −2,05° (estivado) a 55,15° (rebatido). O braço superior fica quase na horizontal em
todo o curso. A torre tem 2,17 m e o conjunto 4,37 m. O eixo principal fica a 2,57 m do costado. Com a baleeira estivada, o gato
fica a 3,11 m do convés e a quilha a 1,38 m. A plataforma de embarque ficou a 2,65 m.

**Guincho W80 (NB5694, NB5712, NB5714, N73770)**: junto à torre de **vante**, com o eixo dos tambores 1,29 m a ré dela e
o eixo atravessado no navio. O bloco do freio fica para o costado e o motor fica em cima. O tambor de dentro leva o cabo de
ré, que corre pelo convés, passa pela polia ajustável e pela casa de polias junto à torre de ré e sobe por dentro dela. O
tambor de fora leva o cabo de vante, que vai à casa de polias junto à torre de vante. O cabo remoto da baleeira desce pela
torre de **ré** e vai pelo convés até o braço do freio. Um ramal vai ao punho do costado.

**Bote de resgate**: turco SA 3,5 com a cinemática da cena (`RSC` em `src/sim/nav.ts`). No guincho W50RS (desenho
NB5719), o eixo do tambor é atravessado, o bloco do freio fica para fora e o motor fica em cima, com a ponta amarela da manivela
para **dentro**, de frente para quem opera.

**Popa da baleeira e encaixe no turco (NB5694, planta e vista de topo)**: a capota e a boca toda do casco terminam 0,55 m
antes do fim do barco. O último trecho é um convés de popa estreito (meia-boca 0,98 m), com o gato de ré sobre um pedestal.
As torres ficam a 1,16 m da linha de centro e encaixam nesses cantos. O punho do cabo remoto do convés fica 1 m a vante da
torre de vante, a 0,47 m do piso. Conferido com `cad model interference` na estação montada: nenhuma peça da baleeira
divide volume com os turcos, o guincho ou as polias.

## Peças que se movem no simulador

Os nós listados em `MOVEIS` (`src/scene/modelos.ts`) ficam soltos e o simulador os gira, desloca ou esconde. Todos os
outros são juntados por material ao carregar. Cada nó móvel tem a origem no seu eixo. Dentro do arquivo, os eixos são
os do CAD: X = x, Y = −z, Z = y do simulador, em mm.

| Modelo | Nó | O que o simulador faz |
|---|---|---|
| Baleeira | `ESCOTILHA_LATERAL` | abre |
| | `GATO_VANTE_LINGUA`, `GATO_RE_LINGUA`, `ALAVANCA_DE_LIBERACAO` | abrem na liberação dos gatos |
| | `TRAVAS_DOS_GATOS`, `ESLINGA_DE_MANUTENCAO`, `PLUGUE_DE_CARGA`, `LINGUETA_HIDROSTATICA` | aparecem ou somem conforme o passo |
| | `PUNHO_CABO_REMOTO`, `HELICE` | desce com a puxada / gira com o motor |
| Turco VIP1000 | `BRACO_PRINCIPAL`, `BRACO_SUPERIOR`, `TIRANTE` | quatro barras (`quatroBarras` em `src/sim/state.ts`) |
| | `PINO_SEGURANCA` | sai 0,42 m e desce à calha de guarda |
| | `PEIA` | cai pendurada quando solta |
| Guincho W80 | `TAMBOR`, `ALAVANCA_DO_FREIO`, `ALAVANCA_DA_BOMBA` | giram |
| Turco SA 3,5 | `BRACO` | rebate |
| Guincho W50RS | `TAMBOR`, `CONTRAPESO` | giram |

## O que é PROVISÓRIO

- Seções do casco e da capota da baleeira e formas do bote: lidas por escala nos desenhos, sem cota.
- Plataforma de embarque a 2,65 m: o desenho dela não está no arquivo; a altura foi tirada da soleira da escotilha.
- Calha de guarda do pino de segurança, por fora da chapa lateral (o pino fica a 1,78 m do convés, item 19 do NB5694).
- Braço do freio do W80 apontando para ré: no desenho ele vai para fora, mas ali encostaria no casco da baleeira estivada.
- Bomba manual do W80 na face de ré do bloco: a de vante fica a 0,4 m da torre de vante.
- Turco SA 3,5: a distância do bote ao pivô segue a cena (1,0 m). A vista de topo do desenho sugere cerca de 1,37 m, mas a leitura é incerta e não foi aplicada.
- Arranjo dos assentos e cintos: o desenho dos 90 assentos (N13074, p. 9) não está disponível.

## Itens da manobra refeitos pelos vídeos e fotos de bordo (10/12/2026)

Fonte: `docs/referencias/TRANSCRICAO-VIDEOS-2026-12-10.md`.

| Item | Onde está no modelo | Como se move no simulador |
|---|---|---|
| Pino do turco, vertical, com os 3 olhais e o suporte de guarda | `turco-vip1000.glb`: `PINO_SEGURANCA`, olhais na torre e no braço | sai dos olhais e fica pendurado no suporte |
| Trapa (peia) lateral: haste, esticador, corrente, manilhas, gato de escape | `turco-vip1000.glb`: `PEIA`, `TRIANGULO_DA_PEIA`; chapas no verdugo da baleeira | solta, cai pendurada na torre |
| Batente lateral: tubo curvo com sapata no costado | `turco-vip1000.glb`: `BATENTE` | fixo |
| Armário da botoeira, botoeira e cabo enrolado | `armario-botoeira.glb`: `CORPO`, `PORTA`, `BOTOEIRA` | a porta abre ao chegar perto e no passo do teste elétrico |
| Cabo de acionamento externo: triângulo no corrimão, roldanas e tubo no convés | `punho-cabo-remoto.glb`, `roldana-conves.glb` | o triângulo desce com a puxada |
| Contrapeso do freio em disco | `guincho-w80.glb`: `ALAVANCA_DO_FREIO` | sobe com a puxada |
| Portas de ré da baleeira | `baleeira-kiss1000.glb`: `PORTA_DE_RE_BB`, `PORTA_DE_RE_BE` | abrem para fora ao chegar perto da popa |

Estimado, sem medida: tamanho do armário (0,45 × 0,56 × 0,25 m) e sua posição na antepara; posição do triângulo ao longo
da borda (1 m a vante da torre de vante, pelo NB5694); comprimentos da peia e do tubo do batente.

## Cabo de energia da baleeira (42 V)

Fonte: fotos de bordo de 11/12/2026. `tools/cad/cabo_de_energia.py`.

| Peça | Onde está | Observação |
|---|---|---|
| Passa-cabo, rabicho e conector da baleeira | `baleeira-kiss1000.glb`: `TOMADA_DE_CARGA` | na capota, 100 mm a ré da tampa da escotilha lateral, na altura das dobradiças; vai com a baleeira |
| Caixa de inox "42V" | `cabo-de-energia.glb`: `CAIXA_42V` | no montante do guarda-corpo da plataforma de embarque |
| Cabos fixos e fitas amarelas | `CABO_NO_GUARDA_CORPO` | a alimentação chega pelo tubo de cima do guarda-corpo e desce até a caixa; a extensão sai da caixa e sobe até o topo do montante |
| Extensão com o plugue | `PLUGUE_LIGADO` e `PLUGUE_SOLTO` | ligada na tomada, ou pendurada no guarda-corpo (o simulador mostra uma das duas) |
| Texto da etiqueta | `TEXTO_42V` e `TEXTO_42V_ESPELHADO` | bombordo é desenhado espelhado: lá vale o texto espelhado |

No simulador: na plataforma de embarque, junto da escotilha, a tecla **C** desliga e liga o cabo (`cabo` em `sim/baleeiras.ts`).
Com o cabo ligado a baleeira não sai (bloqueio físico, como pino e trapas). Teste por URL: `?cabo=0`.

PROVISÓRIO: todas as medidas (fotos, por proporção). No simulador o montante do guarda-corpo fica 0,2 m a vante da tomada;
nas fotos ele fica a ré dela. O percurso dos cabos entre a caixa e o guarda-corpo foi arrumado, não copiado da foto.

## Gato de liberação KH6.5 e trava hidrostática

Fontes: manual Schat-Harding "Hook type KH6.5" (doc. K781.000.510) e fotos de bordo de 11/12/2026, tiradas pela escotilha
de proa. `tools/cad/gato_kh65.py` (o resumo do funcionamento está no cabeçalho do arquivo).

| Peça | Nó no `baleeira-kiss1000.glb` | Movimento |
|---|---|---|
| Corpo do gato: base aparafusada, chapas laterais, eixo, trava do elo com mola, olhais de hanging-off, indicador aberto/fechado | fixas (`GATOS`) | não |
| Gato (a peça que segura o anelão), com rolete na cauda | `GATO_VANTE_LINGUA`, `GATO_RE_LINGUA` | gira 1,7 rad no eixo transversal |
| Trava de torção (eixo meio cortado que prende a cauda) | `TRAVA_DE_TORCAO_VANTE`, `TRAVA_DE_TORCAO_RE` | gira 110° no eixo longitudinal |
| Alavanca de liberação | `ALAVANCA_DE_LIBERACAO` | desce 1,0 rad |
| Trava da alavanca (caixa com vidro de proteção e pino de emergência) | fixa | não |
| Lingueta hidrostática ("pawl") | `LINGUETA_HIDROSTATICA` | aparece com a baleeira na água |
| Cinta de segurança | `CINTA_DE_SEGURANCA` | some quando é retirada |
| Atuador hidrostático (diafragma, respiro, entrada pelo casco) e cabos teleflex | fixas | não |
| Anelão amarelo | `moitao-flutuante.glb`: `anelao` | vai com o moitão |

A alavanca, a trava e a cinta ficam por dentro da antepara de ré, atrás do assento do timoneiro; o atuador fica no fundo do
casco, a 1,5 m a ré do meio, sob o banco central. No simulador, sentado no posto do timoneiro e com a baleeira na água, a
tecla **C** segue a ordem do manual (6.1): retirar a cinta, levantar a lingueta, puxar a alavanca toda para baixo. Fora da
água a lingueta não aparece e a liberação normal é recusada. Teste por URL: `?gatos=0` (gatos abertos).

Não foi feito: liberação de emergência (quebrar o vidro e levantar o pino), fechamento manual dos gatos com conferência
das marcas de posição, animação das hastes entre a alavanca e a trava de torção, e o nicho moldado da proa (o corpo do
gato de vante entra um pouco na capota).

PROVISÓRIO: o manual não traz cotas; todas as medidas são proporções das fotos. Posição do atuador hidrostático lida da
figura 2 do manual. Os nós antigos `TRAVAS_DOS_GATOS` e `PLUGUE_DE_CARGA` saíram do modelo.

## Escada quebra-peito (estação das balsas)

`tools/cad/escada_quebra_peito.py` gera `escada-quebra-peito.glb`, com as peças soltas: degrau de madeira com ranhuras e
furos, degrau de borracha (os 4 de baixo), travessão de 1,8 m, calços com amarração, trecho de cabo torcido de 3 pernas,
volta de cabo, manilha, sapatilha e lona com cintas. Referência: as fotos de catálogo enviadas em 11/12/2026 e as medidas
usuais desse tipo de escada (degrau de 525 × 115 × 28 mm a cada 310 mm, dois cabos de 20 mm de cada lado).

O simulador (`Ladder`, em `src/scene/Route.tsx`) repete as peças para montar os dois estados:
- **enrolada**, sob a lona: degraus empilhados em três fiadas, voltas de cabo nas pontas e travessões atravessados;
- **aberta**: cada degrau sai do alto da pilha, passa pela borda e fica pendurado no costado, com um travessão a cada 9 degraus.

PROVISÓRIO: medidas e cor da madeira são do padrão e das fotos de catálogo, não da escada de bordo. Não há foto da escada
do Laguna Star fora da lona.

Regerar: `cad run tools/cad/escada_quebra_peito.py exporta`. Teste por URL: `?modo=3&escada=1` (sem a lona), `m` (meio
arriada) ou `2` (toda arriada).

## Tripulante (boneco)

`tools/cad/tripulante.py` (com `tools/cad/corpo.py`) modela o tripulante com EPI: tronco, pescoço, cabeça com o relevo do
rosto (nariz, órbitas, arcada, lábios, queixo), braços, pernas, luvas com dedos, botas, gola, bolsos, capacete e abafadores.
Há tronco, coxas e cabeça próprios para o homem e para a mulher.

- **Corpo:** cada peça é um loft de seções em spline, no referencial da sua junta. O simulador continua movendo as mesmas
  juntas de antes (`src/scene/operario.ts`): quadril, joelho, tornozelo, tronco, cabeça, ombro, cotovelo, punho e dedos.
- **Relevo do tecido:** bolsos do peito, elástico da cintura, joelheiras e dobras no cotovelo, no joelho e sobre a bota.
- **Malha:** o script amostra a superfície CAD em uma grade e grava a posição, a normal da superfície e o UV das texturas.
  Por isso o contorno fica liso mesmo com poucos triângulos.
- **Duas grades:** `tripulante.glb` (cerca de 67 mil triângulos por boneco) para os vistos de perto: o executante em 3ª
  pessoa, os que fazem ronda e os coordenadores. `tripulante-leve.glb` (cerca de 9 mil) para os grupos: baleeira cheia e
  ponto de encontro. O boneco anterior tinha cerca de 14 mil.
- **Materiais** (em `operario.ts`): tecido com a trama em relevo (mapa de normais), couro das luvas, pele, plástico do
  capacete e dos abafadores.

Regerar e ver:

```
cad run tools/cad/tripulante.py exporta      # grava src/modelos/tripulante.glb e tripulante-leve.glb
npm run bonecos                              # visor: ?q=mf, pose=senta, leve=1, gear=1, col=1
```

PROVISÓRIO: as proporções do corpo e do rosto são genéricas, sem referência de pessoa ou de foto. O rosto continua pintado
em textura sobre o relevo. Orelhas e cabelo são simples, porque ficam sob o capacete e os abafadores.

## Licenças das ferramentas

Os modelos foram feitos com o `cad` da skill text-to-cad (licença MIT). A skill flowful-ai/cad-skill (CadQuery) também
foi instalada, mas a licença dela (PolyForm Noncommercial) não permite uso comercial. Ela só serviu para conferir as vistas e
não entrou em nenhum arquivo do simulador.

## Alterações de 11/12/2026 (pedidos de Gilney, com desenho do cabo de controle remoto do turco)

| Item | Onde está no modelo | O que mudou |
|---|---|---|
| Contrapeso do freio (detalhe WINCHBRAKE) | `guincho-w80.glb`: `ALAVANCA_DO_FREIO` | barra chata quase horizontal, articulada num suporte na face de ré do bloco, a 0,80 m do convés, com contrapeso redondo na ponta e a roldana do cabo remoto pendurada na barra. Substitui o braço com disco no topo do bloco |
| Alavanca da bomba manual | `guincho-w80.glb`: `ALAVANCA_DA_BOMBA` | mais curta (0,40 m) e apontando para dentro do navio; a anterior atravessava o casco da baleeira estivada |
| Manivela 83133 | `guincho-w80.glb`: `manivela_haste`, `manivela_braco`, `manivela_punho` | ficam soltas (`MOVEIS`): somem do suporte quando o executante pega a manivela |
| Alça do cabo de acionamento interno | `baleeira-kiss1000.glb`: `PUNHO_CABO_REMOTO` | argola oval (item 20), presilha (item 19) e sete bolas de peso (item 2) |
| Trapa lateral | `turco-vip1000.glb`: `PEIA` | corrente de nove elos ovais entrelaçados e gancho no gato de escape |
| Olhal da trapa | `baleeira-kiss1000.glb`: `olhal_soldado_da_peia_*`, `base_do_olhal_da_peia_*` | olhal soldado no verdugo, onde entra o gancho do gato de escape; substitui a chapa |

Conferido com `cad model interference` na estação montada: nenhuma peça do guincho divide volume com a baleeira estivada.
O gancho da trapa de ré toca o olhal e a base dele (61 cm³), como esperado de um gancho dentro de um olhal.

PROVISÓRIO: nenhuma destas peças tem cota no desenho. Barra do freio (600 × 50 × 12 mm), contrapeso (190 mm), altura do
pivô, alça (argola de 280 × 130 mm, bolas de 30 mm), bitola da corrente e medidas do olhal foram tiradas por proporção.

## Alterações de 11/12/2026 (2): interior da baleeira

- `tools/cad/baleeira_kiss1000.py`: a torre do timoneiro virou `aro_do_domo` + `domo_de_acrilico` (cor "#bfe3f3", que o simulador troca por material transparente em `Lifeboat.tsx`); novos `console_do_timoneiro`, `coluna_do_volante`, `volante`, raios, `botao_de_partida` e `instrumentos`. 337 peças.
- `modelos.ts`: `TETO_E_TORREdomo_de_acrilico`, `TETO_E_TORREescotilha_de_vante` e o punho dela ficam separados (MOVEIS).
- PROVISÓRIO: forma e medidas do domo, do console e do volante (sem desenho do fabricante nesta parte).

## Alterações de 11/12/2026 (3): guincho junto à torre de ré e braço do freio

Padrão informado por Gilney, com fotos de bordo: o triângulo do cabo de acionamento externo fica num guarda-corpo na PROA da
baleeira; o guincho, o motor e o contrapeso ficam perto da POPA. Quem puxa o triângulo fica de frente para a popa e vê o
contrapeso trabalhar.

- `tools/cad/guincho_w80.py`: o conjunto é espelhado (vante <-> ré) e o braço do freio foi refeito pelas fotos: barra chata
  atravessada na face de vante do bloco, contrapeso cilíndrico na ponta de fora (lado do mar), cabo de acionamento na ponta
  de dentro, descendo para a roldana do convés. Gira em torno do eixo longitudinal (X).
- `tools/cad/estacao_montada.py` e `src/sim/dims.ts` (`W80.x`): guincho 1,29 m a vante da torre de ré.
- Conflito registrado: o NB5694 tinha sido lido com o guincho junto à torre de vante. Vale a foto de bordo.
- PROVISÓRIO: medidas do braço e do contrapeso (por proporção nas fotos); distância do guincho à torre de ré; lugar do
  patamar amarelo da trapa de ré.
