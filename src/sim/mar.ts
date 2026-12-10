// Estado do mar em volta do navio, usado pela malha do mar e pelo bote de resgate (Gilney, 10/12/2026: "crie ondas no mar que
// passam pelo local para mostrar a dificuldade da manobra").
// PROVISORIO (NAO informado por Gilney): altura, comprimento, periodo e direcao das ondas. Aqui: marulho de fundo (o que ja havia)
// mais um trem de ondas de cerca de 28 m de comprimento e 4,2 s de periodo (relacao de aguas profundas), que vem em grupos e
// caminha para vante e para fora do bordo do bote, com ate cerca de 0,4 m de amplitude.
const KX = 0.2, KZ = 0.1, KM = Math.hypot(KX, KZ), W = Math.sqrt(9.81 * KM)
/** Direcao para onde as ondas caminham (unitario, referencial do simulador). */
export const RUMO_ONDA: [number, number] = [KX / KM, KZ / KM]
/** Elevacao da superficie (m) no ponto (x, z) do simulador, no instante t. */
export function onda(x: number, z: number, t: number) {
  const g = 0.5 + 0.5 * Math.sin((0.03 * (KX * x + KZ * z)) / KM - 0.1 * t), a = 0.08 + 0.34 * g * g
  return 0.2 * Math.sin(x * 0.11 + t * 0.9) + 0.14 * Math.sin(z * 0.17 - t * 0.7) + 0.07 * Math.sin((x + z) * 0.31 + t * 1.4) + a * Math.sin(KX * x + KZ * z - W * t)
}
