import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { brandingApi } from '../api/client'
import { useBrandingStore } from '../stores/branding'

function linkIcon() {
  const link = document.createElement('link')
  link.rel = 'icon'
  link.href = '/favicon.svg'
  document.head.appendChild(link)
  return link
}

describe('store de marca', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
  })

  afterEach(() => {
    document.head.querySelectorAll('link[rel="icon"]').forEach((link) => link.remove())
  })

  it('va a los valores por defecto sin respuesta del backend', () => {
    const store = useBrandingStore()

    expect(store.appName).toBe('CorePlanner')
    expect(store.appNameProp).toBeNull()
    expect(store.nombrePropio).toBe(false)
    expect(store.inicial).toBeNull()
    expect(store.logoUrl).toBeNull()
    expect(store.loginLogoUrl).toBeNull()
    expect(store.loginMessage).toBe('Acceso al gestor de capacidad.')
    expect(store.loginMessageProp).toBeNull()
    expect(store.faviconPorDefecto).toBe('/favicon.svg')
  })

  it('load() rellena la marca con lo que devuelve el backend', async () => {
    vi.spyOn(brandingApi, 'get').mockResolvedValue({
      app_name: 'Planta Norte',
      logo_url: '/uploads/branding/logo.png?v=170',
      login_logo_url: '/uploads/branding/login.webp?v=170',
      login_message: 'Acceso al planificador de planta.',
    })
    const store = useBrandingStore()

    await store.load()

    expect(store.appName).toBe('Planta Norte')
    expect(store.appNameProp).toBe('Planta Norte')
    expect(store.nombrePropio).toBe(true)
    expect(store.inicial).toBe('P')
    expect(store.logoUrl).toBe('/uploads/branding/logo.png?v=170')
    expect(store.loginLogoUrl).toBe('/uploads/branding/login.webp?v=170')
    expect(store.loginMessage).toBe('Acceso al planificador de planta.')
  })

  it('load() que falla conserva los valores por defecto y no relanza', async () => {
    const fallo = new Error('sin red')
    vi.spyOn(brandingApi, 'get').mockRejectedValue(fallo)
    const store = useBrandingStore()

    await expect(store.load()).resolves.toBeUndefined()

    expect(store.appName).toBe('CorePlanner')
    expect(store.logoUrl).toBeNull()
    expect(store.inicial).toBeNull()
    expect(store.loginMessage).toBe('Acceso al gestor de capacidad.')
  })

  it('load() normaliza los campos vacios a null', async () => {
    vi.spyOn(brandingApi, 'get').mockResolvedValue({
      app_name: '   ',
      logo_url: null,
      login_logo_url: '',
      login_message: null,
    })
    const store = useBrandingStore()

    await store.load()

    expect(store.appName).toBe('CorePlanner')
    expect(store.inicial).toBeNull()
    expect(store.loginLogoUrl).toBeNull()
    expect(store.loginMessage).toBe('Acceso al gestor de capacidad.')
  })

  it('loginLogoUrl cae al logo de la aplicacion si no hay logo de acceso propio', async () => {
    vi.spyOn(brandingApi, 'get').mockResolvedValue({
      app_name: null,
      logo_url: '/uploads/branding/logo.svg?v=3',
      login_logo_url: null,
      login_message: null,
    })
    const store = useBrandingStore()

    await store.load()

    expect(store.loginLogoUrl).toBe('/uploads/branding/logo.svg?v=3')
  })

  it('aplicarADocumento() fija el titulo y el icono al logo propio', () => {
    const store = useBrandingStore()
    store.appNameProp = 'Planta Norte'
    store.logoUrl = '/uploads/branding/logo.png?v=9'
    const link = linkIcon()

    store.aplicarADocumento()

    expect(document.title).toBe('Planta Norte')
    expect(link.href).toBe(window.location.origin + '/uploads/branding/logo.png?v=9')
  })

  it('aplicarADocumento() deja el icono por defecto sin logo propio', () => {
    const store = useBrandingStore()
    store.appNameProp = 'Planta Norte'
    const link = linkIcon()

    store.aplicarADocumento()

    expect(document.title).toBe('Planta Norte')
    expect(link.href).toBe(window.location.origin + '/favicon.svg')
  })
})
