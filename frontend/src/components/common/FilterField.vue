<script setup>
/**
 * Campo de filtro: su etiqueta y su desplegable.
 *
 * La etiqueta envuelve al disparador del desplegable, asi que el control que
 * lleva el valor es el que nombra la etiqueta: el nombre accesible no depende
 * de si la etiqueta se ve o no.
 *
 * La etiqueta va **en linea** a la izquierda del desplegable, nunca encima:
 * encima el grupo de filtros mide 64 px y empuja la cabecera a dos lineas.
 * Con `etiquetaVisible` a `false` la etiqueta queda para el lector de pantalla
 * (`sr-only`) y el valor seleccionado, que se nombra solo, dice que es.
 *
 * El desplegable va acotado (`ancho`, con la clase literal en la plantilla del
 * padre para que Tailwind la compile) y lleva el `title` con la etiqueta y el
 * valor: el texto se recorta y hay que poder leerlo entero.
 *
 * Monta `Select` de `ui/select`. El disparador es un boton con
 * `role="combobox"`: un `label` no nombra a un boton, asi que el nombre
 * accesible va por `aria-labelledby` a la etiqueta.
 */
import { computed } from 'vue'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

/**
 * Valor centinela para la opcion vacia.
 *
 * `SelectItem` de reka no admite un valor vacio (lo usa para limpiar la
 * seleccion). La opcion "Todos" si lo tiene, asi que viaja como centinela y
 * vuelve a `''` al emitir.
 */
const VALOR_VACIO = '__vacio__'

const props = defineProps({
  /** Texto de la etiqueta del campo. */
  label: { type: String, required: true },
  /** Opciones: `{ value, label }`. */
  options: { type: Array, required: true },
  /** Valor seleccionado. */
  modelValue: { type: String, default: '' },
  /** `data-testid` del desplegable. */
  testid: { type: String, default: '' },
  /** Clase de ancho maximo del desplegable. Literal, no se construye. */
  ancho: { type: String, default: 'max-w-[176px]' },
  /** Etiqueta visible a la izquierda del desplegable. */
  etiquetaVisible: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])

/** Identificador de la etiqueta: el disparador la nombra con el. */
const idEtiqueta = `filtro-${Math.random().toString(36).slice(2, 9)}`

/** El valor que maneja el select: la opcion vacia viaja como centinela. */
const valorInterno = computed(() =>
  props.modelValue === '' ? VALOR_VACIO : props.modelValue,
)

/** El valor del select es el que se elige; la vacia vuelve a cadena vacia. */
function alCambiar(valor) {
  emit('update:modelValue', valor === VALOR_VACIO ? '' : valor)
}

/** Lo que se ve en el desplegable, para el `title`. */
const textoSeleccionado = computed(
  () => props.options.find((item) => item.value === props.modelValue)?.label ?? '',
)
</script>

<template>
  <label class="inline-flex min-w-0 items-center gap-1.5" :for="idEtiqueta">
    <span
      :id="idEtiqueta"
      class="text-cp-xs font-medium text-texto-suave"
      :class="etiquetaVisible ? 'shrink-0' : 'sr-only'"
    >
      {{ label }}
    </span>

    <span
      class="relative inline-flex min-w-0 items-center after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-['']"
    >
      <Select :model-value="valorInterno" @update:model-value="alCambiar">
        <SelectTrigger
          :aria-labelledby="idEtiqueta"
          :data-testid="testid || undefined"
          :title="`${label}: ${textoSeleccionado}`"
          :class="[
            ancho,
            'w-full min-w-0 cursor-pointer truncate rounded-control border border-borde-fuerte bg-tarjeta-suave py-1.5 pl-3 pr-8 text-cp-sm font-medium text-texto transition-colors hover:border-foco hover:bg-tarjeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco',
          ]"
        >
          <!--
            La etiqueta del valor selecionado va como placeholder: con la
            lista cerrada, `SelectValue` no tiene ningun item registrado y
            no puede deducirla. El valor sigue siendo el del desplegable.
          -->
          <SelectValue :placeholder="textoSeleccionado" />
        </SelectTrigger>

        <SelectContent>
          <SelectItem
            v-for="item in options"
            :key="item.value"
            :value="item.value === '' ? VALOR_VACIO : item.value"
          >
            {{ item.label }}
          </SelectItem>
        </SelectContent>
      </Select>
    </span>
  </label>
</template>
