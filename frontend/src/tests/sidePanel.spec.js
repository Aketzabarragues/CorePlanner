import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'

import SidePanel from '../components/common/SidePanel.vue'

let montajes = []

function montar(props = {}) {
  const wrapper = mount(SidePanel, {
    props: { open: true, title: 'Detalle', ...props },
    slots: { default: '<p data-testid="contenido">Contenido</p>' },
    attachTo: document.body,
  })
  montajes.push(wrapper)
  return wrapper
}

/** El dialogo vive en un portal, al final del cuerpo. */
function dialogo() {
  return document.body.querySelector('[role="dialog"]')
}

afterEach(() => {
  for (const wrapper of montajes) wrapper.unmount()
  montajes = []
  document.body.innerHTML = ''
  document.body.style.overflow = ''
})

describe('SidePanel', () => {
  it('es un dialogo con su titulo', async () => {
    montar()
    await flushPromises()

    const panel = dialogo()
    expect(panel).not.toBeNull()
    // El nombre accesible lo da el titulo, con aria-labelledby.
    expect(panel.getAttribute('aria-labelledby')).toBeTruthy()
    expect(document.getElementById(panel.getAttribute('aria-labelledby')).textContent).toContain(
      'Detalle',
    )
    expect(panel.textContent).toContain('Detalle')
  })

  it('el contenido va dentro del panel', async () => {
    montar()
    await flushPromises()

    expect(dialogo().querySelector('[data-testid="contenido"]')).not.toBeNull()
  })

  it('cerrado no se ve', async () => {
    montar({ open: false })
    await flushPromises()

    expect(dialogo()).toBeNull()
  })

  it('Esc pide el cierre', async () => {
    const wrapper = montar()
    await flushPromises()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()

    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('el boton Cerrar pide el cierre', async () => {
    const wrapper = montar()
    await flushPromises()

    await document.body.querySelector('[data-testid="side-panel-close"]').click()
    await flushPromises()

    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('el subtitulo va bajo el titulo', async () => {
    montar({ subtitle: '48 h de 40 h base' })
    await flushPromises()

    const texto = dialogo().textContent
    expect(texto).toContain('Detalle')
    expect(texto).toContain('48 h de 40 h base')
  })

  it('sin subtitulo no sale un parrafo vacio', async () => {
    montar()
    await flushPromises()

    expect(document.body.querySelector('[data-testid="side-panel-subtitle"]')).toBeNull()
  })

  it('el fondo deja de desplazarse mientras esta abierto', async () => {
    montar()
    await flushPromises()

    expect(document.body.style.overflow).toBe('hidden')
  })

  it('el panel no modal deja el fondo vivo: sin velo y sin scroll bloqueado', async () => {
    montar({ modal: false })
    await flushPromises()

    // Sin velo: el fondo se sigue viendo.
    expect(document.body.innerHTML).not.toContain('bg-black/40')
    // Sin scroll bloqueado: las celdas de al lado siguen usables.
    expect(document.body.style.overflow).toBe('')
    // El panel sigue abierto y con su contenido.
    expect(dialogo()).not.toBeNull()
    expect(dialogo().querySelector('[data-testid="contenido"]')).not.toBeNull()
  })
})
