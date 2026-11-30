<script setup>
/**
 * La fila de cabecera de una semana: el rango de fechas y las siete celdas de
 * dia.
 *
 * Cada celda va en una linea: el numero del dia (boton, abre el detalle) y,
 * al lado, el nombre del dia en pequeno y tenue. El dia no laborable, si hay,
 * va en su propia linea debajo, como texto de color y sin caja ni borde: en
 * la linea del numero no cabe (la columna de dia mide unos 67 px) y el texto
 * se recorta al ancho de la celda. El alcance se queda en el `title`.
 *
 * Solo la semana con festivo crece: cada semana es su propia fila.
 *
 * El dia de hoy no lleva pastilla: se marca la celda con el fondo suave de la
 * marca y el numero va en el color de marca. El nombre accesible sigue
 * diciendo "Hoy", que es lo que lee el lector de pantalla.
 *
 * La clave ISO de la semana no se pinta: es dato de desarrollo. Se deja en el
 * `title` de la celda del rango, que si es de leer.
 */
import { computed } from 'vue'

import { localDateKey, weekdayNames } from '../../utils/month'
import { daysRangeLabel, isoWeekKey } from '../../utils/weeks'

const props = defineProps({
  /** Los siete dias de la semana: [{date, day, weekday, weekend}]. */
  days: { type: Array, required: true },
  /** Dias no laborables de toda la empresa y de cada departamento. */
  nonWorkingDays: { type: Array, default: () => [] },
  /** Destino del arrastre, para sombrear la banda en su rango de fechas. */
  destino: { type: Object, default: null },
})

const emit = defineEmits(['open-day'])

const NOMBRES_DIA = weekdayNames()

/** Fecha de hoy, para marcar el dia en la cabecera. */
const hoy = computed(() => localDateKey())

/** Rango de la semana: "9 - 15 nov". */
const rango = computed(() => daysRangeLabel(props.days))

/** Clave ISO de la semana: "2026-W46". */
const claveSemana = computed(() => {
  const primero = props.days[0]
  if (!primero) return ''
  return isoWeekKey(new Date(`${primero.date}T00:00:00Z`))
})

/** Dias no laborables de cada dia de la semana. */
const noLaborablesPorFecha = computed(() => {
  const mapa = new Map()
  for (const dia of props.nonWorkingDays) {
    if (!props.days.some((deLaSemana) => deLaSemana.date === dia.date)) continue
    const lista = mapa.get(dia.date) ?? []
    lista.push(dia)
    mapa.set(dia.date, lista)
  }
  return mapa
})

/** Si el dia es el de hoy: lo marca la celda y el numero. */
function esHoy(dia) {
  return dia.date === hoy.value
}

/** Etiqueta accesible del boton del dia: lo nombra y avisa si es hoy. */
function etiquetaDia(dia) {
  const base = `Ver el día ${dia.day}`
  return esHoy(dia) ? `${base} (hoy)` : base
}

/** Dias no laborables que caen en un dia de la semana. */
function festivosDe(dia) {
  return noLaborablesPorFecha.value.get(dia.date) ?? []
}

</script>

<template>
  <tr class="border-b border-borde bg-tarjeta" data-testid="week-lane-header">
    <th
      class="w-[200px] border-r border-borde px-3 py-1.5 text-left align-top"
      scope="col"
      :title="claveSemana ? `Semana ${claveSemana}` : undefined"
    >
      <span class="block text-cp-xs font-bold text-texto-marca" data-testid="week-lane-range">
        {{ rango }}
      </span>
    </th>
    <th
      v-for="dia in days"
      :key="dia.date"
      class="border-b border-l border-borde px-2 py-1.5 align-top"
      :class="
        dia.weekend
          ? 'cp-trama-fin-semana'
          : destino && dia.date >= destino.start && dia.date <= destino.end
            ? 'bg-aviso-fondo/60'
            : esHoy(dia)
              ? 'bg-primario-suave'
              : ''
      "
      scope="col"
      :data-testid="`week-lane-head-${dia.date}`"
    >
      <!-- Linea 1: el numero (abre el detalle del dia) y el nombre del dia al
           lado, pequeno y tenue. -->
      <span class="flex min-w-0 items-center gap-1">
        <button
          type="button"
          class="shrink-0 text-left text-cp-sm font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
          :class="esHoy(dia) ? 'text-primario-fuerte' : 'text-texto hover:text-primario-medio'"
          :title="`Ver el día ${dia.date}${esHoy(dia) ? ' (hoy)' : ''}`"
          :aria-label="etiquetaDia(dia)"
          :data-testid="`week-day-${dia.date}`"
          @click="emit('open-day', dia.date)"
        >
          {{ dia.day }}
        </button>
        <span class="shrink-0 text-cp-micro text-texto-tenue">
          {{ NOMBRES_DIA[dia.weekday] }}
        </span>
        <span v-if="esHoy(dia)" class="sr-only" data-testid="week-lane-today">Hoy</span>
      </span>
      <!-- Linea 2, solo si hay festivo: texto de color, sin caja. Va en bloque
           para ocupar el ancho de la columna y recortarse ("Dia de la Cons..."),
           que en la linea del numero no cabia. El alcance va en el `title`. -->
      <span v-if="festivosDe(dia).length" class="mt-0.5 block">
        <template v-for="festivo in festivosDe(dia)" :key="festivo.id">
          <span
            v-if="festivo.scope === 'global'"
            class="block truncate text-cp-micro font-medium text-peligro-texto"
            :title="festivo.name"
            data-testid="week-lane-holiday"
          >
            {{ festivo.name }}
          </span>
          <span
            v-else-if="festivo.department_name"
            class="block truncate text-cp-micro font-medium text-aviso-texto"
            :title="`${festivo.name} (${festivo.department_name})`"
            data-testid="week-lane-holiday"
          >
            {{ festivo.name }}
          </span>
          <span
            v-else
            class="block truncate text-cp-micro font-medium text-info-texto"
            :title="festivo.user_name ? `${festivo.name} (${festivo.user_name})` : festivo.name"
            data-testid="week-lane-holiday"
          >
            {{ festivo.name }}
          </span>
        </template>
      </span>
    </th>
  </tr>
</template>
