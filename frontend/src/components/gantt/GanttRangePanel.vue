<script setup>
/**
 * Panel de rango de fechas del diagrama de Gantt.
 *
 * Usa el primitivo Popover (shadcn-vue / reka-ui): el disparador lleva el
 * `aria-expanded` y el estado de apertura, y el contenido vive en un portal
 * de `document.body`. El popover se cierra solo al pulsar fuera (pointerdown)
 * y con Escape, asi que aqui no hay listener de `document`. El rango vive en
 * la URL (`?from=` y `?to=`), asi que el panel solo propone el rango y la
 * vista lo escribe.
 *
 * El Popover es controlado (`v-model:open`) porque escribir un rango o pulsar
 * un atajo debe cerrar el panel desde dentro del componente.
 *
 * Los dos campos son de fecha y llevan las mismas clases que los del
 * formulario de tarea, para que el control se ve igual que los demas de la
 * aplicacion. Los atajos escriben el rango de inmediato; "Aplicar" escribe el
 * de los campos. Un rango a medias no se escribe: para borrar el rango esta
 * el atajo "Todo el plan" y, en la barra, el boton "Completo".
 */
import { computed, ref, watch } from 'vue'

import AppIcon from '../AppIcon.vue'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { addDays, diffDays, parseIsoDate, toIsoDate } from '../../utils/ganttScale'
import { localDateKey } from '../../utils/month'
import { isoWeekKey, weekMonday } from '../../utils/weeks'

const props = defineProps({
  /** Fecha inicial elegida, en ISO; vacia si no hay rango elegido. */
  desde: { type: String, default: '' },
  /** Fecha final elegida, en ISO; vacia si no hay rango elegido. */
  hasta: { type: String, default: '' },
  /** Rango vigente, en texto largo: "Del 23 de noviembre al 3 de enero". */
  texto: { type: String, default: '' },
})

const emit = defineEmits(['aplicar'])

const abierto = ref(false)
const desdeInput = ref('')
const hastaInput = ref('')
const error = ref('')

/** Dias del rango elegido: el contador del boton. */
const diasElegidos = computed(() => {
  if (!props.desde || !props.hasta) return 0
  return diffDays(parseIsoDate(props.desde), parseIsoDate(props.hasta)) + 1
})

/** Si lo que se ve es el plan entero: no hay rango elegido. */
const esPlan = computed(() => !props.desde && !props.hasta)

/**
 * Los campos se rellenan con el rango de la URL.
 *
 * Se sincronizan al abrir el panel y cada vez que cambia el rango: asi el
 * panel nunca propone unas fechas que ya no son las que se ven.
 */
function sincronizar() {
  desdeInput.value = props.desde
  hastaInput.value = props.hasta
  error.value = ''
}

watch(() => [props.desde, props.hasta], sincronizar)
watch(abierto, (value) => {
  if (value) sincronizar()
})

/**
 * Escribe un rango y cierra el panel.
 *
 * Las fechas van en ISO: en la URL son `from` y `to`, y el rango se amplia
 * al borde de la escala al pintarse.
 */
function escribir(desde, hasta) {
  desdeInput.value = desde
  hastaInput.value = hasta
  error.value = ''
  emit('aplicar', { desde, hasta })
  abierto.value = false
}

/**
 * Escribe el rango de los campos.
 *
 * Los dos extremos hacen falta y no pueden estar al reves: con un rango
 * imposible no se escribe la URL, y el motivo sale en el panel.
 */
function aplicar() {
  const desde = desdeInput.value
  const hasta = hastaInput.value
  if (!desde || !hasta) {
    error.value = 'Elige las dos fechas del rango.'
    return
  }
  if (desde > hasta) {
    error.value = 'El rango está al revés: la fecha inicial es posterior a la final.'
    return
  }
  escribir(desde, hasta)
}

/** Atajo "Todo el plan": borra `from` y `to`, como el boton "Completo". */
function atajoPlan() {
  escribir('', '')
}

/** Atajo "Esta semana": la semana ISO en curso, de lunes a domingo. */
function atajoSemana() {
  const lunes = weekMonday(isoWeekKey(parseIsoDate(localDateKey())))
  escribir(toIsoDate(lunes), toIsoDate(addDays(lunes, 6)))
}

/** Atajo "Este mes": el mes natural en curso, del dia 1 al ultimo. */
function atajoMes() {
  const hoy = parseIsoDate(localDateKey())
  const primero = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), 1))
  const ultimo = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() + 1, 0))
  escribir(toIsoDate(primero), toIsoDate(ultimo))
}

/** Atajo "Proximas 4 semanas": desde hoy, 28 dias naturales. */
function atajoCuatroSemanas() {
  const hoy = parseIsoDate(localDateKey())
  escribir(toIsoDate(hoy), toIsoDate(addDays(hoy, 27)))
}
</script>

<template>
  <!-- Con `unmount-on-hide` el contenido sale del DOM al cerrarse, como en el
       patron anterior con `v-if`; sin el, reka lo conserva oculto para la
       animacion de salida. -->
  <Popover v-model:open="abierto" unmount-on-hide>
    <PopoverTrigger as-child>
      <!-- Sin `aria-expanded` a mano: PopoverTrigger as-child lo escribe. -->
      <button
        type="button"
        class="relative inline-flex items-center justify-center rounded-md border border-input bg-card p-1.5 text-foreground after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-[''] 2xl:w-auto 2xl:justify-start 2xl:gap-2 2xl:px-3"
        aria-label="Elegir el rango de fechas"
        title="Elegir el rango de fechas"
        data-testid="gantt-toggle-range"
      >
        <span class="h-4 w-4 text-muted-foreground/70"><AppIcon name="calendar" /></span>
        <span class="hidden text-sm font-medium 2xl:inline">Rango</span>
        <span
          v-if="diasElegidos"
          class="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground"
          data-testid="gantt-range-days"
        >
          {{ diasElegidos }}
        </span>
      </button>
    </PopoverTrigger>

    <!-- El ancho y el fondo son los del panel original; el border y la sombra
         los pone la clase base del primitivo. -->
    <PopoverContent align="start" class="w-72 bg-card p-3" data-testid="gantt-range-panel">
      <span class="text-xs font-semibold text-muted-foreground/70">
        Rango de fechas
      </span>

      <p class="mt-1 text-sm text-foreground" data-testid="gantt-range-texto">
        {{ props.texto }}
      </p>
      <p class="mt-1 text-xs text-muted-foreground/70" data-testid="gantt-range-modo">
        {{ esPlan ? 'Todo el plan' : 'Rango elegido' }}
      </p>

      <div class="mt-3 grid grid-cols-2 gap-2">
        <label class="block">
          <span class="text-sm font-medium">Desde</span>
          <input
            v-model="desdeInput"
            type="date"
            class="mt-1 w-full rounded-md border border-input px-3 py-2 text-sm"
            data-testid="gantt-range-from"
          />
        </label>
        <label class="block">
          <span class="text-sm font-medium">Hasta</span>
          <input
            v-model="hastaInput"
            type="date"
            class="mt-1 w-full rounded-md border border-input px-3 py-2 text-sm"
            data-testid="gantt-range-to"
          />
        </label>
      </div>

      <p v-if="error" class="mt-2 text-sm text-destructive" data-testid="gantt-range-error">
        {{ error }}
      </p>

      <div class="mt-3 flex flex-wrap gap-1">
        <button
          type="button"
          class="h-8 rounded-md border border-input bg-card px-2 text-xs font-medium text-foreground hover:bg-muted"
          data-testid="gantt-range-shortcut-plan"
          @click="atajoPlan"
        >
          Todo el plan
        </button>
        <button
          type="button"
          class="h-8 rounded-md border border-input bg-card px-2 text-xs font-medium text-foreground hover:bg-muted"
          data-testid="gantt-range-shortcut-week"
          @click="atajoSemana"
        >
          Esta semana
        </button>
        <button
          type="button"
          class="h-8 rounded-md border border-input bg-card px-2 text-xs font-medium text-foreground hover:bg-muted"
          data-testid="gantt-range-shortcut-month"
          @click="atajoMes"
        >
          Este mes
        </button>
        <button
          type="button"
          class="h-8 rounded-md border border-input bg-card px-2 text-xs font-medium text-foreground hover:bg-muted"
          data-testid="gantt-range-shortcut-4weeks"
          @click="atajoCuatroSemanas"
        >
          Próximas 4 semanas
        </button>
      </div>

      <button
        type="button"
        class="mt-3 w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/60"
        data-testid="gantt-range-apply"
        @click="aplicar"
      >
        Aplicar
      </button>
    </PopoverContent>
  </Popover>
</template>