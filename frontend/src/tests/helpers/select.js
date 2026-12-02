import { flushPromises } from '@vue/test-utils'

/**
 * Helper para elegir una opcion en un `ui/select` de reka-ui bajo jsdom.
 *
 * Secuencia real que funciona (verificada en `src/tests/ui.spec.js`):
 *
 * 1. El disparador (`role="combobox"`) se abre con `pointerdown`: reka
 *    registra el handler en `onPointerdown`, no en `click`. Un `click`
 *    simple no abre la lista.
 * 2. La lista viaja a un portal en `document.body` (fuera del wrapper de
 *    VTU), con `role="listbox"`; cada opcion lleva `role="option"`.
 * 3. La opcion se elige con un `click` (handler `onClick` del
 *    SelectItem): `reka` lo trata como "clic virtual" cuando `detail` es 0,
 *    que es el valor por defecto de un evento despachado a mano.
 *
 * El `value` del item NO se pinta en el DOM (no hay `data-value`), asi que
 * la busqueda va por el texto visible de la opcion.
 *
 * Si la lista ya esta abierta, no se vuelve a abrir: el `pointerdown` del
 * disparador la cerraria.
 *
 * @param {import('@vue/test-utils').VueWrapper} wrapper Wrapper del componente que contiene el disparador.
 * @param {{ testid: string, valor: string }} opciones `testid` del disparador
 *   (atributo `data-testid`) y `valor`, el texto visible de la opcion.
 * @returns {Promise<HTMLElement>} El elemento DOM de la opcion elegida.
 */
export async function elegirOpcion(wrapper, { testid, valor }) {
  const disparador = wrapper.find(`[data-testid="${testid}"]`)
  if (!disparador.exists()) {
    throw new Error(`elegirOpcion: no se encontro el disparador [data-testid="${testid}"]`)
  }

  if (!opcionesEnElBody().length) {
    await disparador.trigger('pointerdown')
    await flushPromises()
  }

  const opciones = opcionesEnElBody()
  const opcion = opciones.find((el) => el.textContent.trim() === valor)
  if (!opcion) {
    const disponibles = opciones.map((el) => el.textContent.trim())
    throw new Error(
      `elegirOpcion: no se encontro la opcion "${valor}" en document.body; ` +
        `disponibles: ${JSON.stringify(disponibles)}`,
    )
  }

  await clic(opcion)
  await flushPromises()

  return opcion
}

/**
 * Abre el desplegable y devuelve sus opciones.
 *
 * Las opciones solo existen en el DOM con la lista abierta: para afirmarlas
 * hay que abrirla primero.
 */
export async function abrirOpciones(wrapper, testid) {
  const disparador = wrapper.find(`[data-testid="${testid}"]`)
  if (!disparador.exists()) {
    throw new Error(`abrirOpciones: no se encontro el disparador [data-testid="${testid}"]`)
  }
  await disparador.trigger('pointerdown')
  await flushPromises()
  return opcionesEnElBody()
}

// Las opciones del desplegable abierto, en el portal del cuerpo.
function opcionesEnElBody() {
  return [...document.body.querySelectorAll('[role="option"]')]
}

// Devuelve el texto visible actual del select (el SelectValue del trigger).
export function valorSeleccionado(wrapper, testid) {
  const disparador = wrapper.find(`[data-testid="${testid}"]`)
  if (!disparador.exists()) {
    throw new Error(`valorSeleccionado: no se encontro el disparador [data-testid="${testid}"]`)
  }
  return disparador.text().trim()
}

// Dispara un click en un elemento del portal (fuera del wrapper de VTU).
// detail: 0 es el camino de "clic virtual" que reka reconoce en el handler
// onClick del SelectItem.
async function clic(el) {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }))
}
