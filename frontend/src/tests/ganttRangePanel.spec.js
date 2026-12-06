import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

import GanttRangePanel from '../components/gantt/GanttRangePanel.vue'
import { addDays, diffDays, parseIsoDate, toIsoDate } from '../utils/ganttScale'
import { localDateKey } from '../utils/month'
import { isoWeekKey, weekMonday } from '../utils/weeks'

/**
 * Con el Popover el contenido del panel vive en un portal de `document.body`,
 * fuera del arbol del componente: las consultas van por ahi y el montaje se
 * engancha al cuerpo para que el disparador este en el DOM de verdad.
 */
const montados = []

function montar(props = {}) {
  const wrapper = mount(GanttRangePanel, { props, attachTo: document.body })
  montados.push(wrapper)
  return wrapper
}

afterEach(() => {
  while (montados.length) montados.pop().unmount()
})

/** El panel abierto, o null si no hay ninguno. */
function panel() {
  return document.body.querySelector('[data-testid="gantt-range-panel"]')
}

/**
 * Si el panel esta abierto.
 *
 * Lo dice su `data-state`: `open` mientras esta abierto y `closed` cuando se
 * cierra. No se mira que el elemento salga del DOM, porque reka lo deja un
 * momento mientras sale la animacion.
 */
function abierto() {
  return panel()?.getAttribute('data-state') === 'open'
}

/** Elemento del portal por su data-testid. */
function delPortal(testId) {
  return document.body.querySelector(`[data-testid="${testId}"]`)
}

/**
 * Pulsar fuera del panel.
 *
 * El Popover de reka cierra al pulsar fuera con `pointerdown`, no con
 * `click`: se despacha el evento que escucha de verdad. El listener de
 * `document` se registra en un `setTimeout(0)`, asi que antes hay que dejar
 * pasar un macrotask.
 */
async function clicFuera() {
  await new Promise((resolver) => setTimeout(resolver, 0))
  const elemento = document.createElement('div')
  document.body.appendChild(elemento)
  elemento.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
  elemento.remove()
  await flushPromises()
}

describe('GanttRangePanel', () => {
  it('abre al pulsar el boton y se cierra al pulsar fuera', async () => {
    const wrapper = montar()
    expect(abierto()).toBe(false)

    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    expect(abierto()).toBe(true)

    await clicFuera()
    expect(abierto()).toBe(false)
  })

  it('reabrir lo rellena con el rango de las props', async () => {
    const wrapper = montar({ desde: '2026-11-02', hasta: '2026-11-15', texto: 'Del 2 de noviembre al 15 de noviembre' })

    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()

    expect(delPortal('gantt-range-from').value).toBe('2026-11-02')
    expect(delPortal('gantt-range-to').value).toBe('2026-11-15')
    expect(delPortal('gantt-range-texto').textContent).toBe('Del 2 de noviembre al 15 de noviembre')
    expect(delPortal('gantt-range-modo').textContent).toBe('Rango elegido')
  })

  it('el contador del boton suma los dias del rango elegido', () => {
    const wrapper = montar({ desde: '2026-11-02', hasta: '2026-11-15' })
    expect(wrapper.get('[data-testid="gantt-range-days"]').text()).toBe('14')

    const sinRango = montar()
    expect(sinRango.find('[data-testid="gantt-range-days"]').exists()).toBe(false)
  })

  it('Aplicar emite las dos fechas y cierra el panel', async () => {
    const wrapper = montar()

    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    delPortal('gantt-range-from').value = '2026-11-05'
    delPortal('gantt-range-from').dispatchEvent(new Event('input', { bubbles: true }))
    delPortal('gantt-range-to').value = '2026-11-10'
    delPortal('gantt-range-to').dispatchEvent(new Event('input', { bubbles: true }))
    await delPortal('gantt-range-apply').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('aplicar')).toEqual([[{ desde: '2026-11-05', hasta: '2026-11-10' }]])
    expect(abierto()).toBe(false)
  })

  it('con un extremo sin fecha no emite y avisa en el panel', async () => {
    const wrapper = montar()

    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    delPortal('gantt-range-from').value = '2026-11-05'
    delPortal('gantt-range-from').dispatchEvent(new Event('input', { bubbles: true }))
    await delPortal('gantt-range-apply').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(delPortal('gantt-range-error').textContent).toBe('Elige las dos fechas del rango.')
    expect(wrapper.emitted('aplicar')).toBeUndefined()
    expect(abierto()).toBe(true)
  })

  it('con el rango al reves no emite y avisa en el panel', async () => {
    const wrapper = montar()

    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    delPortal('gantt-range-from').value = '2026-11-10'
    delPortal('gantt-range-from').dispatchEvent(new Event('input', { bubbles: true }))
    delPortal('gantt-range-to').value = '2026-11-05'
    delPortal('gantt-range-to').dispatchEvent(new Event('input', { bubbles: true }))
    await delPortal('gantt-range-apply').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(delPortal('gantt-range-error').textContent).toBe(
      'El rango está al revés: la fecha inicial es posterior a la final.',
    )
    expect(wrapper.emitted('aplicar')).toBeUndefined()
  })

  it('Todo el plan emite rango vacio', async () => {
    const wrapper = montar()

    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    await delPortal('gantt-range-shortcut-plan').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('aplicar')).toEqual([[{ desde: '', hasta: '' }]])
    expect(abierto()).toBe(false)
  })

  it('Esta semana emite la semana ISO en curso, de lunes a domingo', async () => {
    const lunes = weekMonday(isoWeekKey(parseIsoDate(localDateKey())))
    const esperado = { desde: toIsoDate(lunes), hasta: toIsoDate(addDays(lunes, 6)) }

    const wrapper = montar()
    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    await delPortal('gantt-range-shortcut-week').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('aplicar')).toEqual([[esperado]])
    // El lunes es lunes y el domingo es domingo: la semana ISO entera.
    expect(parseIsoDate(esperado.desde).getUTCDay()).toBe(1)
    expect(parseIsoDate(esperado.hasta).getUTCDay()).toBe(0)
  })

  it('Este mes emite el mes natural, del dia 1 al ultimo', async () => {
    const hoy = parseIsoDate(localDateKey())
    const primero = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), 1))
    const ultimo = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + 1, 0))
    const esperado = { desde: toIsoDate(primero), hasta: toIsoDate(ultimo) }

    const wrapper = montar()
    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    await delPortal('gantt-range-shortcut-month').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('aplicar')).toEqual([[esperado]])
    expect(parseIsoDate(esperado.desde).getUTCDate()).toBe(1)
    expect(parseIsoDate(esperado.hasta).getUTCDate()).toBe(ultimo.getUTCDate())
    expect(diffDays(parseIsoDate(esperado.desde), parseIsoDate(esperado.hasta)) + 1).toBe(ultimo.getUTCDate())
  })

  it('Próximas 4 semanas emite hoy mas 28 dias naturales', async () => {
    const hoy = parseIsoDate(localDateKey())
    const esperado = { desde: toIsoDate(hoy), hasta: toIsoDate(addDays(hoy, 27)) }

    const wrapper = montar()
    await wrapper.get('[data-testid="gantt-toggle-range"]').trigger('click')
    await flushPromises()
    await delPortal('gantt-range-shortcut-4weeks').dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('aplicar')).toEqual([[esperado]])
    expect(parseIsoDate(esperado.desde).getTime()).toBe(hoy.getTime())
    expect(diffDays(parseIsoDate(esperado.desde), parseIsoDate(esperado.hasta))).toBe(27)
  })
})