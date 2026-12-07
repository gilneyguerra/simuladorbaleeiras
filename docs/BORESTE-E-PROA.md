# Boreste, passarelas, caminho à proa e guincho de âncora

Criado em 06/12/2026.

Fontes:
- Quatro gravações de tela do tour 3D do Laguna Star enviadas por Gilney
  (Deck A de bombordo a boreste; Deck B da balsa até a proa; guincho de âncora).
- Descrição de Gilney do funcionamento do freio, do mordente, da manete e da
  caixa das botoeiras.
- `docs/referencias/ancora/`: Anchor Handling & Mooring Arrangement (OY-01),
  Anchor Chain Cable, Anchor Chain Cable Stopper e Bow Anchor.

**Atenção:** os desenhos OY-01, da amarra e do mordente são do casco 1907
(Amaralina Star, IMO 9527178); o da âncora é do casco HN1908 (IMO 9534884).
Foram usados como navio irmão. Confirmar se valem para o Laguna Star.

## 1. O que foi construído

| Item | Como ficou | Origem |
|---|---|---|
| Baleeiras nº 1 e nº 3 | A boreste, estivadas, na mesma posição longitudinal das nº 2 e nº 4 | Mensagem de Gilney |
| Escadas de boreste | Torre espelhada da de bombordo: lances C→B e B→A na face de ré, topo na quina de boreste | Mensagem de Gilney; gravação do Deck A mostra o lance de boreste |
| Passarelas | Nos Decks C, B e A, ao longo da face de ré do casario, ligando os dois bordos | Mensagem de Gilney; a gravação mostra a do Deck A |
| Recesso de boreste (Deck A) | Porta da enfermaria, porta dupla verde e duas mesas | Gravação do Deck A |
| Corredor do Deck B | Entra ao lado da gaiola, onde antes havia o "vão preto"; trecho estreito com venezianas e porta estanque do lado de fora, depois trecho largo com balsas no costado | Gravação do Deck B |
| Porta estanque de vante | Aberta, na antepara de vante do casario, dá no castelo de proa | Gravação do Deck B |
| Castelo de proa | No nível do Deck B, afilando até o bico; borda-falsa; cabeços junto à porta | Gravações; OY-01 p. 7 e 8 |
| Guincho de âncora | Barbotin, tambor de freio com proteção laranja, caixa de engrenagens e motor; 1,56 m a boreste da linha de centro | Gravações; OY-01 p. 7 |
| Amarra | Elos que saem do escovem, passam pelo mordente e pelo barbotin e descem ao paiol; andam ao pagar e recolher | Gravações; OY-01 p. 8 |
| Boca (cabo da baleeira nº 2) | Passou a ser amarrada na borda-falsa do castelo | Ajuste do modelo |

## 2. Operação do guincho de âncora no simulador

Modo "Castelo de proa". Perto de cada elemento aparece o nome e as teclas.

| Elemento | Teclas | Efeito |
|---|---|---|
| Volante do freio | segurar E: sentido horário · segurar C: anti-horário | Horário atua o freio (lonas apertam o tambor); anti-horário abre |
| Manete | segurar E: pagar · segurar C: recolher · soltar: neutro | Move a amarra a 9 m/min |
| Caixa das botoeiras | E: abre e fecha a porta · C: liga e desliga o guincho | Sem ligar, a manete não atua |
| Mordente | E: levanta ou baixa a alavanca amarela | Levantada libera a amarra; baixada trava o elo |

Regras aplicadas:
- A amarra só anda com o guincho ligado, o mordente levantado e o freio aberto.
- Fechar o freio para a amarra.
- O mordente só baixa com a amarra parada e o freio já atuado.
- Início: freio atuado, mordente baixado, guincho desligado, amarra recolhida.

Dados: guincho de cerca de 59,7 t a 9 m/min, eletro-hidráulico; âncora de
15 000 kg; amarra de 111 mm, 385 m (14 quartéis de 27,5 m). OY-01 p. 2.

## 3. Provisório ou não confirmado

- Todas as medidas. Boca de cerca de 42 m e castelo de cerca de 19 m foram
  tiradas da escala das plantas do OY-01; o resto é estimado pelas imagens.
- Posição da antepara de vante do casario (logo a vante da baleeira nº 2).
- Altura do castelo: tratada como a do Deck B (3,3 m abaixo do Deck C). O
  OY-01 p. 8 dá o castelo cerca de 3,56 m acima do Deck A.
- Boreste: Deck C e Deck B não aparecem nas gravações; foram espelhados de
  bombordo. A quina de boreste do Deck B ficou vazia (sem balsa) e o corredor
  de boreste do Deck B ficou sem balsas.
- Balsas do trecho largo do corredor de bombordo: vistos dois berços;
  posição estimada e quantidade de balsas por berço não confirmada.
- Caixa das botoeiras: o interior não aparece nas gravações. Foi posta uma
  botoeira liga/desliga do guincho de âncora; faltam os guinchos auxiliares.
- Volante: três voltas do aberto ao atuado e 3,5 s de curso são arbitrários.
- Posição da manete, da caixa e do volante em relação ao guincho.

Não modelado: embreagem do barbotin; descida da amarra só pelo freio (por
gravidade); estrutura tubular e convés acima do castelo; guinchos de
amarração em detalhe; buzinas e demais acessórios; rampa do Deck A para o
convés a ré (aparece na primeira gravação).

## 4. Dúvidas em aberto

1. Os desenhos do casco 1907 valem para o Laguna Star?
2. Há balsas a boreste (quina e corredor do Deck B)?
3. O que há dentro da caixa de porta branca: quais botoeiras e para quais
   guinchos?
4. Na faina real, a amarra desce pela manete (motor) ou pelo freio, com o
   barbotin desengrenado? Há embreagem a operar?
5. Quer um quiz com a sequência de fundear e de suspender? Preciso do
   procedimento de bordo para não inventar a ordem.

## 5. Escadas dos demais conveses (06/12/2026)

A pedido de Gilney, a torre de escadas dos dois bordos foi estendida, com
lances idênticos aos já existentes: Deck A → Upper Deck (desce), Deck C →
Deck D, Deck D → Deck E e Deck E → convés do passadiço. Em cada convés há o
passadiço com a faixa verde e a passarela entre os bordos.

Provisório: altura de 3,3 m entre todos os conveses; o que existe em cada
convés além das escadas (nada foi modelado no Deck D, no Deck E e no convés
do passadiço); o Upper Deck é um plano sem detalhes a ré do casario.

## 6. Rota de fuga lateral dos Decks D e E (06/12/2026)

Descrita por Gilney: no patamar do topo das escadas, o piso se estende para
fora e segue lateralmente, com guarda-corpo amarelo, nos dois bordos, nos
Decks B (já existente, até a proa), C, D e E. No simulador: passarela de
1,9 m de largura ao longo do casario, da quina de ré até a antepara de
vante, nos Decks D e E; no Deck C, faixa verde junto à antepara.

Provisório: até onde a rota vai para vante (aqui, até a antepara de vante
do casario, sem saída) e o que há no fim dela.
