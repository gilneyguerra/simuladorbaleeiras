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

Ordem revista com Gilney em 07/12/2026 (botoeira primeiro, por ser mais
seguro: o motor fica disponível antes de se tirar qualquer travamento):

1. Ligar o guincho na caixa das botoeiras, com o freio atuado (E abre a
   porta, C liga)
2. Verificar a área livre (E junto ao escovém, por boreste): ninguém na
   linha da amarra nem junto ao escovém, e mar livre sob a proa
3. Retirar o cabo stopper da amarra (E)
4. Retirar o contrapino e o pino trava do mordente (E duas vezes)
5. Liberar o mordente (E: manopla amarela para baixo)
6. Abrir a válvula verde da água do escovém (E)
7. Liberar o freio no volante (segurar C) até os elos começarem a descer
   devagar, e manter o volante nessa posição (soltar a tecla)
8. Arriar pela manete (segurar E) até 3 quartéis na água, com a marca do
   4º quartel (4 elos amarelos) no mordente
9. Atuar o freio (segurar E no volante), com o guincho ainda ligado
10. Travar o mordente (C: manopla para cima)
11. Recolocar o pino trava e o contrapino (C duas vezes)
12. Passar de novo o cabo stopper na amarra (C)
13. Fechar a válvula verde (E)
14. Desligar o guincho na caixa (C)

Um passo fora de ordem não é executado e a caixa de diálogo diz qual ficou
para trás. Liberar o freio demais no passo 7 conta erro.

#### Quartéis, marcas e ponto de parada (08/12/2026)
Pedido de Gilney: a manobra passou de 5 para 3 quartéis na água; o quartel
n é marcado por n elos amarelos (1 elo no 1º, 2 no 2º, 3 no 3º, 4 no 4º);
a amarra para com a marca do quartel seguinte no mordente, ou seja, 3
quartéis na água e a marca do 4º presa no mordente.

- Amarra paga no ponto de parada: 4 × 27,5 m menos a amarra entre o
  mordente e o anete do ferro em cima = 105,25 m. Parar com mais de 2 m
  antes da marca não é aceito (o passo volta para a manete); parar mais de
  2 m depois conta erro.
- Perto da marca (9 m antes) o tempo acelerado cai de 20x para 3x, para
  dar tempo de soltar a manete e atuar o freio. A etiqueta "Marca do 4º
  quartel" mostra a distância até o mordente.
- Corte "Fundo do mar": o navio aparece através da superfície, com as
  obras vivas em vermelho, e a amarra é contínua do escovém até o ferro.
  Etiquetas apontam a marca de cada quartel; nesse corte os elos amarelos
  são desenhados 1,6 vez maiores, para poderem ser contados de longe.
- Depois de unhar, a amarra estica e em seguida o navio fica portando por
  ela, com parte da amarra no fundo: assim as três marcas ficam dentro da
  água.
- Ferro redesenhado como ferro sem cepo: anete e manilha, haste afilada,
  cruz com pino de articulação e duas patas. Fundo com areia ondulada,
  pedras e o sulco do arrasto.

PROVISÓRIO: profundidade de 15 m e fator 3 (escolhidos só para o filame
dar 3 quartéis: (15 + 12,4) × 3 = 82 m); os 4,75 m de amarra entre o
mordente e o anete; a tolerância de 2 m; a forma do ferro (não há desenho
dele nas fontes); o repouso da amarra a 85 % da distância esticada.

#### Cabo stopper
Nome dado por Gilney em 07/12/2026 (não é "peia de viagem"). Pela foto do
mordente enviada por ele: cabo de aço com grampos, preso por manilha amarela
a um olhal na parte de vante da base do mordente, passado por um elo da
amarra entre o mordente e o escovém. Foto real no botão "Foto real" (tecla
I) junto ao cabo. PROVISÓRIO, por não constar em nenhuma fonte: a forma
exata do laço, como ele é aberto (aqui, pela manilha), onde fica guardado
depois de retirado (aqui, aduchado no convés) e em que ponto exato da
sequência ele sai e volta.

#### Área livre
Pedida por Gilney em 07/12/2026, logo depois de ligar a botoeira.
PROVISÓRIO: o ponto de onde se confere (aqui, junto ao escovém) e a quem se
informa (aqui, o passadiço).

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

Quatro pontos de manobra: a válvula branca do piso, a manete, a aducha do
cabo mensageiro e a plataforma do lança-retinida. Um passo fora de ordem
não é executado e a caixa mostra o passo que ficou para trás.

1. Conectar a mangueira de ar da manete na conexão da válvula branca do
   piso (E, na válvula)
2. Abrir a válvula branca (C, na válvula)
3. Amarrar a retinida de 3,2 mm do lança-retinida no chicote do cabo
   mensageiro de seda de 2 pol, que está preso ao soquete (E, na aducha)
4. Pagar o cabo pela manete (segurar E; C recolhe) até o soquete ficar a
   1,5 m da linha d'água; o batente topa no cabeço
5. Pegar o lança-retinida e subir na plataforma junto à borda (E)
6. Abrir a válvula preta (C, anti-horário), contar até 4 e fechar (E,
   horário): a antecâmara fica pressurizada
7. Apontar com o mouse para o convés do AHTS, segurar B (botão preto,
   polegar esquerdo) e teclar G (gatilho, quatro dedos da mão direita, com
   a palma apoiada em cima do tubo vermelho)

#### Lança-retinida (08/12/2026)
Fontes: catálogo Restech "PLT Pneumatic Line Throwers" (PLT 150: tubo
125/150, projétil PL T 150 de ponta de borracha, retinida de 3,2 mm em
caixa de 150 m, ruptura 200 kg, alcance típico 140 m com linha seca e
limpa; ampola de 200 ou 300 bar para 4 a 6 disparos; recuo forte) e
descrição e imagens de Gilney: válvula preta, botão preto do polegar
esquerdo, gatilho dos quatro dedos da mão direita.

- A antecâmara enche enquanto a válvula preta está aberta (cerca de 96 %
  em 4 s). Fechar cedo dá menos pressão e o projétil cai curto.
- O gatilho só dispara com a válvula preta fechada, o botão preto apertado
  e o AHTS em posição.
- O voo do projétil é calculado: gravidade, arrasto do ar e velocidade de
  saída proporcional à raiz da pressão. A mira é a direção do olhar; a
  etiqueta "Elevação" mostra o ângulo. Há recuo no disparo.
- Acerto: o projétil cai no convés de carga do barco; os marinheiros puxam
  a retinida e, com ela, o mensageiro, enquanto o barco se aproxima da
  buzina; puxam o soquete para o convés, conectam com o elo tipo pera,
  afastam-se pagando o cabo deles e iniciam o PULL IN (corte "AHTS e cabo
  de reboque", automático).
- Erro: o projétil cai no mar, conta erro e a caixa diz se foi curto,
  longo ou ao lado; a retinida é recolhida, o projétil recarregado e a
  antecâmara precisa ser pressurizada de novo. A ampola dá 6 disparos.
- Afastar-se da plataforma devolve o aparelho ao suporte.
- Referência única do aparelho (Gilney, 08/12/2026): a imagem com a
  unidade de lançamento, o tubo, os dois projéteis e o estojo. É ela que
  aparece em "Foto real" na plataforma e foi por ela que o modelo 3D foi
  refeito (ampola com gargalo, colar roscado do tubo, projétil em dois
  diâmetros com ponta de borracha, cinta prateada, gatilho e ponta preta
  do punho). As imagens anteriores saíram.

PROVISÓRIO, por não constar nas fontes: posição da plataforma, da aducha
do mensageiro e da caixa da linha no convés; distância do barco no disparo
(45 m da buzina); comprimento do mensageiro; velocidade de saída (46 m/s
com a antecâmara cheia) e arrasto, ajustados para cerca de 140 m de
alcance; tempo de enchimento; o que se faz quando o disparo erra; o barco
se aproximar da buzina enquanto recolhe o mensageiro; cabo pago de 12,3 m
(tirado da altura da buzina no modelo para o soquete ficar a 1,5 m da
água). Retinida e mensageiro são desenhados mais grossos do que são.

#### Navio e barco nos cortes externos (08/12/2026)
A pedido de Gilney, com o modelo 3D do Laguna Twin como referência (lido,
não alterado):
- Barco: o "Zodiac Star" do Twin (80 x 16 m), com casco amarelo, obras
  vivas vermelhas, convés de madeira, cargo rail, casario e passadiço a
  vante, mastro e propulsores azimutais. Acréscimos para o reboque: rolo
  de popa no lugar do painel de popa e guincho de reboque a ré do casario.
  O Twin o descreve como PSV; aqui ele faz o papel do AHTS.
- Navio: casco prolongado até a popa, obras vivas vermelhas em todo o
  comprimento, módulo de lama, subestrutura, drill floor e torre, convés
  de risers, casario de máquinas de ré com chaminés, passadiço e helideck.
  Só volumes, com as medidas dos blocos do Twin (x daqui = x do Twin -
  190; altura daqui = altura do Twin - 26,8). Guindastes em posição
  aproximada. Não foram trazidos os detalhes do Twin.

Cortes de câmera (tecla V): cabo fora da buzina, tambor do guincho e AHTS.

Provisório (já existente): posição do guincho, do cabeço, da buzina e da
válvula no castelo; de que lado do tambor fica a manete; distância entre
guincho e cabeço; altura do furo; velocidades; flecha da catenária. Não
modelado: fechamento da válvula e desconexão da mangueira, o navio em
movimento no reboque.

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

- Guincho de âncora: volante, manete, válvula verde, mordente e caixa das
  botoeiras.
- Reboque: guincho com a manete acoplada na lateral, válvula de ar, cabeço
  e buzina. O soquete é imagem de referência, marcada como tal.
- Balsas: estação de bombordo (com a escada), quina de bombordo, estação de
  boreste (duas vistas, com a escada), quina de boreste, e o detalhe das
  peças (gato, cabo vermelho, alavanca e pino), que aparece em todos os
  berços. Em todos os berços entra também a foto de bordo da rampa, com
  a seta azul de Gilney mostrando a rampa descendo para a horizontal
  (pedido de 07/12/2026; é a única foto com marcação).
- Escada quebra-peito: a vista da estação com a lona, em cada bordo, mais
  a imagem de catálogo, marcada como referência.
- Baleeiras nº 1, 2, 3 e 4 e bote de resgate: uma foto cada. Só a nº 2 tem
  simulação; as outras e o bote têm apenas o botão de foto.

Para bombordo vieram duas fotos de estação, não três.

A janela da foto mostra só o nome do equipamento e a legenda; a fonte de
cada imagem não aparece no simulador (pedido de Gilney, 07/12/2026) e fica
registrada apenas em `src/sim/equip.ts`.

### Mordente da amarra e pino trava
Descrição e fotos de Gilney (07/12/2026); substitui o mordente anterior.

- Forma (corrigida por Gilney em 07/12/2026): o conjunto gira em torno de
  um eixo longitudinal, ao lado da amarra. Uma chapa maciça de ferro,
  atravessada aos elos, desce entre um elo e o seguinte. Do lado direito
  de quem olha para vante ficam o contrapeso e a manopla amarela; do lado
  esquerdo, a ponta livre do braço e o pino trava.
- Sentido: puxar a manopla para baixo (E) levanta a chapa e libera a
  amarra; empurrar a manopla para cima (C) baixa a chapa e trava o elo.
- Pino trava: pino de aço comprido, ao longo do navio, por cima da ponta
  livre do braço, que a impede de subir; um contrapino com corrente segura
  o pino. Ponto de manobra próprio, do lado esquerdo, com duas ações da
  mão, uma tecla de cada vez: E retira o contrapino (fica pendurado na
  corrente) e E de novo puxa o pino para fora; para recolocar, C põe o
  pino e C de novo põe o contrapino. Fora de ordem, a mão não vai até o
  pino e o aviso do passo que ficou para trás aparece também na caixa do
  ponto de manobra, embaixo da tela.
- Sequência do guincho de âncora, agora com nove passos: ligar; retirar o
  pino trava; liberar o mordente; liberar o freio; arriar; atuar o freio;
  travar o mordente; recolocar o pino trava; desligar. Tentar liberar o
  mordente com o pino no lugar, ou desligar sem recolocar o pino, não é
  executado e mostra o passo que ficou para trás.

Provisório: medidas e ângulos do mordente; "esquerdo" e "direito" foram
tomados de quem olha para vante (pino a bombordo, manopla a boreste); o
sentido em que o pino sai (aqui, para ré); a posição do contrapino.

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

### Menus da tela (08/12/2026)
Pedido de Gilney: mais cena livre. O padrão passou a ser:

- Faixa fina no topo: manobra, "passo n de N", o último passo feito e a
  barra de progresso. À direita: locais visitados, Dados, ajuda (?),
  Painel e Tela limpa.
- Etiquetas de estado embaixo, à esquerda: local e o estado dos
  equipamentos da manobra em curso (verde = travado ou seguro, âmbar =
  liberado ou em uso, vermelho = erros). Amarra, quartéis e fase do ferro
  só aparecem depois que a amarra começa a descer.
- Caixa de ação embaixo, no centro: equipamento ao alcance, teclas e o
  aviso do passo. Aviso de passo certo some em 8 s; o de passo errado fica
  até o próximo, porque é ele que bloqueia a manobra.
- Painel completo (lista de passos e estado em texto): recolhido por
  padrão; abre pela aba na borda direita, pelo botão Painel ou pela tecla
  Tab. Nas perguntas (baleeira), nas escolhas da balsa e no ponto de
  manobra da baleeira o painel aparece sempre, porque é nele que se
  responde.
- Tela limpa (tecla H): esconde tudo, menos a faixa do passo, a caixa de
  ação e os cortes de câmera.
- Ajuda (botão ? ou F1): teclas e o texto de orientação da manobra, que
  saiu do rodapé do painel. Os dados do cálculo do fundeio (profundidade,
  borda livre, fator, filame) foram para a janela Dados.
- Recomeçar (botão na faixa do topo, ao lado do passo, ou tecla N): todos
  os equipamentos da manobra em curso voltam para a condição de antes de
  começar, e os erros zeram. Ferro: guincho, freio, área livre, cabo
  stopper, pino, mordente, válvula e amarra. Reboque: mangueira, válvula e
  cabo. Balsas: as duas balsas do berço em que se está. Escada: a escada
  do bordo em que se está. Baleeira (modos 1 e 2): volta ao passo 1.
- Atualizar o navegador (F5) não leva mais o executante de volta à estação
  das baleeiras: o local e a direção do olhar são guardados no navegador a
  cada meio segundo, no andar livre, e retomados ao abrir. A tecla R volta
  ao ponto inicial e apaga o local guardado. O estado das manobras
  (equipamentos e passos) não é guardado: depois de atualizar, elas
  começam do passo 1. Abrir com ?modo= na barra de endereço ignora o local
  guardado.
- Visão do executante (tecla T ou botão na faixa do topo; a escolha fica
  guardada no navegador): primeira pessoa, só com as mãos, ou terceira
  pessoa, com a câmera atrás e acima do executante. Na terceira pessoa
  aparece o mesmo boneco dos tripulantes: anda e corre (Shift) conforme o
  deslocamento, agacha o quanto a câmera desce na primeira pessoa, leva a
  mão à peça que está sendo pega e segura o lança-retinida. A troca é
  gradual (cerca de um terço de segundo) e a câmera encurta a distância
  para não entrar em anteparas. Vale no andar livre; dentro da baleeira,
  nos cortes de câmera, na escada e nas perguntas dos modos 1 e 2 a visão
  é a de sempre. PROVISÓRIO: distância (4,2 m) e altura da câmera; na
  terceira pessoa o centro da tela fica uns 11 graus abaixo da linha do
  olhar, para o boneco aparecer inteiro.
- Tela cheia: entra sozinha no primeiro clique na página (o navegador não
  deixa entrar antes de um clique) e pelo botão "Tela cheia"; F11 faz o
  mesmo. Desligar pelo botão fica guardado. Esc sai da tela cheia.
- Janela própria: o arquivo "Abrir Simulador.bat", na mesma pasta, abre o
  simulador em janela de aplicativo do Chrome (ou do Edge), sem abas,
  barra de endereço nem favoritos, já em tela cheia. Abrir o .html com
  dois cliques continua abrindo como aba: uma página não consegue mudar
  isso sozinha.
- A lista de locais visitados e o contador "Locais n de 12" saíram (pedido
  de Gilney, 08/12/2026): a localização atual aparece só na etiqueta do
  canto inferior esquerdo. Andando pelo navio, fora de uma manobra, não há
  painel lateral para abrir.
- A barra do WASD some depois de uns 6 s andando; volta ao abrir a ajuda e
  sempre que o caminho estiver bloqueado.

### Conveses de cima: Deck E, Pipe Deck, NAV DECK, sala de briefing e helideck (08/12/2026)
Fonte: descrição de Gilney e 14 imagens do tour do Laguna Star.

Caminhos (todos andáveis, com guarda-corpos):
- Deck D para o Deck E e Deck E para o NAV DECK: escadas dos dois bordos
  (a torre de escadas que já existia; o nível de cima, antes chamado
  "convés do passadiço", passou a se chamar NAV DECK).
- Deck E para o Pipe Deck: duas passarelas, uma por bombordo e uma por
  boreste, na continuação da rota de fuga lateral, com degraus de descida
  no fim. O bloco a ré do casario passou a ser o Pipe Deck, com
  estaleiros de tubos e contêineres.
- NAV DECK: teto do casario com as varandas dos dois bordos, o passadiço
  (casa com a faixa de janelas), a casa de máquinas do elevador com
  escada de marinheiro, armário verde de H2S, hidrantes, linhas laranja
  do piso e o guindaste de ré.
- NAV DECK para o convés da sala de briefing: duas escadas a ré, uma por
  bordo.
- Convés da sala de briefing: a sala de embarque e desembarque (com a
  placa), mastro e radomes. A sala não é aberta por dentro.
- Convés da sala de briefing para o helideck: duas escadas a vante, uma
  por bordo.
- Helideck: octógono verde com o círculo e o H, rede de proteção e
  treliça de apoio.

Canhões de combate a incêndio do helideck: três, na proa, a boreste e a
bombordo do helideck. Operados pela caixa de botoeiras ("FOAM MONITORS
STARTER BOX"), ao pé das escadas do helideck: teclas 1, 2 e 3 escolhem o
canhão (proa, boreste, bombordo); E é o botão ABRE (abre o canhão e começa
o combate com água); C é o botão FECHA (interrompe o bombeio). As
etiquetas embaixo mostram o estado dos três.

"Foto real" nesses pontos: passarela e face de ré do casario, casa de
máquinas do elevador e armário de H2S, passadiço, sala de briefing,
helideck e caixa de botoeiras (com a cabine de hidrante de espuma). As
imagens são as do tour, recortadas para tirar os comandos do visualizador.

PROVISÓRIO, por ter sido tirado das imagens a olho, sem cota: todas as
medidas e posições desses conveses; a altura entre eles (3,3 m; 2,8 m até
o helideck); o Pipe Deck 1 m abaixo do Deck E; o tamanho do helideck (23 m
entre faces); em que convés ficam a casa de máquinas do elevador e o
armário de H2S (postos no NAV DECK); onde ficam as caixas de botoeiras
(uma por bordo, ao pé das escadas do helideck); a ordem das fileiras da
caixa (a etiqueta de cima está ilegível na foto: tomada como PROA);
alcance e forma do jato. Não modelado: interiores (passadiço, sala de
briefing), os lances de escada da face de ré acima do NAV DECK que
aparecem nas imagens, a ponte rolante amarela, o som do jato.

## 3. Sons
Som do disparo do lança-retinida (arquivo enviado por Gilney em
08/12/2026, embutido no HTML): toca no instante em que o gatilho solta o
projétil.

Som da água (arquivo enviado por Gilney em 08/12/2026, embutido no HTML):
toca quando o ferro entra na água, quando a balsa cai na água, quando a
baleeira toca a água e, mais baixo, quando o projétil da retinida erra e
cai no mar. O bote de resgate ainda não tem manobra de arriar, então nele
o som não toca.

Verificação do mar nas balsas (correção de 08/12/2026): o executante fica
a bordo, por dentro do guarda-corpo, e olha a água por cima do corrimão;
antes a câmera ficava 0,22 m para fora do costado.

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
0. Conveses de cima: as caixas de botoeiras dos canhões ficam onde? A fileira de cima da caixa é a do canhão de proa? A casa de máquinas do elevador e o armário de H2S ficam no NAV DECK ou no convés da sala de briefing? O Pipe Deck fica abaixo do Deck E, como nas imagens parece?
0. Lança-retinida: a que distância o AHTS fica no disparo? Qual o comprimento do mensageiro de 2 pol? Onde ficam a plataforma, o mensageiro e a caixa da linha? O que se faz quando o disparo erra? O AHTS se aproxima enquanto recolhe o mensageiro?
0. Fundeio: a profundidade de 15 m e o fator 3 servem para a manobra de 3 quartéis? A marca do 4º quartel deve ficar exatamente no mordente ou entre o mordente e o guincho? O ferro do navio é de que tipo?
0. Cabo stopper: é aberto pela manilha ou pelos grampos? Onde fica depois de retirado? Sai antes do pino trava, como está aqui? A área livre é conferida de onde, e informada a quem?
1. Quantos quartéis costuma ser a ordem, e a caixa tem outras botoeiras?
2. No paiol do Laguna Star a braga é gato de escape ou manilha com pino,
   e fica no teto ou na antepara?
3. Cabo de reboque: quantos metros de cabo saem até o batente topar, de
   que lado do tambor fica a manete, e onde ficam guincho, cabeço, buzina
   e válvula no castelo?
4. O que mostram os três shorts? Se puder, descreva ou mande os arquivos.
5. A lavagem do escovém é usada só ao suspender? A válvula verde fica onde
   no convés?
