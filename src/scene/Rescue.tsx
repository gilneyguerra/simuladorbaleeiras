import { useMemo } from 'react'
import { STG } from '../sim/dims'
import { modelo } from './modelos'

/** Bote de resgate rapido Stinger Jet. Fonte: Final Drawings p. 48 (NB5719) e p. 54 (NB5717); manual do bote p. 378-391.
 *  O bote inteiro (casco, defensa, console, assentos, arco de re, hidrojato, arranjo de icamento e equipamento) vem do
 *  modelo 3D src/modelos/bote-resgate-stinger.glb, gerado por tools/modelos/bote.mjs. Dimensoes em src/sim/dims.ts (STG). */
export { STG }

export function Stinger() {
  const raiz = useMemo(() => modelo('bote').raiz, [])
  return <primitive object={raiz} />
}
