import clsx from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * Composicion de clases: junta los valores de `clsx` (cadenas, arrays,
 * objetos) y resuelve los conflictos con `twMerge` extendido con los grupos
 * propios del proyecto.
 *
 * El `twMerge` plano no conoce los tokens de `tailwind.config.js`:
 * `text-cp-sm` se clasifica como color de texto (el grupo `text-color`
 * acepta cualquier valor) y choca con `text-texto`, descartando una de las
 * dos. Aqui se declaran las clases propias en sus grupos reales para que
 * dentro de un mismo grupo gane la ultima y grupos distintos convivan.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      /* Tamanos de letra de `tailwind.config.js`: prefijo cp- para no pisar
         text-xs / text-sm / text-base de Tailwind. */
      'font-size': [{ text: ['cp-micro', 'cp-xs', 'cp-sm', 'cp-base', 'cp-titulo', 'cp-kpi', 'cp-display'] }],
      /* Radios propios; lg / md / sm del config son de Tailwind. */
      rounded: [{ rounded: ['tarjeta', 'control', 'pastilla', 'avatar'] }],
      /* Sombras propias del sistema de tokens. */
      shadow: [{ shadow: ['tarjeta', 'control', 'primaria', 'flotante', 'foco'] }],
    },
  },
})

/**
 * Combina clases CSS con resolucion de conflictos.
 *
 * Mismo contrato que `clsx` (cadenas, arrays, objetos condicionales) y
 * despues `twMerge` extendido: si dos clases del mismo grupo aparecen,
 * se queda la ultima; grupos distintos conviven.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
