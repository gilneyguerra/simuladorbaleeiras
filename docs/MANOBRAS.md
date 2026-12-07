# Manobras nos pontos de manobra (holding points)

Criado em 06/12/2026. O simulador abre direto no andar livre, sem menu. Em
cada ponto de manobra aparece a caixa de interação. Um passo fora de ordem
não é executado e a caixa mostra qual passo ficou para trás.

## 1. O que foi lido dos vídeos

Os vídeos não puderam ser baixados nem ouvidos; foram lidas as legendas
(transcrição) no navegador. Imagem e som não foram analisados.

| Vídeo | Canal | O que foi obtido |
|---|---|---|
| youtube.com/watch?v=ZHyCj7q0pzI — "Como soltar uma âncora: procedimento passo a passo para fundeio" | Hope at Sea | Transcrição completa (inglês) |
| youtube.com/watch?v=kr9KxzIZ1w4 — "Balsa salva-vidas e liberação hidrostática" | Still Onboard | Transcrição completa (inglês) |
| youtube.com/watch?v=SJmVDpCK_n4 — "Como lançar uma balsa salva-vidas" | Sailor Guide | Legenda automática muito truncada; só o trecho do lançamento manual é legível em parte |
| youtube.com/shorts/FnkOxl997lk | Sinooutput | Só o título ("Anchor / Windlass"); sem legenda |
| youtube.com/shorts/phLaveWekbE e ti-rFviwCTI | — | NÃO LIDOS: sem legenda e sem dados na página |

Todos são de navios mercantes genéricos, não do Laguna Star.

### Fundeio (Hope at Sea), em resumo
1. A amarra sai do paiol pelo tubo, passa no barbotin e sai pelo escovem. O
   mordente tira do guincho o peso do ferro e da amarra.
2. Ordem de aprontar: abrir o mordente; engrenar; abrir o freio.
3. Arriar o ferro pelo motor até cerca de 1 m acima da água, fora do
   escovem, para não danificá-lo.
4. Atuar o freio; mover um pouco o guincho para aliviar a engrenagem e
   desengrenar. A amarra fica só no freio. Aguardar a ordem.
5. Ordem de largar: abrir o freio; a amarra corre. Informar os quartéis no
   convés (o manilhão de ligação marca cada quartel; elos pintados de branco
   e arame nos elos vizinhos indicam qual é).
6. Com os quartéis pedidos (no vídeo, 4), atuar o freio. Informar direção e
   tensão da amarra até o navio portar pelo ferro.
7. Fechar o mordente, desengrenar e fechar a tampa do escovem.

### Balsa (Still Onboard e Sailor Guide), em resumo
- A cinta de peação é fixa ao berço de um lado e presa à unidade
  hidrostática (HRU) por um gato pelicano do outro.
- A boça (painter) vai ao elo fraco da HRU, que está presa ao ponto forte.
- Lançamento manual: boça presa ao ponto forte; conferir costado livre;
  soltar a peação; lançar a balsa na água; colher toda a boça e dar um puxão
  forte para inflar.
- Automático: entre 1,5 e 4 m de profundidade a HRU corta o cabo; a balsa
  sobe, a boça estica e infla a balsa; o elo fraco rompe e a balsa fica livre.

## 2. Manobras no simulador

### Guincho de âncora: arriar o ferro pelo motor (castelo de proa)
Sequência do Laguna Star, descrita por Gilney em 06/12/2026 (substitui a do
vídeo genérico: no Laguna não há embreagem no guincho de âncora e o ferro
é arriado pelo motor). Chegar perto de cada elemento; teclas E e C; V troca
a câmera; N recomeça.

1. Ligar o guincho na caixa das botoeiras (E abre a porta, C liga)
2. Liberar o mordente (levantar a alavanca)
3. Liberar o freio no volante (segurar C) até os elos começarem a descer
   devagar, e manter o volante nessa posição (soltar a tecla)
4. Arriar pela manete: E empurra para frente e desce a amarra; C puxa para
   trás e recolhe. Até 4 quartéis no convés
5. Atuar o freio (volante no sentido horário, segurar E)
6. Baixar o mordente
7. Desligar o guincho na caixa

Os passos 5 a 7 seguem a regra de Gilney (mordente só com o freio atuado)
e o Arte Naval, art. 10.36, itens 16 e 17. Liberar o freio demais no passo 3
ou atuar o freio fora de 3,5 a 4,5 quartéis conta erro.

No mordente, E levanta e C baixa.

Filame (regra passada por Gilney em 06/12/2026):
comprimento da amarra = (profundidade + borda livre) × fator. Fator 3 a 4
para fundeio curto com mar calmo e só amarra; 5 a 7 normal; 8 ou mais para
mau tempo. Quartéis = comprimento ÷ 27,5 m. No simulador: profundidade de
20 m, borda livre de 12,4 m e fator 4, o que dá 130 m, cerca de 5 quartéis.
A manobra pede 5 quartéis na água (150 m pagos), um pouco acima dos 130 m.

Marcação e informes: os dois elos a cada 27,5 m, contados do ferro, são
amarelos. O painel dá os informes do rádio: "Ferro no fundo", "Primeiro
quartel na água" e assim por diante, e "Ferro unhou".

Fundo do mar: o ferro toca o leito e deita, levantando suspensão; a amarra
faz a catenária enquanto se paga. Com o freio atuado, o navio cai a ré, o
ferro arrasta, a catenária some, a amarra estica e o ferro unha: fundeio
finalizado.

Cortes de câmera (tecla V, em sequência):
- Âncora no costado: o ferro sai do escovém e desce até a água.
- Ferro de perto: acompanha o ferro na descida, no toque, no arrasto e ao
  unhar.
- Fundo do mar: do escovém ao ferro, com a catenária e os elos amarelos.
- Paiol da amarra: a amarra em voltas; o chicote do último quartel (em
  vermelho) passa pela paixão e seu último elo fica preso no pino da braga
  (em amarelo). Termos e arranjo: Arte Naval, art. 10.27.

Provisório: profundidade, fator e borda livre do exemplo; forma da
catenária (cálculo simplificado); tempo do arrasto até unhar (10 s).

### Balsa salva-vidas: lançamento (quina de ré do Deck B, bombordo)
Sequência e fotos de Gilney (06 e 07/12/2026); substitui a dos vídeos
genéricos. Caixa com cinco ações fora de ordem; teclas 1 a 5; N recomeça.
A câmera mostra cada passo de perto e volta ao executante.

1. Verificar se há destroços no mar e se o costado está livre (o executante
   vai à borda e olha para baixo)
2. Retirar o pino trava da alavanca: o pino aparece em destaque (vermelho,
   com argola e fiel amarelo) e a câmera mostra a mão puxando o pino para
   fora
3. Empurrar a alavanca para frente: a rampa, que fica na vertical, desce
   para a horizontal
4. Abrir o gato de escape da cinta: a mão sobe o anel de trava pela haste,
   a lingueta abre, a cinta de fita escapa por cima do casulo e a balsa
   rola pela rampa até a água (corte de câmera na queda). O cabo vermelho
   (boça), preso à estrutura do navio, sai de dentro do casulo durante a
   queda: tem o comprimento da altura até a água
5. Com o casulo na água, puxar com força o cabo vermelho: o tranco dispara
   o sistema, a balsa rompe o casulo e infla (corte de câmera; tempo
   acelerado)

Peças conforme a foto de 07/12/2026: cinta de fita com argola; gato de
escape de inox (haste com olhal, lingueta articulada e anel de trava que
corre na haste); no pé do gato, a argola e a unidade hidrostática (preta e
amarela), o cabo branco do elo fraco, a manilha vermelha e o cabo vermelho.

Provisório: qual das duas balsas do berço é lançada (no simulador, a de
baixo); posição exata da alavanca, do pino e do gato no berço; cor e forma
do pino trava (na foto do guia ele é um pino pequeno de metal, com fiel de
arame; no simulador ficou vermelho, com argola, só para aparecer); medidas das peças do gato, estimadas
pela foto; caminho do cabo vermelho do berço até a borda; se a balsa rola
sozinha ao soltar a cinta; tempos. Não modelado: liberação automática pela
unidade hidrostática, embarque e corte do cabo.

### Todas as balsas e a escada quebra-peito (Deck B, os dois bordos)
Pedido, descrição e fotos de Gilney (07/12/2026).

Balsas: são 12, seis por bordo, em três berços de duas balsas (quina de ré
e dois no trecho largo). Todas são lançadas pelo mesmo procedimento de
cinco passos. O ponto de manobra é o berço; nele, a caixa mostra primeiro
a balsa de baixo e, depois de lançada, a de cima. O painel diz qual balsa
está em manobra. Cada balsa guarda o seu andamento e os seus erros; N
recomeça a balsa atual.

Escada quebra-peito: uma por bordo, entre os dois berços do trecho largo,
dobrada (degraus uns sobre os outros) debaixo da lona laranja com cinta
preta. Ponto de manobra em frente à lona:

1. Lançar as balsas do bordo (ao menos uma na água); sem isso, a escada
   não é liberada e a caixa mostra o passo que ficou para trás
2. Retirar a lona (E)
3. Arriar a escada à mão (segurar E) até ficar toda lançada, encostada no
   costado, presa a bordo pelas duas manilhas com pino e cavirão
4. Descer pela escada e embarcar (E, com a escada arriada): precisa de uma
   balsa inflada no bordo. Quem move o executante é o usuário (pedido de
   Gilney, 07/12/2026):
   - E: o executante passa a borda e fica na escada, de frente para o
     costado;
   - na escada, S desce e W sobe (Shift mais rápido); o mouse gira o olhar
     livremente;
   - no pé da escada, E passa para a balsa;
   - dentro da balsa, o mouse olha em volta e WASD move um pouco o
     executante; a balsa tem piso, flutuadores, cobertura vista por dentro
     e a entrada aberta para o lado do navio; ela fica afastada do costado;
   - C volta ao pé da escada; subindo com W até o alto, o executante passa
     a borda de volta ao convés.

V mostra a escada pelo lado de fora do costado. Degraus de madeira, os
quatro de baixo de borracha e travessões longos a intervalos, como na
imagem de referência.

Provisório: posição dos berços do trecho largo (foram aproximados um do
outro para a escada caber entre eles) e da escada ao longo do bordo;
existência dos berços e da escada em boreste na mesma posição (espelho);
alavanca, pino e rampa próprios da balsa de cima; ordem de baixo para
cima; comprimento da escada (13,6 m, da borda do Deck B até perto da água
no modelo), número de degraus e velocidade; o guarda-corpo aberto na frente
dos berços e da escada. Não modelado: descida do executante pela escada e
nada além do descrito acima.

Correções de Gilney (07/12/2026): na verificação do mar, o executante
agora se debruça no guarda-corpo ao lado do berço e vê a água junto ao
costado (vale para os seis berços); a coluna que ficava no caminho da
escada saiu, e as colunas do costado foram redistribuídas para não ficarem
na frente da escada nem das rampas, nos dois bordos. Provisório: posição
das colunas; como a balsa é trazida ao pé da escada (o executante
simplesmente passa para ela); velocidade da descida.

### Lavagem da amarra no escovém (castelo de proa, válvula verde)
Descrição, fotos e gravação de Gilney (06/12/2026). Ponto de manobra na
válvula verde do convés, junto ao guincho de âncora: E abre ou fecha a
válvula, que manda um jato de água do mar para dentro do escovém. O corte
de câmera "Dentro do escovém" (tecla V, quinto corte) mostra o jato batendo
nos elos, os elos limpos acima do jato e a areia escorrendo pelo tubo de
volta ao mar.

É uma ilustração: a lavagem acontece ao suspender o ferro, e a manobra de
suspender ainda não existe no simulador. Por isso a válvula não entra na
sequência obrigatória de arriar e a amarra aparece subindo só dentro do
corte. Provisório: posição da válvula no convés, forma e diâmetro do tubo,
posição do bico do jato.

### Cabo de reboque de emergência (castelo de proa, bombordo)
Descrição, fotos e gravações de Gilney (06 e 07/12/2026). Usado quando o
navio perde a propulsão em um black out total: para não ficar à deriva, é
rebocado por um AHTS.

Arranjo em linha, de ré para vante: guincho pneumático, cabeço e buzina,
com o guincho afastado do cabeço para o cabo correr quase reto. A manete
fica na posição real: ao lado do tambor, no bloco de comando acoplado ao
eixo do guincho (correção de Gilney, 07/12/2026). O executante fica nessa
ponta do eixo, do lado de dentro, olhando para vante: tem a mão na manete e
vê o cabo acomodado no tambor (flanges vazados), saindo por cima, passando
pelo furo do cabeço e saindo pela buzina. O furo do cabeço é redondo, com
pouca folga em relação à bitola do cabo: é nele que o batente bate. Na
ponta do cabo há um soquete aberto (cone, duas orelhas e pino), como na
foto.

Dois pontos de manobra: a válvula branca do piso e a manete. Um passo fora
de ordem não é executado e a caixa mostra o passo que ficou para trás.

1. Conectar a mangueira de ar da manete na conexão da válvula branca do
   piso (E, na válvula)
2. Abrir a válvula branca (C, na válvula)
3. Pagar o cabo pela manete (segurar E, manete para frente; C recolhe): o
   soquete desce pela buzina até perto da água e o batente de ferro, mais
   grosso que o furo do cabeço, topa no cabeço e prende o cabo a bordo

Depois do batente (ilustração automática, tempo acelerado, corte "AHTS e
cabo de reboque"): o AHTS se aproxima de popa e pega o soquete; conecta-o,
com um elo tipo pera, ao soquete do cabo de reboque dele; afasta-se pagando
o cabo dele e deixa uma catenária de cabo de aço na água; só então começa o
PULL IN, o reboque de fato.

Cortes de câmera (tecla V): cabo fora da buzina, tambor do guincho e AHTS.

Provisório: posição do guincho, do cabeço, da buzina e da válvula no
castelo; de que lado do tambor fica a manete (no simulador, do lado de
dentro); distância entre guincho e cabeço; altura do furo; cabo pago até o
batente (13 m, tirado da altura da buzina sobre a água no modelo);
velocidades; forma e tamanho do AHTS, distâncias e flecha da catenária; o
cabo é desenhado mais grosso no corte de longe. Não modelado: fechamento da
válvula e desconexão da mangueira, tripulação do AHTS, o navio em movimento
no reboque.

### Baleeira nº 2 (Deck C, junto ao guincho)
E inicia a descida pelo convés (MCB); C inicia o abandono em emergência.
São os dois quizzes já existentes. "Sair da manobra" volta ao andar livre.

### Pega com uma mão (todos os equipamentos)
Pedido de Gilney (07/12/2026): a manobra é feita com uma mão, com a palma e
os dedos abraçando a peça. Em cada ação a mão direita vai até a peça, abre
no caminho e fecha ao encostar; o braço sai do ombro; a mão esquerda fica
em repouso. O executante chega perto da peça (até 0,5 m) e se abaixa quando
ela é baixa (válvulas do piso, alavanca da balsa).

- Guincho de âncora: aro do volante (pega, gira um quarto de volta, solta e
  pega de novo), punho da manete, pega amarela do mordente, puxador da
  porta da caixa, botoeira (ponta do indicador), volante da válvula verde.
- Reboque: ponta da mangueira, volante da válvula branca, punho da manete.
- Balsa: argola do pino trava, punho em T da alavanca, anel de trava do
  gato de escape e o cabo vermelho (puxão com uma mão).
- Baleeira: nos passos com ponto de interesse a mão vai até o ponto
  marcado; a bomba hidráulica e o punho do acionamento remoto passam a ser
  seguros com uma mão. A descida pelo convés (cabo de controle remoto)
  continua com as duas mãos no cabo.

Provisório: ponto exato da pega em cada peça e posição do ombro; nos passos
da baleeira com câmera fixa longe da peça, o braço estica na direção dela
sem encostar.

### Realce e foto real dos equipamentos
Pedido de Gilney (07/12/2026).

- Realce: todo equipamento com simulação acende uma casca e um aro
  azul-claros quando o executante chega a cerca de 1,5 m dele, no andar
  livre.
- Foto real: cada equipamento tem um botão "Foto real" preso a ele na tela.
  Clicar no botão (com o mouse solto) ou teclar I (abre a do equipamento
  mais próximo, até 2,5 m) mostra a foto de bordo em uma janela, com
  legenda e fonte. Setas trocam de foto quando há mais de uma; Esc ou I
  fecha.

Fotos usadas (reduzidas e embutidas no HTML; lista em `src/sim/equip.ts`).
Em 07/12/2026 Gilney enviou 16 imagens limpas, sem marcações, extraídas do
tour 3D; elas substituíram as anteriores (inclusive as que tinham setas e
círculos):

- Guincho de âncora: volante, manete, válvula verde e mordente. A caixa
  das botoeiras continua com o quadro da gravação de 06/12.
- Reboque: guincho com a manete acoplada na lateral, válvula de ar, cabeço
  e buzina. O soquete é imagem de referência, marcada como tal.
- Balsas: estação de bombordo (com a escada), quina de bombordo, estação de
  boreste (duas vistas, com a escada), quina de boreste, e o detalhe das
  peças (gato, cabo vermelho, alavanca e pino), que aparece em todos os
  berços.
- Escada quebra-peito: a vista da estação com a lona, em cada bordo, mais
  a imagem de catálogo, marcada como referência.
- Baleeira nº 2, baleeira nº 4 e bote de resgate: uma foto cada. A nº 4 e
  o bote têm só o botão de foto (ainda não têm simulação).

Para bombordo vieram duas fotos de estação, não três.

A janela da foto mostra só o nome do equipamento e a legenda; a fonte de
cada imagem não aparece no simulador (pedido de Gilney, 07/12/2026) e fica
registrada apenas em `src/sim/equip.ts`.

### Sentido dos volantes
Padrão de todo o simulador (Gilney, 07/12/2026): volante girando no sentido
anti-horário abre ou libera; no sentido horário fecha ou atua, visto de
cima. Vale para a válvula verde de água do escovém, a válvula de ar do
guincho de reboque e o volante do freio do guincho de âncora. Os volantes
das duas válvulas ganharam uma marca amarela para o giro aparecer, e as
mensagens e os textos das teclas dizem o sentido.

### Escadas e guarda-corpos amarelos
Revisão pedida por Gilney (07/12/2026).

- Escada das plataformas de embarque das quatro baleeiras: refeita com as
  duas longarinas laterais, degraus com borda clara, corrimão, travessa e
  montantes dos dois lados; a plataforma ganhou travessas, contraventos,
  sapatas, rodapé e guarda-corpo no lado de dentro, no fundo e ao lado da
  chegada da escada (o lado da escotilha da baleeira fica aberto).
- Escada do bote de resgate: as longarinas e o corrimão estavam inclinados
  para o lado contrário ao dos degraus; corrigidos, com travessa e
  montantes.
- Conferidos sem alteração: os lances da torre de escadas e os
  guarda-corpos dos conveses C, B, A, D e E.

Provisório: medidas e número de montantes; o guarda-corpo aberto no lado
da escotilha.

### Giro da câmera nos cortes
Pedido de Gilney (07/12/2026). Em todo corte de câmera (tecla V no guincho
de âncora, no reboque e na escada, e os cortes automáticos das balsas), o
mouse gira a câmera em torno do ponto de vista do corte, para ver o
entorno. O giro volta a zero quando o corte muda, e o rumo do executante
não se altera. A câmera gira no lugar: não se desloca nem aproxima.

### Tripulantes: modelo do Laguna Twin, rondas e passos
Pedido de Gilney (07/12/2026).

- Modelo: os tripulantes passam a ser o operador com EPI do Laguna Twin
  (`app/index.html`, doc 94 do twin): macacão vermelho com refletivos,
  joelheiras, luvas escuras, botas, capacete branco e abafadores. O código
  foi trazido para `src/scene/operario.ts`.
- Feições refeitas: olhos amendoados com pálpebra, íris e cílios;
  sobrancelhas afiladas; nariz em relevo com dorso, ponta, asas e narinas;
  boca com arco do cupido e lábio inferior. Ainda NÃO replicado no Laguna
  Twin: aguarda a aprovação de Gilney.
- Baleeira: os 44 ocupantes são esse modelo, sentado, com os cintos de
  antes.
- Rondas: cinco tripulantes andam sozinhos, ida e volta com parada nas
  pontas: Deck C de bombordo e de boreste, corredor do Deck B de bombordo e
  de boreste, e castelo de proa.
- Passos: som só para o executante (ver a seção de sons).

- Nariz (ajuste de 07/12/2026): passou a ser uma superfície só, do dorso
  à ponta, afinando para cima, com as asas ao lado.
- Harmonização do rosto (07/12/2026): retiradas as linhas de expressão
  ao redor do nariz e sob os olhos e as manchas das bochechas; nariz mais
  curto, com contorno fino das asas e da base; olhos, nariz e boca
  reposicionados (olhos em +12 mm, base do nariz em -34 mm e boca em
  -53 mm em relação ao centro da cabeça).
- Tripulantes mulheres (pedido de 07/12/2026): mesma roupa e EPI completo
  (capacete, abafadores, luvas, botas, macacão); ombros mais estreitos,
  cintura marcada, busto, quadril mais largo, braços e pernas mais finos,
  7 % mais baixas, cabelo comprido em rabo de cavalo com elástico, rosto
  sem barba, sobrancelhas finas, cílios e lábios marcados. Duas das cinco
  rondas e um em cada três assentos da baleeira são mulheres.

Provisório: trajeto, velocidade (1,25 m/s) e paradas das rondas; os
tripulantes não desviam do executante nem interagem com ele; há um rosto de
homem e um de mulher, todos com o mesmo tom de pele; proporção entre
homens e mulheres.

## 3. Sons
Gravados, enviados por Gilney em 07/12/2026 (convertidos para mono e
embutidos no HTML; `src/sons.ts`):

- Passos: toca em repetição enquanto o executante anda.
- Corrida: troca pelos passos enquanto ele anda com Shift apertado.
- Partida de motor elétrico: ao ligar o guincho de âncora na botoeira, toca
  a partida e fica em regime até desligar. Só se ouve perto do painel: o
  volume cai com a distância e some a cerca de 16 m.
- Guincho: toca continuamente enquanto a baleeira rebate, arria ou é içada.

Sintetizados no navegador (ruído filtrado): elos da amarra, amarra
correndo, queda na água, trava, enchimento da balsa e aviso de erro.

Provisório: volumes, trecho de repetição de cada som e curva de distância
do motor. NÃO ENCONTRADO: licença de uso dos quatro arquivos (conferir
antes de distribuir o simulador). Não modelado: manobra do bote de resgate
(o som do guincho já está pronto para ela) e som de motor nos outros
equipamentos.

## 4. Provisório ou não confirmado
- Conteúdo da caixa das botoeiras (há só liga/desliga do guincho de âncora).
- Ordem de quartéis calculada pelo exemplo de profundidade e fator; faixa do volante em que os elos começam a descer;
  tempo acelerado (4 vezes até a água, 20 vezes depois).
- Forma do ferro, posição do escovém no costado e forma e medidas do paiol
  (altura útil de cerca de 5 m no OY-01); posição da braga e da paixão.
- Não modelado: boia de arinque; tampa do escovém;
  informes de direção e tensão; suspender o ferro; embarque na balsa e corte
  da boça; manobra do bote de resgate.

## 5. Dúvidas em aberto
1. Quantos quartéis costuma ser a ordem, e a caixa tem outras botoeiras?
2. No paiol do Laguna Star a braga é gato de escape ou manilha com pino,
   e fica no teto ou na antepara?
3. Cabo de reboque: quantos metros de cabo saem até o batente topar, de
   que lado do tambor fica a manete, e onde ficam guincho, cabeço, buzina
   e válvula no castelo?
4. O que mostram os três shorts? Se puder, descreva ou mande os arquivos.
5. A lavagem do escovém é usada só ao suspender? A válvula verde fica onde
   no convés?
