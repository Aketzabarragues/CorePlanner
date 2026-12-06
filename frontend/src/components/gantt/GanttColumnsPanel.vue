<script setup>
/**
 * Panel de columnas del panel de nombres del diagrama de Gantt.
 *
 * Usa el primitivo Popover (shadcn-vue / reka-ui): el disparador lleva el
 * `aria-expanded` y el estado de apertura, y el contenido vive en un portal
 * de `document.body`. El popover se cierra solo al pulsar fuera (pointerdown)
 * y con Escape, asi que aqui no hay listener de `document`. Lo que se elige
 * son las columnas que lleva el panel de nombres, y la eleccion se escribe en
 * la URL, no en la vista: recargar deja el panel como estaba.
 */
import AppIcon from '../AppIcon.vue'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

const props = defineProps({
  /** Columnas que se pueden elegir, con su etiqueta. */
  columnas: { type: Array, required: true },
  /** Claves de las columnas elegidas. */
  seleccionadas: { type: Array, default: () => [] },
})

const emit = defineEmits(['alternar'])
</script>

<template>
  <!-- Con `unmount-on-hide` el contenido sale del DOM al cerrarse, como en el
       patron anterior con `v-if`; sin el, reka lo conserva oculto para la
       animacion de salida. -->
  <Popover unmount-on-hide>
    <PopoverTrigger as-child>
      <!-- Sin `aria-expanded` a mano: PopoverTrigger as-child lo escribe. -->
      <button
        type="button"
        class="relative inline-flex items-center justify-center rounded-md border border-input bg-card p-1.5 text-foreground after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-[''] 2xl:w-auto 2xl:gap-2 2xl:px-3"
        aria-label="Columnas del panel de nombres"
        title="Columnas del panel de nombres"
        data-testid="gantt-toggle-columns"
      >
        <span class="h-4 w-4 text-muted-foreground/70"><AppIcon name="columns" /></span>
        <span class="hidden text-sm font-medium 2xl:inline">Columnas</span>
        <span
          v-if="props.seleccionadas.length"
          class="rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground"
          data-testid="gantt-columns-count"
        >
          {{ props.seleccionadas.length }}
        </span>
      </button>
    </PopoverTrigger>

    <!-- El ancho y el fondo son los del panel original; el border y la sombra
         los pone la clase base del primitivo. -->
    <PopoverContent align="start" class="w-52 bg-card p-3" data-testid="gantt-columns-panel">
      <span class="text-xs font-semibold text-muted-foreground/70">
        Columnas
      </span>

      <label
        v-for="columna in props.columnas"
        :key="columna.key"
        class="mt-2 flex items-center gap-2 text-sm text-foreground"
      >
        <input
          type="checkbox"
          class="h-4 w-4"
          :checked="props.seleccionadas.includes(columna.key)"
          :data-testid="`gantt-column-${columna.key}`"
          @change="emit('alternar', columna.key)"
        />
        {{ columna.label }}
      </label>
    </PopoverContent>
  </Popover>
</template>