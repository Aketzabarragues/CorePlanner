import clsx from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Composicion de clases: junta los valores de `clsx` (cadenas, arrays,
 * objetos) y resuelve los conflictos con `twMerge`.
 *
 * No hace falta extender `twMerge` con grupos propios: las plantillas usan
 * la escala estandar de Tailwind (`text-xs`/`text-sm`, `rounded-lg`/
 * `rounded-md`/`rounded-full`, `shadow-sm`/`shadow-lg`, `bg-card`,
 * `text-foreground`, ...), que `twMerge` ya conoce y resuelve por grupo.
 */

/**
 * Combina clases CSS con resolucion de conflictos.
 *
 * Mismo contrato que `clsx` (cadenas, arrays, objetos condicionales) y
 * despues `twMerge`: si dos clases del mismo grupo aparecen, se queda la
 * ultima; grupos distintos conviven.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}