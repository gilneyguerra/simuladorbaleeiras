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

export const DAVIT = {
  towerX: BOAT.hookDist / 2,  // FD p. 24: distancia entre torres = distancia entre gatos
  foundationZ: -3.217,        // FD p. 24: fundacao do turco a 3 217 do costado
  // PROVISORIO: geometria do braco (o arquivo nao da alcance nem altura com legenda)
  pivotY: 0.6,
  armLen: 6.2,
  angStowed: 17,   // graus a partir da vertical, para fora
  angOut: 58,
  fall0: 2.37,     // comprimento do cabo de queda com o barco estivado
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
  { item: 'Posição do punho do cabo remoto dentro da baleeira', valor: 'Desce pelo furo do teto, ao lado direito do assento do timoneiro', fonte: 'Gilney, 08/12/2026. O Final Drawing só mostra a passagem pelo teto (p. 25)' },
  { item: 'Tomada do cabo de carga das baterias', valor: 'Na capota, 150 mm a ré da escotilha de embarque; 42 V CA', fonte: 'Final Drawings p. 5 e 6 (NB5680). Altura lida por escala' },
  { item: 'Altura dos gatos acima da quilha', valor: '1,73 m', fonte: 'Final Drawings p. 6: cotas 947 + 783' },
  { item: 'Pino de segurança do turco', valor: 'Só em manutenção; guardado num suporte soldado no turco, logo abaixo do ponto de instalação', fonte: 'Final Drawings p. 316 e Gilney, 08/12/2026' },
  { item: 'Eslinga de manutenção (hanging-off)', valor: 'Esticador de barra com uma manilha em cada ponta, do olhal do braço superior do turco ao olhal do conjunto do gato, a vante e a ré', fonte: 'Final Drawings p. 33 (NC1418A) e Gilney, 08/12/2026' },
  { item: 'Botoeira de içamento', valor: 'EM.STOP vermelho em cima, UP verde embaixo; 74 x 141 x 59 mm', fonte: 'Final Drawings p. 36 (83101)' },
  { item: 'Geometria do braço do turco (comprimento, ângulos, alcance)', valor: 'Braço de 6,2 m, de 17° a 58°', fonte: 'Forma de desenho; o arquivo não traz alcance nem altura com legenda', provisorio: true },
  { item: 'Cintos de segurança e arranjo dos assentos', valor: 'Cadarço azul e laranja alternado, preso em dois ganchos altos e junto ao assento; interior branco; 44 assentos desenhados', fonte: 'Foto de referência enviada por Gilney (foto de banco de imagens, não da baleeira nº 2). O arranjo dos 90 assentos está no desenho N13074 (p. 9), não disponível', provisorio: true },
  { item: 'Rota de fuga: sequência dos pontos', valor: 'Baleeiras 2 e 4 (Deck C), escada a ré da baleeira 4, balsas a vante do pé da escada (Deck B), escada para o Deck A sob a primeira, bote de resgate a ré (Deck A); tudo a bombordo', fonte: 'Guia de movimentação pelas rotas de fuga e escadas (fotos de bordo) e respostas de Gilney em 06/12/2026' },
  { item: 'Desnível do Deck C ao Deck A', valor: '6,6 m', fonte: 'Cotas DECK (29700) e DECK (23100) do NB5813, Final Drawing p. 18' },
  { item: 'Altura do Deck B', valor: '3,3 m abaixo do Deck C', fonte: 'Metade do desnível; sem cota no material disponível', provisorio: true },
  { item: 'Baleeira nº 4', valor: '12 m a ré da nº 2, mesma estação', fonte: 'Posições do Laguna TWIN (precisão de cerca de 2 m)', provisorio: true },
  { item: 'Medidas da rota (escadas, galerias, distâncias, posição das balsas e do bote)', valor: 'Estimadas', fonte: 'Estimadas pelas fotos do guia; sem planta nem cotas', provisorio: true },
  { item: 'Formas da baleeira (seções do casco, teto, torre, calado)', valor: 'Lidas por escala', fonte: 'Final Drawings p. 6 (NB5680) e p. 8 (N13067); sem cota para essas formas', provisorio: true },
  { item: 'Formas do guincho e da plataforma', valor: 'Aproximadas', fonte: 'Vídeo do MCB e fotos do tour', provisorio: true },
]
