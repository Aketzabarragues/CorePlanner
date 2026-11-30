<script setup>
/**
 * La barra de una tarea dentro de sus sub-filas.
 *
 * Pinta el cuerpo de la barra con un relleno claro del color del proyecto
 * (el color al 12 %, `conBlanco`) y un borde izquierdo de 3 px en el color
 * del proyecto tal cual, y los datos de la celda en los atributos `data-*`
 * que el arrastre y los tests leen: `data-task-id`, `data-lane` y, de la
 * celda, `data-inicio` y `data-columnas`. El color es el del proyecto,
 * nunca la paleta por persona.
 *
 * El texto de la barra va en el color que da `pildora` (el color del
 * proyecto oscurecido hasta el contraste de 4.5:1 contra el pastel), como en
 * la barra del Gantt. Sin color de proyecto se queda el texto de la clase.
 *
 * La barra se agarra con `mousedown` (boton izquierdo, fuera de controles):
 * el cuerpo emite `drag-start` con `zona: 'body'` y cada asa de redimension
 * emite su `zona` ('start' o 'end') sin propagar al cuerpo. La zona la da el
 * `data-zona` del elemento agarrado. Los handlers son funciones nombradas,
 * no llamadas: el compilador de plantillas solo llama a un handler nombrado
 * (`@mousedown="alAgarrar('body')"` compila a un handler que devuelve la
 * funcion sin llamarla). Solo emite si `editable` dice que el proyecto se
 * puede escribir; el destino de la soltura lo resuelve quien la usa. El clic
 * emite `abrir` con el id de la tarea, con y sin permiso.
 *
 * Las asas solo se ven si la semana en pantalla deja ver el extremo real de
 * la tarea (`puedeRedimensionarInicio` / `puedeRedimensionarFin`): una barra
 * recortada por la semana no se redimensiona por el extremo que no se ve.
 *
 * El nombre del proyecto solo se pinta si la barra es ancha: por debajo del
 * umbral no cabe y queda solo en el globo y en el `title`. El ancho no se
 * mide: la barra ya sabe cuantos dias ocupa en la semana (`span`, el mismo
 * dato que va en `data-columnas`).
 *
 * El teclado se opera igual que la barra del Gantt: roving tabindex, la
 * unica barra con `tabindex` 0 es la enfocada (`seleccionada`), el foco la
 * emite con `seleccionar` y cada tecla se sube con `tecla`. El `aria-label`
 * es la descripcion completa de la tarea; sin permiso de escritura la barra
 * se anuncia deshabilitada, pero sigue enfocable para leerse.
 */
import { computed } from 'vue'

import { conBlanco, pildora } from '../../utils/statusColor'

/**
 * Columnas minimas para que la barra ensene el nombre del proyecto.
 *
 * Con menos de tres dias la barra es demasiado estrecha para que el nombre se
 * lea: se queda en el globo y en el `title` de la barra, que si los tienen.
 */
const COLUMNAS_MINIMAS_PROYECTO = 3

const props = defineProps({
  /** Barra con su celda: {tarea, inicio, fin, carril, span}. */
  barra: { type: Object, required: true },
  /** Si el proyecto de la tarea se puede escribir: con eso, arrastre. */
  editable: { type: Boolean, default: false },
  /** Si la fecha de inicio real de la tarea cae en la semana visible. */
  puedeRedimensionarInicio: { type: Boolean, default: false },
  /** Si la fecha de fin real de la tarea cae en la semana visible. */
  puedeRedimensionarFin: { type: Boolean, default: false },
  /** Titulo con todos los datos de la tarea, para el aviso del raton. */
  title: { type: String, default: '' },
  /** Barra enfocada: lleva el `tabindex` 0 y el `aria-current`. */
  seleccionada: { type: Boolean, default: false },
  /** Barra que se esta arrastrando: atenuada y sin capturar el puntero. */
  previsualizada: { type: Boolean, default: false },
  /** Etiqueta aria completa: titulo, persona, fechas, avance, permiso. */
  etiquetaAria: { type: String, default: '' },
})

const emit = defineEmits(['drag-start', 'abrir', 'seleccionar', 'tecla', 'contexto', 'entrar', 'salir'])

/**
 * Si la barra tiene sitio para el nombre del proyecto.
 *
 * `span` es el numero de columnas de dia que la barra ocupa en la semana
 * visible: el mismo dato que sale en `data-columnas`. No hace falta medir el
 * DOM.
 */
const muestraProyecto = computed(() => Number(props.barra.span ?? 0) >= COLUMNAS_MINIMAS_PROYECTO)

/**
 * Agarrar la barra: solo boton izquierdo, fuera de controles y con permiso de
 * escritura. La zona la da el `data-zona` del elemento agarrado: el asa marca
 * la suya y el cuerpo, sin `data-zona`, cae a 'body'.
 */
function alAgarrar(event) {
  if (event.button !== 0) return
  if (event.target.closest('select, button, input, a')) return
  if (!props.editable) return
  // Sin esto el navegador sigue con su seleccion de texto mientras se
  // arrastra y el resaltado azul compite con el gesto.
  event.preventDefault()
  const zona = event.target.closest('[data-zona]')?.dataset.zona ?? 'body'
  emit('drag-start', { tarea: props.barra.tarea, zona, event })
}

/**
 * Clic derecho sobre la barra: el menu contextual de la tarea.
 *
 * Se detiene aqui (no llega al hueco de la celda, que tiene su propio menu)
 * y sube la tarea, la posicion del puntero y el elemento que lo abrio, para
 * que el foco vuelva a la barra al cerrarse.
 */
function alMenuContexto(event) {
  event.preventDefault()
  event.stopPropagation()
  emit('contexto', {
    tipo: 'barra',
    tarea: props.barra.tarea,
    x: event.clientX,
    y: event.clientY,
    abridor: event.currentTarget,
  })
}

/**
 * Estilo en linea de la barra: el color del proyecto al 12 % de relleno
 * (claro, para que un titulo largo se lea), ese mismo color tal cual como
 * borde izquierdo de 3 px (sobre el relleno claro el color se lee) y el
 * color de `pildora` como texto (contraste 4.5:1 contra el pastel, como en
 * el Gantt). En linea porque el color llega en hex del backend.
 *
 * La barra provisional no lleva relleno ni borde de color: el fondo `bg-tarjeta`
 * y el contorno punteado lo da la clase; un estilo en linea del proyecto
 * le pintaria por encima.
 */
function estiloBarra(tarea) {
  if (tarea.is_provisional) return { backgroundColor: 'transparent' }
  const color = tarea.project_color
  if (!color) return {}
  return {
    backgroundColor: conBlanco(color, 0.12),
    borderLeftColor: color,
    color: pildora(color).color,
  }
}
</script>

<template>
  <div
    class="relative flex min-w-0 flex-col justify-center overflow-hidden rounded-control border-l-[3px] px-1.5 py-0.5"
    :class="[
      barra.tarea.is_provisional
        ? 'border border-dashed border-borde-fuerte bg-tarjeta text-texto'
        : 'text-sobre-primario',
      editable ? 'cursor-grab' : 'cursor-pointer',
      previsualizada ? 'opacity-60 pointer-events-none' : '',
    ]"
    :style="estiloBarra(barra.tarea)"
    :title="title"
    :data-task-id="barra.tarea.id"
    :data-lane="barra.carril"
    :data-inicio="barra.inicio"
    :data-columnas="barra.span"
    data-testid="week-task"
    :tabindex="seleccionada ? 0 : -1"
    :aria-label="etiquetaAria"
    :aria-disabled="editable ? undefined : 'true'"
    :aria-current="seleccionada ? 'true' : undefined"
    @mousedown="alAgarrar"
    @click="emit('abrir', barra.tarea.id)"
    @focus="emit('seleccionar', { id: barra.tarea.id })"
    @keydown="emit('tecla', { event: $event, id: barra.tarea.id })"
    @contextmenu="alMenuContexto"
    @mouseenter="emit('entrar', $event)"
    @mouseleave="emit('salir')"
  >
    <span class="flex min-w-0 items-center justify-between gap-2">
      <span class="min-w-0 truncate text-cp-xs font-semibold leading-tight">
        {{ barra.tarea.title }}
      </span>
      <span class="shrink-0 font-mono text-cp-micro font-medium leading-tight opacity-75">
        {{ barra.tarea.progress }} %
      </span>
    </span>
    <span
      v-if="muestraProyecto"
      class="truncate font-mono text-cp-micro leading-tight opacity-80"
    >
      {{ barra.tarea.project_name }}
    </span>

    <!--
      Asas de redimension: solo con permiso y solo si el extremo real de la
      tarea cae en la semana visible. El `data-zona` marca la zona del
      mousedown que burbujea al cuerpo; sin handler propio.
    -->
    <div
      v-if="editable && puedeRedimensionarInicio"
      class="absolute left-0 top-0 h-full w-2 cursor-ew-resize"
      data-testid="calendar-handle-start"
      data-zona="start"
    ></div>
    <div
      v-if="editable && puedeRedimensionarFin"
      class="absolute right-0 top-0 h-full w-2 cursor-ew-resize"
      data-testid="calendar-handle-end"
      data-zona="end"
    ></div>
  </div>
</template>
