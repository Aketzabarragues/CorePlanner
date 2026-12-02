<script setup>
/**
 * Formulario de acceso.
 *
 * Si ya hay una sesion guardada en el navegador, la vista no se muestra: se
 * entra directamente a la aplicacion. Es el acceso automatico de desarrollo.
 */
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { authApi } from '../api/client'
import AlertBanner from '../components/common/AlertBanner.vue'
import { useAuthStore } from '../stores/auth'
import { useBrandingStore } from '../stores/branding'

const email = ref('')
const password = ref('')
const error = ref(null)
const pending = ref(false)

const auth = useAuthStore()
const branding = useBrandingStore()
const route = useRoute()
const router = useRouter()

/** Destino tras entrar: el que dejo el guard al saltar a la vista privada. */
function destination() {
  const next = route.query.next
  return typeof next === 'string' && next.startsWith('/') ? next : '/'
}

async function submit() {
  error.value = null
  pending.value = true
  try {
    const data = await authApi.login(email.value, password.value)
    auth.setSession(data.access_token, data.user)
    router.push(destination())
  } catch (err) {
    error.value = err.message
  } finally {
    pending.value = false
  }
}

onMounted(() => {
  if (auth.token) router.replace('/')
})
</script>

<template>
  <main class="flex min-h-screen items-center justify-center p-6">
    <form
      class="w-full max-w-sm space-y-4 rounded-tarjeta border border-borde bg-tarjeta p-6 shadow-tarjeta"
      @submit.prevent="submit"
    >
      <!--
        Bloque de marca: la imagen por defecto sobre el nombre de la
        aplicacion y su descriptor. Va dentro de la tarjeta y centrado.

        La marca tiene tres estados: logo propio de acceso (que ya cae al
        logo de la aplicacion si no hay uno de acceso), badge con la inicial
        si solo hay nombre propio, y la marca por defecto
        (`public/favicon.svg`) si no hay ninguna de las dos.

        El `alt` va vacio a proposito: el nombre de la aplicacion esta justo
        debajo, en el `h1`.
      -->
      <div class="flex flex-col items-center text-center">
        <img
          v-if="branding.loginLogoUrl"
          :src="branding.loginLogoUrl"
          alt=""
          class="mx-auto h-16 w-16 object-contain"
        />
        <span
          v-else-if="branding.nombrePropio"
          class="mx-auto flex h-16 w-16 items-center justify-center rounded-control bg-primario text-cp-titulo font-bold text-sobre-primario"
          aria-hidden="true"
          >{{ branding.inicial }}</span
        >
        <img
          v-else
          src="/favicon.svg"
          alt=""
          class="mx-auto h-16 w-16 object-contain"
        />
        <h1 class="mt-4 text-cp-titulo font-semibold text-primario-fuerte">{{ branding.appName }}</h1>
        <p class="mt-1 text-cp-sm text-texto-tenue">{{ branding.loginMessage }}</p>
      </div>

      <label class="block">
        <span class="text-cp-sm font-medium text-texto">Email</span>
        <input
          v-model="email"
          type="email"
          required
          autocomplete="username"
          class="mt-1 w-full min-h-10 rounded-control border border-borde-fuerte bg-tarjeta-suave px-3 py-2 text-cp-sm text-texto transition-colors hover:border-foco hover:bg-tarjeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
        />
      </label>

      <label class="block">
        <span class="text-cp-sm font-medium text-texto">Contraseña</span>
        <input
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
          class="mt-1 w-full min-h-10 rounded-control border border-borde-fuerte bg-tarjeta-suave px-3 py-2 text-cp-sm text-texto transition-colors hover:border-foco hover:bg-tarjeta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
        />
      </label>

      <AlertBanner v-if="error" variant="error">
        {{ error }}
      </AlertBanner>

      <button
        type="submit"
        :disabled="pending"
        class="w-full rounded-control bg-primario-fuerte px-3 py-2 text-cp-sm font-medium text-sobre-primario shadow-primaria disabled:opacity-60"
      >
        {{ pending ? 'Entrando...' : 'Entrar' }}
      </button>
    </form>
  </main>
</template>
