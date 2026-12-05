<script setup>
/**
 * Grupo de botones que eligen una opcion entre varias, montado sobre
 * `ToggleGroup` de reka-ui (primitivo shadcn-vue).
 *
 * Es el control de una sola eleccion de la aplicacion: el contenedor lleva
 * `role="group"` con su nombre accesible y cada boton, `aria-pressed`, para que
 * un lector de pantalla sepa cual es el activo. Esos atributos los aporta el
 * primitivo, no se anaden a mano. El aspecto es el mismo en todos los usos
 * (escala del Gantt, modo de la celda, vista del calendario): pastilla
 * agrupada, pista `bg-muted` y opcion activa en `bg-card` con `shadow`.
 *
 * Las clases base del primitivo (`toggleVariants`) se pisan a traves de
 * `class`: se sustituyen `bg-accent` y sus hover por los del contrato
 * visual (`bg-card`, `hover:bg-card/70`) y se anulan `h-9`/`min-w-9` con
 * `h-auto`/`min-w-0` para que la opcion mida como siempre (~28 px). La caja
 * visible queda por debajo de los 40 px del suelo tactil, asi que cada
 * opcion lleva un pseudo-elemento transparente que extiende la zona
 * pulsable a 40 px.
 *
 * `testidPrefix` existe para que el boton conserve el `data-testid` que ya
 * buscan las pruebas de la vista que lo usa; sin prefijo no se emite.
 */
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

defineProps({
  /** Opciones: `{ value, label }`. */
  options: { type: Array, required: true },
  /** Valor seleccionado. */
  modelValue: { type: String, default: '' },
  /** Nombre accesible del grupo. */
  label: { type: String, required: true },
  /** Prefijo del `data-testid` de cada boton: `${prefijo}-${value}`. */
  testidPrefix: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

// Con `type="single"` Reka emite `undefined` si el usuario desmarca el activo;
// el contrato del control es eleccion unica, asi que solo se propaga un valor.
function alCambiar(valor) {
  if (typeof valor === 'string') emit('update:modelValue', valor)
}
</script>

<template>
  <ToggleGroup
    type="single"
    :model-value="modelValue"
    class="inline-flex items-center gap-0.5 rounded-md bg-muted p-1"
    :aria-label="label"
    @update:model-value="alCambiar"
  >
    <ToggleGroupItem
      v-for="item in options"
      :key="item.value"
      :value="item.value"
      class="relative h-auto min-w-0 px-2.5 py-1 font-medium transition-colors focus-visible:ring-2 after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-['']"
      :class="
        modelValue === item.value
          ? 'bg-card text-accent-foreground font-semibold shadow hover:bg-card hover:text-accent-foreground data-[state=on]:bg-card data-[state=on]:text-accent-foreground'
          : 'text-muted-foreground hover:bg-card/70 hover:text-foreground'
      "
      :data-testid="testidPrefix ? `${testidPrefix}-${item.value}` : undefined"
    >{{ item.label }}</ToggleGroupItem>
  </ToggleGroup>
</template>