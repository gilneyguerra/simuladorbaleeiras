# Simulador de Baleeiras

Simulador 3D em primeira pessoa (aparecem apenas as mãos do operador) em que o
usuário executa, por meio de um quiz, os passos de preparação e descida da
baleeira nº 2 do navio-sonda Laguna Star até a água.

## Como abrir

Dê dois cliques em `Simulador de Baleeiras.html`. Ele abre no navegador, sem
instalar nada e sem internet.

O simulador abre direto no andar livre, sem menu. As manobras ficam nos
pontos de manobra (ver `docs/MANOBRAS.md`).

## Modos

| Modo | Conteúdo | Passos |
|---|---|---|
| 1. Descida pelo convés | Procedimento do Mestre de Cabotagem, na ordem do vídeo gravado a bordo | 14 |
| 2. Abandono em emergência | Todos embarcam; o timoneiro puxa o cabo de acionamento remoto | 11 |
| Rotas de fuga | Andar livre, sem quiz: baleeiras dos dois bordos (Deck C), torres de escadas na face de ré do casario, passarelas entre os bordos, balsas (Deck B), bote de resgate (Deck A) e corredor do Deck B até a proa | — |
| Castelo de proa | Andar livre e operar com as mãos o guincho de âncora: volante do freio, manete, caixa das botoeiras e mordente (teclas E e C) | — |

Cada passo mostra a fonte (minuto do vídeo ou página do Final Drawing). Nos
passos de descida o usuário segura o cabo: puxada leve no rebatimento, puxada
forte depois; soltar o cabo aplica o freio.

Controles:

| Ação | Como |
|---|---|
| Andar | W vante, S ré, A esquerda, D direita (ou as setas); Shift corre |
| Olhar | Clique na cena: o mouse fica preso e o olhar segue o movimento dele. Esc ou Q solta o mouse. Sem prender, arraste |
| Responder | Clique na alternativa, ou teclas 1 a 4; Enter continua |
| Descer a baleeira | Segure Espaço (puxada leve) ou F (puxada forte); com o mouse preso, botão esquerdo e direito |
| Voltar ao ponto do passo | R |

Dá para subir a escada da plataforma de embarque. Olhando para baixo aparecem
o macacão e as botas do executante. Dentro da baleeira o operador fica
sentado, sem andar.

Para abrir direto em um passo: acrescente `?modo=1&passo=5` ao endereço.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `Simulador de Baleeiras.html` | Simulador pronto para uso (gerado por `npm run build`) |
| `src/sim/dims.ts` | Dimensões e dados, com fonte; o que não tem fonte está marcado PROVISORIO |
| `src/sim/steps.ts` | Passos, perguntas, respostas e fontes dos dois modos |
| `src/sim/state.ts` | Estado da cena e física da descida |
| `src/sim/nav.ts` | Pisos, escadas e obstáculos por onde o executante anda (Decks C, B e A, os dois bordos e o castelo de proa) |
| `src/sim/anchor.ts` | Guincho de âncora: freio, mordente, manete, botoeira e amarra |
| `modelos/` | Modelos 3D em GLB para abrir no Blender ou em outro programa: baleeira, turco VIP1000, guincho W80, moitão, polias do convés, bote de resgate, turco SA 3,5, guincho W50RS e a estação montada (ver `docs/MODELOS-3D.md`) |
| `src/modelos/` | Os mesmos GLB, embutidos no simulador pelo build |
| `tools/cad/` | Modelos CAD (build123d, skill text-to-cad) que geram os GLB |
| `tools/modelos/visor/` | Visor dos GLB no navegador (`npm run visor`) |
| `tools/avatar/` | Visor dos bonecos (`npm run bonecos`) |
| `src/scene/` | Cena 3D: baleeira, turco, guincho, convés, rota de fuga (`Route.tsx`), castelo de proa (`Bow.tsx`), mãos, corpo, câmera |
| `docs/ESCOPO.md` | Escopo, dados e pendências |
| `docs/ROTA-DE-FUGA.md` | Rota de fuga de bombordo: o que as gravações mostram e o que é provisório |
| `docs/BORESTE-E-PROA.md` | Boreste, passarelas, corredor até a proa e guincho de âncora |
| `docs/referencias/` | Extração do Final Drawing, transcrição do vídeo, levantamento no Laguna TWIN |

## Para alterar o simulador

Requer Node.js 18 ou mais novo.

```
npm install
npm run dev      # abre em http://localhost:5173 e recarrega a cada alteração
npm run build    # gera dist/index.html, arquivo único
```

Se alterar os modelos em `tools/cad/`, regere e exporte os GLB como está em `docs/MODELOS-3D.md`, antes do build.

Depois do build, copie `dist/index.html` por cima de
`Simulador de Baleeiras.html`.

Stack: TypeScript + React + Three.js (React Three Fiber) + Vite.

## Limites

Ferramenta de treinamento. Não substitui o procedimento de bordo nem o manual
do fabricante. Os itens PROVISÓRIO (ver o botão "Dados" no simulador e
`docs/ESCOPO.md`) precisam ser confirmados.
