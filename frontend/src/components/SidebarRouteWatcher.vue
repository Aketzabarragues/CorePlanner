<script setup>
/**
 * Cierre del cajon del movil al navegar.
 *
 * El `Sidebar` no cierra el cajon por si solo: sin esto, en el movil la
 * navegacion deja el menu abierto encima de la vista nueva. El estado del
 * cajon vive en el provider, asi que el cierre se pide con `setOpenMobile`.
 *
 * El componente tiene que vivir dentro del `SidebarProvider`: el estado del
 * cajon lo da el contexto, y el contexto lo provee el provider.
 */
import { watch } from 'vue'
import { useRoute } from 'vue-router'

import { useSidebar } from './ui/sidebar'

const route = useRoute()
const { setOpenMobile } = useSidebar()

watch(
  () => route.fullPath,
  () => {
    setOpenMobile(false)
  },
)
</script>

<template>
  <span class="hidden" aria-hidden="true"></span>
</template>
