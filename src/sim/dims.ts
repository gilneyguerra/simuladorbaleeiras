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
  // PROVISORIO: formas internas, sem cota no arquivo
  roofY: 2.3,        // altura do teto da cabine acima da quilha
  hookY: 2.0,        // altura do ponto de icamento acima da quilha
  draft: 0.85,       // calado da baleeira carregada
}

export const DAVIT = {
  towerX: BOAT.hookDist / 2,  // FD p. 24: distancia entre torres = distancia entre gatos
  foundationZ: -3.217,        // FD p. 24: fundacao do turco a 3 217 do costado
  // PROVISORIO: geometria do braco (o arquivo nao da alcance nem altura com legenda)
  pivotY: 0.6,
  armLen: 6.2,
  angStowed: 17,   // graus a partir da vertical, para fora
  angOut: 58,
  fall0: 2.1,      // comprimento do cabo de queda com o barco estivado
}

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
  { item: 'Turco', valor: 'VIP1000, gravidade, braço pivotante; fundação a 3,217 m do costado', fonte: 'Final Drawing p. 16, 24' },
  { item: 'Guincho', valor: 'W 80 LD; arriamento até 45 m/min; içamento 3,1 m/min', fonte: 'Final Drawing p. 17' },
  { item: 'Freio', valor: 'Retenção multidisco (mola, liberação hidráulica); arriamento hidráulico em duas velocidades', fonte: 'Final Drawing p. 17, 329, 335' },
  { item: 'Cabo de controle remoto', valor: 'Aço Ø3 mm, do tambor do guincho à cabeça do turco e ao teto da baleeira', fonte: 'Final Drawing p. 25' },
  { item: 'Altura do convés até a água', valor: '17,7 m', fonte: 'Conta: DECK (29700) menos calado de operação de 12,0 m. Referência da cota não confirmada', provisorio: true },
  { item: 'Baixa velocidade de arriamento', valor: '15 m/min', fonte: 'Sem valor no manual', provisorio: true },
  { item: 'Posição do punho do cabo remoto dentro da baleeira', valor: 'Junto ao teto, à frente do timoneiro', fonte: 'O arquivo só mostra a passagem pelo teto (p. 25)', provisorio: true },
  { item: 'Geometria do braço do turco (comprimento, ângulos, alcance)', valor: 'Braço de 6,2 m, de 17° a 58°', fonte: 'Forma de desenho; o arquivo não traz alcance nem altura com legenda', provisorio: true },
  { item: 'Cintos de segurança e arranjo dos assentos', valor: 'Cadarço azul e laranja alternado, preso em dois ganchos altos e junto ao assento; interior branco; 44 assentos desenhados', fonte: 'Foto de referência enviada por Gilney (foto de banco de imagens, não da baleeira nº 2). O arranjo dos 90 assentos está no desenho N13074 (p. 9), não disponível', provisorio: true },
  { item: 'Rota de fuga: sequência dos pontos', valor: 'Baleeiras 2 e 4 (Deck C), escada a ré da baleeira 4, balsas a vante do pé da escada (Deck B), escada para o Deck A sob a primeira, bote de resgate a ré (Deck A); tudo a bombordo', fonte: 'Guia de movimentação pelas rotas de fuga e escadas (fotos de bordo) e respostas de Gilney em 06/12/2026' },
  { item: 'Desnível do Deck C ao Deck A', valor: '6,6 m', fonte: 'Cotas DECK (29700) e DECK (23100) do NB5813, Final Drawing p. 18' },
  { item: 'Altura do Deck B', valor: '3,3 m abaixo do Deck C', fonte: 'Metade do desnível; sem cota no material disponível', provisorio: true },
  { item: 'Baleeira nº 4', valor: '12 m a ré da nº 2, mesma estação', fonte: 'Posições do Laguna TWIN (precisão de cerca de 2 m)', provisorio: true },
  { item: 'Medidas da rota (escadas, galerias, distâncias, posição das balsas e do bote)', valor: 'Estimadas', fonte: 'Estimadas pelas fotos do guia; sem planta nem cotas', provisorio: true },
  { item: 'Formas da baleeira (teto, torre, calado), guincho e plataforma', valor: 'Aproximadas', fonte: 'Desenhadas a partir do vídeo do MCB', provisorio: true },
]
