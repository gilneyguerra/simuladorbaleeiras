# Simulador de Baleeiras

Simulador 3D em primeira pessoa (aparecem apenas as mãos do operador) em que o
usuário executa, por meio de um quiz, os passos de preparação e descida da
baleeira nº 2 do navio-sonda Laguna Star até a água.

## Como abrir

Dê dois cliques em `Simulador de Baleeiras.html`. Ele abre no navegador, sem
instalar nada e sem internet.

## Modos

| Modo | Conteúdo | Passos |
|---|---|---|
| 1. Descida pelo convés | Procedimento do Mestre de Cabotagem, na ordem do vídeo gravado a bordo | 14 |
| 2. Abandono em emergência | Todos embarcam; o timoneiro puxa o cabo de acionamento remoto | 11 |

Cada passo mostra a fonte (minuto do vídeo ou página do Final Drawing). Nos
passos de descida o usuário segura o cabo: puxada leve no rebatimento, puxada
forte depois; soltar o cabo aplica o freio.

Controles: W anda para vante, S para ré, A para a esquerda e D para a direita
(as setas fazem o mesmo; Shift corre). Arraste o mouse para olhar em volta e
use R para voltar ao ponto de vista do passo. Dá para subir a escada da
plataforma de embarque. Dentro da baleeira o operador fica sentado, sem andar.
Na descida, Espaço é a puxada leve e F é a puxada forte.

Para abrir direto em um passo: acrescente `?modo=1&passo=5` ao endereço.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `Simulador de Baleeiras.html` | Simulador pronto para uso (gerado por `npm run build`) |
| `src/sim/dims.ts` | Dimensões e dados, com fonte; o que não tem fonte está marcado PROVISORIO |
| `src/sim/steps.ts` | Passos, perguntas, respostas e fontes dos dois modos |
| `src/sim/state.ts` | Estado da cena e física da descida |
| `src/scene/` | Modelo 3D: baleeira, turco, guincho, convés, mãos, câmera |
| `docs/ESCOPO.md` | Escopo, dados e pendências |
| `docs/referencias/` | Extração do Final Drawing, transcrição do vídeo, levantamento no Laguna TWIN |

## Para alterar o simulador

Requer Node.js 18 ou mais novo.

```
npm install
npm run dev      # abre em http://localhost:5173 e recarrega a cada alteração
npm run build    # gera dist/index.html, arquivo único
```

Depois do build, copie `dist/index.html` por cima de
`Simulador de Baleeiras.html`.

Stack: TypeScript + React + Three.js (React Three Fiber) + Vite.

## Limites

Ferramenta de treinamento. Não substitui o procedimento de bordo nem o manual
do fabricante. Os itens PROVISÓRIO (ver o botão "Dados" no simulador e
`docs/ESCOPO.md`) precisam ser confirmados.
