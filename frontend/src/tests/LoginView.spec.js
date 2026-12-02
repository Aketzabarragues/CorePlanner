import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import LoginView from '../views/LoginView.vue'
import { useAuthStore } from '../stores/auth'
import { useBrandingStore } from '../stores/branding'

const Empty = { render: () => null }

function jsonResponse(payload, ok = true, status = 200) {
  return { ok, status, json: async () => payload }
}

function setupFetch(loginOk = true) {
  global.fetch = vi.fn(async (url) => {
    if (url.endsWith('/auth/login')) {
      if (!loginOk) return jsonResponse({ detail: 'Credenciales invalidas' }, false, 401)
      return jsonResponse({
        access_token: 'tok-demo',
        token_type: 'bearer',
        user: { id: 9, name: 'Admin', email: 'admin@example.com', is_global_admin: true },
      })
    }
    return jsonResponse({ detail: 'no encontrado' }, false, 404)
  })
}

async function mountLogin(path = '/login') {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Empty },
      { path: '/login', name: 'login', component: Empty },
      { path: '/projects/:id/capacity', name: 'capacity', component: Empty },
    ],
  })
  await router.push(path)
  await router.isReady()
  const wrapper = mount(LoginView, { global: { plugins: [pinia, router] } })
  await flushPromises()
  return { wrapper, router, pinia }
}

describe('LoginView', () => {
  beforeEach(() => {
    localStorage.clear()
    setupFetch()
  })

  it('muestra el formulario cuando no hay sesion', async () => {
    const { wrapper } = await mountLogin()

    expect(wrapper.find('form').exists()).toBe(true)
    expect(wrapper.find('input[type=email]').exists()).toBe(true)
  })

  it('entra y guarda el token', async () => {
    const { wrapper } = await mountLogin()

    await wrapper.find('input[type=email]').setValue('admin@example.com')
    await wrapper.find('input[type=password]').setValue('coreplanner')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(localStorage.getItem('coreplanner_token')).toBe('tok-demo')
    expect(useAuthStore().user.name).toBe('Admin')
  })

  it('vuelve a la vista que se quiso abrir antes del acceso', async () => {
    const { wrapper, router } = await mountLogin('/login?next=/projects/1/capacity')

    await wrapper.find('input[type=email]').setValue('admin@example.com')
    await wrapper.find('input[type=password]').setValue('coreplanner')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/projects/1/capacity')
  })

  it('ignora un destino que no es una ruta interna', async () => {
    const { wrapper, router } = await mountLogin('/login?next=https://ejemplo.com')

    await wrapper.find('input[type=email]').setValue('admin@example.com')
    await wrapper.find('input[type=password]').setValue('coreplanner')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
  })

  it('con sesion guardada entra sin mostrar el formulario', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    useAuthStore().setSession('tok', { id: 9, name: 'Admin' })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component: Empty },
        { path: '/login', name: 'login', component: Empty },
      ],
    })
    await router.push('/login')
    await router.isReady()
    const wrapper = mount(LoginView, { global: { plugins: [pinia, router] } })
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/')
  })

  it('la tarjeta, los campos y el boton primario usan la piel de tokens', async () => {
    const { wrapper } = await mountLogin()

    expect(wrapper.find('form').classes()).toContain('rounded-tarjeta')
    expect(wrapper.find('form').classes()).toContain('border-borde')
    expect(wrapper.find('form').classes()).toContain('bg-tarjeta')
    expect(wrapper.find('form').classes()).toContain('shadow-tarjeta')

    const email = wrapper.find('input[type=email]')
    expect(email.classes()).toContain('rounded-control')
    expect(email.classes()).toContain('border-borde-fuerte')
    expect(email.classes()).toContain('bg-tarjeta-suave')
    expect(email.classes()).toContain('text-cp-sm')

    const boton = wrapper.find('button[type=submit]')
    expect(boton.classes()).toContain('bg-primario-fuerte')
    expect(boton.classes()).toContain('text-sobre-primario')
    expect(boton.classes()).toContain('shadow-primaria')
  })

  it('muestra el error si las credenciales no valen', async () => {
    setupFetch(false)
    const { wrapper } = await mountLogin()

    await wrapper.find('input[type=email]').setValue('admin@example.com')
    await wrapper.find('input[type=password]').setValue('mala')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('Credenciales invalidas')
  })

  it('sin marca propia pinta la marca por defecto y el texto por defecto', async () => {
    const { wrapper } = await mountLogin()

    expect(wrapper.find('img').attributes('src')).toBe('/favicon.svg')
    expect(wrapper.find('h1').text()).toBe('CorePlanner')
    expect(wrapper.text()).toContain('Acceso al gestor de capacidad.')
  })

  it('con logo propio de acceso pinta ese logo', async () => {
    const { wrapper, pinia } = await mountLogin()
    useBrandingStore(pinia).loginLogoUrlProp = '/uploads/branding/login.webp?v=7'
    await flushPromises()

    expect(wrapper.find('img').attributes('src')).toBe('/uploads/branding/login.webp?v=7')
  })

  it('con nombre propio y sin logo pinta la inicial en un badge', async () => {
    const { wrapper, pinia } = await mountLogin()
    useBrandingStore(pinia).appNameProp = 'Planta Norte'
    await flushPromises()

    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('h1').text()).toBe('Planta Norte')
    // El badge lleva solo la inicial del nombre, no el nombre entero.
    expect(wrapper.find('span.rounded-control').text()).toBe('P')
  })

  it('con nombre propio pinta el mensaje de acceso configurado', async () => {
    const { wrapper, pinia } = await mountLogin()
    const branding = useBrandingStore(pinia)
    branding.appNameProp = 'Planta Norte'
    branding.loginMessageProp = 'Acceso al planificador de planta.'
    await flushPromises()

    expect(wrapper.text()).toContain('Acceso al planificador de planta.')
  })
})
