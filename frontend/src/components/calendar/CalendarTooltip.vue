<script setup>
/**
 * Globo de datos de una tarea del calendario.
 *
 * Es decorativo: los mismos datos ya estan en el `aria-label` de la barra, asi
 * que va con `aria-hidden` y el lector de pantalla no los lee dos veces.
 * Tampoco captura el puntero (`pointer-events-none`), para no estorbar ni al
 * arrastre ni a la seleccion de texto.
 *
 * Sigue al puntero como el del Gantt: posicion `fixed` en pixeles del
 * viewport. Si a la derecha o abajo no cabe, se coloca al otro lado, para que
 * no se salga de la ventana.
 *
 * Monta `Card` de `ui/card` para la caja, pero el posicionamiento NO lo
 * lleva reka: el globo sigue al puntero del calendario, y su posicion la
 * calculan las coordenadas del puntero, no un motor de colisiones.
 */
import { computed } from 'vue'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { shortMonthName } from '../../utils/month'
import { parseIsoDate } from '../../utils/ganttScale'

const props = defineProps({
  /**
   * Datos de la tarea: { titulo, proyecto, persona, inicio, fin, estado,
   * avance }. `persona` y `estado` pueden ser null: la fila no se pinta.
   */
  datos: { type: Object, default: null },
  /** Posicion del puntero en el viewport, en pixeles. */
  x: { type: Number, default: 0 },
  /** Posicion del puntero en el viewport, en pixeles. */
  y: { type: Number, default: 0 },
})

/** Ancho de la tarjeta: fijo, para saber cuando hay que girarla. */
const ANCHO = 256
/** Alto estimado de la tarjeta: para saber cuando hay que subirla. */
const ALTO = 220

/** Fecha en espanol, corta: "5 mar 2025". */
function fecha(iso) {
  const dia = parseIsoDate(iso)
  return `${dia.getUTCDate()} ${shortMonthName(dia.getUTCMonth() + 1)} ${dia.getUTCFullYear()}`
}

/** Posicion de la tarjeta: pegada al puntero y girada si no cabe. */
const estilo = computed(() => {
  const anchoVentana = typeof window === 'undefined' ? 0 : window.innerWidth
  const altoVentana = typeof window === 'undefined' ? 0 : window.innerHeight
  const aLaDerecha = props.x + 16 + ANCHO > anchoVentana
  const aLaBaja = props.y + 16 + ALTO > altoVentana
  return {
    left: `${aLaDerecha ? Math.max(8, props.x - ANCHO - 12) : props.x + 16}px`,
    top: `${aLaBaja ? Math.max(8, props.y - ALTO - 12) : props.y + 16}px`,
  }
})
</script>

<template>
  <Card
    v-if="datos"
    class="pointer-events-none fixed z-50 w-64 rounded-md bg-sidebar p-3 text-xs text-sidebar-foreground shadow-lg"
    :style="estilo"
    aria-hidden="true"
    data-testid="calendar-tooltip"
  >
    <CardHeader class="gap-y-0 p-0">
      <p class="text-xs font-semibold text-sidebar-foreground/70">Tarea</p>
      <p class="text-sm font-semibold leading-tight text-sidebar-accent-foreground">{{ datos.titulo }}</p>
    </CardHeader>

    <CardContent class="p-0">
      <dl class="mt-1.5 space-y-0.5 text-xs leading-tight">
        <div class="flex gap-1.5">
          <dt class="w-16 shrink-0 text-sidebar-foreground/70">Proyecto</dt>
          <dd class="text-sidebar-foreground">{{ datos.proyecto }}</dd>
        </div>
        <div v-if="datos.persona" class="flex gap-1.5">
          <dt class="w-16 shrink-0 text-sidebar-foreground/70">Persona</dt>
          <dd class="text-sidebar-foreground">{{ datos.persona }}</dd>
        </div>
        <div class="flex gap-1.5">
          <dt class="w-16 shrink-0 text-sidebar-foreground/70">Rango</dt>
          <dd class="text-sidebar-foreground">Del {{ fecha(datos.inicio) }} al {{ fecha(datos.fin) }}</dd>
        </div>
        <div v-if="datos.estado" class="flex gap-1.5">
          <dt class="w-16 shrink-0 text-sidebar-foreground/70">Estado</dt>
          <dd class="text-sidebar-foreground">{{ datos.estado }}</dd>
        </div>
        <div v-if="datos.avance > 0" class="flex gap-1.5">
          <dt class="w-16 shrink-0 text-sidebar-foreground/70">Avance</dt>
          <dd class="text-sidebar-foreground tabular-nums">{{ datos.avance }} %</dd>
        </div>
      </dl>
    </CardContent>
  </Card>
</template>
