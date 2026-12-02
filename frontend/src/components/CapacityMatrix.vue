<script setup>
/**
 * Matriz de ocupacion.
 *
 * Con identificador de proyecto muestra la matriz de ese proyecto. Sin el, la
 * matriz es global: reúne las horas de todos los proyectos visibles y admite
 * un filtro por departamento.
 *
 * El eje de semanas es continuo: sale el rango pedido, tenga actividad o no.
 * Los filtros y el rango viven en la URL, de modo que recargar la pagina no
 * pierde nada y el enlace se puede compartir.
 *
 * Las celdas son clicables: al pulsar una se abre el desglose de las tareas
 * que componen esas horas, desde donde se pueden editar. Cualquier cambio
 * recalcula la matriz.
 */
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { overviewApi, projectsApi, tasksApi } from '../api/client'
import { useProyectoFiltro } from '../composables/useProyectoFiltro'
import { useTaskReload } from '../composables/useTaskReload'
import { useVisibilidad } from '../composables/useVisibilidad'
import { plural } from '../utils/plural'
import { useAuthStore } from '../stores/auth'
import { useProjectsStore } from '../stores/projects'
import { useToastStore } from '../stores/toast'
import PersonAvatar from './common/PersonAvatar.vue'
import {
  LOAD_STATE,
  isOverloaded,
  loadAspect,
  loadBarWidth,
  loadLabel,
  loadRatio,
  loadRange,
  loadState,
  teamUsage,
} from '../utils/load'
import {
  currentWeekKey,
  shiftWeek,
  weekRangeCorto,
  weekRangeLabel,
  weekTitle,
  weeksBetween,
  weeksFrom,
} from '../utils/weeks'
import AppIcon from './AppIcon.vue'
import CellBreakdown from './CellBreakdown.vue'
import AlertBanner from './common/AlertBanner.vue'
import AsyncState from './common/AsyncState.vue'
import FilterField from './common/FilterField.vue'
import PageHeader from './common/PageHeader.vue'
import SegmentedControl from './common/SegmentedControl.vue'
import SidePanel from './common/SidePanel.vue'
import VisibilityPanel from './common/VisibilityPanel.vue'

const auth = useAuthStore()
const store = useProjectsStore()
const toast = useToastStore()
const route = useRoute()
const router = useRouter()

/** Numero de semanas del rango por defecto: la actual y las ocho siguientes. */
const RANGE_SIZE = 9

/** Modos de la celda. Los valores son los de la URL. */
const MODE = {
  HOURS: 'hours',
  PERCENT: 'pct',
  PROJECTS: 'projects',
}

const report = ref(null)
const project = ref(null)
const error = ref(null)
/** Aviso que no tapa la matriz: un destino que no vale, un rechazo del servidor. */
const aviso = ref(null)
const empty = ref(false)
const loading = ref(true)
const saving = ref(false)

const breakdown = ref(null)
const breakdownTasks = ref([])

const weeks = computed(() => report.value?.weeks ?? [])
const rows = computed(() => report.value?.rows ?? [])
/** Tareas que caen enteramente en dias no laborables: valen cero horas. */
const holidayTaskIds = computed(() => report.value?.holiday_task_ids ?? [])

/**
 * Personas del informe, con los proyectos de los que son miembro.
 *
 * El informe trae el perfil de cada persona, asi que no hace falta pedir los
 * miembros de cada proyecto por separado: las filas son las personas y sus
 * pertenencias.
 */
const people = computed(() =>
  rows.value.map((row) => ({
    user_id: row.user_id,
    name: row.name,
    role_name: row.job_title ?? '',
    project_ids: row.project_ids ?? [],
  })),
)

/** Dias no laborables de la semana abierta, para las notas del panel. */
const breakdownHolidays = computed(() => {
  const semana = weeks.value.find((item) => item.week === breakdown.value?.week)
  return semana?.holidays ?? []
})

/** El alta de tareas solo tiene sentido con un proyecto delante. */
const canCreate = computed(() => project.value !== null)

/** Si el informe trae carga provisional: solo entonces el interruptor existe. */
const hayProvisional = computed(() =>
  rows.value.some((row) =>
    (row.cells ?? []).some((cell) => Number(cell.hours_provisional ?? 0) > 0),
  ),
)

/** Enlace al Gantt: con el proyecto que filtra, o el de toda la organizacion. */
const ganttLink = computed(() =>
  project.value ? `/gantt?project=${project.value.id}` : '/gantt',
)

/** Titulo del panel de detalle: quien y en que semana. */
const breakdownTitle = computed(() =>
  breakdown.value ? `${breakdown.value.name} en ${breakdown.value.week}` : '',
)

/** Semana en curso, para marcar la columna con la insignia de "Hoy". */
const currentWeek = computed(() => currentWeekKey())

/**
 * Estados de la escala sin rango propio: "sin carga" y "capacidad
 * desconocida". Su rango ("0 h" y "sin capacidad") repite lo que ya dice la
 * etiqueta, asi que la leyenda los teacha solo con el nombre.
 */
const SIN_RANGO = [LOAD_STATE.EMPTY, LOAD_STATE.UNKNOWN]

/**
 * Leyenda de la escala de carga: los siete estados, con su etiqueta y su
 * muestra. Sin "vacio" y "capacidad desconocida" la leyenda no cuenta toda la
 * escala.
 *
 * El rango va delante de la etiqueta, en mono: el dato y el nombre no se
 * confunden.
 */
const LEGEND = [
  LOAD_STATE.EMPTY,
  LOAD_STATE.UNKNOWN,
  LOAD_STATE.FREE,
  LOAD_STATE.MID,
  LOAD_STATE.OPTIMAL,
  LOAD_STATE.OVERLOAD,
  LOAD_STATE.HIGH_OVERLOAD,
].map((state) => ({
  state,
  label: loadLabel(state),
  // El rango lleva su espacio de separacion: los dos textos se pintan con
  // estilos distintos y el texto completo se tiene que leer de corrido.
  rango: SIN_RANGO.includes(state) ? '' : `${loadRange(state)} `,
}))

/** Modos de la celda, con su etiqueta. */
const MODES = [
  { value: MODE.HOURS, label: 'Horas' },
  { value: MODE.PERCENT, label: '% de uso' },
  { value: MODE.PROJECTS, label: 'Proyectos' },
]

/** Aspecto de una celda mientras se arrastra una tarea. */
const PREVIEW_BORDER = 'border-2 border-dashed border-borde-fuerte'

/**
 * Marca del veredicto de la politica de capacidad.
 *
 * Es ortogonal al estado de carga: el fondo sigue siendo el del estado y el
 * veredicto anade su distintivo, con su simbolo para que se lea sin color.
 */
const VERDICT_BADGE = {
  aviso: 'border-aviso-borde bg-aviso-fondo text-aviso-texto',
  aprobacion: 'border-peligro-borde bg-peligro-fondo text-peligro-texto',
}
const PREVIEW_BLOCKED =
  'border-2 border-dashed border-borde-fuerte cp-trama-rayado text-texto-tenue cursor-not-allowed'

/** Tarea que se esta arrastrando, con su semana y su persona de origen. */
const dragging = ref(null)

/** Si se esta enseñando la previsualizacion del arrastre. */
const previsualizando = ref(false)

/** Celda sobre la que se puede soltar, para resaltarla mientras se arrastra. */
const dropTarget = ref(null)

/** Celda por la que ha pasado el arrastre, para resolver el destino al soltar. */
const celdaHover = ref(null)

/**
 * Mostrar y ocultar filas de la matriz.
 *
 * Vive en el componente: no va a la URL, no se pide al servidor y no se
 * guarda. Es una vista de la matriz, no un filtro de los datos.
 */
const personasVisibilidad = computed(() =>
  rows.value.map((row) => ({
    id: row.user_id,
    name: row.name,
    department_id: row.department_id,
    department_name: row.department_name ?? nombreDeCatalogo(row.department_id),
  })),
)

const {
  departamentosOcultos,
  idsOcultos,
  ocultosCount,
  ocultoPara,
  alternarPersona,
  alternarDepartamento,
  mostrarTodos,
} = useVisibilidad(personasVisibilidad)

/** Nombre del departamento en el catalogo, si lo hay. */
function nombreDeCatalogo(id) {
  if (id === null || id === undefined) return null
  const encontrado = store.departments.find((item) => String(item.id) === String(id))
  return encontrado?.name ?? null
}

/** Personas que se ven en la matriz. */
const filasVisibles = computed(() => rows.value.filter((row) => !ocultoPara(row.user_id)))

/** Marca que el arrastre acaba de terminar, para que el clic no abra la celda. */
let arrastreTerminado = false

/** Temporizador que olvida el arrastre cuando no llega el evento de soltar. */
let limpiezaArrastre = null

/** Si el soltar ya se ha resuelto, para no hacerlo dos veces. */
let dropResuelto = false

/**
 * El estado de la pantalla vive en la URL.
 *
 * Los filtros son un valor calculado con su propio setter: al cambiarlo se
 * escribe en la URL, y de ahi lo lee la peticion del informe.
 */
const query = computed(() => route.query ?? {})

/** Marca que el cambio de la URL es nuestro y no hay que recargar por el. */
let escribiendo = false

/**
 * Escribe el estado en la URL.
 *
 * Los valores vacios se quitan: una URL con los filtros puestos se parece a
 * la que se copia para compartirla. Con recargarAhora false el cambio no
 * cambia lo que se ve: es el modo o la celda abierta, que no piden datos.
 */
async function updateQuery(patch, recargarAhora = true) {
  const next = { ...query.value }
  for (const [key, value] of Object.entries(patch)) {
    if (value === '' || value === null || value === undefined) delete next[key]
    else next[key] = String(value)
  }
  escribiendo = true
  try {
    await router.replace({ query: next })
  } finally {
    escribiendo = false
  }
  if (recargarAhora) await recargar()
}

/**
 * Modo de la celda: horas, porcentaje o proyectos.
 *
 * Los valores son los del contrato de la URL (`hours`, `pct`, `projects`).
 * Uno que no sea de los tres se ignora: la matriz se ve en horas.
 */
const mode = computed({
  get: () => {
    const valor = query.value.mode
    return MODES.some((item) => item.value === valor) ? valor : MODE.HOURS
  },
  set: (value) => updateQuery({ mode: value === MODE.HOURS ? undefined : value }, false),
})

/**
 * Contar lo provisional.
 *
 * Cambia la lectura de la matriz, no los datos: el informe trae siempre la
 * carga confirmada y la provisional por separado, y el interruptor decide
 * con cual se leen las celdas. Por eso no pide el informe de nuevo.
 */
const countProvisional = computed({
  get: () => query.value.provisional === '1',
  set: (value) =>
    updateQuery({ provisional: value ? '1' : undefined }, false),
})

/** Proyecto que fija la ruta, cuando la vista esta en el espacio del proyecto. */
const proyectoDeLaRuta = useProyectoFiltro()

/**
 * Filtro de proyecto.
 *
 * En el espacio del proyecto lo da la ruta y no se toca desde aqui; en el
 * global, lo escribe el desplegable.
 */
const projectFilter = computed({
  get: () => proyectoDeLaRuta.value,
  set: (value) => updateQuery({ project: value }),
})

/** Filtro de departamento: los proyectos que gestiona ese departamento. */
const departmentFilter = computed({
  get: () => query.value.department ?? '',
  set: (value) => updateQuery({ department: value }),
})

/** Opciones de los filtros: la de "todos" delante y las visibles detras. */
const opcionesDepartamento = computed(() => [
  { value: '', label: 'Todos los departamentos' },
  ...store.departments.map((item) => ({ value: String(item.id), label: item.name })),
])
const opcionesProyecto = computed(() => [
  { value: '', label: 'Todos los proyectos' },
  ...store.projects.map((item) => ({ value: String(item.id), label: item.name })),
])

/** Rango del eje: la semana inicial y la final. */
const range = computed(() => {
  const porDefecto = weeksFrom(currentWeekKey(), RANGE_SIZE)
  return {
    from: query.value.from ?? porDefecto[0],
    to: query.value.to ?? porDefecto[porDefecto.length - 1],
  }
})

/** Texto del rango que se ve: "Sem 45 - Sem 53". */
const rangeLabel = computed(
  () => `${weekTitle(range.value.from)} - ${weekTitle(range.value.to)}`,
)

/** Mueve el rango las semanas que se le pidan y lo deja en la URL. */
function moveRange(delta) {
  const size = Math.max(1, weeksBetween(range.value.from, range.value.to).length)
  const semanas = weeksFrom(shiftWeek(range.value.from, delta), size)
  updateQuery({ from: semanas[0], to: semanas[semanas.length - 1] })
}

/** Devuelve el rango a la semana en curso. */
function goToday() {
  const semanas = weeksFrom(currentWeekKey(), RANGE_SIZE)
  updateQuery({ from: semanas[0], to: semanas[semanas.length - 1] })
}

/**
 * Escribe en la URL el rango por defecto, si no viene uno.
 *
 * Asi el enlace que se copia lleva el rango que se esta viendo.
 */
async function normalizarUrl() {
  if (query.value.from && query.value.to) return
  const semanas = weeksFrom(currentWeekKey(), RANGE_SIZE)
  escribiendo = true
  try {
    await router.replace({
      query: {
        ...query.value,
        from: semanas[0],
        to: semanas[semanas.length - 1],
      },
    })
  } finally {
    escribiendo = false
  }
}

function cellOf(row, week) {
  return (
    row.cells.find((cell) => cell.week === week) ?? {
      week,
      hours: 0,
      capacity: null,
      is_overloaded: false,
    }
  )
}

/**
 * Si la celda tiene tareas asignadas que suman cero horas.
 *
 * El dato ya viene del backend: la celda trae el reparto por proyecto y un
 * proyecto con cero horas aparece con `hours: 0`. La celda no puede
 * distinguirlo por sus horas (son cero), pero si por el reparto: hay
 * proyectos y la carga total no pasa de cero.
 */
function tieneTareasCeroHoras(celda) {
  return (celda.projects?.length ?? 0) > 0 && Number(celda.hours ?? 0) === 0
}

/**
 * Si una persona es miembro del proyecto de una tarea.
 *
 * El backend rechaza con un 422 a quien no es miembro del proyecto, asi que el
 * arrastre no lo ofrece como destino.
 */
function esMiembro(row, projectId) {
  if (projectId === null || projectId === undefined) return false
  return (row.project_ids ?? []).some((id) => Number(id) === Number(projectId))
}

/**
 * Lo que se previsualiza en una celda mientras se arrastra una tarea.
 *
 * Solo se previsualiza la semana de la tarea: es la unica en la que cambia el
 * reparto. Las horas que se suman son las que la tarea aporta en esa semana,
 * que es lo que da el backend, y no las estimadas enteras.
 *
 * La celda de origen enseña lo que quedaria sin la tarea, los destinos que no
 * valen se marcan como bloqueados, y los demas enseñan la carga resultante
 * con la escala de colores.
 */
function previewOf(row, week) {
  const arrastre = dragging.value
  if (!previsualizando.value || !arrastre || arrastre.week !== week) return null

  const celda = cellOf(row, week)
  const horas = arrastre.hours

  if (row.user_id === arrastre.fromUserId) {
    return {
      principal: `${centimas(Number(celda.hours ?? 0) - horas)} h`,
      sub: `origen · −${horas} h`,
      clases: `${PREVIEW_BORDER} bg-tarjeta text-texto-suave`,
      permitido: true,
      origen: true,
    }
  }

  if (!esMiembro(row, arrastre.task.project_id)) {
    const nombre = projectNames.value.get(arrastre.task.project_id) ?? 'del proyecto'
    return {
      principal: 'No es miembro',
      sub: `del proyecto ${nombre}`,
      clases: PREVIEW_BLOCKED,
      permitido: false,
      origen: false,
    }
  }

  const nuevas = centimas(Number(celda.hours ?? 0) + horas)
  const state = loadState(nuevas, celda.capacity)
  const aspect = loadAspect(state)
  const ratio = loadRatio(nuevas, celda.capacity)
  return {
    principal: `${nuevas} h`,
    sub: ratio === null ? `+${horas} h` : `${ratio} % · +${horas} h`,
    clases: [aspect.cell, aspect.text, 'border-2', 'border-dashed', aspect.border]
      .filter(Boolean)
      .join(' '),
    permitido: true,
    origen: false,
  }
}

/**
 * Carga de una celda segun el interruptor "Contar lo provisional".
 *
 * El informe trae la carga confirmada y la provisional por separado; lo que
 * cuenta en la vista depende del interruptor.
 */
function cargaDe(cell) {
  const provisional = Number(cell.hours_provisional ?? 0)
  const horas = Number(cell.hours ?? 0)
  return {
    horas,
    provisional,
    aplicables: countProvisional.value ? centimas(horas + provisional) : horas,
  }
}

/**
 * Como se ve una celda: cifras, estado de carga y clases.
 *
 * El estado lo decide la escala de carga, con la capacidad que da el backend.
 * Una celda sin horas muestra un punto; con capacidad desconocida muestra las
 * horas y nada mas: no se sabe si esta libre ni sobrecargada.
 *
 * La carga que cuenta depende del interruptor "Contar lo provisional": sin
 * el, la confirmada; con el, confirmada mas provisional. Estado, porcentaje y
 * horas libres se calculan con esa carga, no con la confirmada a secas.
 */
function cellView(row, week) {
  const cell = cellOf(row, week)
  const { horas, provisional, aplicables: horasAplicables } = cargaDe(cell)
  const state = loadState(horasAplicables, cell.capacity)
  const aspect = loadAspect(state)
  const ratio = loadRatio(horasAplicables, cell.capacity)
  // Una celda no esta vacia si tiene carga de cualquier tipo: un proyecto
  // entero sin firmar sigue siendo carga, aunque sea provisional.
  const vacia = !(horas > 0) && !(provisional > 0)
  const preview = previewOf(row, week)
  // Marca de la celda sin carga: punto solido sin tareas, anillo hueco si hay
  // tareas asignadas que suman cero horas. La distincion es por forma.
  const tareasCeroHoras = vacia && tieneTareasCeroHoras(cell)

  return {
    week,
    state,
    etiqueta: loadLabel(state),
    sobrecargada: isOverloaded(state),
    tareasCeroHoras,
    vacia,
    principal: vacia ? '·' : horasAplicables,
    capacidad: vacia ? '' : ratio === null ? 'sin capacidad' : `/${cell.capacity}`,
    porcentaje: vacia || ratio === null ? '' : `${ratio} %`,
    horasCapacidad:
      vacia || ratio === null ? '' : `${horasAplicables}/${cell.capacity} h`,
    anchoBarra: loadBarWidth(horasAplicables, cell.capacity),
    preview,
    // El veredicto de la politica, si la hay: la marca de la celda.
    veredicto: cell.policy_verdict ?? null,
    claseVeredicto:
      cell.policy_verdict === 'aviso'
        ? VERDICT_BADGE.aviso
        : VERDICT_BADGE.aprobacion,
    clases: preview
      ? preview.clases
      : [
          aspect.cell,
          aspect.text,
          // La celda no lleva borde de estado: es una casilla de una rejilla,
          // no una ficha. El filete neutro lo pone la tabla, y es el mismo
          // para todas las celdas.
          // La carga que se esta leyendo incluye lo provisional: contorno.
          ...(provisional > 0 && countProvisional.value ? [PREVIEW_BORDER] : []),
        ]
          .filter(Boolean)
          .join(' '),
    claseBarra: aspect.bar,
    muestraBarra: !vacia && ratio !== null,
    provisional: provisional > 0,
    proyectos: (cell.projects ?? []).map((item) => ({
      id: item.project_id,
      nombre: projectNames.value.get(item.project_id) ?? `Proyecto ${item.project_id}`,
      horas: item.hours,
      provisional: item.provisional === true,
    })),
  }
}

/** Nombre de cada proyecto visible, para las etiquetas del modo Proyectos. */
const projectNames = computed(
  () => new Map(store.projects.map((item) => [item.id, item.name])),
)

/**
 * Resumen del equipo: celdas sobrecargadas, huecos libres y uso medio.
 *
 * Solo cuenta lo que el backend ya dice: las horas, las capacidades y la
 * marca de sobrecarga de cada celda.
 */
const summary = computed(() => {
  let sobrecargadas = 0
  let huecos = 0
  let horas = 0
  let capacidad = 0
  for (const row of rows.value) {
    for (const cell of row.cells) {
      if (cell.is_overloaded) sobrecargadas += 1
      const limite = cell.capacity
      if (limite === null || limite === undefined) continue
      if (limite - cell.hours >= 20) huecos += 1
      horas += Number(cell.hours ?? 0)
      capacidad += Number(limite)
    }
  }
  return {
    sobrecargadas,
    huecos,
    medio: capacidad > 0 ? Math.round((horas / capacidad) * 100) : null,
  }
})

/** Color del departamento del avatar de la fila; vacio, el neutro. */
function colorAvatar(fila) {
  if (fila.department_id === null || fila.department_id === undefined) return ''
  const encontrado = store.departments.find(
    (item) => String(item.id) === String(fila.department_id),
  )
  return encontrado?.color ?? ''
}

/** La matriz con cada celda ya resuelta. */
const matrix = computed(() => {
  let previo = null
  const filas = filasVisibles.value.map((row) => {
    const nuevoDepartamento =
      previo !== null && String(row.department_id ?? '') !== String(previo.department_id ?? '')
    previo = row
    return {
      fila: row,
      nuevoDepartamento,
      celdas: weeks.value.map((semana) => cellView(row, semana.week)),
    }
  })
  return filas
})

/** Uso del equipo en cada semana: horas, capacidad y estado. */
const team = computed(() =>
  weeks.value.map((semana) => {
    const usage = teamUsage(rows.value, semana.week)
    const state = loadState(usage.hours, usage.capacity)
    const aspect = loadAspect(state)
    const ratio = loadRatio(usage.hours, usage.capacity)
    return {
      week: semana.week,
      porcentaje: ratio === null ? '' : `${ratio} %`,
      anchoBarra: loadBarWidth(usage.hours, usage.capacity),
      // La fila de equipo no se marca con cajas: solo el numero y la barra
      // llevan el color del estado.
      clases: aspect.text,
      claseBarra: aspect.bar,
    }
  }),
)

/**
 * Horas totales del equipo. Quantizado a 2 decimales: la suma en coma
 * flotante deja ruido (44.8 + 45.21 + 10 + 57.76 = 157.769999...).
 */
const teamTotal = computed(() =>
  centimas(rows.value.reduce((sum, row) => sum + Number(row.total_hours ?? 0), 0)),
)

/** Colores de la muestra de la leyenda. */
function legendSwatch(state) {
  const aspect = loadAspect(state)
  return [aspect.cell, aspect.border].filter(Boolean).join(' ')
}

/** Lo que se lee en voz alta al saltar a una celda. */
function cellAria(row, week) {
  const preview = previewOf(row, week)
  if (preview) {
    return `${row.name}, semana ${weekTitle(week)}: ${preview.principal}. ${preview.sub}`
  }

  const cell = cellOf(row, week)
  const { horas, aplicables } = cargaDe(cell)
  const partes = [`${row.name}, semana ${weekTitle(week)}`]
  if (!(horas > 0)) {
    partes.push('sin horas')
    // El anillo no basta: el nombre accesible dice que hay tareas sin horas.
    if (tieneTareasCeroHoras(cell)) partes.push('Tiene tareas asignadas que suman 0 h.')
    return partes.join(', ')
  }
  partes.push(`${aplicables} h`)
  const ratio = loadRatio(aplicables, cell.capacity)
  if (ratio === null) {
    partes.push('capacidad desconocida')
  } else {
    partes.push(`de ${cell.capacity} h`)
    partes.push(`${ratio} %`)
  }
  if (cell.is_overloaded) partes.push('sobrecarga')
  if (cell.policy_verdict === 'aviso') partes.push('aviso de politica')
  if (cell.policy_verdict === 'aprobacion') partes.push('requiere aprobacion')
  return partes.join(', ')
}

/**
 * Etiqueta del festivo de la semana.
 *
 * Se enseño el primero, y cuantos hay mas. Un festivo de medio dia va
 * marcado con "1/2".
 */
function festivoEtiqueta(holidays) {
  const primero = holidays[0]
  const marca = primero.half_day ? '1/2 ' : ''
  const extra = holidays.length > 1 ? ` +${holidays.length - 1}` : ''
  return `${marca}${primero.name}${extra}`
}

/** Todos los festivos de la semana, para el texto que aparece al pasar. */
function festivoTitulo(holidays) {
  return holidays.map((festivo) => festivo.name).join(', ')
}

/** Recarga la matriz con los filtros del estado. */
async function refresh() {
  const token = auth.token
  const params = { from: range.value.from, to: range.value.to }
  if (departmentFilter.value) params.department_id = departmentFilter.value
  if (projectFilter.value) params.project_id = projectFilter.value
  report.value = await overviewApi.capacity(token, params)
}

async function reload() {
  try {
    await refresh()
    if (breakdown.value) {
      await loadBreakdownTasks()
      syncBreakdownCell()
    }
    error.value = null
  } catch (err) {
    handleError(err)
  }
}

/** Recarga la matriz enseñando el esqueleto: lo que se ve va a cambiar. */
async function recargar() {
  loading.value = true
  try {
    await reload()
  } finally {
    loading.value = false
  }
}

/**
 * Deja el error en pantalla y cierra la sesion si el servidor dice que ya no
 * vale.
 *
 * Solo un 401 cierra la sesion. Un 500 o un fallo de red son problemas del
 * servidor: la sesion sigue viva y recargar la vista puede resolverlo.
 */
function handleError(err) {
  error.value = err.message
  if (err.status === 401) auth.clear()
}

/** Actualiza las horas que muestra el desglose con las del informe nuevo. */
function syncBreakdownCell() {
  const row = rows.value.find((r) => r.user_id === breakdown.value.user_id)
  if (!row) return
  breakdown.value = {
    ...breakdown.value,
    ...detalleCelda(row, breakdown.value.week),
  }
}

/**
 * El desglose de la celda abierta, con la carga que la matriz esta leyendo.
 *
 * Las horas que llegan son las que se ven en la celda (confirmadas, o con
 * lo provisional si el interruptor lo cuenta) y las horas provisionales de
 * la celda, para que el panel marque sus proyectos.
 */
function detalleCelda(row, week) {
  const cell = cellOf(row, week)
  const { aplicables } = cargaDe(cell)
  return {
    hours: aplicables,
    // La carga provisional viaja aunque no haya carga confirmada: una celda
    // con un proyecto entero sin firmar es justamente el caso que hay que ver.
    hours_provisional: Number(cell.hours_provisional ?? 0),
    // Lo real contra el plan: las horas registradas en la semana, o null si
    // nadie ha imputado. Null no es cero.
    hours_actual: cell.hours_actual ?? null,
    capacity: cell.capacity,
    weekly_base_hours: row.weekly_base_hours,
    is_overloaded: cell.is_overloaded,
    // El veredicto y la politica aplicada explican el umbral superado en el
    // desglose, aunque la celda no lo marque en la matriz.
    policy_verdict: cell.policy_verdict ?? null,
    policy: cell.policy ?? null,
  }
}

/**
 * Abre el detalle de una celda.
 *
 * La celda abierta vive en la URL: al recargar la pagina el panel sigue
 * abierto en la misma celda.
 */
async function openCell(row, week) {
  breakdown.value = {
    user_id: row.user_id,
    name: row.name,
    week,
    ...detalleCelda(row, week),
  }
  await loadBreakdownTasks()
  await updateQuery({ cell: `${row.user_id}-${week}` }, false)
}

/** Cierra el detalle de la celda. */
async function closeCell() {
  breakdown.value = null
  await updateQuery({ cell: undefined }, false)
}

/** Abre la celda que dice la URL, si sigue existiendo en el informe. */
async function openCellFromUrl() {
  const valor = query.value.cell
  if (!valor) return
  // La clave de la semana tambien lleva un guion: "2-2026-W46".
  const [userId, ...resto] = String(valor).split('-')
  const week = resto.join('-')
  const row = rows.value.find((item) => String(item.user_id) === userId)
  if (!row || !week) return
  breakdown.value = {
    user_id: row.user_id,
    name: row.name,
    week,
    ...detalleCelda(row, week),
  }
  await loadBreakdownTasks()
}

/**
 * Descarga las tareas de la persona en la semana abierta.
 *
 * El backend filtra por persona y por semana, de modo que solo llegan las
 * tareas que componen la celda. Si hay un proyecto filtrado, tambien se pide
 * el desglose de ese proyecto: la celda es de ese proyecto y el panel tiene
 * que contar la misma historia.
 */
async function loadBreakdownTasks() {
  if (!breakdown.value) return
  const token = auth.token
  const params = { week: breakdown.value.week, assigned_to: breakdown.value.user_id }
  const projectId = projectFilter.value || null
  breakdownTasks.value = projectId
    ? await projectsApi.tasks(token, projectId, params)
    : await tasksApi.list(token, params)
}

async function saveTask(taskId, payload) {
  saving.value = true
  try {
    await tasksApi.update(auth.token, taskId, payload)
    toast.success('Tarea actualizada.')
    await reload()
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

async function deleteTask(task) {
  saving.value = true
  try {
    await tasksApi.remove(auth.token, task.id)
    toast.success(`Tarea "${task.title}" eliminada.`)
    await reload()
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}

/** Reasigna una tarea a otra persona del proyecto. */
async function reassignTask(task, targetUserId) {
  if (targetUserId === null || targetUserId === undefined) {
    aviso.value = 'No hay personas a las que reasignar la tarea.'
    return
  }
  await reasignarTarea(task, targetUserId, breakdown.value?.week)
}

/**
 * Reasigna una tarea y mueve las horas de la celda al momento.
 *
 * El cambio se pinta antes de que conteste el servidor y, si el servidor lo
 * rechaza, se vuelve atras. Las horas que se mueven son las de la tarea en esa
 * semana, que es lo que dice el backend; despues, el informe manda.
 */
async function reasignarTarea(task, targetUserId, semana) {
  const origen = rows.value.find((row) => row.user_id === task.assigned_to)
  const destino = rows.value.find((row) => row.user_id === targetUserId)
  if (!destino || !semana) return

  const copia = JSON.parse(JSON.stringify(report.value))
  const horas = Number(task.week_hours ?? task.estimated_hours ?? 0)
  moverHoras(origen, destino, semana, horas, task.project_id)

  saving.value = true
  try {
    await tasksApi.update(auth.token, task.id, { assigned_to: targetUserId })
  } catch (err) {
    report.value = copia
    syncBreakdownCell()
    aviso.value = `No se ha podido reasignar la tarea: ${err.message}`
    toast.error('No se ha podido reasignar la tarea.')
    saving.value = false
    return
  }
  saving.value = false
  toast.success(`Tarea "${task.title}" reasignada a ${destino.name}.`)
  aviso.value = null
  await reload()
}

/**
 * Redondea a centimas de hora, que es como cuenta el motor.
 *
 * Sin redondear, una resta deja decimales de ruido: 32 - 16.4 sale
 * 15.600000000000001.
 */
function centimas(value) {
  return Math.round(Number(value ?? 0) * 100) / 100
}

/**
 * Pasa las horas de una celda a otra, sin tocar el servidor.
 *
 * Aplica el mismo reparto que el backend: la celda de origen pierde las horas
 * de la tarea en su proyecto, y la de destino las gana.
 */
function moverHoras(origen, destino, semana, horas, projectId) {
  if (!origen) return
  const celdaOrigen = origen.cells.find((cell) => cell.week === semana)
  const celdaDestino = destino.cells.find((cell) => cell.week === semana)
  if (!celdaOrigen || !celdaDestino) return

  celdaOrigen.hours = centimas(Number(celdaOrigen.hours ?? 0) - horas)
  celdaDestino.hours = centimas(Number(celdaDestino.hours ?? 0) + horas)

  if (projectId !== null && projectId !== undefined) {
    restarProyecto(celdaOrigen, projectId, horas)
    sumarProyecto(celdaDestino, projectId, horas)
  }

  marcarSobrecarga(celdaOrigen)
  marcarSobrecarga(celdaDestino)
  recalcularTotales(origen)
  recalcularTotales(destino)
}

/** Quita las horas de un proyecto de una celda. */
function restarProyecto(celda, projectId, horas) {
  celda.projects = (celda.projects ?? [])
    .map((item) =>
      Number(item.project_id) === Number(projectId)
        ? { project_id: item.project_id, hours: centimas(Number(item.hours ?? 0) - horas) }
        : item,
    )
    .filter((item) => Number(item.hours ?? 0) > 0)
}

/** Suma las horas de un proyecto a una celda. */
function sumarProyecto(celda, projectId, horas) {
  const lista = celda.projects ?? []
  const existente = lista.find((item) => Number(item.project_id) === Number(projectId))
  if (existente) {
    existente.hours = centimas(Number(existente.hours ?? 0) + horas)
    return
  }
  celda.projects = [...lista, { project_id: projectId, hours: centimas(horas) }]
}

/** Marca la celda como sobrecargada si sus horas pasan de la capacidad. */
function marcarSobrecarga(celda) {
  const capacidad = celda.capacity
  celda.is_overloaded =
    capacidad !== null &&
    capacidad !== undefined &&
    Number(celda.hours) > Number(capacidad)
}

/** El total de la fila es la suma de sus celdas, como en el informe. */
function recalcularTotales(row) {
  const suma = row.cells.reduce((total, cell) => total + Number(cell.hours ?? 0), 0)
  row.total_hours = centimas(suma)
  row.has_overload = row.cells.some((cell) => cell.is_overloaded)
}

/** Comienza el arrastre de una tarea desde el panel de detalle. */
function startDrag(task, event) {
  const semana = breakdown.value?.week
  if (!semana) return
  dragging.value = {
    task,
    week: semana,
    hours: Number(task.week_hours ?? task.estimated_hours ?? 0),
    fromUserId: task.assigned_to,
  }
  previsualizando.value = true
  dropResuelto = false
  if (event?.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(task.id))
  }
  document.addEventListener('dragover', onDragOverDocumento)
  document.addEventListener('drop', onDropDocumento)
}

/**
 * Termina el arrastre: se apaga la previsualizacion.
 *
 * Los datos del arrastre se quedan un momento: el evento de soltar puede
 * llegar despues del de fin de arrastre, y sin ellos la tarea se perderia. Si
 * al terminar el puntero estaba sobre una celda y nadie ha soltado todavia,
 * esa celda es el destino.
 */
function endDrag() {
  previsualizando.value = false
  arrastreTerminado = true
  if (!dropResuelto && dragging.value && celdaHover.value) {
    const arrastre = dragging.value
    const sitio = filaDeCelda(celdaHover.value)
    dropResuelto = true
    if (sitio) soltarTarea(arrastre, sitio.row, sitio.week)
  }
  clearTimeout(limpiezaArrastre)
  limpiezaArrastre = setTimeout(limpiarArrastre, 500)
  setTimeout(() => {
    arrastreTerminado = false
  }, 0)
}

/** Olvida el arrastre y deja de escuchar el documento. */
function limpiarArrastre() {
  dragging.value = null
  dropTarget.value = null
  celdaHover.value = null
  clearTimeout(limpiezaArrastre)
  document.removeEventListener('dragover', onDragOverDocumento)
  document.removeEventListener('drop', onDropDocumento)
}

/**
 * La celda que hay bajo el puntero.
 *
 * El panel lateral tapa la matriz, asi que el evento de soltar puede llegar al
 * fondo del panel en vez de a la celda. Cuando pasa eso, la celda se busca por
 * geometria: `elementsFromPoint` devuelve tambien lo que queda por debajo.
 */
function celdaDelDestino(event) {
  const directa = event.target?.closest?.('[data-testid^="cell-"]')
  if (directa) return directa
  if (typeof event.clientX !== 'number' || typeof event.clientY !== 'number') return null
  const elementos = document.elementsFromPoint(event.clientX, event.clientY)
  for (const elemento of elementos) {
    const testid = elemento.getAttribute?.('data-testid')
    if (testid && testid.startsWith('cell-')) return elemento
  }
  return null
}

/** La persona y la semana de una celda de la matriz. */
function filaDeCelda(celda) {
  const valor = (celda.getAttribute('data-testid') ?? '').replace('cell-', '')
  const [userId, ...resto] = valor.split('-')
  const week = resto.join('-')
  const row = rows.value.find((item) => String(item.user_id) === userId)
  return row ? { row, week } : null
}

/** El arrastre se resuelve en el documento, no en la celda. */
function onDragOverDocumento(event) {
  if (!dragging.value) return
  event.preventDefault()
  const celda = celdaDelDestino(event)
  celdaHover.value = celda
  const sitio = celda ? filaDeCelda(celda) : null
  const preview = sitio ? previewOf(sitio.row, sitio.week) : null
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = preview?.permitido ? 'move' : 'none'
  }
  dropTarget.value = sitio ? { user_id: sitio.row.user_id, week: sitio.week } : null
}

/** Suelta la tarea: la persona de la celda se la queda. */
async function onDropDocumento(event) {
  if (!dragging.value) return
  event.preventDefault()
  const arrastre = dragging.value
  const celda = celdaDelDestino(event) ?? celdaHover.value
  dropResuelto = true
  limpiarArrastre()
  if (!celda) return
  const sitio = filaDeCelda(celda)
  if (!sitio) return
  await soltarTarea(arrastre, sitio.row, sitio.week)
}

/** Suelta la tarea en una celda: comprueba el destino antes de mover nada. */
async function soltarTarea(arrastre, row, week) {
  if (arrastre.week !== week) {
    aviso.value = 'La tarea solo se mueve dentro de la semana abierta.'
    return
  }
  if (row.user_id === arrastre.fromUserId) return
  if (!esMiembro(row, arrastre.task.project_id)) {
    const nombre = projectNames.value.get(arrastre.task.project_id) ?? 'del proyecto'
    aviso.value = `${row.name} no es miembro del proyecto ${nombre}.`
    return
  }
  await reasignarTarea(arrastre.task, row.user_id, arrastre.week)
}

/**
 * Suelta la tarea sobre la celda.
 *
 * El evento se detiene aqui: si llega al documento, se suelta dos veces.
 */
async function dropOn(row, week, event) {
  event.stopPropagation()
  const arrastre = dragging.value
  if (!arrastre) return
  dropResuelto = true
  endDrag()
  await soltarTarea(arrastre, row, week)
}

/**
 * Mueve una tarea a la persona de al lado con el teclado.
 *
 * Mayus con las flechas hace lo mismo que arrastrar la tarea a la fila de al
 * lado: el destino tiene que ser miembro del proyecto de la tarea.
 */
async function moverConTeclado(task, delta) {
  const semana = breakdown.value?.week
  if (!semana) return
  const indice = filasVisibles.value.findIndex((row) => row.user_id === task.assigned_to)
  if (indice < 0) return
  const destino = filasVisibles.value[indice + delta]
  if (!destino) {
    aviso.value = 'No hay nadie más en esa dirección.'
    return
  }
  if (!esMiembro(destino, task.project_id)) {
    const nombre = projectNames.value.get(task.project_id) ?? 'del proyecto'
    aviso.value = `${destino.name} no es miembro del proyecto ${nombre}.`
    return
  }
  await reasignarTarea(task, destino.user_id, semana)
}

/** Crea una tarea en el proyecto abierto y recarga la matriz. */
async function createTask(payload) {
  if (!project.value) return
  saving.value = true
  try {
    await tasksApi.create(auth.token, project.value.id, payload)
    toast.success(`Tarea "${payload.title}" creada.`)
    aviso.value = null
    await reload()
  } catch (err) {
    aviso.value = err.message
  } finally {
    saving.value = false
  }
}

/** Un clic en la celda abre su detalle, salvo si viene de un arrastre. */
function onCellClick(row, week) {
  if (arrastreTerminado) return
  openCell(row, week)
}

/**
 * Carga la matriz que toca.
 *
 * El proyecto es un filtro (`?project=`), de modo que la matriz es siempre la
 * de la organizacion: con filtro, limitada a ese proyecto.
 *
 * Se vuelve a llamar cuando cambia el filtro. El router reutiliza la misma
 * instancia del componente cuando solo cambia la consulta, de modo que sin
 * esta recarga la matriz seguiria mostrando los datos del proyecto anterior.
 */
/**
 * Quita de la URL un departamento que ya no se puede ver.
 *
 * Una URL guardada puede llevar el departamento de otra persona. Aplicar ese
 * filtro dejaria la matriz vacia sin explicar por que, asi que el filtro se
 * cae y la pantalla vuelve a enseñar lo que si es visible.
 */
async function limpiarDepartamentoInvisible() {
  const id = query.value.department
  if (!id) return
  const visible = store.departments.some((item) => String(item.id) === String(id))
  if (visible) return
  await updateQuery({ department: undefined }, false)
}

/**
 * Quita de la URL los filtros que ya no existen.
 *
 * El filtro de competencia se retiro de la vista, asi que una URL guardada
 * con `skill` o `level` ya no significa nada. Se limpian para que el enlace
 * que se copia sea el de lo que se esta viendo.
 */
async function limpiarFiltrosObsoletos() {
  if (!query.value.skill && !query.value.level) return
  await updateQuery({ skill: undefined, level: undefined }, false)
}

async function loadReport() {
  const token = await auth.ensureSession()
  await store.ensureProjects(token)
  await normalizarUrl()
  await limpiarDepartamentoInvisible()
  await limpiarFiltrosObsoletos()

  const projects = store.projects
  empty.value = projects.length === 0
  if (empty.value) return

  project.value = projects.find((p) => String(p.id) === String(projectFilter.value)) ?? null
  await reload()
  await openCellFromUrl()
}

/** Vuelve a pedir la matriz y enseña el esqueleto mientras llega. */
async function reintentar() {
  loading.value = true
  try {
    await loadReport()
  } catch (err) {
    handleError(err)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try {
    await loadReport()
  } catch (err) {
    handleError(err)
  } finally {
    loading.value = false
  }
})
useTaskReload(loadReport)

watch(
  () => [
    query.value.from,
    query.value.to,
    projectFilter.value,
    query.value.department,
  ],
  () => {
    // El proyecto abierto cambia con el filtro, aunque el cambio venga del
    // propio componente: la cabecera y el alta de tareas lo necesitan.
    project.value =
      store.projects.find((p) => String(p.id) === String(projectFilter.value)) ?? null
    if (escribiendo) return
    recargar()
  },
  { flush: 'sync' },
)
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <PageHeader
      title="Capacidad"
      ayuda="Reparto semanal de horas de todos los proyectos visibles. Pulsa una celda para ver el desglose por proyecto."
      filters-testid="capacity-filters"
    >
      <template #filters>
        <FilterField
          v-if="store.departments.length > 1"
          label="Departamento"
          ancho="max-w-[190px]"
          :options="opcionesDepartamento"
          :model-value="departmentFilter"
          testid="capacity-filter-department"
          @update:model-value="departmentFilter = $event"
        />

        <!-- En el espacio del proyecto el proyecto ya viene de la ruta. -->
        <FilterField
          v-if="store.projects.length && !route.params.id"
          label="Proyecto"
          ancho="max-w-[200px]"
          :options="opcionesProyecto"
          :model-value="projectFilter"
          testid="capacity-filter-project"
          @update:model-value="projectFilter = $event"
        />

        <VisibilityPanel
          :personas="personasVisibilidad"
          :ids-ocultos="idsOcultos"
          :departamentos-ocultos="departamentosOcultos"
          :ocultos-count="ocultosCount"
          @alternar-persona="alternarPersona"
          @alternar-departamento="alternarDepartamento"
          @mostrar-todos="mostrarTodos"
        />

        <!-- Interruptor de provisional: el objetivo es el boton, la pista es de 20 px. -->
        <label
          v-if="hayProvisional"
          class="inline-flex min-h-8 items-center gap-2 rounded-control px-1.5 text-cp-xs font-medium text-texto-suave"
          data-testid="provisional-filter-label"
        >
          <span class="sr-only xl:not-sr-only">Contar lo provisional</span>
          <button
            type="button"
            role="switch"
            :aria-checked="countProvisional"
            data-testid="provisional-filter"
            class="relative h-5 w-9 rounded-pastilla transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
            :class="countProvisional ? 'bg-primario-fuerte' : 'bg-borde-fuerte'"
            @click="countProvisional = !countProvisional"
          >
            <span
              class="absolute top-0.5 h-4 w-4 rounded-pastilla bg-tarjeta transition-all"
              :class="countProvisional ? 'left-[18px]' : 'left-0.5'"
            ></span>
          </button>
        </label>
      </template>

      <template #actions>
        <SegmentedControl
          v-model="mode"
          :options="MODES"
          label="Modo de la celda"
          testid-prefix="mode"
        />

        <!-- Navegador de periodo -->
        <div class="inline-flex items-center gap-0.5 rounded-control border border-borde bg-tarjeta p-0.5 shadow-control">
          <button
            type="button"
            class="relative flex items-center justify-center rounded-control p-1.5 text-texto-tenue transition-colors after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-[''] hover:bg-tarjeta-suave hover:text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
            aria-label="Semanas anteriores"
            data-testid="range-previous"
            @click="moveRange(-1)"
          >
            <span class="inline-flex h-3.5 w-3.5"><AppIcon name="chevronLeft" /></span>
          </button>

          <span
            class="min-w-[112px] px-2.5 text-center font-mono text-cp-sm font-semibold text-texto-marca"
            data-testid="range-label"
          >
            {{ rangeLabel }}
          </span>

          <button
            type="button"
            class="relative flex items-center justify-center rounded-control p-1.5 text-texto-tenue transition-colors after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-[''] hover:bg-tarjeta-suave hover:text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
            aria-label="Semanas siguientes"
            data-testid="range-next"
            @click="moveRange(1)"
          >
            <span class="inline-flex h-3.5 w-3.5"><AppIcon name="chevronRight" /></span>
          </button>
        </div>

        <button
          type="button"
          class="relative inline-flex items-center rounded-control bg-primario-fuerte px-3 py-1.5 text-cp-sm font-semibold text-sobre-primario shadow-primaria transition-colors after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-[''] hover:bg-primario-medio focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
          data-testid="range-today"
          @click="goToday"
        >
          Hoy
        </button>
      </template>
    </PageHeader>

    <AsyncState
      class="flex min-h-0 flex-1 flex-col"
      :loading="loading"
      :error="error"
      :empty="empty"
      empty-title="Todavía no hay proyectos visibles"
      empty-text="Crea el primero en Configuración para empezar a repartir la carga."
      loading-label="Cargando la matriz de capacidad"
      @retry="reintentar"
    >
      <AlertBanner
        v-if="aviso"
        variant="warning"
        class="mb-3"
        data-testid="capacity-warning"
        dismissible
        @dismiss="aviso = null"
      >
        {{ aviso }}
      </AlertBanner>

      <p
        v-if="!loading && !error && holidayTaskIds.length"
        class="mb-3 flex-none rounded-tarjeta border border-aviso-borde bg-aviso-fondo p-3 text-sm text-aviso-texto"
        data-testid="capacity-holiday-warning"
      >
        {{ holidayTaskIds.length }} tarea(s) caen enteramente en días no laborables y no se
        imputan: su carga no aparece en la matriz.
      </p>

      <!-- Resumen del equipo y escala de carga, en dos filas: arriba los tres
           avisos del equipo, abajo la escala. La leyenda va en insignias
           compactas: el rango delante de la etiqueta, y sin repetir el
           nombre en los estados que no tienen rango propio. -->
      <div class="mb-3 flex flex-none flex-col gap-2 text-cp-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="inline-flex items-center gap-1.5 rounded-pastilla border border-peligro-borde bg-peligro-fondo px-3 py-1 font-medium text-peligro-texto"
            data-testid="summary-overload"
          >
            <span class="h-2 w-2 rounded-full bg-peligro-punto"></span>
            {{ plural(summary.sobrecargadas, 'celda sobrecargada', 'celdas sobrecargadas') }}
          </span>
          <span
            class="inline-flex items-center gap-1.5 rounded-pastilla border border-info-borde bg-info-fondo px-3 py-1 font-medium text-info-texto"
            data-testid="summary-free"
          >
            <span class="h-2 w-2 rounded-full bg-info-punto"></span>
            {{ plural(summary.huecos, 'hueco', 'huecos') }} de &ge;20 h libres
          </span>
          <span
            class="inline-flex items-center gap-1.5 rounded-pastilla border border-borde bg-tarjeta px-3 py-1 font-medium text-texto-suave shadow-control"
            data-testid="summary-average"
          >
            <span class="h-2 w-2 rounded-full bg-neutro-punto"></span>
            Uso medio del equipo:
            <strong class="font-mono font-semibold text-texto-marca">
              {{ summary.medio === null ? '—' : `${summary.medio} %` }}
            </strong>
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <span
            v-for="item in LEGEND"
            :key="item.state"
            class="inline-flex items-center gap-1.5 rounded-pastilla border border-borde-suave bg-tarjeta px-2 py-0.5"
          >
            <span
              class="h-2 w-2 shrink-0 rounded-full border"
              :class="legendSwatch(item.state)"
            ></span>
            <span class="inline-flex items-baseline">
              <span class="font-mono text-[10px] tabular-nums text-texto-tenue">
                {{ item.rango }}
              </span>
              <span class="text-cp-xs text-texto-suave">{{ item.label }}</span>
            </span>
          </span>
        </div>
      </div>

      <div class="min-h-0 flex-1 overflow-auto rounded-tarjeta border border-borde bg-tarjeta">
        <!-- La rejilla se dibuja con filetes finos de la tabla, no con cajas
             alrededor de cada celda. `border-separate` deja que las lineas
             peguen a las celdas cuando la cabecera o la primera columna
             quedan pegadas al borde. -->
        <table class="w-full border-separate border-spacing-0 text-sm">
          <thead class="sticky top-0 z-20 bg-tarjeta-suave">
            <tr class="bg-tarjeta-suave">
              <th
                class="sticky left-0 top-0 z-30 border-b border-r border-borde bg-tarjeta-suave px-3 py-2 text-left font-bold"
              >
                Persona
              </th>
              <!-- Una linea por semana: el numero destacado y el rango de
                   fechas al lado, con la insignia de festivo al final. -->
              <th
                v-for="semana in weeks"
                :key="semana.week"
                data-testid="capacity-week-header"
                class="border-b border-r border-borde px-1.5 py-1.5 text-center align-top"
              >
                <span class="flex items-center justify-center gap-1.5 whitespace-nowrap">
                  <span class="text-cp-sm font-bold tabular-nums text-texto">
                    {{ weekTitle(semana.week) }}
                  </span>
                  <span class="text-[10px] font-normal tabular-nums text-texto-tenue">
                    {{ weekRangeCorto(semana.week) }}
                  </span>
                  <span
                    v-if="semana.week === currentWeek"
                    data-testid="today-badge"
                    class="rounded-pastilla bg-texto px-1.5 py-px text-[9px] font-bold leading-none text-texto-inverso"
                  >
                    Hoy
                  </span>
                  <span
                    v-if="semana.holidays && semana.holidays.length"
                    class="inline-block max-w-full truncate rounded-pastilla border border-aviso-borde bg-aviso-fondo px-1.5 py-px text-[9px] font-medium text-aviso-texto"
                    :title="festivoTitulo(semana.holidays)"
                    data-testid="holiday-badge"
                  >
                    {{ festivoEtiqueta(semana.holidays) }}
                  </span>
                </span>
              </th>
              <th class="border-b border-borde px-3 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entrada in matrix" :key="entrada.fila.user_id">
              <th
                class="sticky left-0 z-10 border-b border-borde-suave border-r border-borde bg-tarjeta text-left"
                :class="entrada.nuevoDepartamento ? 'border-t-2 border-t-borde-fuerte' : ''"
              >
                <div class="flex items-center gap-2.5 px-3 py-2">
                  <PersonAvatar
                    :nombre="entrada.fila.name"
                    :color="colorAvatar(entrada.fila)"
                    :data-testid="`department-stripe-${entrada.fila.user_id}`"
                  />
                  <span class="min-w-0 leading-tight">
                    <span class="flex items-center gap-1.5">
                      <span class="truncate text-xs font-semibold text-texto">
                        {{ entrada.fila.name }}
                      </span>
                      <span class="shrink-0 font-mono text-[10px] text-texto-tenue">
                        {{ entrada.fila.weekly_base_hours }}h
                      </span>
                    </span>
                    <span
                      v-if="entrada.fila.department_name"
                      class="mt-0.5 flex items-center gap-1"
                      :data-testid="`department-name-${entrada.fila.user_id}`"
                    >
                      <span
                        class="h-1.5 w-1.5 shrink-0 rounded-full"
                        :style="{ backgroundColor: colorAvatar(entrada.fila) }"
                      ></span>
                      <span class="truncate text-[10px] text-texto-suave">
                        {{ entrada.fila.department_name }}
                      </span>
                    </span>
                  </span>
                </div>
              </th>
              <td
                v-for="celda in entrada.celdas"
                :key="celda.week"
                class="border-b border-r border-borde-suave p-0"
                :class="entrada.nuevoDepartamento ? 'border-t-2 border-t-borde-fuerte' : ''"
              >
                <!-- Sin caja: la celda es una casilla de la rejilla. El
                     relleno es el del estado de carga y el filete lo pone la
                     tabla. El anillo interior marca el puntero o el foco. -->
                <button
                  type="button"
                  class="flex w-full min-h-14 flex-col items-center justify-center gap-1 rounded-none px-1 py-1.5 transition-shadow hover:ring-2 hover:ring-inset hover:ring-primario focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foco"
                  :class="
                    celda.preview
                      ? celda.clases
                      : celda.vacia
                        ? 'bg-transparent text-carga-vacio-texto'
                        : celda.clases
                  "
                  :title="`Ver tareas de ${entrada.fila.name} en ${celda.week}`"
                  :aria-label="cellAria(entrada.fila, celda.week)"
                  :aria-pressed="breakdown?.user_id === entrada.fila.user_id && breakdown?.week === celda.week"
                  :data-testid="`cell-${entrada.fila.user_id}-${celda.week}`"
                  :data-preview="celda.preview ? 'si' : 'no'"
                  @click="onCellClick(entrada.fila, celda.week)"
                  @drop.prevent="dropOn(entrada.fila, celda.week, $event)"
                >
                  <!-- El contenido de la celda va en su propio bloque: centrado
                       dentro de la casilla, con la barra anclada al pie. -->
                  <span class="flex flex-1 flex-col items-center justify-center gap-1">
                    <template v-if="celda.preview">
                      <span class="text-cp-sm font-semibold tabular-nums">
                        {{ celda.preview.principal }}
                      </span>
                      <span class="text-cp-micro tabular-nums opacity-80">
                        {{ celda.preview.sub }}
                      </span>
                    </template>

                    <template v-else-if="mode === MODE.HOURS">
                      <!-- Celda sin carga: solo un punto tenue centrado, sin caja
                           ni barra. Punto solido sin tareas, anillo hueco si hay
                           tareas que suman 0 h: la distincion es por forma, no
                           por color. -->
                      <span
                        v-if="celda.vacia"
                        :class="
                          celda.tareasCeroHoras
                            ? 'h-2 w-2 rounded-full border-2 border-texto-tenue bg-transparent'
                            : 'h-2 w-2 rounded-full bg-texto-tenue'
                        "
                        aria-hidden="true"
                      ></span>
                      <template v-else>
                        <span class="flex items-center gap-1">
                          <!-- La sobrecarga conserva triangulo y porcentaje en
                               texto: el color no es la unica senal. -->
                          <svg
                            v-if="celda.sobrecargada"
                            class="h-3 w-3 shrink-0"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path d="M12 3 L22 20 H2 Z" />
                          </svg>
                          <span class="font-mono text-[13px] font-bold leading-none tabular-nums">
                            {{ celda.principal }}
                          </span>
                          <span
                            v-if="celda.sobrecargada && celda.porcentaje"
                            class="font-mono text-[10px] font-bold tabular-nums"
                          >
                            {{ celda.porcentaje }}
                          </span>
                        </span>
                        <span class="font-mono text-[10px] leading-none tabular-nums opacity-75">
                          {{ celda.capacidad }}
                        </span>
                      </template>
                    </template>

                    <template v-else-if="mode === MODE.PERCENT">
                      <span class="flex items-center gap-1">
                        <svg
                          v-if="celda.sobrecargada"
                          class="h-3 w-3 shrink-0"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M12 3 L22 20 H2 Z" />
                        </svg>
                        <span class="font-mono text-[13px] font-bold leading-none tabular-nums">
                          {{ celda.porcentaje || '·' }}
                        </span>
                      </span>
                      <span class="font-mono text-[10px] leading-none tabular-nums opacity-75">
                        {{ celda.horasCapacidad }}
                      </span>
                    </template>

                    <template v-else>
                      <span v-if="!celda.proyectos.length" class="text-sm font-semibold">·</span>
                      <span
                        v-for="proyecto in celda.proyectos"
                        :key="proyecto.id"
                        class="block max-w-full truncate rounded-control bg-neutro-fondo px-1 text-[10px] font-medium"
                        :class="proyecto.provisional ? PREVIEW_BORDER : ''"
                        :title="`${proyecto.nombre}: ${proyecto.horas} h${proyecto.provisional ? ' (provisional)' : ''}`"
                        data-testid="cell-project"
                      >
                        {{ proyecto.nombre }} · {{ proyecto.horas }} h
                      </span>
                    </template>

                    <span
                      v-if="celda.veredicto"
                      class="flex items-center gap-0.5 rounded-pastilla border px-1 text-[10px] font-semibold leading-tight"
                      :class="celda.claseVeredicto"
                      :data-testid="`cell-policy-${celda.veredicto}`"
                    >
                      <span class="h-2.5 w-2.5 shrink-0">
                        <AppIcon :name="celda.veredicto === 'aviso' ? 'warning' : 'error'" />
                      </span>
                      {{ celda.veredicto === 'aviso' ? 'aviso' : 'aprobación' }}
                    </span>
                  </span>

                  <!-- Barra de 2 px al pie de la celda: solo cuando hay
                       carga con capacidad resuelta; vacia, nada. -->
                  <span
                    v-if="celda.muestraBarra"
                    class="block h-0.5 w-full overflow-hidden rounded-pastilla bg-texto/10"
                  >
                    <span
                      class="block h-0.5 rounded-pastilla"
                      :class="celda.claseBarra"
                      :style="{ width: `${celda.anchoBarra}%` }"
                    ></span>
                  </span>
                </button>
              </td>
              <td class="border-b border-borde-suave px-3 py-2 text-right tabular-nums">
                {{ entrada.fila.total_hours }}
              </td>
            </tr>

            <!-- Fila de equipo: banda de pie, sin cajas. El color del estado
                 lo lleva la barra; el numero va en el color del estado. -->
            <tr class="bg-lienzo">
              <th
                class="sticky left-0 z-10 border-b border-r border-t border-borde bg-lienzo px-3 py-2 text-left font-medium"
              >
                Equipo
                <span class="block text-xs font-normal text-texto-tenue">uso agregado</span>
              </th>
              <td
                v-for="semana in team"
                :key="semana.week"
                class="border-b border-r border-borde-suave border-t border-borde p-0"
              >
                <div
                  class="flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-1.5"
                >
                  <span
                    class="flex flex-1 items-center justify-center font-mono text-[13px] font-semibold leading-none tabular-nums"
                    :class="semana.clases"
                  >
                    {{ semana.porcentaje || '·' }}
                  </span>
                  <span class="block h-0.5 w-full overflow-hidden rounded-pastilla bg-texto/10">
                    <span
                      class="block h-0.5 rounded-pastilla"
                      :class="semana.claseBarra"
                      :style="{ width: `${semana.anchoBarra}%` }"
                    ></span>
                  </span>
                </div>
              </td>
              <td class="border-b border-borde-suave border-t border-borde px-3 py-2 text-right tabular-nums">
                {{ teamTotal }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AsyncState>

    <!-- Panel de detalle de la celda -->
    <SidePanel
      :open="Boolean(breakdown)"
      :title="breakdownTitle"
      :modal="false"
      @close="closeCell"
    >
      <template #subtitle>
        <p v-if="breakdown" class="mt-1 text-sm text-texto-tenue">
          Semana {{ weekTitle(breakdown.week) }} · {{ weekRangeLabel(breakdown.week) }}
        </p>
      </template>

      <!--
        El desglose solo se monta con celda: al cerrar el panel, `breakdown`
        pasa a null antes de que el portal se desmonte, y el desglose necesita
        la celda para pintar las horas.
      -->
      <CellBreakdown
        v-if="breakdown"
        :cell="breakdown"
        :tasks="breakdownTasks"
        :members="people"
        :projects="store.projects"
        :holidays="breakdownHolidays"
        :saving="saving"
        :can-create="canCreate"
        :gantt-link="ganttLink"
        @save="saveTask"
        @delete="deleteTask"
        @reassign="reassignTask"
        @create="createTask"
        @move="moverConTeclado"
        @dragstart="startDrag"
        @dragend="endDrag"
      />
    </SidePanel>
  </div>
</template>
