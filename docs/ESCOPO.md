# Escopo — Simulador de Baleeiras

Documento criado em 30/11/2026. Regra do projeto: nenhum valor ou passo é
suposto. O que não tem fonte confirmada fica marcado como pendência.

## 1. Objetivo

Simulador 3D para treinamento da manobra de descida da baleeira do navio-sonda
Laguna Star. O usuário vê a cena em primeira pessoa, com apenas as mãos do
operador visíveis, e avança respondendo a um quiz: a cada etapa ele escolhe a
ação correta e a executa na cena, até a baleeira chegar à água.

## 2. Stack

- TypeScript
- React + Three.js (React Three Fiber)
- Vite
- Execução no navegador, sem instalação nos computadores de bordo

Motivos: é a mesma stack do Simulador de Lastro, roda em qualquer máquina com
navegador e permite gerar o modelo 3D por código, a partir das dimensões reais.

## 3. Modos de descida

Fonte dos passos do fabricante: `docs/referencias/EXTRACAO-FINAL-DRAWING.md`
(extração do `Final Drawing.pdf`, Umoe Schat-Harding, 541 páginas). As páginas
citadas abaixo são desse PDF. O PDF em si não está nesta pasta.

### Preparação e embarque (comuns aos dois modos)

Preparação (manual da baleeira, p. 111):

1. Acender e rebater a iluminação do costado.
2. Levar SART e VHF portátil ao ponto de reunião.
3. Reunir combustível, água e agasalhos; coletes vestidos.
4. Dentro do barco: fechar o bujão; baterias em operação; desligar o cabo de
   carga; conferir combustível e líquido de arrefecimento; conferir liberação
   dos gatos travada e cinta de segurança no lugar.
5. No convés: boça amarrada bem a vante; nenhum pendente de manutenção ligado;
   área de lançamento livre e aviso ao passadiço; aguardar a ordem; soltar o
   barco das peias.

Embarque (p. 112):

1. Embarcar; cintos; o timoneiro dá partida no motor.
2. O último a embarcar confirma a área livre.
3. Fechar portas e vigias.

Passos do turco (manual do turco, 6.2, p. 313):

1. Condição inicial: barco estivado, peias firmes, cabos de queda folgados.
2. Tirar a folga dos cabos de queda girando o tambor com a manivela.
3. Soltar os gatos de liberação rápida das peias, a ré e a vante.
4. Soltar o freio: o braço rebate por gravidade até travar no braço
   principal; o moitão flutuante se solta e o barco desce.
5. Descida em duas velocidades; pode ser parada a qualquer momento.
6. Perto da água, manter o freio aberto até os gatos serem liberados.
7. Liberar os gatos (p. 115) e afastar-se.

### Modo 1 — Descida pelo convés (procedimento do Mestre de Cabotagem)

O que o fabricante descreve:

- No guincho: levantar a alavanca do freio; o turco rebate em baixa
  velocidade (p. 306; p. 336).
- Do costado: cabo e polias ligados ao moitão da alavanca do freio (p. 306;
  p. 337).
- Parar: afrouxar o cabo ou baixar a alavanca; não largar o punho (p. 313).
- Passo a passo próprio do modo de convés: NÃO ENCONTRADO no arquivo.

Passos do MCB a bordo, lidos do vídeo (áudio com muito ruído; ver
`docs/referencias/TRANSCRICAO-VIDEO-MCB.md`, **a validar pelo MCB**):

1. Verificação inicial: cabo de energia, pendentes de manutenção, travas.
2. Desligar o cabo de energia e colocar a trava de segurança do turco.
3. Bombear o sistema hidráulico do guincho até ficar rígido (5 a 7 bombadas).
4. Entrar pela escotilha lateral e retirar as travas de segurança dos gatos.
5. Conferir a manilha fora do sistema de carga do gato.
6. Retirar as peias de vante e de ré (contrapino).
7. Retirar a trava de segurança do turco.
8. Repassar a lista de verificação.
9. Teste elétrico (pequeno recolhimento) e do fim de curso.
10. Puxar o cabo remoto do convés: rebatimento, depois descida.
11. Observar as voltas do cabo no tambor do guincho.

O vídeo é um teste e termina no recolhimento. No simulador a descida segue
até a água, com as duas velocidades do manual.

### Modo 2 — Abandono em emergência (acionamento remoto pelo timoneiro)

Descrição de Gilney, confirmada pelo manual (p. 112; p. 336-337):

1. Todos embarcam; conferir que todas as peias foram retiradas (p. 112).
2. O timoneiro puxa o cabo de controle remoto para baixo: a alavanca do freio
   sobe e a descida começa. Soltar o cabo freia e para.
3. Puxada leve durante o rebatimento do turco (baixa velocidade).
4. Quando os moitões saem da cabeça do turco, puxar mais forte: alta
   velocidade.
5. Descer até a água em velocidade controlada.
6. Liberar os gatos: esperar a lingueta hidrostática, tirar a cinta, levantar
   a lingueta, puxar o braço todo para baixo, soltar a boça (p. 115).

Pontos do Modo 2 ainda sem fonte:

- Posição do punho do cabo dentro da baleeira: NÃO ENCONTRADO (o arquivo só
  mostra a passagem pelo teto, p. 25).
- O cabo de aço do controle remoto tem Ø3 mm e termina em 8 pesos, um grampo e
  uma alça de cabo Ø8, L = 350 (desenho N73770, p. 25).

## 4. Dimensões e dados do equipamento

Fonte: `Final Drawing.pdf`, via extração. Os valores do Laguna TWIN
(`laguna-twin/app/index.html`, linhas 816 a 829) conferem com ela.

### Baleeira KISS1000

| Item | Valor | Página |
|---|---|---|
| Tipo | Totalmente fechada, auto-adriçável, casco em FRP | p. 5, p. 94 |
| Comprimento total | 10 790 mm | p. 5, p. 6 |
| Boca total | 2 910 mm | p. 5, p. 6 |
| Altura | 2 850 mm (p. 5, p. 19) ou 2 920 mm (p. 6): DIVERGÊNCIA | |
| Distância entre gatos | 10 340 mm | p. 5, p. 6, p. 24 |
| Peso vazio | 4 380 kg | p. 5 |
| Peso equipado | 4 940 kg (p. 5, p. 19) ou 5 175 kg (p. 6): DIVERGÊNCIA | |
| Peso carregado | 12 365 kg (p. 5, p. 19) ou 12 600 kg (p. 6): DIVERGÊNCIA | |
| Capacidade | 90 pessoas | p. 5, p. 6, p. 9 |
| Gatos | 2, tipo KH6.5 on-load, SWL 6,5 t cada, ligados por teleflex | p. 5, p. 143 |
| Timoneiro | Torre de governo a ré, visão de 360°; acelerador, cana do leme, punho de liberação dos gatos, agulha, painel | p. 100, p. 108 |
| Embarque | Escotilha lateral no bordo de embarque (só uma instalada); 2 escotilhas a ré e 1 a vante | p. 6, p. 299 |
| Motor instalado a bordo | NÃO ENCONTRADO (o arquivo traz SABB L3.139LB e SH-327) | p. 145, p. 175-198 |
| Dimensões das escotilhas | NÃO ENCONTRADO | |

### Turco VIP1000

| Item | Valor | Página |
|---|---|---|
| Tipo | Gravidade, braço pivotante; embarque com o barco a bordo | p. 16, p. 299 |
| Carga | 12 600 kg (p. 16, p. 19) ou 12 200 kg (p. 299): DIVERGÊNCIA | |
| Cabos de queda | Ø19 mm; ré 111 m, vante 103 m | p. 19 |
| Cotas do NB5673 | 4 373 (vertical), 10 905 (comprimento), 3 891 e 3 474 (transversais), sem legenda | p. 19 |
| Fundação | Turco a 3 217 do costado | p. 24 |
| Peação | 2 gatos de liberação rápida, corrente, esticador; estivado, o peso fica nas peias | p. 28, p. 304 |
| Estações | 4 no DECK (29700); 1 e 3 a boreste, 2 e 4 a bombordo; 1 e 2 a vante | p. 18 |
| Altura total | NÃO ENCONTRADO (só a cota 4 373, sem legenda) | |
| Alcance fora do costado | NÃO ENCONTRADO | |

### Guincho W80L (W 80 LD)

| Item | Valor | Página |
|---|---|---|
| Tipo | Tambor duplo, arriamento por gravidade, içamento elétrico | p. 17 |
| Velocidade de arriamento | Ajustável até 45 m/min (padrão) | p. 17 |
| Velocidade de içamento | 3,1 m/min | p. 17 |
| Capacidade de arriamento | 42 m (do guincho, não a altura instalada) | p. 17 |
| Dimensões externas | cerca de 2 118 x 780 x 1 212 mm | p. 30 |
| Freio de retenção | Multidisco, aplicado por mola, liberado hidraulicamente | p. 17, p. 329 |
| Freio de arriamento | Hidráulico, duas velocidades. Freio centrífugo: NÃO ENCONTRADO | p. 17, p. 335 |
| Alavanca do freio | Levantar solta o freio; soltar a alavanca freia | p. 330, p. 336 |
| Acumulador | 50 bar de nitrogênio, 25 a 30 acionamentos; bomba manual para recarregar | p. 337, p. 343 |
| Manivela | No motor elétrico; retirar sempre que não estiver em uso | p. 338 |

### Altura de descida

- Altura de arriamento instalada: NÃO ENCONTRADO.
- Referência da cota 29700: NÃO ENCONTRADO.
- Conta, não dado: se 29700 for acima da quilha, com os calados do
  `ship.json` do Laguna TWIN (9,0 m trânsito, 12,0 m operação) o convés fica a
  20,7 m ou 17,7 m da água.

## 5. Situação do simulador (versão 0.1, 30/11/2026)

- `Simulador de Baleeiras.html` abre com dois cliques. Modo 1 com 14 passos e
  Modo 2 com 11 passos, testados do início ao fim.
- Fora do escopo, por decisão de Gilney: unidade de peação SHIPHOOK e
  baleeiras de queda livre (free fall).
- Os três vídeos do YouTube indicados como referência não puderam ser
  assistidos pelo Claude (só título e descrição de dois deles). Nada deles
  entrou no simulador.

## 6. Pendências

| # | Pendência | Quem resolve |
|---|---|---|
| 1 | Validar com o MCB os passos do Modo 1 e as 6 dúvidas da transcrição | Gilney / MCB |
| 2 | Altura real do convés das baleeiras até a água (em uso: 17,7 m, provisório) | Gilney |
| 3 | Posição do punho do cabo remoto dentro da baleeira (em uso: junto ao teto, à frente do timoneiro, provisório) | Gilney (foto ou descrição) |
| 4 | Geometria do turco: alcance fora do costado, altura, forma da torre | Sem fonte; foto lateral ou medida a bordo |
| 5 | Baixa velocidade de arriamento (em uso: 15 m/min, provisório) | Sem valor no manual |
| 6 | Motor instalado a bordo (SABB ou SH-327) | Gilney |
| 7 | Incluir o recolhimento (manivela, fim de curso, travas) como terceiro modo? | Gilney decide |
| 8 | Colocar o `Final Drawing.pdf` em `docs/referencias/` quando estiver disponível | Gilney |
