import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

import { brandingApi } from '../api/client'

/**
 * Marca de la aplicacion: nombre, logo y pantalla de acceso.
 *
 * Se carga sin token (la marca se ve antes de entrar) y sin bloquear el
 * primer pintado: mientras llega se ven los valores por defecto. Si la
 * carga falla se quedan los por defecto y no se rompe nada.
 *
 * El dominio de cada valor propio es texto no vacio o null; lo que llega
 * del backend se normaliza a ese dominio en `load`.
 */

const NOMBRE_POR_DEFECTO = 'CorePlanner'
const MENSAJE_POR_DEFECTO = 'Acceso al gestor de capacidad.'
const FAVICON_POR_DEFECTO = '/favicon.svg'

/** Normaliza un campo de marca a texto no vacio o null. */
function texto(valor) {
  return typeof valor === 'string' && valor.trim() !== '' ? valor : null
}

export const useBrandingStore = defineStore('branding', () => {
  const appNameProp = ref(null)
  const logoUrl = ref(null)
  const loginLogoUrlProp = ref(null)
  const loginMessageProp = ref(null)

  const nombrePropio = computed(() => appNameProp.value !== null)
  const appName = computed(() => appNameProp.value ?? NOMBRE_POR_DEFECTO)
  const loginLogoUrl = computed(() => loginLogoUrlProp.value ?? logoUrl.value)
  const loginMessage = computed(
    () => loginMessageProp.value ?? MENSAJE_POR_DEFECTO,
  )
  /** Una sola letra: la primera del nombre propio, en mayusculas. */
  const inicial = computed(() =>
    nombrePropio.value ? appNameProp.value.trim().charAt(0).toUpperCase() : null,
  )
  const faviconPorDefecto = FAVICON_POR_DEFECTO

  async function load() {
    try {
      const data = await brandingApi.get()
      appNameProp.value = texto(data.app_name)
      logoUrl.value = texto(data.logo_url)
      loginLogoUrlProp.value = texto(data.login_logo_url)
      loginMessageProp.value = texto(data.login_message)
    } catch {
      // Marca por defecto: la aplicacion arranca igual.
    }
  }

  /**
   * Aplica la marca al documento: titulo de la pestaña y favicon.
   *
   * El favicon cae al de la aplicacion si hay logo propio y al por
   * defecto si no: la pantalla de acceso nunca se queda sin icono.
   */
  function aplicarADocumento() {
    document.title = appName.value
    const icono = document.querySelector('link[rel="icon"]')
    if (icono) icono.href = logoUrl.value ?? FAVICON_POR_DEFECTO
  }

  // El documento sigue a la marca: la carga inicial, el panel de
  // configuracion y cualquier recarga de la marca.
  watch([appName, logoUrl], aplicarADocumento, { immediate: true })

  return {
    appNameProp,
    logoUrl,
    loginLogoUrlProp,
    loginMessageProp,
    nombrePropio,
    appName,
    loginLogoUrl,
    loginMessage,
    inicial,
    faviconPorDefecto,
    load,
    aplicarADocumento,
  }
})
