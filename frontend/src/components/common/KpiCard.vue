<script setup>
/**
 * Tarjeta KPI.
 *
 * La tarjeta entera es pulsable: con destino se renderiza como RouterLink,
 * sin destino como div. La insignia de estado va arriba a la derecha y lleva
 * punto opcional. Con barra null no se pinta barra: sin limite definido no
 * se inventa un progreso.
 *
 * El slot `valor` sustituye la cifra si la vista la lleva con test id propio
 * o con un color que no sale de la plantilla; el prop `valor` sigue mandando
 * el caso "sin capacidad" (atenuado y sin barra).
 *
 * Monta `Card` de `ui/card` con `as`: la raiz es el `RouterLink` (o el `div`)
 * con `to`, `href` y `data-testid` en el mismo elemento; la barra es
 * `Progress` de `ui/progress` (role progressbar con aria-valuenow).
 */
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

const props = defineProps({
  etiqueta: { type: String, required: true },
  valor: { type: [String, Number], required: true },
  detalle: { type: String, default: '' },
  insignia: {
    type: Object,
    default: null,
    // { tono: 'ok' | 'aviso' | 'peligro' | 'info' | 'neutro', texto: String, punto: Boolean }
  },
  barra: { type: Number, default: null },
  nota: { type: String, default: '' },
  to: { type: String, default: '' },
  testId: { type: String, default: '' },
})

const TONOS = {
  ok: 'bg-ok-fondo text-ok-texto',
  aviso: 'bg-aviso-fondo text-aviso-texto',
  peligro: 'bg-destructive/10 text-destructive',
  info: 'bg-info-fondo text-info-texto',
  neutro: 'bg-muted text-muted-foreground',
}
const PUNTOS = {
  ok: 'bg-ok-punto',
  aviso: 'bg-aviso-punto',
  peligro: 'bg-destructive',
  info: 'bg-info-punto',
  neutro: 'bg-muted-foreground/80',
}

/** El valor "sin capacidad" no es una cifra: va atenuado y sin barra. */
const sinCapacidad = computed(() => props.valor === 'sin capacidad')
const claseInsignia = computed(() =>
  props.insignia ? TONOS[props.insignia.tono] ?? TONOS.neutro : '',
)
const puntoInsignia = computed(() =>
  props.insignia?.punto ? PUNTOS[props.insignia.tono] ?? PUNTOS.neutro : '',
)
const conBarra = computed(
  () =>
    props.barra !== null && props.barra !== undefined && !sinCapacidad.value,
)
</script>

<template>
  <Card
    :as="to ? RouterLink : 'div'"
    :to="to || undefined"
    :data-testid="testId || undefined"
    class="group block rounded-lg border border-border bg-card p-4 shadow-sm transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
  >
    <div class="flex items-start justify-between gap-2">
      <span class="text-xs font-semibold text-muted-foreground/70">
        {{ etiqueta }}
      </span>
      <span
        v-if="insignia"
        class="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-xs font-semibold"
        :class="claseInsignia"
      >
        <span
          v-if="puntoInsignia"
          class="h-1.5 w-1.5 flex-none rounded-full"
          :class="puntoInsignia"
          aria-hidden="true"
        ></span>
        {{ insignia.texto }}
      </span>
    </div>

    <div class="mt-2 flex items-baseline gap-2">
      <slot name="valor">
        <span
          class="whitespace-nowrap font-mono text-2xl font-bold tabular-nums"
          :class="sinCapacidad ? 'text-muted-foreground/70' : 'text-accent-foreground'"
        >
          {{ valor }}
        </span>
      </slot>
      <span v-if="detalle" class="truncate font-mono text-sm text-muted-foreground/70" :title="detalle">{{ detalle }}</span>
    </div>

    <Progress
      v-if="conBarra"
      :model-value="barra"
      :max="100"
      class="mt-3 h-1.5 w-full rounded-full bg-muted"
    />

    <p v-if="nota" class="mt-2.5 text-xs text-muted-foreground/70">{{ nota }}</p>
  </Card>
</template>
