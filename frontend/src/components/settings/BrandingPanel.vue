<script setup>
/**
 * Marca configurable: nombre de la aplicacion, logos y pantalla de acceso.
 *
 * Es la unica pestana sin datos de referencia: se nutre del store de marca,
 * que la vista de configuracion ya ha cargado. Tras cada cambio se vuelve a
 * cargar la marca para que el lateral, la pantalla de acceso y la pestana
 * del navegador se actualicen al momento.
 *
 * La comprobacion en cliente (peso del fichero) es de comodidad, para no
 * subir en vano: la validacion real, con el motivo, es la del servidor.
 */
import { computed, ref } from 'vue'

import { brandingApi } from '../../api/client'
import { useAuthStore } from '../../stores/auth'
import { useBrandingStore } from '../../stores/branding'
import { useToastStore } from '../../stores/toast'
import AlertBanner from '../common/AlertBanner.vue'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'

const LIMITE_PESO = 512 * 1024

const auth = useAuthStore()
const branding = useBrandingStore()
const toast = useToastStore()

const error = ref(null)
const guardando = ref(false)

const nombre = ref(branding.appNameProp ?? '')
const mensaje = ref(branding.loginMessageProp ?? '')

const archivoLogo = ref(null)
const archivoLogin = ref(null)

/** El campo de fichero se limpia tras cada subida para poder repetir el alta. */
function limpiarFichero(event) {
  event.target.value = ''
}

/**
 * Sube el logo del slot. El peso se comprueba en cliente para no subir en
 * vano; el resto (formato, dimensiones) lo decide el servidor.
 */
async function subirLogo(event, slot, limpiar) {
  const file = event.target.files?.[0]
  limpiar(event)
  if (!file) return
  error.value = null
  if (file.size > LIMITE_PESO) {
    error.value = 'El logo no puede superar 512 KB.'
    return
  }
  guardando.value = true
  try {
    const token = await auth.ensureSession()
    await brandingApi.uploadLogo(token, file, slot)
    await branding.load()
    toast.success(
      slot === 'login' ? 'Logo de acceso guardado.' : 'Logo de la aplicacion guardado.',
    )
  } catch (err) {
    error.value = err.message
  } finally {
    guardando.value = false
  }
}

async function guardarNombre() {
  error.value = null
  guardando.value = true
  try {
    const token = await auth.ensureSession()
    await brandingApi.update(token, { app_name: nombre.value })
    await branding.load()
    nombre.value = branding.appNameProp ?? ''
    toast.success('Nombre de la aplicacion guardado.')
  } catch (err) {
    error.value = err.message
  } finally {
    guardando.value = false
  }
}

async function guardarMensaje() {
  error.value = null
  guardando.value = true
  try {
    const token = await auth.ensureSession()
    await brandingApi.update(token, { login_message: mensaje.value })
    await branding.load()
    mensaje.value = branding.loginMessageProp ?? ''
    toast.success('Mensaje de acceso guardado.')
  } catch (err) {
    error.value = err.message
  } finally {
    guardando.value = false
  }
}

async function quitarLogo(slot, etiqueta) {
  error.value = null
  guardando.value = true
  try {
    const token = await auth.ensureSession()
    await brandingApi.removeLogo(token, slot)
    await branding.load()
    toast.success(etiqueta)
  } catch (err) {
    error.value = err.message
  } finally {
    guardando.value = false
  }
}
</script>

<template>
  <section class="rounded-tarjeta border border-borde bg-tarjeta shadow-tarjeta">
    <AlertBanner
      v-if="error"
      variant="error"
      class="m-4 mb-0"
      data-testid="branding-error"
    >
      {{ error }}
    </AlertBanner>

    <div class="p-4">
      <!--
        Las dos secciones se reparten igual: una columna fija de la marca (el
        logo o la maqueta) y una columna con los controles. La columna de la
        marca mide lo que la maqueta del acceso (`max-w-sm`), asi las dos se
        leen como dos bloques hermanos.
      -->
      <div class="grid items-start gap-x-6 gap-y-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <h2 class="text-cp-sm font-semibold text-texto lg:col-span-2">Aplicación</h2>

        <!-- Columna de la marca: el logo de la aplicacion. -->
        <div class="space-y-3">
          <img
            :src="branding.logoUrl ?? branding.faviconPorDefecto"
            alt="Vista previa del logo de la aplicacion"
            class="h-16 w-16 rounded-control border border-borde object-contain bg-lienzo"
            data-testid="logo-preview"
          />
          <p class="text-cp-xs font-medium text-texto-suave">Logo de la aplicación</p>
          <p class="text-cp-xs text-texto-tenue">
            PNG, JPEG, WebP o SVG. 512 KB y 1024 x 1024 px como máximo.
          </p>
        </div>

        <!-- Columna de los controles. -->
        <div class="min-w-0 space-y-3">
          <div>
            <label for="branding-nombre" class="block text-cp-sm font-medium text-texto">
              Nombre de la aplicación
            </label>
            <Input
              id="branding-nombre"
              v-model="nombre"
              class="mt-1 max-w-md"
              placeholder="CorePlanner"
              data-testid="branding-nombre"
            />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Button
              :disabled="guardando"
              class="h-9 bg-primario-fuerte text-sobre-primario"
              data-testid="branding-guardar-nombre"
              @click="guardarNombre"
            >
              Guardar nombre
            </Button>
            <Button
              v-if="branding.logoUrl"
              :disabled="guardando"
              variant="outline"
              class="h-9"
              data-testid="branding-quitar-logo"
              @click="quitarLogo('app', 'Logo de la aplicacion quitado.')"
            >
              Quitar logo
            </Button>
            <label
              class="inline-flex cursor-pointer items-center gap-2 rounded-control border border-dashed border-borde-fuerte px-3 py-1.5 text-cp-sm font-medium text-texto-suave transition-colors hover:bg-tarjeta-suave"
              data-testid="branding-logo-label"
            >
              Subir logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                class="hidden"
                data-testid="branding-logo-file"
                @change="subirLogo($event, 'app', limpiarFichero)"
              />
            </label>
          </div>
        </div>
      </div>

      <!--
        La pantalla de acceso repite el mismo reparto: su maqueta en la
        columna de la marca y sus controles en la columna de al lado. La
        maqueta reproduce la tarjeta real del login (misma anchura maxima
        `max-w-sm` y mismo fondo) para que se juzgue el resultado y no una
        maqueta mas ancha que la que se vera.
      -->
      <div class="mt-6 grid items-start gap-x-6 gap-y-4 border-t border-borde-suave pt-6 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <h2 class="text-cp-sm font-semibold text-texto lg:col-span-2">
          Pantalla de acceso
        </h2>

        <!-- Columna de la marca: la maqueta de la tarjeta de acceso. -->
        <div
          class="w-full max-w-sm space-y-4 rounded-tarjeta border border-borde bg-tarjeta px-6 py-6 shadow-tarjeta"
          data-testid="login-preview"
        >
          <div class="flex flex-col items-center text-center">
            <img
              :src="branding.loginLogoUrl ?? branding.faviconPorDefecto"
              alt="Vista previa del logo de la pantalla de acceso"
              class="h-16 w-16 object-contain"
              data-testid="login-logo-preview"
            />
            <h3 class="mt-4 text-cp-titulo font-semibold text-primario-fuerte">
              {{ branding.appName }}
            </h3>
            <p class="mt-1 text-cp-sm text-texto-tenue">{{ branding.loginMessage }}</p>
          </div>
        </div>

        <!-- Columna de los controles. -->
        <div class="min-w-0 space-y-3">
          <div>
            <label for="branding-mensaje" class="block text-cp-sm font-medium text-texto">
              Mensaje de la pantalla de acceso
            </label>
            <Textarea
              id="branding-mensaje"
              v-model="mensaje"
              class="mt-1 max-w-md"
              placeholder="Acceso al gestor de capacidad."
              data-testid="branding-mensaje"
            />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Button
              :disabled="guardando"
              class="h-9 bg-primario-fuerte text-sobre-primario"
              data-testid="branding-guardar-mensaje"
              @click="guardarMensaje"
            >
              Guardar mensaje
            </Button>
            <Button
              v-if="branding.loginLogoUrlProp"
              :disabled="guardando"
              variant="outline"
              class="h-9"
              data-testid="branding-quitar-logo-login"
              @click="quitarLogo('login', 'Logo de acceso quitado.')"
            >
              Quitar logo de acceso
            </Button>
            <label
              class="inline-flex cursor-pointer items-center gap-2 rounded-control border border-dashed border-borde-fuerte px-3 py-1.5 text-cp-sm font-medium text-texto-suave transition-colors hover:bg-tarjeta-suave"
              data-testid="branding-logo-login-label"
            >
              Subir logo de acceso
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                class="hidden"
                data-testid="branding-logo-login-file"
                @change="subirLogo($event, 'login', limpiarFichero)"
              />
            </label>
          </div>
          <p
            v-if="!branding.loginLogoUrlProp"
            class="text-cp-xs text-texto-tenue"
            data-testid="login-logo-note"
          >
            Sin logo propio de acceso, se usa el logo de la aplicación.
          </p>
          <p class="text-cp-xs text-texto-tenue">
            PNG, JPEG, WebP o SVG. 512 KB y 1024 x 1024 px como máximo.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
