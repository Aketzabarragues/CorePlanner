<script setup>
/**
 * Boton de menu del movil.
 *
 * Es el `SidebarTrigger` del provider, con dos ajustes: el icono propio del
 * proyecto en vez del `PanelLeft` de lucide, y el `aria-expanded` reflecting
 * el estado real del cajon (el trigger del componente no lo expone).
 *
 * El componente tiene que vivir dentro del `SidebarProvider`: el estado del
 * cajon lo da el contexto, y el contexto lo provee el provider.
 */
import AppIcon from './AppIcon.vue'
import { SidebarTrigger, useSidebar } from './ui/sidebar'

const { openMobile } = useSidebar()
</script>

<template>
  <SidebarTrigger
    class="flex h-11 w-11 flex-none items-center justify-center rounded-control border border-borde-fuerte bg-tarjeta text-texto-suave transition-colors hover:bg-tarjeta-suave focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco sm:hidden"
    aria-label="Abrir el menú"
    :aria-expanded="openMobile"
    data-testid="menu-toggle"
  >
    <span class="inline-flex h-5 w-5">
      <AppIcon name="menu" />
    </span>
  </SidebarTrigger>
</template>
