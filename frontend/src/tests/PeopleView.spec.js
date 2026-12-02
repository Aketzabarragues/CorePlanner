import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useToastStore } from '../stores/toast'
import PeopleView from '../views/PeopleView.vue'
import { abrirOpciones, elegirOpcion } from './helpers/select.js'

const people = [
  {
    id: 1,
    name: 'Ana',
    email: 'ana@example.com',
    company_role: 'jefe_departamento',
    company_role_label: 'Jefe de departamento',
    job_title: 'Project Manager',
    seniority: 'senior',
    seniority_label: 'Senior',
    employment_type: 'objetivo',
    employment_type_label: 'Objetivo',
    department_id: 1,
    department_name: 'Automatización & SCADA',
    weekly_base_hours: 40,
    schedule: {
      id: 1,
      valid_from: '2026-01-05',
      days: [800, 800, 800, 800, 800, 0, 0],
      hours: [8, 8, 8, 8, 8, 0, 0],
      availability_factor: 100,
      note: 'Jornada completa',
    },
    skills: [{ skill_id: 1, name: 'TIA Portal', level: 3 }],
    capacity: 40,
    hours: 36,
    is_overloaded: false,
    week: '2026-W46',
  },
  {
    id: 2,
    name: 'Sebastián',
    email: 's@example.com',
    company_role: 'tecnico',
    company_role_label: 'Técnico',
    job_title: 'Ingeniero PLC',
    seniority: null,
    seniority_label: null,
    employment_type: 'objetivo',
    employment_type_label: 'Objetivo',
    department_id: 1,
    department_name: 'Automatización & SCADA',
    weekly_base_hours: 40,
    schedule: {
      id: 2,
      valid_from: '2026-07-01',
      days: [800, 800, 800, 800, 800, 0, 0],
      hours: [8, 8, 8, 8, 8, 0, 0],
      availability_factor: 80,
      note: 'Jornada parcial',
    },
    skills: [],
    capacity: 32,
    hours: null,
    is_overloaded: null,
    week: '2026-W46',
  },
]

const skills = [
  { id: 1, name: 'TIA Portal' },
  { id: 2, name: 'SCADA' },
]

const days = [
  {
    id: 1,
    date: '2026-11-09',
    name: 'Día de la Comunidad',
    scope: 'department',
    department_id: 2,
    department_name: 'Oficina Técnica / EPLAN',
    half_day: false,
  },
]

const departments = [
  { id: 1, name: 'Automatización & SCADA', manager_id: 1, manager_name: 'Ana', color: '#005566' },
  { id: 2, name: 'Oficina Técnica / EPLAN', manager_id: 3, manager_name: 'Jorge', color: '#1f6feb' },
]

function jsonResponse(payload, ok = true, status = 200) {
  return { ok, status, json: async () => payload }
}

function setupFetch(overrides = {}) {
  global.fetch = vi.fn(async (url, options = {}) => {
    if (url.endsWith('/auth/login')) {
      return jsonResponse({
        access_token: 'tok-demo',
        token_type: 'bearer',
        user: {
          id: 9,
          name: 'Admin',
          email: 'admin@example.com',
          is_global_admin: true,
          company_role: 'gerente',
          department_id: null,
        },
      })
    }
    if (url.includes('/api/me')) {
      return jsonResponse({
        user: { id: 9, name: 'Admin' },
        role_label: 'Gerente',
        is_manager: overrides.isManager ?? true,
        department_name: null,
        visible_project_ids: [1, 2],
        editable_project_ids: [1, 2],
      })
    }
    if (url.includes('/api/people/1')) return jsonResponse({ ...people[0], schedule_history: [people[0].schedule] })
    if (url.includes('/api/people')) return jsonResponse(overrides.people ?? people)
    if (url.includes('/api/skills')) return jsonResponse(skills)
    if (url.includes('/api/non-working-days')) return jsonResponse(days)
    if (url.includes('/api/departments')) return jsonResponse(overrides.departments ?? departments)
    return jsonResponse({ detail: 'no encontrado' }, false, 404)
  })
}

async function mountView() {
  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(PeopleView, { global: { plugins: [pinia] } })
  await flushPromises()
  await flushPromises()
  return wrapper
}

describe('PeopleView', () => {
  beforeEach(() => {
    localStorage.clear()
    setupFetch()
  })

  // Los desplegables montan su lista en un portal de document.body.
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('muestra el titulo y las dos pestanas', async () => {
    const wrapper = await mountView()

    expect(wrapper.text()).toContain('Personas y Competencias')
    expect(wrapper.text()).toContain('Directorio')
    expect(wrapper.text()).toContain('Competencias')
    // Los dias no laborables viven en Configuracion.
    expect(wrapper.text()).not.toContain('Días no laborables')
  })

  it('las pestanas viven en la cabecera, tras el titulo', async () => {
    const wrapper = await mountView()

    const cabecera = wrapper.find('[data-testid="vista-cabecera"]')
    expect(cabecera.find('[data-testid="tab-directory"]').exists()).toBe(true)
    expect(cabecera.find('[data-testid="tab-skills"]').exists()).toBe(true)
    // El grupo segmentado conserva la semantica ARIA de antes.
    expect(cabecera.find('[role="group"]').exists()).toBe(true)
    expect(cabecera.find('[data-testid="tab-directory"]').attributes('aria-pressed')).toBe('true')
    expect(cabecera.find('[data-testid="tab-skills"]').attributes('aria-pressed')).toBe('false')
  })

  it('las pestanas de la cabecera siguen cambiando de vista', async () => {
    const wrapper = await mountView()

    expect(wrapper.find('[data-testid="person-row"]').exists()).toBe(true)

    await wrapper.find('[data-testid="tab-skills"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid="person-row"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="skill-row"]').exists()).toBe(true)

    await wrapper.find('[data-testid="tab-directory"]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-testid="person-row"]').exists()).toBe(true)
  })

  it('lista el directorio con el horario vigente y la capacidad', async () => {
    const wrapper = await mountView()

    expect(wrapper.text()).toContain('Ana')
    expect(wrapper.text()).toContain('Project Manager')
    expect(wrapper.text()).toContain('Automatización & SCADA')
    expect(wrapper.text()).toContain('40 h')
    expect(wrapper.text()).toContain('32 h')
  })

  it('elige la semana que se muestra', async () => {
    const wrapper = await mountView()

    expect(wrapper.find('[data-testid="week-label"]').text()).toMatch(/S\d+ · \d{4}-W\d+/)

    await wrapper.find('[data-testid="week-next"]').trigger('click')
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(([url]) => url.includes('/api/people?'))
    expect(llamada[0]).toContain('week=')
  })

  it('cambia de pestana y muestra la matriz de competencias', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="tab-skills"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('TIA Portal')
    expect(wrapper.text()).toContain('SCADA')
    expect(wrapper.findAll('[data-testid="skill-row"]').length).toBe(2)
  })

  it('abre la ficha de una persona con su historial', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="open-profile-1"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('[data-testid="person-drawer"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Historial de horarios')
    expect(wrapper.findAll('[data-testid="schedule-history-row"]').length).toBe(1)
  })

  it('la pestana de competencias muestra la matriz y no el catalogo', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="tab-skills"]').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('[data-testid="skill-row"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('TIA Portal')
    expect(wrapper.find('[data-testid="skill-catalog"]').exists()).toBe(false)
  })

  it('un tecnico ve la misma matriz, sin gestion del catalogo', async () => {
    setupFetch({ isManager: false })

    const wrapper = await mountView()

    await wrapper.find('[data-testid="tab-skills"]').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('[data-testid="skill-row"]')).toHaveLength(2)
    expect(wrapper.find('[data-testid="skill-catalog"]').exists()).toBe(false)
  })

  it('la matriz muestra el nivel en texto y los puntos por celda', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="tab-skills"]').trigger('click')
    await flushPromises()

    const filaTia = wrapper.findAll('[data-testid="skill-row"]')[0]
    // Ana: TIA Portal a nivel 3; Sebastian: sin asignar.
    expect(filaTia.find('[data-testid="skill-level-3"]').exists()).toBe(true)
    expect(filaTia.find('[data-testid="skill-level-3"]').text()).toContain('3 · Experto')
    expect(filaTia.find('[data-testid="skill-level-none"]').text()).toBe('0 · Sin asignar')

    // SCADA: ninguno de los dos la tiene.
    const filaScada = wrapper.findAll('[data-testid="skill-row"]')[1]
    expect(filaScada.findAll('[data-testid="skill-level-none"]')).toHaveLength(2)
  })

  it('la cabecera de la matriz lleva el avatar con el color del departamento', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="tab-skills"]').trigger('click')
    await flushPromises()

    const avatar = wrapper.find('thead .rounded-avatar')
    // pildora('#005566'): el color mezclado con blanco al 12 % de fondo.
    expect(avatar.attributes('style')).toContain('background-color: rgb(224, 235, 237)')
  })

  it('la ficha muestra el avatar y las competencias con nivel y etiqueta', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="open-profile-1"]').trigger('click')
    await flushPromises()

    const pastillas = wrapper.findAll('[data-testid="profile-skill"]')
    expect(pastillas).toHaveLength(1)
    expect(pastillas[0].text()).toContain('TIA Portal')
    expect(pastillas[0].text()).toContain('3 · Experto')

    // El avatar del perfil sale con el color del departamento mezclado.
    const avatar = wrapper.find('[data-testid="person-drawer"] .rounded-avatar')
    expect(avatar.attributes('style')).toContain('background-color: rgb(224, 235, 237)')
  })

  it('el directorio se puede acotar por departamento', async () => {
    setupFetch({
      people: [
        ...people,
        {
          ...people[1],
          id: 3,
          name: 'Jorge',
          department_id: 2,
          department_name: 'Oficina Técnica / EPLAN',
        },
      ],
    })

    const wrapper = await mountView()

    const filtro = wrapper.find('[data-testid="filter-department"]')
    expect(filtro.exists()).toBe(true)
    // Las opciones viven en el portal de document.body, solo con la lista abierta.
    const opciones = await abrirOpciones(wrapper, 'filter-department')
    expect(opciones).toHaveLength(3)
    expect(wrapper.findAll('[data-testid="person-row"]')).toHaveLength(3)

    await elegirOpcion(wrapper, {
      testid: 'filter-department',
      valor: 'Oficina Técnica / EPLAN',
    })
    await flushPromises()

    const filas = wrapper.findAll('[data-testid="person-row"]')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Jorge')
  })

  it('el buscador de la cabecera filtra por nombre', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="filter-search"]').setValue('ana')
    await flushPromises()

    const filas = wrapper.findAll('[data-testid="person-row"]')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Ana')
  })

  it('el buscador filtra por el puesto, sin tildes', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="filter-search"]').setValue('ingeniero plc')
    await flushPromises()

    const filas = wrapper.findAll('[data-testid="person-row"]')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Sebastián')
  })

  it('el buscador se combina con el filtro de departamento', async () => {
    setupFetch({
      people: [
        ...people,
        {
          ...people[1],
          id: 3,
          name: 'Jorge',
          job_title: 'Ingeniero de procesos',
          department_id: 2,
          department_name: 'Oficina Técnica / EPLAN',
        },
      ],
    })

    const wrapper = await mountView()
    await wrapper.find('[data-testid="filter-search"]').setValue('ingeniero')
    await flushPromises()
    await elegirOpcion(wrapper, { testid: 'filter-department', valor: 'Oficina Técnica / EPLAN' })
    await flushPromises()

    const filas = wrapper.findAll('[data-testid="person-row"]')
    expect(filas).toHaveLength(1)
    expect(filas[0].text()).toContain('Jorge')
  })

  it('el filtro de departamento usa el campo comun de la app', async () => {
    const wrapper = await mountView()

    const filtro = wrapper.find('[data-testid="filter-department"]')
    expect(filtro.classes()).toContain('rounded-control')
    expect(filtro.classes()).toContain('border-borde-fuerte')
    expect(filtro.classes()).toContain('bg-tarjeta-suave')
    expect(filtro.classes()).toContain('text-cp-sm')
    expect(filtro.classes()).not.toContain('rounded-full')
    // Altura compacta del boceto: sin `min-h-10`, el relleno da los 32 px.
    expect(filtro.classes()).not.toContain('min-h-10')
    expect(filtro.classes()).toContain('py-1.5')
    // Zona tactil ampliada: el pseudo-elemento va en el contenedor, no en el
    // desplegable (no se pinta sobre elementos reemplazados).
    const contenedor = filtro.element.parentElement
    expect([...contenedor.classList]).toContain('relative')
    expect([...contenedor.classList]).toContain('after:absolute')
    expect([...filtro.element.classList]).not.toContain('after:absolute')

    const etiqueta = filtro.element.closest('label')
    expect(etiqueta.className).toContain('inline-flex')
    expect(etiqueta.querySelector('span').textContent).toBe('Departamento')
  })

  it('con un solo departamento visible no hay filtro que elegir', async () => {
    setupFetch({ departments: [departments[0]] })

    const wrapper = await mountView()

    expect(wrapper.find('[data-testid="filter-department"]').exists()).toBe(false)
  })

  it('el directorio dibuja el avatar con las iniciales de cada persona', async () => {
    const wrapper = await mountView()

    const avatar = wrapper.find('[data-testid="person-row"] .rounded-avatar')
    expect(avatar.exists()).toBe(true)
    // "Ana" es una sola palabra: salen sus dos primeras letras.
    expect(avatar.text()).toBe('AN')
  })

  it('el avatar sale con el color del departamento, mezclado y con la inicial legible', async () => {
    const wrapper = await mountView()

    const avatar = wrapper.find('[data-testid="person-row"] .rounded-avatar')
    // pildora('#005566'): el color mezclado con blanco al 12 % de fondo.
    expect(avatar.attributes('style')).toContain('background-color: rgb(224, 235, 237)')
  })

  it('el directorio no lleva la columna de habilidades, que vive en Competencias', async () => {
    const wrapper = await mountView()

    // La columna de habilidades se quito del directorio: la informacion vive
    // en la pestana de Competencias (SkillsMatrix), no en la tabla.
    expect(wrapper.text()).not.toContain('Habilidades')
    expect(wrapper.find('[data-testid="person-skills"]').exists()).toBe(false)
    expect(wrapper.findAll('[data-testid="person-skill"]')).toHaveLength(0)
  })

  it('la fila lleva el punto del departamento con su color en linea', async () => {
    const wrapper = await mountView()

    const fila = wrapper.findAll('[data-testid="person-row"]')[0]
    const celda = fila.findAll('td')[2]
    const punto = celda.find('span[style]')
    expect(punto.attributes('style')).toContain('background-color: rgb(0, 85, 102)')
  })

  it('el contrato se dibuja como pastilla neutra', async () => {
    const wrapper = await mountView()

    const fila = wrapper.findAll('[data-testid="person-row"]')[0]
    const celda = fila.findAll('td')[3]
    expect(celda.text()).toBe('Objetivo')
    expect(celda.find('span').classes()).toContain('rounded-control')
    expect(celda.find('span').classes()).toContain('bg-neutro-fondo')
  })

  it('el contrato Techo lleva el tono azul, no el neutro', async () => {
    setupFetch({
      people: [{ ...people[0], employment_type: 'techo', employment_type_label: 'Techo' }],
    })

    const wrapper = await mountView()

    const celda = wrapper.findAll('[data-testid="person-row"]')[0].findAll('td')[3]
    const pildora = celda.find('span')
    expect(pildora.text()).toBe('Techo')
    expect(pildora.classes()).toContain('bg-info-fondo')
    expect(pildora.classes()).toContain('text-info-texto')
  })

  it('el estado de la fila es una pildora de tono, sin partirse', async () => {
    setupFetch({
      people: [
        // Sin horario: ambar.
        { ...people[0], id: 1, schedule: null, capacity: null, hours: null, is_overloaded: null },
        // Sin capacidad resuelta: neutra.
        { ...people[1], id: 2, capacity: null, hours: null, is_overloaded: null },
        // Sobrecargada: roja.
        { ...people[0], id: 3, name: 'Sara', is_overloaded: true, hours: 48, capacity: 40 },
        // Sin horas imputadas: verde Disponible.
        { ...people[0], id: 4, name: 'Pau', is_overloaded: false, hours: null, capacity: 40 },
        // Con horas dentro de la capacidad: gris-azul Con margen.
        { ...people[0], id: 5, name: 'Lena', is_overloaded: false, hours: 20, capacity: 40 },
      ],
    })

    const wrapper = await mountView()
    const filas = wrapper.findAll('[data-testid="person-row"]')

    const pildoras = filas.map((fila) => fila.findAll('td')[8].find('span'))
    expect(pildoras.map((p) => p.text())).toEqual([
      'Sin horario',
      'Sin capacidad',
      'Sobrecargada',
      'Disponible',
      'Con margen',
    ])
    expect(pildoras[0].classes()).toContain('bg-aviso-fondo')
    expect(pildoras[2].classes()).toContain('bg-peligro-fondo')
    expect(pildoras[3].classes()).toContain('bg-ok-fondo')
    expect(pildoras[4].classes()).toContain('bg-neutro-fondo')
    // La pildora no parte en dos lineas.
    for (const pildora of pildoras) {
      expect(pildora.classes()).toContain('whitespace-nowrap')
    }
  })

  it('el boton Perfil abre la ficha de la persona', async () => {
    const wrapper = await mountView()

    const boton = wrapper.find('[data-testid="open-profile-1"]')
    expect(boton.text()).toBe('Perfil')
    expect(boton.classes()).toContain('border')

    await boton.trigger('click')
    await flushPromises()

    expect(wrapper.find('[data-testid="person-drawer"]').exists()).toBe(true)
  })

  it('la ficha permite corregir una version de horario', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="open-profile-1"]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid="edit-schedule-1"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('[data-testid="cancel-schedule"]').exists()).toBe(true)

    await wrapper.find('[data-testid="schedule-factor"]').setValue(90)
    await wrapper.find('[data-testid="save-schedule"]').trigger('click')
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(
      ([url, options]) =>
        url.includes('/api/people/1/schedules/1') && options.method === 'PATCH',
    )
    expect(llamada).toBeTruthy()
    expect(JSON.parse(llamada[1].body).availability_factor).toBe(90)
    expect(useToastStore().items.map((item) => item.message)).toContain('Horario corregido.')
  })

  it('la ficha quita una version de horario', async () => {
    const wrapper = await mountView()

    await wrapper.find('[data-testid="open-profile-1"]').trigger('click')
    await flushPromises()
    await wrapper.find('[data-testid="remove-schedule-1"]').trigger('click')
    await flushPromises()

    const llamada = global.fetch.mock.calls.find(
      ([url, options]) =>
        url.includes('/api/people/1/schedules/1') && options.method === 'DELETE',
    )
    expect(llamada).toBeTruthy()
    expect(useToastStore().items.map((item) => item.message)).toContain(
      'Versión de horario quitada.',
    )
  })

  it('muestra el error cuando la API lo rechaza', async () => {
    global.fetch = vi.fn(async (url) => {
      if (url.endsWith('/auth/login')) {
        return jsonResponse({
          access_token: 'tok',
          user: { id: 9, name: 'Admin', email: 'a@e.com' },
        })
      }
      return jsonResponse({ detail: 'No se pudo cargar el directorio' }, false, 500)
    })

    const wrapper = await mountView()

    expect(wrapper.text()).toContain('No se pudo cargar el directorio')
  })
})
