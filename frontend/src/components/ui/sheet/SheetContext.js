import { inject, provide } from 'vue'

/**
 * Contexto del panel lateral.
 *
 * El `Sheet` lo crea con su prop `modal` y el `SheetContent` lo lee para
 * saber si tiene que pintar el velo de fondo y si el clic fuera debe cerrar.
 * Un panel no modal deja el fondo vivo: la matriz de capacidad lo usa para
 * que las celdas de al lado sigan recibiendo el arrastre de una tarea.
 */
const CLAVE = Symbol('sheet-context')

/** Crea el contexto del panel y lo deja disponible a los hijos. */
export function provideSheetContext(modal) {
  provide(CLAVE, { modal })
}

/** Lee el contexto del panel. Lanza si no hay un `Sheet` por encima. */
export function injectSheetContext() {
  const contexto = inject(CLAVE, null)
  if (!contexto) {
    throw new Error('SheetContent debe estar dentro de un Sheet.')
  }
  return contexto
}
