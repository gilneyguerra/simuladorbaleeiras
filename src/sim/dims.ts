// Dimensoes e dados do equipamento.
// Regra do projeto: nada e suposto em silencio. Cada valor tem fonte, ou esta
// marcado como PROVISORIO (forma de desenho, sem fonte) para ser trocado depois.
// "FD" = Final Drawing.pdf (Umoe Schat-Harding, 541 paginas), via
// docs/referencias/EXTRACAO-FINAL-DRAWING.md.

export interface Dado { item: string; valor: string; fonte: string; provisorio?: boolean }

export const BOAT = {
  loa: 10.79,        // FD p. 5, p. 6; pintado no costado da baleeira (video do MCB)
  boa: 2.91,         // FD p. 5, p. 6; pintado no costado
  hoa: 2.92,         // FD p. 6 (NB5680); pintado no costado. A especificacao (p. 5) traz 2,85
  hookDist: 10.34,   // FD p. 5, p. 6, p. 24
  persons: 90,       // FD p. 5, p. 6, p. 9
  loadedKg: 12365,   // FD p. 5, p. 19 (12 600 no desenho NB5680)
  hookY: 1.73,       // FD p. 6 (NB5680): 947 (quilha ao verdugo) + 783 (verdugo ao gato)
  beltY: 0.947,      // FD p. 6: altura do verdugo / cabo salva-vidas acima da quilha
  // PROVISORIO: lidos por escala no desenho NB5680 (p. 6), sem cota
  roofY: 2.4,        // teto da capota acima da quilha
  draft: 0.5,        // PROVISORIO: calado no exercicio, com poucos tripulantes (sem valor nos desenhos)
}

/** Pontos da baleeira, no referencial do barco (x a vante, y acima da quilha, z negativo = bordo de embarque / direita do timoneiro). */
export const BP = {
  tower: { x0: -4.5, x1: -3.7, hw: 0.42 },   // PROVISORIO: torre do timoneiro, por escala no NB5680 (p. 6)
  helmX: -4.1,
  hatch: { x: -0.08, w: 0.86, y0: 1.3, y1: 2.25 },   // FD p. 6: eixo da escotilha a 5 250 do gato de vante; largura 860. Alturas por escala
  plug: [-0.66, 2.16, -0.98] as [number, number, number],     // FD p. 6: "charging plug" 150 mm a re da escotilha, no bordo de embarque. Altura por escala
  handle: [-3.86, 2.46, -0.28] as [number, number, number],     // punho do cabo remoto: desce pelo teto, a direita do assento do timoneiro (Gilney, 08/12/2026)
  release: [-3.85, 1.75, -0.62] as [number, number, number],   // unidade de liberacao dos gatos, a direita do timoneiro (FD p. 108, 143)
  battery: [-2.4, 0.95, -0.28] as [number, number, number],    // chave das baterias: vante/boreste do compartimento do motor (DOC-26924 2.6)
  skates: [-2.775, -1.408, 0.959, 2.525],                      // FD p. 6: 4 patins, cotas 2620 / 1367 / 2367 / 1566 a partir da popa
}

/** Bote de resgate rapido Stinger Jet. Fonte: Final Drawings p. 48 (NB5719) e p. 54 (NB5717); manual do bote p. 378-391.
 *  Com cota no desenho: 6 350 x 2 300 x 2 550 mm e gato a 2 060 mm acima da quilha.
 *  PROVISORIO (lido por escala, sem cota): secoes do casco, posicao do console, dos assentos e do arco de re. */
export const STG = { loa: 6.35, boa: 2.3, h: 2.55, hookY: 2.06, hookX: -0.57,   // gato a 3 745 mm da proa (NB5719)
  deckY: 0.62, sheer: 0.95 }

/** Turco VIP1000, mecanismo de 4 barras, no referencial da torre: origem no conves sob o eixo principal, z para fora
 *  (costado), y para cima, em m. Pontos medidos no NB5694 (Final Drawings p. 21, bombordo, 1:25) e conferidos no NB5674
 *  (p. 23, 1:10) e no NB5677 (p. 26): A eixo principal; B olhal do tirante na torre; C eixo do braco superior no principal;
 *  D cauda do braco superior (olhal do tirante); H polia de cabeca. C, D e H estao na posicao estivada. Rebatido, o braco
 *  principal fica a 55,2 graus da vertical e o mecanismo leva H a (4,45; 2,34); medido no desenho (4,39; 2,15). */
export const VIP = {
  A: [0, 0.159] as [number, number], B: [0.016, 1.127] as [number, number],
  C: [-0.143, 4.143] as [number, number], D: [-0.635, 4.127] as [number, number], H: [1.038, 4.143] as [number, number],
  angStowed: -2.05, angOut: 55.15,   // graus do braco principal (A->C) a partir da vertical, para fora
  rSheave: 0.12,                     // o cabo de queda desce pelo lado de fora da polia de cabeca
}

export const DAVIT = {
  towerX: BOAT.hookDist / 2,  // FD p. 24: distancia entre torres = distancia entre gatos
  foundationZ: -3.217,        // FD p. 24: face de dentro da fundacao a 3 217 do costado (conferido no NB5694)
  pivotZ: -2.57,              // NB5694: eixo principal a 2,57 m do costado (z = 0)
  hookStowedY: 3.11,          // NB5694: gato da baleeira estivada a 3,11 m do conves (quilha a 1,38 m)
}

/** Guincho W 80 LLD (NB5714): eixo dos tambores atravessado, bloco do freio para fora.
 *  Gilney, 11/12/2026 (fotos de bordo): o guincho, o motor e o contrapeso ficam perto da POPA da baleeira, junto a torre de RE;
 *  o triangulo do cabo de acionamento fica na PROA. Antes o NB5694 tinha sido lido com o guincho junto a torre de vante.
 *  PROVISORIO: a distancia a torre de re (os mesmos 1,29 m do desenho, espelhados).
 *  x: eixo dos tambores; z: meio da base; y: eixo dos tambores acima do conves (com a fundacao N83839). */
export const W80 = { x: -(BOAT.hookDist / 2 - 1.29), z: -2.57 - 0.065, axisY: 0.47,
  // pontos no referencial do guincho (x a vante, z para fora): pivo do braco do freio e bomba manual
  // braco do freio (detalhe WINCHBRAKE, Gilney 11/12/2026): suporte na face de re do bloco, a 0,80 m do conves
  // braco do freio (fotos de 11/12/2026): na face de VANTE do bloco, atravessado, contrapeso para o lado do mar
  lever: [0.575, 0.80, 0.50] as [number, number, number], pump: [0.502, 1.19, 0.60] as [number, number, number] }

/** Plataforma de embarque: piso na altura da soleira da escotilha lateral (quilha a 1,38 m + 1,30 m). PROVISORIO: o desenho
 *  da plataforma (yard supply) nao esta no Final Drawings. */
export const PLAT_Y = 2.65

export const WINCH = {
  lowerMax: 45 / 60,   // m/s. FD p. 17: arriamento ajustavel ate 45 m/min (padrao)
  hoist: 3.1 / 60,     // m/s. FD p. 17
  lowerSlow: 0.25,     // PROVISORIO: o manual nao da o valor da baixa velocidade
  swingTime: 8,        // PROVISORIO: tempo do rebatimento do braco, em segundos
}

// PROVISORIO: conta com DECK (29700) do NB5813 e calado de operacao 12,0 m do
// ship.json do Laguna TWIN. A referencia da cota nao esta confirmada.
export const WATER_Y = -17.7

export const DADOS: Dado[] = [
  { item: 'Baleeira', valor: 'Schat-Harding KISS1000, totalmente fechada, 90 pessoas', fonte: 'Final Drawing p. 5, 6, 9' },
  { item: 'Comprimento / boca / altura', valor: '10,79 / 2,91 / 2,92 m', fonte: 'Final Drawing p. 6 e pintura do costado (vídeo). A especificação da p. 5 traz altura de 2,85 m' },
  { item: 'Distância entre gatos e entre torres', valor: '10,34 m', fonte: 'Final Drawing p. 5, 6, 24' },
  { item: 'Peso carregada', valor: '12 365 kg', fonte: 'Final Drawing p. 5, 19 (12 600 kg no desenho da p. 6)' },
  { item: 'Turco', valor: 'VIP1000, gravidade, 4 barras (braço principal, braço superior e tirantes); 4,39 m de altura; eixo principal a 2,57 m do costado; fundação a 3,217 m', fonte: 'Final Drawing p. 16, 21 (NB5694), 23 (NB5674), 24, 26' },
  { item: 'Guincho', valor: 'W 80 LD; arriamento até 45 m/min; içamento 3,1 m/min', fonte: 'Final Drawing p. 17' },
  { item: 'Freio', valor: 'Retenção multidisco (mola, liberação hidráulica); arriamento hidráulico em duas velocidades', fonte: 'Final Drawing p. 17, 329, 335' },
  { item: 'Cabo de controle remoto', valor: 'Aço Ø3 mm, do tambor do guincho à cabeça do turco e ao teto da baleeira', fonte: 'Final Drawing p. 25' },
  { item: 'Altura do convés até a água', valor: '17,7 m', fonte: 'Conta: DECK (29700) menos calado de operação de 12,0 m. Referência da cota não confirmada', provisorio: true },
  { item: 'Baixa velocidade de arriamento', valor: '15 m/min', fonte: 'Sem valor no manual', provisorio: true },
  { item: 'Posição do punho do cabo remoto dentro da baleeira', valor: 'Desce pelo furo do teto, ao lado direito do assento do timoneiro', fonte: 'Gilney, 08/12/2026. O Final Drawing só mostra a passagem pelo teto (p. 25)' },
  { item: 'Tomada do cabo de carga das baterias', valor: 'Na capota, 150 mm a ré da escotilha de embarque; 42 V CA', fonte: 'Final Drawings p. 5 e 6 (NB5680). Altura lida por escala' },
  { item: 'Altura dos gatos acima da quilha', valor: '1,73 m', fonte: 'Final Drawings p. 6: cotas 947 + 783' },
  { item: 'Pino de segurança do turco', valor: 'Só em manutenção; guardado num suporte soldado no turco, logo abaixo do ponto de instalação', fonte: 'Final Drawings p. 316 e Gilney, 08/12/2026' },
  { item: 'Eslinga de manutenção (hanging-off)', valor: 'Esticador de barra com uma manilha em cada ponta, do olhal do braço superior do turco ao olhal do conjunto do gato, a vante e a ré', fonte: 'Final Drawings p. 33 (NC1418A) e Gilney, 08/12/2026' },
  { item: 'Botoeira de içamento', valor: 'EM.STOP vermelho em cima, UP verde embaixo; 74 x 141 x 59 mm', fonte: 'Final Drawings p. 36 (83101)' },
  { item: 'Geometria do turco (4 barras)', valor: 'Braço principal de 3,99 m, de -2° a 55° da vertical; cabeça a 4,14 m estivado e a 4,45 m para fora do eixo rebatido; gato estivado a 3,11 m do convés', fonte: 'Medida por escala no NB5694 (p. 21) e no NB5674 (p. 23); os desenhos não cotam esses pontos', provisorio: true },
  { item: 'Guincho W80', valor: 'Junto à torre de ré, 1,29 m a vante dela (fotos de bordo de 11/12/2026); eixo dos tambores atravessado, bloco do freio para o costado; cabo de ré pelo convés até a torre de ré; cabo remoto da baleeira pela torre de ré', fonte: 'Final Drawing p. 21-22 (NB5694, NB5712), 25 (N73770), 30-31 (NB5672, NB5714)' },
  { item: 'Altura da plataforma de embarque', valor: '2,65 m', fonte: 'Soleira da escotilha com a baleeira estivada (NB5694 e NB5680); o desenho da plataforma não está no arquivo', provisorio: true },
  { item: 'Cintos de segurança e arranjo dos assentos', valor: 'Cadarço azul e laranja alternado, preso em dois ganchos altos e junto ao assento; interior branco; 44 assentos desenhados', fonte: 'Foto de referência enviada por Gilney (foto de banco de imagens, não da baleeira nº 2). O arranjo dos 90 assentos está no desenho N13074 (p. 9), não disponível', provisorio: true },
  { item: 'Rota de fuga: sequência dos pontos', valor: 'Baleeiras 2 e 4 (Deck C), escada a ré da baleeira 4, balsas a vante do pé da escada (Deck B), escada para o Deck A sob a primeira, bote de resgate a ré (Deck A); tudo a bombordo', fonte: 'Guia de movimentação pelas rotas de fuga e escadas (fotos de bordo) e respostas de Gilney em 06/12/2026' },
  { item: 'Desnível do Deck C ao Deck A', valor: '6,6 m', fonte: 'Cotas DECK (29700) e DECK (23100) do NB5813, Final Drawing p. 18' },
  { item: 'Altura do Deck B', valor: '3,3 m abaixo do Deck C', fonte: 'Metade do desnível; sem cota no material disponível', provisorio: true },
  { item: 'Baleeira nº 4', valor: '12 m a ré da nº 2, mesma estação', fonte: 'Posições do Laguna TWIN (precisão de cerca de 2 m)', provisorio: true },
  { item: 'Medidas da rota (escadas, galerias, distâncias, posição das balsas e do bote)', valor: 'Estimadas', fonte: 'Estimadas pelas fotos do guia; sem planta nem cotas', provisorio: true },
  { item: 'Formas da baleeira (seções do casco, teto, torre, calado)', valor: 'Lidas por escala', fonte: 'Final Drawings p. 6 (NB5680) e p. 8 (N13067); sem cota para essas formas', provisorio: true },
  { item: 'Formas do guincho e da plataforma', valor: 'Aproximadas', fonte: 'Vídeo do MCB e fotos do tour', provisorio: true },
]
