import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import BrandingPanel from '../components/settings/BrandingPanel.vue'
import { useBrandingStore } from '../stores/branding'

const MARCA_INICIAL = {
  app_name: null,
  logo_url: null,
  login_logo_url: null,
  login_message: null,
}

const MARCA_CON_LOGO = {
  app_name: 'Planta Norte',
  logo_url: '/uploads/branding/logo.png?v=1',
  login_logo_url: null,
  login_message: null,
}

function jsonResponse(payload, ok = true, status = 200) {
  return { ok, status, json: async () => payload }
}

function setupFetch({ uploadError = null, marca = MARCA_INICIAL } = {}) {
  // `marca` es mutable: el PATCH la muta y el GET siguiente devuelve lo
  // cambiado, como el backend real.
  const estado = { ...marca }
  global.fetch = vi.fn(async (url, options = {}) => {
    const metodo = options.method ?? 'GET'
    if (url.endsWith('/auth/login')) {
      return jsonResponse({
        access_token: 'tok',
        token_type: 'bearer',
        user: { id: 9, name: 'Admin', email: 'admin@example.com', company_role: 'gerente' },
      })
    }
    if (url.endsWith('/branding/logo?slot=app')) {
      if (metodo === 'POST') {
        if (uploadError) return jsonResponse({ detail: uploadError }, false, 422)
        estado.logo_url = '/uploads/branding/logo.png?v=1'
        return jsonResponse(estado)
      }
      if (metodo === 'DELETE') {
        estado.logo_url = null
        return { ok: true, status: 204, text: async () => '' }
      }
    }
    if (url.endsWith('/branding') && metodo === 'PATCH') {
      Object.assign(estado, JSON.parse(options.body))
      return jsonResponse(estado)
    }
    if (url.endsWith('/branding')) {
      return jsonResponse(estado)
    }
    return jsonResponse({ detail: 'no encontrado' }, false, 404)
  })
}

async function mountPanel(fetchOptions = {}) {
  setupFetch(fetchOptions)
  const pinia = createPinia()
  setActivePinia(pinia)
  // Lo que haria main.js al arrancar: la marca ya esta cargada cuando
  // el gerente abre la pestana.
  await useBrandingStore().load()
  const wrapper = mount(BrandingPanel, { global: { plugins: [pinia] } })
  await flushPromises()
  return wrapper
}

function fichero(nombre, bytes, tipo = 'image/png') {
  return new File([new Uint8Array(bytes)], nombre, { type: tipo })
}

function subir(wrapper, testid, archivo) {
  const input = wrapper.find(`[data-testid="${testid}"]`)
  Object.defineProperty(input.element, 'files', { value: [archivo], configurable: true })
  return input.trigger('change')
}

describe('BrandingPanel', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('subir un fichero valido llama al endpoint de subida y refresca la marca', async () => {
    const wrapper = await mountPanel()
    const archivo = fichero('logo.png', 2048)

    await subir(wrapper, 'branding-logo-file', archivo)
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(
      ([url, options]) => url.endsWith('/branding/logo?slot=app') && options.method === 'POST',
    )
    expect(llamada).toBeTruthy()
    expect(llamada[1].body).toBeInstanceOf(FormData)
    expect(llamada[1].body.get('file')).toBe(archivo)
    // El store se refresca con lo que devuelve la subida.
    expect(useBrandingStore().logoUrl).toBe('/uploads/branding/logo.png?v=1')
    expect(wrapper.find('[data-testid="logo-preview"]').attributes('src')).toBe(
      '/uploads/branding/logo.png?v=1',
    )
  })

  it('no sube un fichero que supera 512 KB y avisa en linea', async () => {
    const wrapper = await mountPanel()

    await subir(wrapper, 'branding-logo-file', fichero('logo-grande.png', 512 * 1024 + 1))
    await flushPromises()

    expect(
      global.fetch.mock.calls.some(
        ([url, options]) => url.includes('/branding/logo') && options.method === 'POST',
      ),
    ).toBe(false)
    expect(wrapper.find('[data-testid="branding-error"]').text()).toContain(
      'El logo no puede superar 512 KB.',
    )
  })

  it('el 422 del backend se ve en el banner en linea', async () => {
    const wrapper = await mountPanel({
      uploadError: 'El fichero no es una imagen válida (PNG, JPEG, WebP o SVG).',
    })

    await subir(wrapper, 'branding-logo-file', fichero('logo.bin', 128))
    await flushPromises()

    const banner = wrapper.find('[data-testid="branding-error"]')
    expect(banner.exists()).toBe(true)
    expect(banner.text()).toContain('El fichero no es una imagen válida')
  })

  it('Quitar logo llama al DELETE y refresca la marca', async () => {
    const wrapper = await mountPanel({ marca: MARCA_CON_LOGO })

    const boton = wrapper.find('[data-testid="branding-quitar-logo"]')
    expect(boton.exists()).toBe(true)
    await boton.trigger('click')
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(
      ([url, options]) => url.endsWith('/branding/logo?slot=app') && options.method === 'DELETE',
    )
    expect(llamada).toBeTruthy()
    expect(useBrandingStore().logoUrl).toBeNull()
  })

  it('guardar el nombre llama al PATCH con app_name', async () => {
    const wrapper = await mountPanel()
    await wrapper.find('[data-testid="branding-nombre"]').setValue('Planta Norte')
    await wrapper.find('[data-testid="branding-guardar-nombre"]').trigger('click')
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(
      ([url, options]) => url.endsWith('/branding') && options.method === 'PATCH',
    )
    expect(llamada).toBeTruthy()
    expect(JSON.parse(llamada[1].body)).toEqual({ app_name: 'Planta Norte' })
    expect(useBrandingStore().appName).toBe('Planta Norte')
  })

  it('guardar el mensaje llama al PATCH con login_message', async () => {
    const wrapper = await mountPanel()
    await wrapper.find('[data-testid="branding-mensaje"]').setValue('Acceso a planta.')
    await wrapper.find('[data-testid="branding-guardar-mensaje"]').trigger('click')
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(
      ([url, options]) => url.endsWith('/branding') && options.method === 'PATCH',
    )
    expect(llamada).toBeTruthy()
    expect(JSON.parse(llamada[1].body)).toEqual({ login_message: 'Acceso a planta.' })
    expect(useBrandingStore().loginMessage).toBe('Acceso a planta.')
  })
})
