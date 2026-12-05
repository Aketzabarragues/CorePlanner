import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import CapacityMatrix from '../components/CapacityMatrix.vue'
import CellBreakdown from '../components/CellBreakdown.vue'
import { elegirOpcion } from './helpers/select.js'
import { useToastStore } from '../stores/toast'
import { weeksBetween } from '../utils/weeks'
import { pildora } from '../utils/statusColor'

const members = [
  { user_id: 1, name: 'Ana', email: 'ana@example.com', role_id: 1, role_name: 'Project Manager', weekly_base_hours: 40 },
  { user_id: 2, name: 'Sebastian', email: 's@example.com', role_id: 2, role_name: 'Ingeniero', weekly_base_hours: 40 },
]

const capacityReport = {
  weeks: [
    { week: '2026-W45', holidays: [] },
    { week: '2026-W46', holidays: [] },
  ],
  rows: [
    {
      user_id: 1,
      name: 'Ana',
      weekly_base_hours: 40,
      department_id: 1,
      department_name: 'Automatización & SCADA',
      job_title: 'Project Manager',
      project_ids: [1],
      total_hours: 10,
      has_overload: false,
      cells: [
        { week: '2026-W45', hours: 10, capacity: 40, is_overloaded: false, hours_actual: null, projects: [{ project_id: 1, hours: 10 }] },
        { week: '2026-W46', hours: 0, capacity: 40, is_overloaded: false, hours_actual: null, projects: [] },
      ],
    },
    {
      user_id: 2,
      name: 'Sebastian',
      weekly_base_hours: 40,
      department_id: 1,
      department_name: 'Automatización & SCADA',
      job_title: 'Ingeniero',
      project_ids: [1],
      total_hours: 72,
      has_overload: true,
      cells: [
        { week: '2026-W45', hours: 24, capacity: 40, is_overloaded: false, hours_actual: '24.00', projects: [{ project_id: 1, hours: 24 }] },
        { week: '2026-W46', hours: 48, capacity: 40, is_overloaded: true, hours_actual: '30.00', projects: [{ project_id: 1, hours: 48 }] },
      ],
    },
  ],
  holiday_task_ids: [],
}

const projectTasks = [
  { id: 10, project_id: 1, assigned_to: 2, title: 'Puesta en marcha', status: 'todo', start_date: '2026-11-09', end_date: '2026-11-11', estimated_hours: 12 },
  { id: 11, project_id: 1, assigned_to: 1, title: 'Esquemas EPLAN', status: 'todo', start_date: '2026-11-02', end_date: '2026-11-04', estimated_hours: 10 },
]

/** Informe con una persona que no es miembro del proyecto de las tareas. */
const reportConAjeno = {
  ...capacityReport,
  rows: [
    ...capacityReport.rows,
    {
      user_id: 3,
      name: 'Jorge',
      weekly_base_hours: 40,
      department_id: 2,
      department_name: 'Oficina Técnica / EPLAN',
      job_title: 'Ingeniero',
      project_ids: [2],
      total_hours: 0,
      has_overload: false,
      cells: [
        { week: '2026-W45', hours: 0, capacity: 40, is_overloaded: false, projects: [] },
        { week: '2026-W46', hours: 0, capacity: 40, is_overloaded: false, projects: [] },
      ],
    },
  ],
}

const departments = [
  {
    id: 1,
    name: 'Automatización & SCADA',
    manager_id: 1,
    manager_name: 'Ana',
    color: '#1f6feb',
  },
  {
    id: 2,
    name: 'Oficina Técnica / EPLAN',
    manager_id: 3,
    manager_name: 'Jorge',
    color: '#0a3d91',
  },
]

/** Comprueba que un elemento se pinte con el color dado. */
function esperaColor(elemento, hex) {
  const estilo = elemento.attributes('style') ?? ''
  const partes = hex.slice(1).match(/.{2}/g).map((par) => parseInt(par, 16))
  const rgb = partes.join(', ')
  expect(estilo).toMatch(
    new RegExp(`background-color:\\s*(#${hex.slice(1)}|rgb\\(${rgb}\\))`, 'i'),
  )
}

/** Copia profunda: cada respuesta trae sus propios datos, como el servidor. */
function clone(value) {
  if (value === undefined) return value
  return JSON.parse(JSON.stringify(value))
}

function jsonResponse(payload, ok = true, status = 200) {
  return { ok, status, json: async () => clone(payload) }
}

function setupFetch(overrides = {}) {
  const calls = []
  global.fetch = vi.fn(async (url, options = {}) => {
    calls.push({ url, method: options.method ?? 'GET', body: options.body })
    // Las peticiones llevan el rango y los filtros en la query: el override
    // se busca por la ruta, sin ella.
    const ruta = url.split('?')[0]
    if (overrides[ruta]) return overrides[ruta](options)
    if (url.endsWith('/auth/login')) {
      return jsonResponse({ access_token: 'tok-demo', token_type: 'bearer', user: { id: 9, name: 'Admin' } })
    }
    if (url.includes('/capacity')) return jsonResponse(capacityReport)
    if (url.includes('/members')) return jsonResponse(members)
    if (url.includes('/tasks')) return jsonResponse(projectTasks)
    if (url.endsWith('/departments')) return jsonResponse(departments)
    if (url.endsWith('/projects')) {
      return jsonResponse([
        { id: 1, name: 'Linea Pasteurizadora SIVE', status: 'active', department_id: 1 },
        { id: 2, name: 'Ampliacion linea 2', status: 'active', department_id: 2 },
      ])
    }
    return jsonResponse({ detail: 'no encontrado' }, false, 404)
  })
  return calls
}

let router

/**
 * Monta la matriz.
 *
 * El proyecto es un filtro que vive en la URL, de modo que la vista se monta
 * siempre en la misma ruta y lo que cambia es la consulta.
 *
 * Se monta pegado al `document.body`: el panel de detalle (Sheet) y los
 * desplegables de filtro (Select) viajan a un portal de `document.body`, y el
 * dialogo de reka necesita el contexto del documento para abrirlos. Se
 * desmonta la instancia anterior para que siempre haya una sola matriz.
 */
let ultimaMontura = null

function cerrarMontura() {
  if (ultimaMontura) {
    const wrapper = ultimaMontura
    ultimaMontura = null
    try {
      wrapper.unmount()
    } catch {
      // La prueba la desmonto ella misma: no hay nada que hacer.
    }
  }
  document.body.innerHTML = ''
}

async function mountMatrix(query = {}) {
  cerrarMontura()
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/capacity', name: 'capacity', component: { template: '<div />' } },
      // El panel de detalle enlaza con el Gantt de la organizacion.
      { path: '/gantt', name: 'gantt', component: { template: '<div />' } },
    ],
  })
  await router.push({ path: '/capacity', query })
  await router.isReady()

  const pinia = createPinia()
  setActivePinia(pinia)
  const wrapper = mount(CapacityMatrix, {
    global: { plugins: [pinia, router] },
    attachTo: document.body,
  })
  ultimaMontura = wrapper
  await flushPromises()
  await flushPromises()
  return wrapper
}

/**
 * El panel de detalle viaja a un portal de `document.body`. Se ancla al
 * boton de cierre para no confundirlo con el dialogo modal de editar/crear,
 * que tambien lleva `role="dialog"`.
 */
function panel() {
  return document.body.querySelector('[data-testid="side-panel-close"]')?.closest('[role="dialog"]')
}

/** Botones del desglose, dentro del portal del panel. */
function botonesPanel() {
  return [...panel().querySelectorAll('button')].map((boton) => ({
    boton,
    texto: boton.textContent.trim(),
  }))
}

/**
 * El formulario de alta/edicion vive en el ModalDialog del desglose, que viaja
 * con el panel al portal: solo existe un formulario y un campo en el cuerpo.
 */
function formularioTarea() {
  return document.body.querySelector('form')
}

/** Escribe en un input del portal como hace el usuario: valor y evento. */
function escribir(input, valor) {
  input.value = valor
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

/** Lanza un evento nativo en un elemento del portal. */
function evento(elemento, tipo, opciones = {}) {
  elemento.dispatchEvent(new Event(tipo, { bubbles: true, cancelable: true, ...opciones }))
}

/** Arrastra la tarea del desglose: dragstart nativo sobre el portal. */
function arrastrarTarea() {
  const tarea = panel().querySelector('[data-testid="breakdown-task"]')
  const arrastre = new Event('dragstart', { bubbles: true, cancelable: true })
  arrastre.dataTransfer = { setData: vi.fn() }
  tarea.dispatchEvent(arrastre)
}

/** Mayus y flecha sobre la tarea del desglose, en el portal. */
function moverTarea(tecla) {
  const tarea = panel().querySelector('[data-testid="breakdown-task"]')
  const keydown = new Event('keydown', { bubbles: true, cancelable: true })
  keydown.key = tecla
  keydown.shiftKey = true
  tarea.dispatchEvent(keydown)
}

// Los portales de reka montan el contenido en document.body; se desmonta la
// matriz y se limpia el cuerpo entre tests para que no se acumulen.
afterEach(() => {
  cerrarMontura()
})

/** Peticiones que bajaron al informe de capacidad. */
function capacityCalls(calls) {
  return calls.filter((call) => call.url.includes('/capacity')).map((call) => call.url)
}

describe('CapacityMatrix', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('hace login automatico y guarda el token', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    expect(wrapper.text()).toContain('Sebastian')
    expect(localStorage.getItem('coreplanner_token')).toBe('tok-demo')
  })

  it('pinta la celda sobrecargada con su icono junto al valor', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(celda.classes()).toContain('bg-carga-sobrecarga-alta-fondo')
    expect(celda.classes()).toContain('text-carga-sobrecarga-alta-texto')
    // 48 h de 40 h: el triangulo va junto al valor y el porcentaje se queda en
    // texto, sin depender del color; el nombre accesible tambien lo lleva.
    expect(celda.text()).toContain('48')
    expect(celda.text()).toContain('120 %')
    expect(celda.text()).toContain('/40')
    expect(celda.find('svg').exists()).toBe(true)
    expect(celda.attributes('aria-label')).toContain('120 %')
  })

  it('una celda sin horas es solo un punto: sin caja, borde ni barra', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-1-2026-W46"]')
    // El punto es una marca grafica, no un glifo: se comprueba por la clase.
    const punto = celda.element.querySelector('span.rounded-full')
    expect(punto).toBeTruthy()
    expect(punto.className).toContain('bg-muted-foreground/70')
    // Sin caja ni borde del estado, sin barra de ninguna clase.
    expect(celda.classes()).not.toContain('bg-carga-vacio-fondo')
    expect(celda.classes()).not.toContain('border-carga-vacio-borde')
    expect(celda.element.querySelector('.bg-foreground\\/10')).toBeNull()
    expect(celda.text()).not.toContain('%')
  })

  it('las celdas miden por contenido y la barra solo se dibuja con carga', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const conDatos = wrapper.get('[data-testid="cell-1-2026-W45"]')
    const vacia = wrapper.get('[data-testid="cell-1-2026-W46"]')

    // Alto minimo por contenido, no fijo: las filas vacias se compactan.
    expect(conDatos.classes()).toContain('min-h-14')
    expect(vacia.classes()).toContain('min-h-14')
    expect(conDatos.classes()).not.toContain('h-[76px]')

    // La barra va solo al pie de la celda con carga; la vacia no lleva nada.
    const pistaDatos = conDatos.element.querySelector('.bg-foreground\\/10')
    expect(pistaDatos).toBeTruthy()
    expect(pistaDatos.querySelector('span')).toBeTruthy()
    expect(vacia.element.querySelector('.bg-foreground\\/10')).toBeNull()
  })

  it('la celda con carga muestra valor y capacidad en dos lineas, sin porcentaje', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // 24 h de 40 h en modo Horas: el valor y la capacidad en dos lineas; el
    // porcentaje no sale en texto, se queda en el aria-label.
    const celda = wrapper.get('[data-testid="cell-2-2026-W45"]')
    expect(celda.text()).toContain('24/40')
    expect(celda.text()).not.toContain('%')
    expect(celda.attributes('aria-label')).toContain('60 %')
  })

  it('una celda con tareas que suman 0 h muestra un anillo hueco y no un punto', async () => {
    setupFetch({
      '/api/capacity': () =>
        jsonResponse({
          ...capacityReport,
          rows: capacityReport.rows.map((row) => ({
            ...row,
            cells: row.cells.map((cell) =>
              cell.week === '2026-W46'
                ? {
                    ...cell,
                    hours: 0,
                    is_overloaded: false,
                    // Ana trae un proyecto con 0 h; Sebastian no trae nada.
                    projects:
                      row.user_id === 1 ? [{ project_id: 1, hours: 0 }] : [],
                  }
                : cell,
            ),
          })),
        }),
    })
    const wrapper = await mountMatrix()

    // El anillo dice "aqui hay algo" por forma, no por color.
    const celda = wrapper.get('[data-testid="cell-1-2026-W46"]')
    const anillo = celda.element.querySelector('span.rounded-full')
    expect(anillo).toBeTruthy()
    expect(anillo.className).toContain('border-2')
    expect(anillo.className).toContain('border-muted-foreground/70')
    expect(anillo.className).toContain('bg-transparent')
    expect(celda.text()).not.toContain('0')
    // El nombre accesible lo dice: forma y color no bastan.
    expect(celda.attributes('aria-label')).toContain('Tiene tareas asignadas que suman 0 h.')

    // Sin tareas la marca sigue siendo el punto solido.
    const sinTareas = wrapper.get('[data-testid="cell-2-2026-W46"]')
    const punto = sinTareas.element.querySelector('span.rounded-full')
    expect(punto).toBeTruthy()
    expect(punto.className).toContain('bg-muted-foreground/70')
    expect(punto.className).not.toContain('border-2')
  })

  it('con capacidad desconocida la celda no se marca como libre', async () => {
    setupFetch({
      '/api/capacity': () =>
        jsonResponse({
          ...capacityReport,
          rows: capacityReport.rows.map((row) => ({
            ...row,
            cells: row.cells.map((cell) => ({ ...cell, capacity: null })),
          })),
        }),
    })
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(celda.classes()).not.toContain('bg-carga-libre-fondo')
    expect(celda.classes()).not.toContain('bg-carga-sobrecarga-alta-fondo')
    expect(celda.text()).toContain('48')
    expect(celda.text()).toContain('sin capacidad')
  })

  it('la cabecera de semana dice el numero y el rango, y marca la de hoy', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const cabeceras = wrapper.findAll('thead th')
    expect(cabeceras[1].text()).toContain('Sem 45')
    // Rango corto: sin el anio, que no aporta en una sola semana.
    expect(cabeceras[1].text()).toContain('2 - 6 nov')
    expect(cabeceras[1].text()).not.toContain('2026')
    expect(cabeceras[0].text()).toContain('Persona')
    // La semana en curso lleva la insignia.
    const conHoy = cabeceras.filter((th) => th.text().includes('Hoy'))
    expect(conHoy.length).toBeLessThanOrEqual(1)
  })

  it('la cabecera marca los dias no laborables de la semana', async () => {
    setupFetch({
      '/api/capacity': () =>
        jsonResponse({
          ...capacityReport,
          weeks: [
            { week: '2026-W45', holidays: [] },
            {
              week: '2026-W46',
              holidays: [
                { date: '2026-11-11', name: 'Fiesta local', scope: 'global', half_day: false },
              ],
            },
          ],
        }),
    })
    const wrapper = await mountMatrix()

    const insignia = wrapper.find('[data-testid="holiday-badge"]')
    expect(insignia.exists()).toBe(true)
    expect(insignia.text()).toContain('Fiesta local')
  })

  it('la columna Persona lleva nombre, horas base y departamento con su punto', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // La linea "40 h/semana" desaparece: las horas van en mono junto al nombre.
    expect(wrapper.text()).not.toContain('h/semana')
    expect(wrapper.text()).toContain('40h')

    const nombre = wrapper.get('[data-testid="department-name-1"]')
    expect(nombre.text()).toContain('Automatización & SCADA')
    // El punto del departamento sale en su color.
    // El punto del departamento sale en su color. Se localiza por estructura
    // (el span con color en linea dentro del nombre del departamento): el radio
    // `rounded-avatar` y `rounded-pastilla` colapsan ambos en `rounded-full`,
    // asi que un selector por clase ya no distingue el punto del avatar.
    const punto = wrapper
      .get('[data-testid="department-name-1"]')
      .element.querySelector('span[style]')
    expect(punto.style.backgroundColor).toMatch(/#1f6feb|rgb\(\s*31,\s*111,\s*235\s*\)/)
  })

  it('marca el cambio de departamento con una linea mas gruesa entre filas', async () => {
    setupFetch({
      '/api/capacity': () => jsonResponse(reportConAjeno),
    })
    const wrapper = await mountMatrix()

    const filas = wrapper.findAll('tbody tr')
    // Ana y Sebastian son del mismo departamento: sin linea. Jorge entra en
    // otro departamento: la primera celda de su fila lleva la linea fuerte.
    const primera = filas.at(0).element.querySelectorAll('th, td')[0]
    const segunda = filas.at(1).element.querySelectorAll('th, td')[0]
    const tercera = filas.at(2).element.querySelectorAll('th, td')[0]
    expect(primera.className).not.toContain('border-t-2')
    expect(segunda.className).not.toContain('border-t-2')
    expect(tercera.className).toContain('border-t-2')
    expect(tercera.className).toContain('border-t-input')
  })

  it('la fila de equipo enseña el uso agregado', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const equipo = wrapper.findAll('tbody tr').at(-1)
    expect(equipo.text()).toContain('Equipo')
    // W45: 10 h + 24 h sobre 40 h + 40 h de capacidad.
    expect(equipo.text()).toContain('43 %')
    // W46: 0 h + 48 h sobre las mismas 80 h.
    expect(equipo.text()).toContain('60 %')
    expect(equipo.text()).toContain('82')
  })

  it('la leyenda explica la escala con su rango delante', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // Sin carga y capacidad desconocida no llevan rango: solo el nombre.
    const texto = wrapper.text()
    expect(texto).toContain('Sin carga')
    expect(texto).toContain('Capacidad desconocida')
    expect(texto).toContain('< 50 % Libre')
    expect(texto).toContain('50-85 % Carga media')
    expect(texto).toContain('85-100 % Óptimo')
    expect(texto).toContain('100-110 % Sobrecarga leve')
    expect(texto).toContain('> 110 % Sobrecarga alta')
  })

  it('el resumen es una columna: arriba los chips, abajo la leyenda', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const bloque = wrapper
      .get('[data-testid="summary-overload"]')
      .element.parentElement.parentElement
    expect(bloque.className).toContain('flex-col')
    // Los dos grupos son los dos hijos del bloque: primero los chips,
    // despues la leyenda.
    expect(bloque.children).toHaveLength(2)

    const grupoChips = bloque.firstElementChild
    for (const testid of ['summary-overload', 'summary-free', 'summary-average']) {
      expect(grupoChips.querySelector(`[data-testid="${testid}"]`)).toBeTruthy()
    }

    // La leyenda va debajo: siete estados, con muestra y rango.
    const grupoLeyenda = grupoChips.nextElementSibling
    const items = Array.from(grupoLeyenda.children)
    expect(items).toHaveLength(7)
    // Afirma insignia por insignia: el texto de la fila va pegado en el DOM.
    const textos = items.map((item) => item.textContent)
    expect(textos[0]).toContain('Sin carga')
    expect(textos[1]).toContain('Capacidad desconocida')
    expect(textos[2]).toContain('< 50 %')
    expect(textos[2]).toContain('Libre')
    expect(textos[3]).toContain('50-85 %')
    expect(textos[3]).toContain('Carga media')
    expect(textos[4]).toContain('85-100 %')
    expect(textos[4]).toContain('Óptimo')
    expect(textos[5]).toContain('100-110 %')
    expect(textos[5]).toContain('Sobrecarga leve')
    expect(textos[6]).toContain('> 110 %')
    expect(textos[6]).toContain('Sobrecarga alta')
    for (const item of items) {
      const muestra = item.querySelector('span')
      expect(muestra.className).toContain('border')
      expect(muestra.className).toContain('rounded-full')
    }
  })

  it('avisa de las tareas que caen enteramente en dias no laborables', async () => {
    setupFetch({
      '/api/capacity': () => jsonResponse({ ...capacityReport, holiday_task_ids: [42] }),
    })
    const wrapper = await mountMatrix()

    const aviso = wrapper.find('[data-testid="capacity-holiday-warning"]')
    expect(aviso.exists()).toBe(true)
    expect(aviso.text()).toContain('1 tarea(s)')
    expect(aviso.text()).toContain('no se imputan')
  })

  it('sin tareas enteramente festivas no hay aviso', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    expect(wrapper.find('[data-testid="capacity-holiday-warning"]').exists()).toBe(false)
  })

  it('un error del servidor no cierra la sesion', async () => {
    setupFetch({
      '/api/capacity': () => jsonResponse({ detail: 'Error interno' }, false, 500),
    })
    await mountMatrix()

    expect(localStorage.getItem('coreplanner_token')).toBe('tok-demo')
    expect(localStorage.getItem('coreplanner_signed_out')).toBeNull()
  })

  it('un 401 si cierra la sesion', async () => {
    setupFetch({
      '/api/capacity': () => jsonResponse({ detail: 'Credenciales invalidas' }, false, 401),
    })
    await mountMatrix()

    expect(localStorage.getItem('coreplanner_token')).toBeNull()
  })

  it('el alta de tareas no se duplica en la matriz', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // El alta vive en la cabecera del armazon, no dentro de la matriz.
    expect(wrapper.text()).not.toContain('Nueva Tarea')
    expect(wrapper.findAll('button').filter((b) => b.text().includes('Nueva'))).toHaveLength(0)
  })

  it('al pulsar una celda abre el desglose de tareas', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    expect(panel().textContent).toContain('Sebastian en 2026-W46')
    expect(panel().textContent).toContain('Puesta en marcha')
  })

  it('el desglose permite editar una tarea', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    const editar = botonesPanel().find((b) => b.texto === 'Editar').boton
    editar.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    expect(panel().textContent).toContain('Editar tarea')

    escribir(formularioTarea().querySelector('input[type="number"]'), '6')
    await flushPromises()
    evento(formularioTarea(), 'submit')
    await flushPromises()

    const patch = calls.find((c) => c.method === 'PATCH')
    expect(patch).toBeDefined()
    expect(JSON.parse(patch.body).estimated_hours).toBe('6.00')
  })

  it('el selector de reasignar solo aparece en una tarea', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    const reasignar = botonesPanel().find((b) => b.texto === 'Reasignar').boton
    reasignar.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    // Un solo selector abierto, no uno por tarea.
    const selects = panel().querySelectorAll('select')
    expect(selects).toHaveLength(1)
    expect(botonesPanel().filter((b) => b.texto === 'Mover')).toHaveLength(1)
  })

  it('el desglose permite reasignar una tarea a otra persona', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    const reasignar = botonesPanel().find((b) => b.texto === 'Reasignar').boton
    reasignar.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    // Se abre un selector con el resto de miembros del proyecto.
    const select = panel().querySelectorAll('select').item(0)
    expect(select).toBeTruthy()
    expect([...select.querySelectorAll('option')].map((o) => o.textContent.trim())).toContain('Ana')

    const mover = botonesPanel().find((b) => b.texto === 'Mover').boton
    mover.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    const patch = calls.find((c) => c.method === 'PATCH')
    expect(patch).toBeDefined()
    expect(JSON.parse(patch.body).assigned_to).toBe(1)
    // El exito sale como toast, no como banner.
    expect(useToastStore().items.map((item) => item.message)).toContain(
      'Tarea "Puesta en marcha" reasignada a Ana.',
    )
  })

  it('el desglose permite eliminar una tarea', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    const eliminar = botonesPanel().find((b) => b.texto === 'Eliminar').boton
    eliminar.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    const del = calls.find((c) => c.method === 'DELETE')
    expect(del).toBeDefined()
    expect(del.url).toContain('/tasks/10')
  })

  it('informa cuando no hay proyectos visibles', async () => {
    global.fetch = vi.fn(async (url) => {
      if (url.endsWith('/auth/login')) {
        return jsonResponse({ access_token: 'tok', user: { name: 'Admin' } })
      }
      return jsonResponse([])
    })

    const wrapper = await mountMatrix()
    expect(wrapper.text()).toContain('Todavía no hay proyectos visibles')
    expect(wrapper.text()).toContain('Configuración')
    // El mensaje de la semilla no se enseña al operario.
    expect(wrapper.text()).not.toContain('backend/seed.py')
  })

  it('sin filtro pide la capacidad de toda la organizacion', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('/api/capacity?'))).toBe(true)
    expect(urls.some((url) => url.includes('project_id='))).toBe(false)

    // El texto de ayuda vive en un tooltip, en un portal: se abre al recibir
    // el foco el boton de ayuda.
    await wrapper.get('button[aria-label="Ayuda"]').trigger('focus')
    await flushPromises()

    const ayuda = document.body.querySelector('[role="tooltip"]')
    expect(ayuda).not.toBeNull()
    expect(ayuda.textContent).toContain('Reparto semanal de horas de todos los proyectos visibles')
  })

  it('el filtro de proyecto de la URL limita la capacidad', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix({ project: '2' })

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('project_id=2'))).toBe(true)
    expect(wrapper.text()).toContain('Ampliacion linea 2')
  })

  it('al cambiar el filtro de proyecto vuelve a pedir la matriz', async () => {
    const calls = setupFetch()
    await mountMatrix({ project: '1' })

    await router.replace({ path: '/capacity', query: { project: '2' } })
    await flushPromises()
    await flushPromises()

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('project_id=1'))).toBe(true)
    expect(urls.some((url) => url.includes('project_id=2'))).toBe(true)
  })

  it('el filtro por departamento limita la capacidad', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    await elegirOpcion(wrapper, {
      testid: 'capacity-filter-department',
      valor: 'Oficina Técnica / EPLAN',
    })
    await flushPromises()

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('department_id=2'))).toBe(true)
  })

  it('el selector de proyecto lista los proyectos visibles', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // Las opciones viven en un portal de document.body mientras la lista esta
    // abierta; se abre el disparador, se leen y se vuelve a cerrar.
    const disparador = wrapper.get('[data-testid="capacity-filter-project"]')
    await disparador.trigger('pointerdown')
    await flushPromises()
    const opciones = [...document.body.querySelectorAll('[role="option"]')].map(
      (option) => option.textContent.trim(),
    )
    await disparador.trigger('pointerdown')
    await flushPromises()
    expect(opciones).toEqual([
      'Todos los proyectos',
      'Linea Pasteurizadora SIVE',
      'Ampliacion linea 2',
    ])
  })

  it('los filtros usan el formato cuadrado del resto de la app', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const select = wrapper.get('[data-testid="capacity-filter-project"]')
    const etiqueta = select.element.closest('label')
    expect(etiqueta.className).toContain('inline-flex')
    expect(etiqueta.className).not.toContain('flex-col')
    expect(etiqueta.querySelector('span').className).toContain('text-xs font-medium text-muted-foreground')
    expect(etiqueta.querySelector('span').textContent).toBe('Proyecto')
    expect(select.classes().join(' ')).toContain(
      'rounded-md border border-input bg-muted py-1.5 pl-3 pr-8 text-sm',
    )
  })

  it('los dos filtros usan el formato cuadrado y conservan su testid', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const filtros = [
      ['capacity-filter-department', 'Departamento'],
      ['capacity-filter-project', 'Proyecto'],
    ]

    for (const [testid, texto] of filtros) {
      const select = wrapper.get(`[data-testid="${testid}"]`)
      const etiqueta = select.element.closest('label')
      expect(etiqueta.className).toContain('inline-flex')
      expect(etiqueta.className).not.toContain('flex-col')
      expect(etiqueta.className).not.toContain('rounded-full')

      const span = etiqueta.querySelector('span')
      expect(span.className).toContain('text-xs font-medium text-muted-foreground')
      expect(span.textContent).toBe(texto)

      expect(select.classes().join(' ')).toContain(
        'rounded-md border border-input bg-muted py-1.5 pl-3 pr-8 text-sm',
      )
    }
  })

  it('el selector de proyecto filtra la matriz', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    await elegirOpcion(wrapper, { testid: 'capacity-filter-project', valor: 'Ampliacion linea 2' })
    await flushPromises()

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('project_id=2'))).toBe(true)
    expect(router.currentRoute.value.query.project).toBe('2')
    // El proyecto abierto es el del filtro: la cabecera lo enseña.
    expect(wrapper.text()).toContain('Ampliacion linea 2')
  })

  it('cada fila lleva la franja y el nombre de su departamento', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // El avatar lleva el color del departamento mezclado: la pildora.
    const franja = wrapper.get('[data-testid="department-stripe-1"]')
    esperaColor(franja, pildora('#1f6feb').backgroundColor)
    expect(wrapper.get('[data-testid="department-name-1"]').text()).toContain(
      'Automatización & SCADA',
    )
  })

  it('la franja cambia con el departamento de cada persona', async () => {
    setupFetch({
      '/api/capacity': () => jsonResponse(reportConAjeno),
    })
    const wrapper = await mountMatrix()

    // La primera persona es del departamento 1 y la tercera del 2.
    esperaColor(wrapper.get('[data-testid="department-stripe-1"]'), pildora('#1f6feb').backgroundColor)
    esperaColor(wrapper.get('[data-testid="department-stripe-3"]'), pildora('#0a3d91').backgroundColor)
    expect(wrapper.get('[data-testid="department-name-3"]').text()).toContain(
      'Oficina Técnica / EPLAN',
    )
  })

  it('una persona sin departamento lleva la franja gris y ningun nombre', async () => {
    setupFetch({
      '/api/capacity': () =>
        jsonResponse({
          ...capacityReport,
          rows: capacityReport.rows.map((row) => ({
            ...row,
            department_id: null,
            department_name: '',
          })),
        }),
    })
    const wrapper = await mountMatrix()

    // El gris de reserva no es un hex fijo: sale del token neutro.
    expect(
      wrapper.get('[data-testid="department-stripe-1"]').attributes('style'),
    ).toContain('rgb(var(--cp-neutro-fondo))')
    expect(wrapper.find('[data-testid="department-name-1"]').exists()).toBe(false)
  })

  it('el panel de visibilidad esconde y vuelve a mostrar una persona', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="toggle-visibility"]').trigger('click')
    expect(wrapper.get('[data-testid="visibility-panel"]').exists()).toBe(true)

    // Desmarcar a la persona la esconde.
    await wrapper.get('[data-testid="hide-person-1"]').setValue(false)
    await flushPromises()

    expect(wrapper.find('[data-testid="cell-1-2026-W45"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="cell-2-2026-W45"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="hidden-count"]').text()).toContain('1 oculto')

    await wrapper.get('[data-testid="show-all"]').trigger('click')
    await flushPromises()

    expect(wrapper.get('[data-testid="cell-1-2026-W45"]').exists()).toBe(true)
    expect(wrapper.find('[data-testid="hidden-count"]').exists()).toBe(false)
  })

  it('el panel de visibilidad esconde un departamento entero', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="toggle-visibility"]').trigger('click')
    await wrapper.get('[data-testid="hide-department-1"]').setValue(false)
    await flushPromises()

    // Ana y Sebastian son del departamento 1.
    expect(wrapper.find('[data-testid="cell-1-2026-W45"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="cell-2-2026-W45"]').exists()).toBe(false)
    expect(wrapper.get('[data-testid="hidden-count"]').text()).toContain('2 ocultos')
    // La casilla de cada persona sale desmarcada: el departamento escondido
    // esconde tambien a sus miembros.
    expect(wrapper.get('[data-testid="hide-person-1"]').element.checked).toBe(false)
    expect(wrapper.get('[data-testid="hide-person-2"]').element.checked).toBe(false)

    await wrapper.get('[data-testid="hide-department-1"]').setValue(true)
    await flushPromises()

    expect(wrapper.get('[data-testid="cell-1-2026-W45"]').exists()).toBe(true)
    expect(wrapper.get('[data-testid="cell-2-2026-W45"]').exists()).toBe(true)
  })

  it('esconder personas no toca la URL ni vuelve a pedir la matriz', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const peticiones = capacityCalls(calls).length
    await wrapper.get('[data-testid="toggle-visibility"]').trigger('click')
    await wrapper.get('[data-testid="hide-person-1"]').setValue(false)
    await flushPromises()

    expect(Object.keys(router.currentRoute.value.query).sort()).toEqual(['from', 'to'])
    expect(capacityCalls(calls).length).toBe(peticiones)
  })

  it('el selector de departamento se esconde con una sola opcion', async () => {
    setupFetch({ '/api/departments': () => jsonResponse([departments[0]]) })

    const wrapper = await mountMatrix()

    expect(wrapper.find('[data-testid="capacity-filter-department"]').exists()).toBe(false)
  })

  it('el selector de departamento se ve con varias opciones', async () => {
    setupFetch()

    const wrapper = await mountMatrix()

    // Las opciones viven en un portal de document.body mientras la lista esta
    // abierta; se abre el disparador, se leen y se vuelve a cerrar.
    const disparador = wrapper.get('[data-testid="capacity-filter-department"]')
    await disparador.trigger('pointerdown')
    await flushPromises()
    const opciones = [...document.body.querySelectorAll('[role="option"]')].map(
      (option) => option.textContent.trim(),
    )
    await disparador.trigger('pointerdown')
    await flushPromises()
    expect(opciones).toEqual([
      'Todos los departamentos',
      'Automatización & SCADA',
      'Oficina Técnica / EPLAN',
    ])
  })

  it('un departamento de la URL que ya no se ve se quita del filtro', async () => {
    const calls = setupFetch()

    await mountMatrix({ department: '9' })

    expect(router.currentRoute.value.query.department).toBeUndefined()
    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('department_id'))).toBe(false)
  })

  it('el filtro de competencia ya no esta en la vista', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    expect(wrapper.find('[data-testid="capacity-filter-skill"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="capacity-filter-level"]').exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Competencia')

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('skill_id'))).toBe(false)
    expect(urls.some((url) => url.includes('min_level'))).toBe(false)
    expect(calls.some((call) => call.url.includes('/skills'))).toBe(false)
  })

  it('una URL con los filtros de competencia se limpia al cargar', async () => {
    const calls = setupFetch()

    await mountMatrix({ skill: '1', level: '2' })

    expect(router.currentRoute.value.query.skill).toBeUndefined()
    expect(router.currentRoute.value.query.level).toBeUndefined()
    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('skill_id'))).toBe(false)
    expect(urls.some((url) => url.includes('min_level'))).toBe(false)
  })

  it('la cabecera de Persona se queda fija al hacer scroll', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const thead = wrapper.get('thead').element
    expect(thead.className).toContain('sticky')
    expect(thead.className).toContain('top-0')

    const cabecera = wrapper.get('thead th').element
    expect(cabecera.textContent).toContain('Persona')
    expect(cabecera.className).toContain('sticky')
    expect(cabecera.className).toContain('left-0')
    expect(cabecera.className).toContain('top-0')

    // La cabecera tiene que ir por encima de las celdas sticky del cuerpo: si
    // no, la celda blanca del nombre tapa la de "Persona" al hacer scroll.
    const nombre = wrapper.get('tbody th').element
    const nivelThead = Number((thead.className.match(/z-(\d+)/) ?? [])[1])
    const nivelNombre = Number((nombre.className.match(/z-(\d+)/) ?? [])[1])
    expect(nivelThead).toBeGreaterThan(nivelNombre)
  })

  it('los titulos de semana se alinean arriba con la insignia', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const semanas = wrapper.findAll('[data-testid="capacity-week-header"]')
    expect(semanas.length).toBeGreaterThan(0)
    for (const semana of semanas) {
      expect(semana.element.className).toContain('align-top')
    }
  })

  it('el rango por defecto son nueve semanas y queda en la URL', async () => {
    const calls = setupFetch()
    await mountMatrix()

    const query = router.currentRoute.value.query
    expect(query.from).toMatch(/^\d{4}-W\d{2}$/)
    expect(query.to).toMatch(/^\d{4}-W\d{2}$/)
    expect(weeksBetween(query.from, query.to)).toHaveLength(9)

    const urls = capacityCalls(calls)
    expect(urls.some((url) => url.includes('from=') && url.includes('to='))).toBe(true)
  })

  it('las flechas mueven el rango una semana y lo dejan en la URL', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    const antes = router.currentRoute.value.query.from
    await wrapper.get('[data-testid="range-next"]').trigger('click')
    await flushPromises()

    const despues = router.currentRoute.value.query.from
    expect(despues).not.toBe(antes)
    expect(weeksBetween(router.currentRoute.value.query.from, router.currentRoute.value.query.to)).toHaveLength(9)
  })

  it('el boton de hoy devuelve el rango a la semana en curso', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="range-previous"]').trigger('click')
    await flushPromises()
    const movido = router.currentRoute.value.query.from

    await wrapper.get('[data-testid="range-today"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query.from).not.toBe(movido)
    expect(weeksBetween(router.currentRoute.value.query.from, router.currentRoute.value.query.to)).toHaveLength(9)
  })

  it('el desglose global usa el listado global de tareas', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    expect(calls.some((call) => call.url.includes('/api/tasks?week='))).toBe(true)
    expect(panel().textContent).toContain('Puesta en marcha')
  })

  it('la matriz no pide los miembros de cada proyecto', async () => {
    const calls = setupFetch()
    await mountMatrix()

    // El informe trae el perfil de cada persona: no hace falta pedir los
    // miembros de cada proyecto por separado.
    expect(calls.some((call) => call.url.includes('/members'))).toBe(false)
  })

  it('el desglose pide solo las tareas de la persona, en el servidor', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    await celda.trigger('click')
    await flushPromises()

    const url = calls.find((call) => call.url.includes('/api/tasks?')).url
    expect(url).toContain('assigned_to=2')
    expect(url).toContain('week=2026-W46')
  })

  it('con filtro de proyecto el desglose pide las tareas de ese proyecto', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix({ project: '2' })

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    // La celda es de ese proyecto: el panel tiene que contar lo mismo.
    const url = calls.find((call) => call.url.includes('/api/projects/2/tasks')).url
    expect(url).toContain('assigned_to=2')
    expect(url).toContain('week=2026-W46')
  })

  it('el modo de porcentaje enseña el porcentaje de uso', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="mode-pct"]').trigger('click')
    await flushPromises()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(celda.text()).toContain('120 %')
    expect(celda.text()).toContain('48/40 h')
    // El modo queda en la URL, para poder compartirlo.
    expect(router.currentRoute.value.query.mode).toBe('pct')
  })

  it('?mode=pct activa el modo de porcentaje desde la URL', async () => {
    setupFetch()
    const wrapper = await mountMatrix({ mode: 'pct' })

    expect(wrapper.get('[data-testid="mode-pct"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('[data-testid="cell-2-2026-W46"]').text()).toContain('120 %')
    expect(wrapper.get('[data-testid="cell-2-2026-W46"]').text()).toContain('48/40 h')
  })

  it('?mode=projects activa el modo de proyectos desde la URL', async () => {
    setupFetch()
    const wrapper = await mountMatrix({ mode: 'projects' })

    expect(wrapper.get('[data-testid="mode-projects"]').attributes('aria-pressed')).toBe('true')
    const etiqueta = wrapper.get('[data-testid="cell-2-2026-W46"] [data-testid="cell-project"]')
    expect(etiqueta.text()).toContain('Linea Pasteurizadora SIVE')
  })

  it('un modo desconocido en la URL cae en horas', async () => {
    setupFetch()
    const wrapper = await mountMatrix({ mode: 'nada' })

    expect(wrapper.get('[data-testid="mode-hours"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.get('[data-testid="mode-pct"]').attributes('aria-pressed')).toBe('false')
    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(celda.find('[data-testid="cell-project"]').exists()).toBe(false)
    // Sobrecarga: el valor va con su porcentaje antes de la capacidad.
    expect(celda.text()).toContain('48')
    expect(celda.text()).toContain('120 %')
    expect(celda.text()).toContain('/40')
  })

  it('el modo de proyectos enseña de que proyectos sale cada celda', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="mode-projects"]').trigger('click')
    await flushPromises()

    const etiqueta = wrapper.get('[data-testid="cell-2-2026-W46"] [data-testid="cell-project"]')
    expect(etiqueta.text()).toContain('Linea Pasteurizadora SIVE')
    expect(etiqueta.text()).toContain('48 h')
  })

  it('una celda sin proyectos muestra un punto', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="mode-projects"]').trigger('click')
    await flushPromises()

    const celda = wrapper.get('[data-testid="cell-1-2026-W46"]')
    expect(celda.text()).toContain('·')
    expect(celda.find('[data-testid="cell-project"]').exists()).toBe(false)
  })

  it('los chips de resumen cuentan las celdas sobrecargadas y los huecos', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    expect(wrapper.get('[data-testid="summary-overload"]').text()).toContain(
      '1 celda sobrecargada',
    )
    // Ana tiene 30 h y 40 h libres: dos huecos de 20 h o más.
    expect(wrapper.get('[data-testid="summary-free"]').text()).toContain(
      '2 huecos de ≥20 h libres',
    )
    // 82 h sobre 160 h de capacidad.
    expect(wrapper.get('[data-testid="summary-average"]').text()).toContain(
      'Uso medio del equipo:',
    )
    expect(wrapper.get('[data-testid="summary-average"]').text()).toContain('51 %')
  })

  it('los chips de resumen llevan su punto de color', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    for (const [testid, punto] of [
      ['summary-overload', 'bg-destructive'],
      ['summary-free', 'bg-info-punto'],
      ['summary-average', 'bg-muted-foreground/80'],
    ]) {
      const chip = wrapper.get(`[data-testid="${testid}"]`)
      const puntoEl = chip.element.querySelector('span.rounded-full')
      expect(puntoEl).toBeTruthy()
      expect(puntoEl.className).toContain(punto)
    }
  })

  it('la celda abierta queda en la URL', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query.cell).toBe('2-2026-W46')
  })

  it('al entrar con una celda en la URL se abre su detalle', async () => {
    setupFetch()
    const wrapper = await mountMatrix({ cell: '2-2026-W46' })

    expect(panel().textContent).toContain('Sebastian en 2026-W46')
  })

  it('cerrar el detalle quita la celda de la URL', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    const cerrar = document.body.querySelector('[data-testid="side-panel-close"]')
    cerrar.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    expect(router.currentRoute.value.query.cell).toBeUndefined()
  })

  it('el panel enseña la carga de la celda con su estado', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    // 48 h de 40 h: sobrecarga alta al 120 %.
    expect(panel().textContent).toContain('48 h')
    const estado = panel().querySelector('[data-testid="cell-state"]')
    expect(estado.textContent).toContain('Sobrecarga alta')
    expect(estado.textContent).toContain('120 %')
  })

  it('el desglose lleva las horas registradas de la celda con su diferencia', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    // 30 h registradas contra 48 h planificadas: -18 h.
    const real = panel().querySelector('[data-testid="cell-real"]').textContent
    expect(real).toContain('registrado 30 h')
    expect(real).toContain('plan 48 h')
    expect(real).toContain('-18 h')
  })

  it('el desglose dice sin imputar cuando nadie ha registrado horas', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // Ana en W45 tiene 10 h planificadas pero nadie ha imputado: null, no cero.
    await wrapper.get('[data-testid="cell-1-2026-W45"]').trigger('click')
    await flushPromises()

    expect(panel().querySelector('[data-testid="cell-real"]').textContent.trim()).toBe(
      'sin imputar',
    )
    expect(panel().textContent).not.toContain('registrado 0')
  })

  it('el panel avisa de los dias no laborables de la semana', async () => {
    setupFetch({
      '/api/capacity': () =>
        jsonResponse({
          ...capacityReport,
          weeks: [
            { week: '2026-W45', holidays: [] },
            {
              week: '2026-W46',
              holidays: [
                { date: '2026-11-11', name: 'Fiesta local', scope: 'global', half_day: false },
              ],
            },
          ],
        }),
    })
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    expect(panel().querySelector('[data-testid="cell-notes"]').textContent).toContain(
      'Fiesta local',
    )
  })

  it('una celda sin tareas dice que la semana esta libre', async () => {
    setupFetch({
      '/api/tasks': () => jsonResponse([]),
    })
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    expect(panel().textContent).toContain('Semana libre')
  })

  it('arrastrar una tarea enseña en el origen lo que quedaria sin ella', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    arrastrarTarea()
    await flushPromises()

    // La tarea aporta 12 h de las 48 de la celda: quedarian 36 h.
    const origen = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(origen.attributes('data-preview')).toBe('si')
    expect(origen.text()).toContain('36 h')
    expect(origen.text()).toContain('origen')
  })

  it('arrastrar una tarea enseña en los destinos validos la carga resultante', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    arrastrarTarea()
    await flushPromises()

    // Ana tiene 0 h y 40 h de capacidad: con 12 h de la tarea pasa al 30 %.
    const destino = wrapper.get('[data-testid="cell-1-2026-W46"]')
    expect(destino.text()).toContain('12 h')
    expect(destino.text()).toContain('30 %')
  })

  it('arrastrar una tarea marca a quien no es miembro del proyecto', async () => {
    setupFetch({
      '/api/capacity': () => jsonResponse(reportConAjeno),
    })
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    arrastrarTarea()
    await flushPromises()

    const ajeno = wrapper.get('[data-testid="cell-3-2026-W46"]')
    expect(ajeno.text()).toContain('No es miembro')
    expect(ajeno.classes()).toContain('cp-trama-rayado')
  })

  it('soltar una tarea en otra celda reasigna la tarea', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    arrastrarTarea()
    await flushPromises()

    await wrapper.get('[data-testid="cell-1-2026-W46"]').trigger('drop')
    await flushPromises()

    const patch = calls.find((c) => c.method === 'PATCH')
    expect(patch).toBeDefined()
    expect(JSON.parse(patch.body).assigned_to).toBe(1)
  })

  it('soltar una tarea mueve las horas de la celda antes de que conteste el servidor', async () => {
    let responder
    const pendiente = new Promise((resolve) => {
      responder = resolve
    })
    setupFetch({
      '/api/tasks/10': () => pendiente.then(() => jsonResponse({ id: 10 })),
    })
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    arrastrarTarea()
    await flushPromises()

    await wrapper.get('[data-testid="cell-1-2026-W46"]').trigger('drop')
    await flushPromises()

    // Ana pasa de 0 h a 12 h sin esperar al servidor.
    expect(wrapper.get('[data-testid="cell-1-2026-W46"]').text()).toContain('12/40')
    expect(wrapper.get('[data-testid="cell-2-2026-W46"]').text()).toContain('36/40')

    responder()
    await flushPromises()
  })

  it('si el servidor rechaza la reasignacion, la matriz vuelve atras', async () => {
    setupFetch({
      '/api/tasks/10': () => jsonResponse({ detail: 'No se pudo guardar' }, false, 500),
    })
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    arrastrarTarea()
    await flushPromises()

    await wrapper.get('[data-testid="cell-1-2026-W46"]').trigger('drop')
    await flushPromises()

    // Ana se queda como estaba, sin carga: la marca es el punto, sin relleno.
    const celdaAna = wrapper.get('[data-testid="cell-1-2026-W46"]')
    const punto = celdaAna.element.querySelector('span.rounded-full')
    expect(punto).toBeTruthy()
    expect(punto.className).toContain('bg-muted-foreground/70')
    expect(wrapper.get('[data-testid="capacity-warning"]').text()).toContain(
      'No se ha podido reasignar',
    )
    // Ademas del detalle en linea, el fallo sale como toast de error.
    const items = useToastStore().items
    expect(items.map((item) => item.variant)).toContain('error')
    expect(items.map((item) => item.message)).toContain('No se ha podido reasignar la tarea.')
  })

  it('mayus y la flecha mueven la tarea a la persona de al lado', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    moverTarea('ArrowUp')
    await flushPromises()

    const patch = calls.find((c) => c.method === 'PATCH')
    expect(patch).toBeDefined()
    expect(JSON.parse(patch.body).assigned_to).toBe(1)
  })

  it('mayus y la flecha avisan cuando no hay nadie en esa direccion', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    moverTarea('ArrowDown')
    await flushPromises()

    expect(wrapper.get('[data-testid="capacity-warning"]').text()).toContain(
      'No hay nadie más',
    )
  })

  it('el alta de una tarea nueva solo esta con un proyecto filtrado', async () => {
    setupFetch()
    const global = await mountMatrix()
    expect(global.find('[data-testid="cell-new-task"]').exists()).toBe(false)
    cerrarMontura()

    const proyecto = await mountMatrix({ project: '1' })
    await proyecto.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    expect(
      document.body.querySelector('[data-testid="cell-new-task"]') !== null,
    ).toBe(true)
  })

  it('crea una tarea en la semana abierta', async () => {
    const calls = setupFetch()
    const wrapper = await mountMatrix({ project: '1' })

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    const nueva = document.body.querySelector('[data-testid="cell-new-task"]')
    nueva.dispatchEvent(new Event('click', { bubbles: true }))
    await flushPromises()

    escribir(formularioTarea().querySelector('input[type="text"]'), 'Tarea nueva')
    escribir(formularioTarea().querySelector('input[type="number"]'), '8')
    await flushPromises()
    evento(formularioTarea(), 'submit')
    await flushPromises()

    const post = calls.find((c) => c.method === 'POST' && c.url.includes('/tasks'))
    expect(post).toBeDefined()
    expect(post.url).toContain('/api/projects/1/tasks')
    expect(JSON.parse(post.body).title).toBe('Tarea nueva')
  })
})

/**
 * Informe con carga provisional: las 36 h de Sebastian en W46 son del
 * proyecto 2, que no esta comprometido.
 */
const reportConProvisional = {
  ...capacityReport,
  rows: capacityReport.rows.map((row) => ({
    ...row,
    cells: row.cells.map((cell) =>
      cell.week === '2026-W46'
        ? {
            ...cell,
            hours: 12,
            hours_provisional: 36,
            is_overloaded: false,
            projects: [
              { project_id: 1, hours: 12, provisional: false },
              { project_id: 2, hours: 36, provisional: true },
            ],
          }
        : cell,
    ),
  })),
}

function setupFetchConProvisional() {
  return setupFetch({
    '/api/capacity': () => jsonResponse(reportConProvisional),
  })
}

describe('capacidad libre', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('la celda no enseña horas libres: lo unico que queda es el detalle', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    // La linea "libre X h" ya no esta en la celda: el detalle de celda
    // (CellBreakdown, con su propio spec) sigue enseñando la capacidad libre.
    expect(
      wrapper.find('[data-testid="cell-1-2026-W45"] [data-testid="cell-libre"]').exists(),
    ).toBe(false)
    expect(
      wrapper.find('[data-testid="cell-2-2026-W46"] [data-testid="cell-libre"]').exists(),
    ).toBe(false)
    expect(wrapper.find('[data-testid="cell-1-2026-W45"]').text()).not.toContain('libre')
    expect(wrapper.find('[data-testid="cell-2-2026-W46"]').text()).not.toContain('libre')
  })
})

describe('provisional', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('sin carga provisional en el informe no hay interruptor', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    expect(wrapper.find('[data-testid="provisional-filter"]').exists()).toBe(false)
  })

  it('con carga provisional el interruptor esta apagado y la celda lee solo lo confirmado', async () => {
    setupFetchConProvisional()
    const wrapper = await mountMatrix()

    const interruptor = wrapper.get('[data-testid="provisional-filter"]')
    expect(interruptor.attributes('aria-checked')).toBe('false')

    // 12 h confirmadas de 40: el provisional no se lee sin el interruptor.
    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(celda.text()).toContain('12/40')
    expect(celda.text()).not.toContain('48')
  })

  it('con el interruptor, la celda lee confirmada mas provisional y cambia de estado', async () => {
    setupFetchConProvisional()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="provisional-filter"]').trigger('click')
    await flushPromises()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    // 12 + 36 = 48 h de 40: sobrecarga; el porcentaje se queda en el aria.
    expect(celda.text()).toContain('48')
    expect(celda.text()).toContain('120 %')
    expect(celda.text()).toContain('/40')
    expect(celda.attributes('aria-label')).toContain('120 %')
    expect(celda.classes()).toContain('bg-carga-sobrecarga-alta-fondo')
    // Lo que se esta leyendo incluye lo provisional: contorno punteado.
    expect(celda.classes().join(' ')).toContain('border-dashed')
    // El estado queda en la URL.
    expect(router.currentRoute.value.query.provisional).toBe('1')
  })

  it('una celda con solo carga provisional no lee como carga y entrega el provisional al detalle', async () => {
    // Un proyecto entero sin firmar: no hay carga confirmada, solo provisional.
    const reportSoloProvisional = {
      ...capacityReport,
      rows: capacityReport.rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) =>
          cell.week === '2026-W46'
            ? {
                ...cell,
                hours: 0,
                hours_provisional: 36,
                is_overloaded: false,
                projects: [{ project_id: 2, hours: 36, provisional: true }],
              }
            : cell,
        ),
      })),
    }
    setupFetch({ '/api/capacity': () => jsonResponse(reportSoloProvisional) })
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    // Sin carga confirmada, la celda no lee carga: 0 h de 40.
    expect(celda.text()).toContain('0/40')

    await celda.trigger('click')
    await flushPromises()

    const detalle = wrapper.findComponent(CellBreakdown)
    expect(detalle.props('cell').hours_provisional).toBe(36)
  })

  it('el estado provisional se lee desde la URL y apagar el interruptor lo quita', async () => {
    setupFetchConProvisional()
    const wrapper = await mountMatrix({ provisional: '1' })

    const interruptor = wrapper.get('[data-testid="provisional-filter"]')
    expect(interruptor.attributes('aria-checked')).toBe('true')
    expect(wrapper.get('[data-testid="cell-2-2026-W46"]').text()).toContain('48')
    expect(wrapper.get('[data-testid="cell-2-2026-W46"]').text()).toContain('/40')

    await interruptor.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query.provisional).toBeUndefined()
    expect(wrapper.get('[data-testid="cell-2-2026-W46"]').text()).toContain('12/40')
  })

  it('el interruptor no refresa el informe: cambia la lectura, no los datos', async () => {
    const calls = setupFetchConProvisional()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="provisional-filter"]').trigger('click')
    await flushPromises()

    expect(capacityCalls(calls)).toHaveLength(1)
  })

  it('el modo de proyectos marca los chips de los proyectos provisionales', async () => {
    setupFetchConProvisional()
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="mode-projects"]').trigger('click')
    await flushPromises()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    const chips = celda.findAll('[data-testid="cell-project"]')
    expect(chips).toHaveLength(2)
    // El 2 es el provisional: contorno punteado y nota en el titulo.
    expect(chips[0].classes().join(' ')).not.toContain('border-dashed')
    expect(chips[1].classes().join(' ')).toContain('border-dashed')
    expect(chips[1].attributes('title')).toContain('(provisional)')
  })
})

/**
 * Informe con veredictos de politica: Sebastian W46 requiere aprobacion y
 * Ana W46 esta en aviso. El resto del informe es el normal.
 */
function reportConPolitica() {
  const politicaSebastian = {
    scope_type: 'persona',
    scope_id: 2,
    warn_percent: 80,
    requires_approval_percent: 100,
    active: true,
  }
  const politicaDepartamento = {
    scope_type: 'departamento',
    scope_id: 1,
    warn_percent: 80,
    requires_approval_percent: 100,
    active: true,
  }
  return {
    ...capacityReport,
    rows: capacityReport.rows.map((row) => ({
      ...row,
      cells: row.cells.map((cell) =>
        cell.week === '2026-W46'
          ? {
              ...cell,
              hours: row.user_id === 1 ? 20 : cell.hours,
              policy_verdict: row.user_id === 2 ? 'aprobacion' : 'aviso',
              policy: row.user_id === 2 ? politicaSebastian : politicaDepartamento,
            }
          : { ...cell, policy_verdict: null, policy: null },
      ),
    })),
  }
}

describe('veredicto de politica de capacidad', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })

  it('una celda en aviso lleva la marca ambar con su simbolo y texto', async () => {
    setupFetch({ '/api/capacity': () => jsonResponse(reportConPolitica()) })
    const wrapper = await mountMatrix()

    const marca = wrapper.get('[data-testid="cell-policy-aviso"]')
    expect(marca.attributes('data-testid')).toBe('cell-policy-aviso')
    expect(marca.classes().join(' ')).toContain('bg-aviso-fondo')
    expect(marca.classes().join(' ')).toContain('text-aviso-texto')
    // Simbolo y texto: la marca se lee sin color.
    expect(marca.find('svg').exists()).toBe(true)
    expect(marca.text()).toContain('aviso')
  })

  it('una celda en aprobacion lleva la marca roja con su simbolo y texto', async () => {
    setupFetch({ '/api/capacity': () => jsonResponse(reportConPolitica()) })
    const wrapper = await mountMatrix()

    const marca = wrapper.get('[data-testid="cell-policy-aprobacion"]')
    expect(marca.classes().join(' ')).toContain('bg-peligro-fondo')
    expect(marca.classes().join(' ')).toContain('text-peligro-texto')
    expect(marca.find('svg').exists()).toBe(true)
    expect(marca.text()).toContain('aprobación')
  })

  it('sin veredicto no hay marca en ninguna celda', async () => {
    setupFetch()
    const wrapper = await mountMatrix()

    expect(wrapper.find('[data-testid="cell-policy-aviso"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="cell-policy-aprobacion"]').exists()).toBe(false)
  })

  it('el veredicto no cambia el fondo: manda el estado de carga', async () => {
    setupFetch({ '/api/capacity': () => jsonResponse(reportConPolitica()) })
    const wrapper = await mountMatrix()

    // 48 h de 40 h: sobrecarga alta, con o sin veredicto.
    const sobrecargada = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(sobrecargada.classes()).toContain('bg-carga-sobrecarga-alta-fondo')
    expect(sobrecargada.classes()).toContain('text-carga-sobrecarga-alta-texto')
    // 20 h de 40 h: carga media, con su aviso de politica.
    const media = wrapper.get('[data-testid="cell-1-2026-W46"]')
    expect(media.classes()).toContain('bg-carga-media-fondo')
    // El ambar de la marca es de la insignia, no del fondo de la celda.
    expect(media.classes().join(' ')).not.toContain('bg-aviso-fondo')
  })

  it('la celda en aviso se lee en voz alta con su veredicto', async () => {
    setupFetch({ '/api/capacity': () => jsonResponse(reportConPolitica()) })
    const wrapper = await mountMatrix()

    const celda = wrapper.get('[data-testid="cell-2-2026-W46"]')
    expect(celda.attributes('aria-label')).toContain('requiere aprobacion')
    expect(wrapper.get('[data-testid="cell-1-2026-W46"]').attributes('aria-label')).toContain(
      'aviso de politica',
    )
  })

  it('el detalle de la celda lleva el veredicto y la politica aplicada', async () => {
    setupFetch({ '/api/capacity': () => jsonResponse(reportConPolitica()) })
    const wrapper = await mountMatrix()

    await wrapper.get('[data-testid="cell-2-2026-W46"]').trigger('click')
    await flushPromises()

    const celda = wrapper.findComponent(CellBreakdown).props('cell')
    expect(celda.policy_verdict).toBe('aprobacion')
    expect(celda.policy.warn_percent).toBe(80)
    expect(celda.policy.requires_approval_percent).toBe(100)
  })
})
