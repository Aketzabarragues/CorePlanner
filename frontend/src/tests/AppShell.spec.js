import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import AppShell from '../components/AppShell.vue'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const Empty = { render: () => null }

/** Cuenta los montajes de la vista, para comprobar que se vuelve a montar. */
let mounts = 0
const Tracked = {
  render: () => null,
  mounted() {
    mounts += 1
  },
}

const projects = [
  { id: 1, name: 'Linea Pasteurizadora SIVE', status: 'active', department_id: 1 },
  { id: 2, name: 'Red de tuberias linea 2', status: 'on_hold', department_id: 2 },
]

const departments = [
  { id: 1, name: 'Automatización & SCADA', manager_id: 1, manager_name: 'Ana' },
  { id: 2, name: 'Oficina Técnica / EPLAN', manager_id: 3, manager_name: 'Jorge' },
]

const members = [
  { user_id: 1, name: 'Ana', email: 'ana@example.com', role_id: 1, role_name: 'Project Manager' },
  { user_id: 2, name: 'Sebastián', email: 's@example.com', role_id: 2, role_name: 'Ingeniero' },
]

function jsonResponse(payload, ok = true, status = 200) {
  return { ok, status, json: async () => payload }
}

/** Proyectos en los que la persona puede escribir, para las pruebas de ambito. */
let editableProjectIds = [1, 2]
/** Indica si quien entra es el gerente, para las pruebas de la configuracion. */
let isManager = true

function setupFetch(options = {}) {
  editableProjectIds = options.editable ?? [1, 2]
  isManager = options.manager ?? true
  global.fetch = vi.fn(async (url, options = {}) => {
    if (url.endsWith('/auth/login')) {
      return jsonResponse({
        access_token: 'tok-demo',
        token_type: 'bearer',
        user: {
          id: 9,
          name: 'Sebastián',
          email: 's@example.com',
          is_global_admin: true,
          company_role: 'gerente',
          department_id: 1,
        },
      })
    }
    if (url.endsWith('/me')) {
      return jsonResponse({
        user: {
          id: 9,
          name: 'Sebastián',
          email: 's@example.com',
          is_global_admin: true,
          company_role: 'gerente',
          weekly_base_hours: 40,
          department_id: 1,
        },
        role_label: 'Gerente',
        is_manager: isManager,
        department_name: 'Automatización & SCADA',
        visible_project_ids: [1, 2],
        editable_project_ids: editableProjectIds,
      })
    }
    if (url.endsWith('/departments')) return jsonResponse(departments)
    if (url.endsWith('/projects')) return jsonResponse(projects)
    if (url.includes('/members')) return jsonResponse(members)
    if (url.includes('/tasks') && options.method === 'POST') {
      return jsonResponse({ id: 99, title: 'Tarea nueva' })
    }
    return jsonResponse({ detail: 'no encontrado' }, false, 404)
  })
}

function buildRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Empty },
      { path: '/login', name: 'login', component: Empty },
      { path: '/panel', name: 'panel', component: Empty },
      { path: '/my-work', name: 'my-work', component: Empty },
      { path: '/projects', name: 'projects', component: Empty },
      { path: '/capacity', name: 'capacity', component: Tracked },
      { path: '/gantt', name: 'gantt', component: Empty },
      { path: '/calendar', name: 'calendar', component: Empty },
      { path: '/activity', name: 'activity', component: Empty },
      { path: '/departments', name: 'departments', component: Empty },
      { path: '/people', name: 'people', component: Empty },
      { path: '/configuration', name: 'configuration', component: Empty },
      { path: '/projects/:id', name: 'project', component: Empty },
      { path: '/projects/:id/kanban', name: 'kanban', component: Empty },
      { path: '/projects/:id/tasks', name: 'task-list', component: Empty },
      { path: '/projects/:id/members', name: 'members', component: Empty },
      { path: '/projects/:id/settings', name: 'project-settings', component: Empty },
      { path: '/projects/:id/capacity', name: 'project-capacity', component: Empty },
      { path: '/projects/:id/gantt', name: 'project-gantt', component: Empty },
      { path: '/projects/:id/calendar', name: 'project-calendar', component: Empty },
      { path: '/projects/:id/activity', name: 'project-activity', component: Empty },
    ],
  })
}

/**
 * Simula `window.matchMedia` para los tests del movil.
 *
 * jsdom no implementa `matchMedia`, asi que `useMediaQuery` de `SidebarProvider`
 * no veria ningun media query y montaria siempre la rama de escritorio. El mock
 * responde `matches: true` solo al corte del movil (`max-width: 639px`) y
 * `false` a todo lo demas. Expone los dos pares de registro de eventos
 * (`addEventListener`/`addListener`) porque `@vueuse/core` usa el primero y el
 * segundo queda por compatibilidad; ambos son no-ops, aqui nadie cambia de
 * estado en caliente.
 */
function mockMediaQuery() {
  window.matchMedia = (query) => ({
    matches: query.includes('max-width: 639px'),
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent() {
      return false
    },
  })
}

async function mountShell(path = '/capacity', options = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = buildRouter()
  await router.push(path)
  await router.isReady()
  if (options.mobile) mockMediaQuery()
  const wrapper = mount(AppShell, { global: { plugins: [pinia, router] } })
  await flushPromises()
  await flushPromises()
  await flushPromises()
  return { wrapper, router }
}

/**
 * El lateral, en escritorio y en movil: es el elemento con
 * `data-sidebar="sidebar"` del `Sidebar` de shadcn-vue. En escritorio vive
 * dentro del `wrapper`; en movil es el contenido del `Sheet`, que va por
 * portal en `document.body`.
 */
function lateralDe(wrapper) {
  return wrapper.find('[data-sidebar="sidebar"]')
}

function linkTo(wrapper, label) {
  return wrapper.findAll('a').find((link) => link.text().includes(label))
}

describe('AppShell', () => {
  let matchMediaOriginal

  beforeEach(() => {
    localStorage.clear()
    setupFetch()
    matchMediaOriginal = window.matchMedia
  })

  afterEach(() => {
    // Devuelve el entorno a como estaba: `matchMedia` al estado previo (que
    // en jsdom es ausencia) y el DOM de los portales de reka-ui (el `Sheet`
    // del cajon vive en `document.body`, fuera del `wrapper`).
    if (matchMediaOriginal === undefined) delete window.matchMedia
    else window.matchMedia = matchMediaOriginal
    document.body.innerHTML = ''
  })

  it('muestra el nombre de la aplicacion y su version', async () => {
    const { wrapper } = await mountShell()

    expect(wrapper.text()).toContain('CorePlanner')
    expect(wrapper.text()).toContain('v0.1')
  })

  it('el menu global agrupa las vistas en cuatro grupos', async () => {
    const { wrapper } = await mountShell('/panel')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Mi espacio')
    expect(menu).toContain('Planificación')
    expect(menu).toContain('Organización')
    expect(menu).toContain('Administración')
  })

  it('el menu global tiene las vistas de planificacion y de organizacion', async () => {
    const { wrapper } = await mountShell('/panel')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Panel')
    expect(menu).toContain('Mi trabajo')
    expect(menu).toContain('Capacidad')
    expect(menu).toContain('Gantt')
    expect(menu).toContain('Calendario')
    expect(menu).toContain('Proyectos')
    expect(menu).toContain('Personas y Competencias')
    expect(menu).toContain('Departamentos')
    expect(menu).toContain('Configuración')
  })

  it('el menu global no tiene las vistas del proyecto', async () => {
    const { wrapper } = await mountShell('/panel')

    const menu = lateralDe(wrapper).text()
    expect(menu).not.toContain('Resumen')
    expect(menu).not.toContain('Tablero')
    expect(menu).not.toContain('Miembros')
    expect(menu).not.toContain('Ajustes')
  })

  it('con un proyecto en la ruta se ve el menu del proyecto', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Resumen')
    expect(menu).toContain('Capacidad')
    expect(menu).toContain('Gantt')
    expect(menu).toContain('Calendario')
    expect(menu).toContain('Tablero')
    expect(menu).toContain('Miembros')
    expect(menu).toContain('Ajustes')
  })

  it('con el filtro de la url se sigue viendo el menu global', async () => {
    const { wrapper } = await mountShell('/capacity?project=1')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Panel')
    expect(menu).toContain('Personas y Competencias')
    expect(menu).not.toContain('Tablero')
  })

  it('el menu del proyecto no tiene las vistas de la organizacion', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const menu = lateralDe(wrapper).text()
    expect(menu).not.toContain('Mi trabajo')
    expect(menu).not.toContain('Proyectos')
    expect(menu).not.toContain('Configuración')
  })

  it('desde el tablero la capacidad queda en el espacio del proyecto', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(linkTo(wrapper, 'Capacidad').attributes('href')).toBe('/projects/1/capacity')
  })

  it('las vistas de planificacion del menu de proyecto llevan el id en la ruta', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(linkTo(wrapper, 'Gantt').attributes('href')).toBe('/projects/1/gantt')
    expect(linkTo(wrapper, 'Calendario').attributes('href')).toBe('/projects/1/calendar')
  })

  it('la actividad del menu global no lleva filtro', async () => {
    const { wrapper } = await mountShell('/panel')

    expect(linkTo(wrapper, 'Actividad').attributes('href')).toBe('/activity')
  })

  it('la actividad del menu de proyecto lleva el id en la ruta', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(linkTo(wrapper, 'Actividad').attributes('href')).toBe('/projects/1/activity')
  })

  it('la actividad con el filtro de la url sigue en el espacio global', async () => {
    const { wrapper } = await mountShell('/activity?project=1')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Panel')
    expect(menu).not.toContain('Tablero')
    const barra = wrapper.find('header').text()
    expect(barra).not.toContain('Linea Pasteurizadora SIVE')
  })

  it('las vistas propias del proyecto llevan el id en la ruta', async () => {
    const { wrapper } = await mountShell('/projects/1')

    expect(linkTo(wrapper, 'Tablero').attributes('href')).toBe('/projects/1/kanban')
    expect(linkTo(wrapper, 'Lista').attributes('href')).toBe('/projects/1/tasks')
    expect(linkTo(wrapper, 'Miembros').attributes('href')).toBe('/projects/1/members')
    expect(linkTo(wrapper, 'Ajustes').attributes('href')).toBe('/projects/1/settings')
  })

  it('el boton de volver a vista global lleva al panel', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(wrapper.find('[data-testid="volver-global"]').attributes('href')).toBe('/panel')
  })

  it('con el filtro de la url no hay boton de volver a vista global', async () => {
    const { wrapper } = await mountShell('/capacity?project=1')

    expect(wrapper.find('[data-testid="volver-global"]').exists()).toBe(false)
  })

  it('sin proyecto no hay boton de volver a vista global', async () => {
    const { wrapper } = await mountShell('/panel')

    expect(wrapper.find('[data-testid="volver-global"]').exists()).toBe(false)
  })

  it('la cabecera del menu dice el espacio global', async () => {
    const { wrapper } = await mountShell('/panel')

    const contexto = wrapper.find('[data-testid="sidebar-context"]').text()
    expect(contexto).toContain('Espacio Global')
    expect(contexto).toContain('Toda la organización')
  })

  it('la cabecera del menu dice el proyecto y su departamento', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const contexto = wrapper.find('[data-testid="sidebar-context"]').text()
    expect(contexto).toContain('Proyecto')
    expect(contexto).toContain('Linea Pasteurizadora SIVE')
    expect(contexto).toContain('Automatización & SCADA')
  })

  it('cada entrada del menu lleva a su vista', async () => {
    const { wrapper } = await mountShell()

    expect(linkTo(wrapper, 'Capacidad').attributes('href')).toBe('/capacity')
    expect(linkTo(wrapper, 'Gantt').attributes('href')).toBe('/gantt')
    expect(linkTo(wrapper, 'Calendario').attributes('href')).toBe('/calendar')
    expect(linkTo(wrapper, 'Proyectos').attributes('href')).toBe('/projects')
    expect(linkTo(wrapper, 'Mi trabajo').attributes('href')).toBe('/my-work')
  })

  it('el grupo de administracion solo lo ve el gerente', async () => {
    setupFetch({ manager: false })

    const { wrapper } = await mountShell()

    const menu = lateralDe(wrapper).text()
    expect(menu).not.toContain('Administración')
    expect(linkTo(wrapper, 'Configuración')).toBeUndefined()
  })

  it('en un proyecto la cabecera muestra su nombre y su departamento', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const cabecera = lateralDe(wrapper).text()
    expect(cabecera).toContain('Proyecto')
    expect(cabecera).toContain('Linea Pasteurizadora SIVE')
    expect(cabecera).toContain('Automatización & SCADA')
  })

  it('el rol de empresa aparece en la tarjeta de usuario', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(wrapper.text()).toContain('Gerente')
  })

  it('muestra el alta de tarea cuando hay permiso de escritura', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(wrapper.text()).toContain('Nueva Tarea')
    expect(wrapper.text()).not.toContain('Solo lectura')
  })

  it('un proyecto que solo se puede ver muestra el aviso de solo lectura', async () => {
    setupFetch({ editable: [2] })

    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(wrapper.text()).toContain('Solo lectura')
    expect(wrapper.text()).not.toContain('Nueva Tarea')
  })

  it('nueva tarea solo se ofrece en el espacio del proyecto', async () => {
    const { wrapper: enProyecto } = await mountShell('/projects/1/capacity')

    expect(enProyecto.find('[data-testid="new-task"]').exists()).toBe(true)

    const { wrapper: enGlobal } = await mountShell('/capacity?project=1')

    expect(enGlobal.find('[data-testid="new-task"]').exists()).toBe(false)
  })

  it('marca la vista abierta en el menu lateral', async () => {
    const { wrapper } = await mountShell('/capacity')

    const activo = linkTo(wrapper, 'Capacidad')
    expect(activo.attributes('data-active')).toBe('true')

    const inactivo = linkTo(wrapper, 'Gantt')
    expect(inactivo.attributes('data-active')).toBe('false')

    // El hover y el activo no comparten clases: el hover es suyo y el activo
    // se aplica con la variante `data-[active=true]`. Si un dia el activo
    // heredara la clase del hover, la distincion visual se pierde.
    expect(activo.classes()).toContain('hover:bg-lateral-hover/60')
    expect(activo.classes()).toContain('data-[active=true]:bg-lateral-activo-fondo/20')
    expect(activo.classes()).not.toContain('bg-lateral-activo-fondo/20')
  })

  it('en el tablero se marca la entrada Tablero del menu', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const marcados = lateralDe(wrapper).findAll('a[data-active="true"]')
    expect(marcados).toHaveLength(1)
    expect(marcados[0].text()).toContain('Tablero')
  })

  it('en la lista se marca la entrada Lista del menu', async () => {
    const { wrapper } = await mountShell('/projects/1/tasks')

    const marcados = lateralDe(wrapper).findAll('a[data-active="true"]')
    expect(marcados).toHaveLength(1)
    expect(marcados[0].text()).toContain('Lista')
  })

  it('en el resumen se marca la entrada Resumen del menu', async () => {
    const { wrapper } = await mountShell('/projects/1')

    const marcados = lateralDe(wrapper).findAll('a[data-active="true"]')
    expect(marcados).toHaveLength(1)
    expect(marcados[0].text()).toContain('Resumen')
  })

  it('con la pestana del calendario abierta se marca la configuracion', async () => {
    const { wrapper } = await mountShell('/configuration?tab=calendar')

    const configuracion = lateralDe(wrapper)
      .findAll('a')
      .find((link) => link.text().includes('Configuración'))

    expect(configuracion.attributes('data-active')).toBe('true')
  })

  it('la barra no lleva migas de pan: el contexto queda en el lateral', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(wrapper.find('header nav').exists()).toBe(false)
    const barra = wrapper.find('header').text()
    expect(barra).not.toContain('Tablero')

    const lateral = wrapper.find('[data-testid="sidebar-context"]').text()
    expect(lateral).toContain('Automatización & SCADA')
    expect(lateral).toContain('Linea Pasteurizadora SIVE')
  })

  it('sin proyecto la barra no lleva el nombre de proyecto', async () => {
    const { wrapper } = await mountShell('/capacity')

    const barra = wrapper.find('header').text()
    expect(barra).not.toContain('Capacidad')
    expect(barra).not.toContain('Linea Pasteurizadora SIVE')
  })

  it('muestra la pila de estado del proyecto', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    expect(wrapper.find('header').text()).toContain('Activo')
  })

  it('sin proyecto no hay pila de estado', async () => {
    const { wrapper } = await mountShell('/capacity')

    expect(wrapper.find('header').text()).not.toContain('Activo')
  })

  it('el filtro de la url no cambia el armazon global', async () => {
    const { wrapper } = await mountShell('/capacity?project=2')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Panel')
    expect(menu).toContain('Configuración')
    expect(menu).not.toContain('Tablero')
    expect(wrapper.find('header nav').exists()).toBe(false)
    expect(wrapper.find('[data-testid="volver-global"]').exists()).toBe(false)
  })

  it('en la vista de proyecto el armazon es del proyecto', async () => {
    const { wrapper } = await mountShell('/projects/2/capacity')

    const menu = lateralDe(wrapper).text()
    expect(menu).toContain('Resumen')
    expect(menu).toContain('Tablero')
    expect(menu).not.toContain('Configuración')

    const contexto = wrapper.find('[data-testid="sidebar-context"]').text()
    expect(contexto).toContain('Red de tuberias linea 2')
  })

  it('volver a vista global desde la capacidad lleva sin filtro', async () => {
    const { wrapper } = await mountShell('/projects/2/capacity')

    expect(wrapper.find('[data-testid="volver-global"]').attributes('href')).toBe('/capacity')
  })

  it('volver a vista global desde el gantt del proyecto lleva sin filtro', async () => {
    const { wrapper } = await mountShell('/projects/2/gantt')

    expect(wrapper.find('[data-testid="volver-global"]').attributes('href')).toBe('/gantt')
  })

  it('el menu global no lleva filtro de proyecto', async () => {
    const { wrapper } = await mountShell('/panel')

    expect(linkTo(wrapper, 'Capacidad').attributes('href')).toBe('/capacity')
    expect(linkTo(wrapper, 'Proyectos').attributes('href')).toBe('/projects')
  })

  it('el enlace de la vista abierta conserva su estado', async () => {
    const { wrapper } = await mountShell('/capacity?project=2&mode=porcentaje')

    expect(linkTo(wrapper, 'Capacidad').attributes('href')).toBe(
      '/capacity?project=2&mode=porcentaje',
    )
  })

  it('el boton de colapsar reduce el menu lateral', async () => {
    const { wrapper } = await mountShell()

    const contenedor = wrapper.find('[data-variant="sidebar"]')
    expect(contenedor.attributes('data-state')).toBe('expanded')

    const colapsar = wrapper
      .findAll('button')
      .find((button) => button.attributes('title') === 'Colapsar el menú')
    await colapsar.trigger('click')

    expect(wrapper.find('[data-variant="sidebar"]').attributes('data-state')).toBe('collapsed')
    expect(localStorage.getItem('coreplanner_sidebar')).toBe('1')
  })

  it('el boton del menu abre el cajon en el movil', async () => {
    const { wrapper } = await mountShell('/capacity', { mobile: true })

    const boton = wrapper.find('[data-testid="menu-toggle"]')
    expect(boton.exists()).toBe(true)
    expect(boton.attributes('aria-expanded')).toBe('false')
    expect(document.body.querySelector('[data-mobile="true"]')).toBeNull()

    await boton.trigger('click')
    await flushPromises()

    expect(wrapper.find('[data-testid="menu-toggle"]').attributes('aria-expanded')).toBe('true')
    // El cajon es el `Sheet` del `Sidebar`: va por portal en `document.body`,
    // fuera del `wrapper`, asi que se comprueba alli.
    const cajon = document.body.querySelector('[data-mobile="true"]')
    expect(cajon).not.toBeNull()
    expect(cajon.textContent).toContain('Panel')
    expect(cajon.querySelector('a[data-active="true"]')?.textContent).toContain('Capacidad')
  })

  it('el cajon se cierra al pulsar fuera', async () => {
    const { wrapper } = await mountShell('/capacity', { mobile: true })

    await wrapper.find('[data-testid="menu-toggle"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid="menu-toggle"]').attributes('aria-expanded')).toBe('true')

    // El `Sheet` modal de reka-ui cierra al `pointerdown` fuera del contenido,
    // no con un `click`: jsdom no dispara secuencias de puntero de verdad,
    // asi que se despacha el `pointerdown` que reka escucha en el
    // `document` y que el velo recibe como `target`.
    document.body.dispatchEvent(
      new window.MouseEvent('pointerdown', { bubbles: true, cancelable: true }),
    )
    await flushPromises()

    expect(wrapper.find('[data-testid="menu-toggle"]').attributes('aria-expanded')).toBe('false')
    expect(document.body.querySelector('[data-mobile="true"]')).toBeNull()
  })

  it('el cajon se cierra al cambiar de vista', async () => {
    const { wrapper, router } = await mountShell('/panel', { mobile: true })

    await wrapper.find('[data-testid="menu-toggle"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid="menu-toggle"]').attributes('aria-expanded')).toBe('true')

    // `SidebarRouteWatcher` cierra el cajon cuando cambia `route.fullPath`:
    // en el movil, navegar no debe dejar el menu abierto encima de la vista.
    await router.push('/capacity')
    await flushPromises()
    await flushPromises()

    expect(wrapper.find('[data-testid="menu-toggle"]').attributes('aria-expanded')).toBe('false')
    expect(document.body.querySelector('[data-mobile="true"]')).toBeNull()
  })

  it('el pie muestra las iniciales y el nombre', async () => {
    const { wrapper } = await mountShell()

    const pie = lateralDe(wrapper).text()
    expect(wrapper.find('[data-testid=user-avatar]').text()).toBe('S')
    expect(pie).toContain('Sebastián')
    expect(pie).toContain('Gerente')
  })

  it('cerrar la sesion borra el token y lleva al acceso', async () => {
    const { wrapper, router } = await mountShell()

    const salir = wrapper
      .findAll('button')
      .find((button) => button.attributes('title') === 'Cerrar sesión')
    await salir.trigger('click')
    await flushPromises()

    expect(localStorage.getItem('coreplanner_token')).toBeNull()
    expect(localStorage.getItem('coreplanner_signed_out')).toBe('1')
    expect(router.currentRoute.value.path).toBe('/login')
  })

  it('el boton de nueva tarea abre el modal con los miembros del proyecto', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const nueva = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Nueva Tarea'))
    await nueva.trigger('click')
    await flushPromises()

    const opciones = wrapper.findAll('select option')
    expect(opciones.map((option) => option.text())).toContain('Ana (Project Manager)')
  })

  it('al guardar una tarea llama a la API y avisa', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const nueva = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Nueva Tarea'))
    await nueva.trigger('click')
    await flushPromises()

    await wrapper.find('input[type=text]').setValue('Revision de PLC')
    await wrapper.findAll('input[type=date]')[0].setValue('2026-11-02')
    await wrapper.findAll('input[type=date]')[1].setValue('2026-11-04')
    await wrapper.find('input[type=number]').setValue('12')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    const altas = global.fetch.mock.calls.filter(
      ([url, options]) => options?.method === 'POST' && url.includes('/api/projects/1/tasks'),
    )
    expect(altas).toHaveLength(1)
    expect(altas[0][0]).toContain('/api/projects/1/tasks')
    expect(useToastStore().items.map((item) => item.message)).toContain(
      'Tarea "Revision de PLC" creada.',
    )
  })

  it('el boton Guardar del pie del modal llama a la API de creacion', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')

    const nueva = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Nueva Tarea'))
    await nueva.trigger('click')
    await flushPromises()

    await wrapper.find('input[type=text]').setValue('Revision de PLC')
    await wrapper.findAll('input[type=date]')[0].setValue('2026-11-02')
    await wrapper.findAll('input[type=date]')[1].setValue('2026-11-04')
    await wrapper.find('input[type=number]').setValue('12')
    const guardar = wrapper
      .findAll('[data-testid="modal-footer"] button')
      .find((button) => button.text().includes('Guardar'))
    await guardar.trigger('click')
    await flushPromises()

    const altas = global.fetch.mock.calls.filter(
      ([url, options]) => options?.method === 'POST' && url.includes('/api/projects/1/tasks'),
    )
    expect(altas).toHaveLength(1)
    expect(useToastStore().items.map((item) => item.message)).toContain(
      'Tarea "Revision de PLC" creada.',
    )
  })

  it('el aviso de tarea creada queda marcado en el store', async () => {
    const { wrapper } = await mountShell('/projects/1/kanban')
    const { useProjectsStore } = await import('../stores/projects')
    const store = useProjectsStore()
    const antes = store.tasksRevision

    const nueva = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Nueva Tarea'))
    await nueva.trigger('click')
    await flushPromises()

    await wrapper.find('input[type=text]').setValue('Revision de PLC')
    await wrapper.findAll('input[type=date]')[0].setValue('2026-11-02')
    await wrapper.findAll('input[type=date]')[1].setValue('2026-11-04')
    await wrapper.find('input[type=number]').setValue('12')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(store.tasksRevision).toBe(antes + 1)
  })

  it('la columna de contenido y main se encogen para que la pagina no gane scroll', async () => {
    const { wrapper } = await mountShell()

    const main = wrapper.find('main')
    expect(main.exists()).toBe(true)
    expect(main.classes()).toContain('min-h-0')
    expect(main.classes()).toContain('flex-1')
    expect(main.classes()).toContain('overflow-auto')

    // La columna que lo contiene hace el mismo pacto: sin `min-h-0`, el alto
    // minimo automatico de `main` seria el de su contenido y la pagina
    // ganaria un scroll que no debe existir.
    const columna = main.element.parentElement
    expect(columna.className).toContain('min-h-0')
    expect(columna.className).toContain('flex-1')
    expect(columna.className).toContain('flex-col')
  })

  it('la vista abierta no se monta de nuevo cuando cambian las tareas', async () => {
    mounts = 0
    const { wrapper } = await mountShell('/capacity?project=1')
    await flushPromises()

    expect(mounts).toBe(1)

    const { useProjectsStore } = await import('../stores/projects')
    useProjectsStore().notifyTasksChanged()
    await flushPromises()

    // La vista se queda montada: sus filtros, su pestana activa y su
    // desplazamiento se conservan. Los datos se recargan por su cuenta.
    expect(mounts).toBe(1)
  })

  it('sin proyecto en la url no hay boton de nueva tarea', async () => {
    const { wrapper } = await mountShell('/projects')

    const nueva = wrapper
      .findAll('button')
      .find((button) => button.text().includes('Nueva Tarea'))
    expect(nueva).toBeUndefined()
  })

  it('el usuario con sesion guardada ve su nombre en el pie', async () => {
    useAuthStore().setSession('tok', {
      id: 2,
      name: 'Sebastián',
      is_global_admin: false,
      department_id: 1,
    })
    const { wrapper } = await mountShell()

    expect(lateralDe(wrapper).text()).toContain('Sebastián')
  })
})
