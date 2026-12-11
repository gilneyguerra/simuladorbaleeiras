import { T, M, type Gesture } from './state'
import { BP, BOAT } from './dims'
const HX = BP.hatch.x, EYE: [number, number, number] = [BP.helmX, 2.62, 0]

type V3 = [number, number, number]
export interface Cam { frame: 'world' | 'boat'; p: V3; t: V3; follow?: boolean; id?: string }
export interface Opt { t: string; ok?: boolean; why?: string }
export interface Step {
  id: string
  kind: 'quiz' | 'hold' | 'free'
  title: string
  q?: string
  opts?: Opt[]
  done?: string          // explicacao mostrada apos o acerto
  instr?: string         // instrucao do passo interativo
  goal?: 'swing' | 'water' | 'lashF' | 'lashA' | 'up' | 'crank'
  src: string            // fonte do passo
  cam: Cam
  gesture?: Gesture
  act?: () => void
  dur?: number
  poi?: { f: 'world' | 'boat'; p: V3 }   // ponto de interesse, marcado na cena
}

const W = (p: V3, t: V3, follow = false): Cam => ({ frame: 'world', p, t, follow })
const B = (p: V3, t: V3): Cam => ({ frame: 'boat', p, t })

const C = {
  geral: W([-9.5, 1.7, -7.2], [-1, 3.3, -1.6]),
  torreRe: W([-6.5, 1.7, -3.6], [-5.39, 1.75, -2.8]),
  guincho: W([2.3, 1.65, -3.7], [3.45, 1.1, -2.1]),
  tambor: W([2.5, 1.45, -4.0], [3.88, 0.5, -2.6]),
  escotilha: W([HX + 0.55, 4.35, -4.1], [HX, 3.7, -2.55]),
  gatoProa: B([4.05, 2.95, -0.6], [5.17, BOAT.hookY + 0.05, 0]),
  peiaVante: W([3.6, 1.75, -4.6], [4.1, 2.25, -2.87]),
  peiaRe: W([-3.6, 1.75, -4.6], [-4.1, 2.25, -2.87]),
  manivela: W([3.75, 1.6, -4.55], [3.92, 1.02, -3.0]),
  fimCurso: W([-1.35, 1.6, -6.2], [-1.9, 1.3, -7.7]),
  borda: W([7.0, 1.7, -1.4], [0, 0, 0], true),
  timoneiro: B(EYE, [3, 2.3, 0.2]),
  cabine: B([-2.95, 2.02, 0.42], [2.2, 1.0, -0.15]),
  liberacao: B(EYE, [BP.release[0] + 0.25, BP.release[1], BP.release[2] - 0.15]),
}

for (const [k, c] of Object.entries(C)) c.id = k

const VID = 'Vídeo do MCB (baleeira nº 2)'
const FD = 'Final Drawing'

export const MODO1: Step[] = [
  {
    id: 'm1-verif', kind: 'quiz', title: 'Verificação inicial', cam: C.geral, gesture: 'point',
    q: 'Antes de começar o teste de descida, o que o MCB confere primeiro na estação?',
    opts: [
      { t: 'Cabo de energia conectado, pendentes de manutenção fora e travas de segurança em ordem', ok: true },
      { t: 'Soltar logo as peias de vante e de ré', why: 'As peias só saem depois das verificações, do bombeio do sistema hidráulico e da retirada das travas dos gatos.' },
      { t: 'Dar partida no motor da baleeira', why: 'O motor não entra nas verificações iniciais do MCB no convés.' },
      { t: 'Levantar a alavanca do freio para testar a descida', why: 'Levantar a alavanca solta o freio. Nada se move antes das etapas de segurança.' },
    ],
    done: 'Primeiro as etapas de segurança e verificação: situação do cabo de energia, pendentes de manutenção e travas.',
    src: `${VID}, 00:00 a 00:28`,
  },
  {
    id: 'm1-trava', kind: 'quiz', poi: { f: 'world', p: [-5.39, 2.0, -2.74] }, title: 'Cabo de energia e trava do turco', cam: C.torreRe, gesture: 'reach',
    q: 'O que fazer antes de adentrar a baleeira?',
    opts: [
      { t: 'Desligar o cabo de energia e colocar a trava de segurança do turco', ok: true },
      { t: 'Retirar a trava de segurança do turco para liberar o braço', why: 'É o contrário: com gente entrando na baleeira, o braço do turco fica travado.' },
      { t: 'Bombear o freio e já soltar as peias', why: 'Antes de alguém subir na baleeira, o turco é travado.' },
      { t: 'Encaixar a manivela no motor do guincho', why: 'A manivela só é usada no final do recolhimento e deve ser retirada quando não está em uso (manual, p. 338).' },
    ],
    done: 'Cabo desligado e trava de segurança colocada: o braço do turco fica travado enquanto se trabalha dentro da baleeira.',
    act: () => { T.cable = 0; T.pin = 1 },
    src: `${VID}, 00:28 a 00:45; ${FD} p. 316`,
  },
  {
    id: 'm1-bomba', kind: 'quiz', poi: { f: 'world', p: [3.38, 1.31, -2.42] }, title: 'Bombeio do sistema hidráulico', cam: C.guincho, gesture: 'pump', dur: 4,
    q: 'No guincho, como o MCB prepara o sistema hidráulico do freio?',
    opts: [
      { t: 'Bombeia com a bomba manual até o sistema ficar rígido, em geral de 5 a 7 bombadas', ok: true },
      { t: 'Gira a manivela no sentido anti-horário', why: 'A manivela recolhe o barco, não carrega o sistema hidráulico.' },
      { t: 'Abre a válvula para descarregar o acumulador', why: 'É a pressão do acumulador que solta o freio. Ele precisa estar carregado.' },
      { t: 'Nada: o acumulador nunca perde pressão', why: 'O acumulador dá de 25 a 30 acionamentos e pode estar descarregado (manual, p. 337).' },
    ],
    done: 'Sistema de bombeio hidráulico rígido. A pressão do acumulador é o que solta o freio quando a alavanca sobe.',
    act: () => { M.pump = 6 },
    src: `${VID}, 00:56 a 01:40; ${FD} p. 337, 343`,
  },
  {
    id: 'm1-gatos', kind: 'quiz', poi: { f: 'world', p: [HX, 3.7, -2.65] }, title: 'Travas de segurança dos gatos', cam: C.escotilha, gesture: 'reach', dur: 3.5,
    q: 'Dentro da baleeira, o que o MCB retira nos gatos de proa e de popa?',
    opts: [
      { t: 'As travas de segurança dos gatos de proa e de popa (pinos com etiqueta amarela)', ok: true },
      { t: 'A cinta de segurança do punho de liberação', why: 'A cinta do punho de liberação só sai com a baleeira na água (manual, p. 115).' },
      { t: 'Nada: as travas dos gatos ficam até a baleeira chegar à água', why: 'No vídeo o MCB retira as travas dos gatos antes do teste de descida.' },
      { t: 'O bujão de fundo', why: 'O bujão fica fechado para a descida (manual, p. 111).' },
    ],
    done: 'Travas de segurança dos gatos de proa e de popa retiradas e trazidas para fora.',
    act: () => { T.hatch = 1; T.fpd = 0 },
    src: `${VID}, 01:40 a 02:20`,
  },
  {
    id: 'm1-manilha', kind: 'quiz', poi: { f: 'boat', p: [5.17, BOAT.hookY + 0.1, 0] }, title: 'Manilha fora do gato', cam: C.gatoProa, gesture: 'both', dur: 3,
    q: 'Junto ao gato, o que é preciso certificar antes da descida?',
    opts: [
      { t: 'Que a manilha do sistema de manutenção está fora do sistema de carga do gato', ok: true },
      { t: 'Que o gato está aberto', why: 'O gato segue fechado e travado; ele só abre com a baleeira na água.' },
      { t: 'Que a boça está solta', why: 'A boça fica amarrada bem a vante (manual, p. 111).' },
      { t: 'Que o cabo de queda está folgado', why: 'Antes da descida a folga dos cabos de queda é tirada (manual, p. 313).' },
    ],
    done: 'Manilha fora do gato. Se for esquecida, ela fica entre o barco e o cabo de queda na hora da descida.',
    act: () => { T.pend = 0 },
    src: `${VID}, 02:20 a 03:16; ${FD} p. 111`,
  },
  {
    id: 'm1-peias', kind: 'quiz', poi: { f: 'world', p: [3.87, 1.72, -2.87] }, title: 'Retirada das peias', cam: C.peiaVante, gesture: 'both', dur: 3.5,
    q: 'Como soltar as peias de vante e de ré?',
    opts: [
      { t: 'Puxar o triângulo amarelo de cada trapa: o gato de escape abre e o gancho sai do olhal soldado no verdugo', ok: true },
      { t: 'Desapertar o esticador amarelo até a corrente afrouxar', why: 'O esticador só regula a tensão. Quem solta a trapa é o gato de escape, aberto pelo triângulo amarelo.' },
      { t: 'Levantar a alavanca do freio para o peso do barco abrir a peia', why: 'Estivado, o peso do barco está nas peias. Soltar o freio com a peia passada não libera o barco.' },
      { t: 'Deixar as peias: elas se soltam sozinhas no rebatimento', why: 'O manual manda conferir que todas as peias foram retiradas antes de puxar o cabo (p. 112).' },
    ],
    done: 'Certo. Agora solte as duas trapas com as mãos: primeiro a de vante, depois a de ré.',
    act: () => { T.hatch = 0 },
    src: `${VID}, 02:39 a 03:20; ${FD} p. 304, 313; vídeo de bordo de 10/12/2026 (trapas laterais)`,
  },
  {
    id: 'm1-peia-v', kind: 'hold', goal: 'lashF', title: 'Trapa de vante: triângulo amarelo', cam: C.peiaVante, gesture: 'pull',
    instr: 'Puxe o triângulo amarelo da trapa de VANTE (segure Espaço ou o botão do mouse): o gato de escape abre, o gancho sai do olhal soldado no verdugo e a trapa fica pendurada no braço do turco.',
    src: 'Vídeo de bordo de 10/12/2026 (trapas laterais) e descrição de Gilney, 11/12/2026',
  },
  {
    id: 'm1-peia-r', kind: 'hold', goal: 'lashA', title: 'Trapa de ré: triângulo amarelo', cam: C.peiaRe, gesture: 'pull',
    instr: 'Puxe o triângulo amarelo da trapa de RÉ (segure Espaço ou o botão do mouse). Com as duas trapas soltas, o barco e o braço do turco ficam livres para o rebatimento.',
    src: 'Vídeo de bordo de 10/12/2026 (trapas laterais) e descrição de Gilney, 11/12/2026',
  },
  {
    id: 'm1-pino', kind: 'quiz', poi: { f: 'world', p: [-5.39, 2.0, -2.74] }, title: 'Trava de segurança do turco', cam: C.torreRe, gesture: 'reach',
    q: 'Com as peias fora e ninguém dentro da baleeira, o que falta retirar no turco?',
    opts: [
      { t: 'A trava de segurança do turco', ok: true },
      { t: 'O fim de curso do braço', why: 'O fim de curso fica: ele para o braço antes do batente no recolhimento.' },
      { t: 'O cabo de controle remoto', why: 'É por esse cabo que a descida é comandada.' },
      { t: 'Os pesos da ponta do cabo remoto', why: 'Os pesos fazem parte do cabo de controle remoto (desenho N73770, p. 25).' },
    ],
    done: 'Trava retirada e guardada. Com ela colocada o braço do turco não rebate.',
    act: () => { T.pin = 0 },
    src: `${VID}, 03:20 a 03:45; ${FD} p. 316`,
  },
  {
    id: 'm1-check', kind: 'quiz', title: 'Lista de verificação', cam: C.geral, gesture: 'point',
    q: 'Qual é a conferência final antes de descer, seguindo a lista de verificação?',
    opts: [
      { t: 'Cabo de energia retirado, sistema hidráulico bombeado, peias fora e travas fora', ok: true },
      { t: 'Motor aquecido por 10 minutos fora da água', why: 'O motor roda a seco no máximo 3 minutos (manual, p. 112).' },
      { t: 'Manivela encaixada no motor do guincho', why: 'A manivela deve estar fora sempre que não estiver em uso (manual, p. 338).' },
      { t: 'Gatos abertos e boça solta', why: 'Gatos e boça só são liberados com a baleeira na água.' },
    ],
    done: 'Baleeira apta para o teste de descida, sempre seguindo o procedimento e a lista de verificação.',
    src: `${VID}, 03:44 a 04:10`,
  },
  {
    id: 'm1-eletrico', kind: 'quiz', poi: { f: 'world', p: [-1.9, 1.32, -7.55] }, title: 'Teste elétrico e fim de curso', cam: C.fimCurso, gesture: 'point', dur: 3.5,
    q: 'Que teste o MCB faz antes de iniciar a descida?',
    opts: [
      { t: 'Um pequeno recolhimento pela botoeira, para ver se o sistema elétrico e o fim de curso estão atuando', ok: true },
      { t: 'Abre os gatos em vazio para ver se destravam', why: 'O gato não é aberto com o barco pendurado.' },
      { t: 'Desce 1 metro em alta velocidade e freia de uma vez', why: 'O início é sempre com puxada leve, em baixa velocidade.' },
      { t: 'Nenhum: a descida é por gravidade e não depende de eletricidade', why: 'A descida é por gravidade, mas o recolhimento é elétrico. O MCB testa antes; se não atuar, chama a equipe de elétrica.' },
    ],
    done: 'Sistema elétrico atuando e fim de curso parando o braço. Sem isso, chama-se a equipe de elétrica antes de continuar.',
    act: () => { T.jog = 1; setTimeout(() => { T.jog = 0 }, 1600) },
    src: `${VID}, 04:10 a 05:10; ${FD} p. 305`,
  },
  {
    id: 'm1-inicio', kind: 'quiz', title: 'Início da descida pelo convés', cam: C.borda, gesture: 'pull',
    q: 'Como iniciar a descida, comandando do convés?',
    opts: [
      { t: 'Puxar o cabo de controle remoto com puxada leve: a alavanca do freio sobe e o turco rebate em baixa velocidade', ok: true },
      { t: 'Puxada forte desde o início, para ganhar tempo', why: 'Durante o rebatimento a puxada é sempre leve (manual, p. 336).' },
      { t: 'Ligar o motor elétrico do guincho', why: 'O motor só iça. O arriamento é por gravidade, controlado pelo freio.' },
      { t: 'Girar a manivela no sentido horário', why: 'Girar a manivela no sentido horário recolhe o barco.' },
    ],
    done: 'Puxar o cabo levanta a alavanca do freio. Afrouxar o cabo freia e para; não largue o punho.',
    src: `${VID}, 04:30 a 05:15; ${FD} p. 306, 313, 336`,
  },
  {
    id: 'm1-rebate', kind: 'hold', goal: 'swing', title: 'Rebatimento do turco', cam: C.borda, gesture: 'pull',
    instr: 'Mantenha a PUXADA LEVE até o braço do turco rebater todo. Soltar o cabo aplica o freio.',
    src: `${VID}, 05:10 a 05:40; ${FD} p. 336`,
  },
  {
    id: 'm1-tambor', kind: 'quiz', poi: { f: 'world', p: [3.88, 0.8, -2.6] }, title: 'Cabo no tambor', cam: C.tambor, gesture: 'point',
    q: 'Durante a descida, o que o MCB manda observar no guincho?',
    opts: [
      { t: 'As voltas do cabo no tambor: uma não pode trepar em cima da outra', ok: true },
      { t: 'A temperatura do motor elétrico', why: 'O motor elétrico não trabalha no arriamento.' },
      { t: 'O nível de óleo do motor da baleeira', why: 'Isso é conferido na preparação, não no guincho.' },
      { t: 'Se a manivela está girando', why: 'A manivela não pode estar encaixada durante a descida.' },
    ],
    done: 'Cuidado constante com o cabo no tambor: volta trepada pode prender ou danificar o cabo.',
    src: `${VID}, 06:04 a 06:35`,
  },
  {
    id: 'm1-alta', kind: 'quiz', title: 'Alta velocidade e chegada à água', cam: C.borda, gesture: 'pull',
    q: 'Quando passar para a puxada forte, e como chegar à água?',
    opts: [
      { t: 'Puxada forte só depois que o moitão sai da cabeça do turco; perto da água, manter o freio aberto até os gatos serem liberados', ok: true },
      { t: 'Puxada forte desde o rebatimento e frear a 1 metro da água', why: 'No rebatimento a puxada é leve. E perto da água o freio fica aberto, para evitar trancos das ondas (manual, p. 313).' },
      { t: 'Sempre puxada leve; a alta velocidade é só para o recolhimento', why: 'O recolhimento é elétrico, a 3,1 m/min. A alta velocidade é do arriamento.' },
      { t: 'Soltar o cabo e deixar descer sozinha', why: 'Soltar o cabo aplica o freio e a baleeira para.' },
    ],
    done: 'Duas velocidades: leve no rebatimento, forte depois que o moitão sai da cabeça do turco. A descida pode ser parada a qualquer momento.',
    src: `${FD} p. 306, 313, 337`,
  },
  {
    id: 'm1-desce', kind: 'hold', goal: 'water', title: 'Descida até a água', cam: C.borda, gesture: 'pull',
    instr: 'Desça a baleeira até a água. PUXADA FORTE = alta velocidade. Solte para parar.',
    src: `${FD} p. 17, 313, 337`,
  },
  // Recolhimento (Gilney, 11/12/2026): botoeira SUBIR ate o fim de curso e manivela nos ultimos 15 cm.
  {
    id: 'm1-recolhe', kind: 'quiz', poi: { f: 'world', p: [-1.9, 1.32, -7.55] }, title: 'Recolhimento: como içar', cam: C.fimCurso, gesture: 'point', dur: 3,
    q: 'A baleeira está na água, ainda presa aos cabos de queda. Como trazê-la de volta?',
    opts: [
      { t: 'No armário desta baleeira, pegar a botoeira e manter apertado o botão verde SUBIR', ok: true },
      { t: 'Puxar o triângulo vermelho com força', why: 'O triângulo levanta o contrapeso e solta o freio: ele arria a baleeira, não iça.' },
      { t: 'Girar a manivela desde a água', why: 'A manivela é só para o fim do recolhimento e fica fora do motor no resto do tempo (manual, p. 338).' },
      { t: 'Usar a botoeira do armário de outra baleeira', why: 'Cada baleeira tem a sua botoeira, no armário mais próximo dela.' },
    ],
    done: 'Botoeira na mão. O cabo enrolado dá mobilidade para acompanhar a subida.',
    src: `Vídeo de bordo de 10/12/2026 (botoeira de içamento); ${FD} p. 17`,
  },
  {
    id: 'm1-sobe', kind: 'hold', goal: 'up', title: 'Içamento: botão verde SUBIR', cam: C.geral, gesture: 'point',
    instr: 'Mantenha apertado o botão verde SUBIR (segure Espaço ou o botão do mouse). Soltar o botão para o guincho. A baleeira sobe, o turco recolhe e o motor para sozinho no fim de curso, a cerca de 15 cm do batente. No simulador a subida é acelerada.',
    src: `Vídeo de bordo de 10/12/2026 (botoeira de içamento); ${FD} p. 17`,
  },
  {
    id: 'm1-manivela', kind: 'hold', goal: 'crank', poi: { f: 'world', p: [3.92, 1.02, -3.06] }, title: 'Manivela: os últimos 15 cm', cam: C.manivela, gesture: 'pump',
    instr: 'O motor parou no fim de curso. A manivela vermelha saiu do suporte e foi encaixada no adaptador amarelo do motor. Gire no sentido HORÁRIO (segure Espaço ou o botão do mouse) até a baleeira encostar no batente.',
    src: `Descrição de Gilney, 11/12/2026; ${FD} p. 338`,
  },
  {
    id: 'm1-estiva', kind: 'quiz', title: 'Baleeira no batente', cam: C.geral, gesture: 'point',
    q: 'A baleeira encostou no batente. O que falta para deixá-la estivada?',
    opts: [
      { t: 'Retirar e guardar a manivela, recolocar o pino de segurança do turco, passar as duas trapas e religar o cabo de energia', ok: true },
      { t: 'Deixar a manivela encaixada para a próxima manobra', why: 'A manivela deve ser retirada sempre que não estiver em uso (manual, p. 338).' },
      { t: 'Só recolocar o pino; as trapas ficam soltas', why: 'Estivada, a baleeira fica presa pelas duas trapas, com o gancho no olhal soldado do verdugo.' },
      { t: 'Nada: o freio do guincho já segura tudo', why: 'O pino de segurança e as trapas são as travas do barco estivado.' },
    ],
    done: 'Manivela no suporte, pino de segurança no lugar, trapas passadas e cabo de energia ligado. Baleeira estivada.',
    act: () => { T.pin = 1; T.lashF = 1; T.lashA = 1; T.cable = 1 },
    src: `Descrição de Gilney, 11/12/2026; ${FD} p. 338`,
  },
]

export const MODO2: Step[] = [
  {
    id: 'm2-peias', kind: 'quiz', poi: { f: 'world', p: [3.87, 1.72, -2.87] }, title: 'Ordem de abandono: no convés', cam: C.peiaVante, gesture: 'both', dur: 3.5,
    q: 'Dada a ordem de abandono, o que é feito no convés antes do embarque?',
    opts: [
      { t: 'Conferir a boça amarrada bem a vante, a área de lançamento livre, e soltar o barco das peias', ok: true },
      { t: 'Soltar a boça para o barco não ficar preso ao navio', why: 'A boça fica amarrada bem a vante e só é solta com a baleeira na água (manual, p. 111 e 115).' },
      { t: 'Colocar a trava de segurança do turco', why: 'A trava é só para manutenção. Com ela o braço do turco não rebate (manual, p. 316).' },
      { t: 'Levantar a alavanca do freio para adiantar o rebatimento', why: 'A descida não começa antes do fim do embarque (manual, p. 313).' },
    ],
    done: 'Boça a vante, área livre, peias soltas. Nenhum pendente de manutenção pode ficar ligado.',
    act: () => { T.lashF = 0; T.lashA = 0 },
    src: `${FD} p. 111, 313`,
  },
  {
    id: 'm2-embarque', kind: 'quiz', poi: { f: 'world', p: [HX, 3.7, -2.65] }, title: 'Embarque', cam: C.escotilha, gesture: 'reach', dur: 3,
    q: 'Como é feito o embarque?',
    opts: [
      { t: 'Pela escotilha lateral, do convés para dentro do barco; todos sentam e afivelam os cintos', ok: true },
      { t: 'Pelas escotilhas de ré, depois do rebatimento', why: 'Nesta baleeira o embarque é com o barco a bordo, pela escotilha lateral (p. 16, p. 299).' },
      { t: 'Só o timoneiro embarca; os demais descem pela escada depois', why: 'No abandono todos embarcam antes da descida.' },
      { t: 'Todos embarcam e ficam em pé junto às vigias', why: 'Todos sentados e de cinto afivelado (manual, p. 112).' },
    ],
    done: 'Embarque pela escotilha lateral, todos sentados e de cinto.',
    act: () => { T.hatch = 1; M.crew = true },
    src: `${FD} p. 112, 299`,
  },
  {
    id: 'm2-dentro', kind: 'quiz', title: 'Conferência dentro do barco', cam: C.cabine, gesture: 'point',
    q: 'Dentro do barco, o que é conferido antes da descida?',
    opts: [
      { t: 'Bujão fechado, baterias em operação, cabo de carga desligado e liberação dos gatos travada, com a cinta de segurança no lugar', ok: true },
      { t: 'Bujão aberto para drenar e cinta de segurança retirada', why: 'O bujão fica fechado e a liberação dos gatos fica travada até a baleeira estar na água.' },
      { t: 'Cabo de carga conectado, para não descarregar as baterias', why: 'O cabo de carga é desligado antes da descida (manual, p. 111).' },
      { t: 'Vidro da liberação de emergência quebrado, para ganhar tempo', why: 'A liberação de emergência só é usada se a normal falhar, e no máximo a 1 m da água (p. 117).' },
    ],
    done: 'Barco pronto por dentro: bujão, baterias, cabo de carga e liberação dos gatos conferidos.',
    act: () => { T.cable = 0 },
    src: `${FD} p. 111`,
  },
  {
    id: 'm2-motor', kind: 'quiz', poi: { f: 'boat', p: [BP.tower.x1 - 0.12, 2.36, -0.2] }, title: 'Partida do motor', cam: C.timoneiro, gesture: 'reach',
    q: 'Quem dá partida no motor, e quando?',
    opts: [
      { t: 'O timoneiro, ainda com a baleeira no turco, depois do embarque', ok: true },
      { t: 'O timoneiro, só depois de abrir os gatos na água', why: 'O motor já está funcionando quando a baleeira toca a água, para afastar-se logo.' },
      { t: 'Qualquer ocupante, pelo painel de proa', why: 'A partida é feita pelo timoneiro, no posto de governo (p. 108, 112).' },
      { t: 'Ninguém: o motor parte sozinho quando o barco toca a água', why: 'A partida é manual, pelo timoneiro.' },
    ],
    done: 'Motor em funcionamento. Fora da água ele pode rodar no máximo 3 minutos.',
    act: () => { M.engine = true },
    src: `${FD} p. 112`,
  },
  {
    id: 'm2-fecha', kind: 'quiz', title: 'Fechamento', cam: C.cabine, gesture: 'point',
    q: 'O que faz o último a embarcar?',
    opts: [
      { t: 'Confirma que a área está livre; portas e vigias são fechadas', ok: true },
      { t: 'Fica no convés para operar a alavanca do freio', why: 'No abandono a descida é comandada de dentro, pelo cabo de controle remoto.' },
      { t: 'Deixa a escotilha lateral aberta para ventilar', why: 'Portas e vigias fechadas antes da descida (manual, p. 112).' },
      { t: 'Solta a boça antes de entrar', why: 'A boça só é solta com a baleeira na água.' },
    ],
    done: 'Área livre confirmada, portas e vigias fechadas.',
    act: () => { T.hatch = 0 },
    src: `${FD} p. 112`,
  },
  {
    id: 'm2-cabo', kind: 'quiz', poi: { f: 'boat', p: [BP.handle[0], BP.handle[1] + 0.1, BP.handle[2]] }, title: 'Acionamento remoto', cam: C.timoneiro, gesture: 'handle',
    q: 'Peias conferidas como retiradas. Como o timoneiro inicia a descida?',
    opts: [
      { t: 'Puxa o cabo de controle remoto para baixo com puxada leve: o freio levanta e o turco rebate', ok: true },
      { t: 'Puxa o punho de liberação dos gatos', why: 'Esse punho abre os gatos. Com o barco pendurado isso derruba a baleeira.' },
      { t: 'Puxa o cabo com toda a força desde o início', why: 'Durante o rebatimento a puxada é sempre leve (manual, p. 336).' },
      { t: 'Acelera o motor para a frente', why: 'O motor não comanda a descida.' },
    ],
    done: 'O cabo remoto levanta a alavanca do freio no guincho. Soltar o cabo aplica o freio.',
    src: `Descrição de Gilney; ${FD} p. 112, 336`,
  },
  {
    id: 'm2-rebate', kind: 'hold', goal: 'swing', title: 'Rebatimento do turco', cam: C.timoneiro, gesture: 'handle',
    instr: 'Mantenha a PUXADA LEVE até o braço do turco rebater todo. Soltar o cabo aplica o freio.',
    src: `${FD} p. 112, 336`,
  },
  {
    id: 'm2-para', kind: 'quiz', title: 'Parada e alta velocidade', cam: C.timoneiro, gesture: 'handle',
    q: 'Os moitões saíram da cabeça do turco. E agora?',
    opts: [
      { t: 'Puxar mais forte para a alta velocidade; para parar a qualquer momento, basta soltar o cabo', ok: true },
      { t: 'Soltar o cabo: a baleeira desce sozinha até a água', why: 'Soltar o cabo aplica o freio e a baleeira para.' },
      { t: 'Abrir os gatos para descer em queda livre', why: 'Os gatos só abrem com a baleeira na água.' },
      { t: 'Continuar sempre com puxada leve; a forte danifica o freio', why: 'O guincho tem duas velocidades de arriamento; a alta é a normal depois do rebatimento (p. 337).' },
    ],
    done: 'Puxada forte abre a válvula corrediça: alta velocidade, até 45 m/min.',
    src: `${FD} p. 17, 112, 337`,
  },
  {
    id: 'm2-desce', kind: 'hold', goal: 'water', title: 'Descida até a água', cam: C.timoneiro, gesture: 'handle',
    instr: 'Desça até a água. PUXADA FORTE = alta velocidade. Perto da água, mantenha o freio aberto. Solte para parar.',
    src: `${FD} p. 112, 313`,
  },
  {
    id: 'm2-gatos', kind: 'quiz', poi: { f: 'boat', p: [BP.release[0] + 0.2, BP.release[1] + 0.05, BP.release[2]] }, title: 'Liberação dos gatos', cam: C.liberacao, gesture: 'reach', dur: 3,
    q: 'Baleeira na água. Qual é a sequência para liberar os gatos?',
    opts: [
      { t: 'Esperar a lingueta hidrostática aparecer, tirar a cinta de segurança, levantar a lingueta e puxar o braço de liberação todo para baixo', ok: true },
      { t: 'Puxar o braço de liberação antes de a lingueta aparecer', why: 'Não se toca no braço até a lingueta hidrostática aparecer (manual, p. 115).' },
      { t: 'Quebrar o vidro e usar a liberação de emergência', why: 'A emergência só é usada se a liberação normal falhar (manual, p. 117).' },
      { t: 'Aguardar: os gatos abrem sozinhos quando o barco flutua', why: 'O hidrostato só destrava a liberação. Quem abre os gatos é o timoneiro.' },
    ],
    done: 'Os dois gatos abrem juntos, ligados por cabo teleflex, pelo braço de liberação junto ao gato de ré.',
    act: () => { T.hooks = 0 },
    src: `${FD} p. 115, 143`,
  },
  {
    id: 'm2-afasta', kind: 'quiz', title: 'Afastamento', cam: C.timoneiro, gesture: 'reach', dur: 6,
    q: 'Gatos abertos. O que falta?',
    opts: [
      { t: 'Puxar o punho da boça para soltá-la e afastar-se do navio', ok: true },
      { t: 'Desligar o motor e aguardar o resgate junto ao costado', why: 'A baleeira se afasta do navio assim que está livre.' },
      { t: 'Rearmar os gatos', why: 'O rearme é só para o recolhimento (manual, p. 116).' },
      { t: 'Abrir a escotilha lateral para conferir os cabos de queda', why: 'Portas e vigias seguem fechadas.' },
    ],
    done: 'Boça solta, baleeira livre e afastando-se do navio.',
    act: () => { T.painter = 0; T.away = 1 },
    src: `${FD} p. 115`,
  },
]

/** Andar livre pelas rotas de fuga: da baleeira ate as balsas (Deck B) e o bote de resgate (Deck A). */
export const LIVRE: Step[] = [
  { id: 'livre', kind: 'free', title: 'Rotas de fuga', cam: { frame: 'world', p: [-1.5, 1.7, -6.3], t: [-12, 1.35, -5.9], id: 'livre' }, src: 'Gravações do tour 3D do navio e guia de rotas de fuga (fotos de bordo); medidas provisórias' },
]

// Castelo de proa: andar livre e operar com as maos o guincho de ancora (ver sim/anchor.ts).
export const PROA: Step[] = [
  { id: 'proa', kind: 'free', title: 'Guincho de âncora', cam: { frame: 'world', p: [10.2, -3.3 + 1.7, -3.2], t: [17, -3.3 + 1.2, -19], id: 'proa' }, src: 'Descrição de Gilney, gravações do tour 3D e desenhos de âncora, amarra e mordente (navio irmão, casco 1907); tempos e botoeira provisórios' },
]
