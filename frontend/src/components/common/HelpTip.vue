<script setup>
/**
 * Boton de ayuda de la cabecera de vista.
 *
 * Boton `?` de 20 px con un texto de ayuda que se abre al recibir el foco y
 * al pasar el raton por encima, y se cierra con Escape o al pulsar otra vez.
 * El lector de pantalla lee el nombre del boton ("Ayuda") y el texto de ayuda
 * va con role="tooltip", al que el boton apunta con aria-describedby.
 *
 * Monta `Tooltip` de `ui/tooltip`. El texto va en un portal, al final del
 * cuerpo, cuando esta abierto. Cada boton lleva su propio `TooltipProvider`:
 * el tooltip no se abre sin el.
 */
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

defineProps({
  texto: { type: String, required: true },
})
</script>

<template>
  <TooltipProvider :delay-duration="200">
    <Tooltip>
      <TooltipTrigger as-child>
        <button
          type="button"
          class="relative flex h-5 w-5 items-center justify-center rounded-pastilla bg-tarjeta-suave text-cp-sm font-semibold text-texto-suave transition-colors hover:bg-tarjeta hover:text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco after:absolute after:-inset-y-2.5 after:left-0 after:right-0 after:content-['']"
          aria-label="Ayuda"
        >
          <span aria-hidden="true">?</span>
          <span class="sr-only">Ayuda</span>
        </button>
      </TooltipTrigger>

      <!--
        Hacia abajo y centrado en el boton: se abre sobre el contenido de la
        vista y no pisa los filtros ni el lateral. `z-40` dentro de la barra,
        que es `relative z-30`: el tooltip no puede salirse de su contexto de
        apilamiento, asi que nunca puede tapar el cajon del movil (`z-50`).
      -->
      <TooltipContent
        class="w-72 rounded-control bg-lateral-fondo p-3 text-cp-xs leading-relaxed text-lateral-texto shadow-flotante"
        :side-offset="8"
      >
        {{ texto }}
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
</template>
