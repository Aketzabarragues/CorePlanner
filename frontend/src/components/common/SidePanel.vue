<script setup>
/**
 * Panel lateral de detalle.
 *
 * Entra desde la derecha sobre la pantalla, sin quitar el contenido de
 * fondo: sirve para ver el detalle de algo sin perder de vista la pantalla
 * que lo ha producido. Es un dialogo, asi que se cierra con Esc.
 *
 * Monta `Sheet` de `ui/sheet`, que sobre el dialogo de reka. El panel no
 * modal se pone al lado: el fondo se sigue viendo y se puede seguir usando,
 * que es lo que necesita la matriz de capacidad para que las celdas de al
 * lado reciban el arrastre de una tarea.
 */
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  /**
   * Si el panel es modal.
   *
   * Un panel modal tapa el fondo con un velo y lo deja inactivo. Uno que no lo
   * es se pone al lado: el fondo se sigue viendo y se puede seguir usando, que
   * es lo que necesita la matriz de capacidad para que las celdas de al lado
   * reciban el arrastre de una tarea.
   */
  modal: { type: Boolean, default: true },
})

const emit = defineEmits(['close'])

/** Reka pide el cierre (Esc, clic en el velo, boton de cierre). */
function alCerrar() {
  emit('close')
}
</script>

<template>
  <Sheet :open="open" :modal="modal" @update:open="alCerrar">
    <SheetContent
      side="right"
      class="flex w-full max-w-md flex-col gap-0 overflow-y-auto bg-tarjeta p-0 shadow-flotante [&>button]:hidden"
    >
      <SheetHeader class="flex items-start justify-between gap-4 border-b border-borde p-4">
        <div class="min-w-0">
          <SheetTitle class="text-base font-semibold text-primario-fuerte">
            {{ title }}
          </SheetTitle>
          <slot name="subtitle">
            <SheetDescription
              v-if="subtitle"
              class="mt-1 text-sm font-normal text-texto-tenue"
              data-testid="side-panel-subtitle"
            >
              {{ subtitle }}
            </SheetDescription>
          </slot>
        </div>
        <button
          type="button"
          class="rounded-control border border-borde-fuerte px-2 py-1 text-xs text-texto-suave"
          data-testid="side-panel-close"
          @click="emit('close')"
        >
          Cerrar
        </button>
      </SheetHeader>

      <div class="flex-1 p-4">
        <slot />
      </div>
    </SheetContent>
  </Sheet>
</template>
