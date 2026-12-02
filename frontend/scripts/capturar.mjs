/**
 * Capturas de pantalla de la app migrada a shadcn-vue.
 *
 * Levanta Chromium contra el frontend de desarrollo (localhost:5173) con la
 * API en :8000 y guarda una imagen por vista en `docs/capturas/shadcn-vue/`.
 *
 * Uso: node scripts/capturar.mjs [nombre-de-la-vista ...]
 */
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'

const raiz = fileURLToPath(new URL('../..', import.meta.url))
const destino = join(raiz, 'docs', 'capturas', 'shadcn-vue')
const base = 'http://localhost:5173'

const VISTAS = [
  { nombre: 'capacidad', ruta: '/capacity', esperar: '.cap-table, table' },
  { nombre: 'gantt', ruta: '/gantt', esperar: '[data-testid="gantt-bar"], svg' },
  { nombre: 'calendario', ruta: '/calendar', esperar: 'table' },
  { nombre: 'personas', ruta: '/people', esperar: '[data-testid="person-row"]' },
  { nombre: 'proyectos', ruta: '/projects', esperar: '[data-testid="projects-group"]' },
  { nombre: 'actividad', ruta: '/activity', esperar: 'main' },
  { nombre: 'mi-trabajo', ruta: '/my-work', esperar: 'section' },
  { nombre: 'panel', ruta: '/panel', esperar: 'section' },
  { nombre: 'tablero', ruta: '/projects/1/kanban', esperar: 'article' },
]

await mkdir(destino, { recursive: true })

const navegador = await chromium.launch()
const contexto = await navegador.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  locale: 'es-ES',
})
const pagina = await contexto.newPage()

const errores = []
pagina.on('console', (mensaje) => {
  if (mensaje.type() === 'error') errores.push(mensaje.text())
})
pagina.on('pageerror', (error) => errores.push(`pageerror: ${error.message}`))

// El login automatico de demo tarda un momento en resolverse.
await pagina.goto(`${base}/capacity`, { waitUntil: 'networkidle' })
await pagina.waitForTimeout(1500)

const pedidas = process.argv.slice(2)
const vistas = pedidas.length
  ? VISTAS.filter((vista) => pedidas.includes(vista.nombre))
  : VISTAS

for (const vista of vistas) {
  await pagina.goto(`${base}${vista.ruta}`, { waitUntil: 'networkidle' })
  try {
    await pagina.waitForSelector(vista.esperar, { timeout: 8000 })
  } catch {
    console.log(`  ${vista.nombre}: no aparece ${vista.esperar}, se captura igual`)
  }
  await pagina.waitForTimeout(700)
  const fichero = join(destino, `${vista.nombre}.png`)
  await pagina.screenshot({ path: fichero, fullPage: false })
  console.log(`  ${vista.nombre} -> ${fichero}`)
}

/**
 * Los estados que la migracion cambia de verdad: el desplegable abierto y el
 * panel lateral de detalle, que ahora viajan a un portal.
 */
if (!pedidas.length || pedidas.includes('desplegable')) {
  await pagina.goto(`${base}/capacity`, { waitUntil: 'networkidle' })
  await pagina.waitForTimeout(800)
  // El desplegable de reka abre con `pointerdown`, no con `click`.
  await pagina.locator('[data-testid="capacity-filter-department"]').dispatchEvent('pointerdown')
  await pagina.waitForTimeout(600)
  await pagina.screenshot({ path: join(destino, 'desplegable.png') })
  console.log('  desplegable -> desplegable.png')
  await pagina.keyboard.press('Escape')
}

if (!pedidas.length || pedidas.includes('panel')) {
  await pagina.goto(`${base}/capacity`, { waitUntil: 'networkidle' })
  await pagina.waitForTimeout(800)
  const celda = pagina.locator('[data-testid^="cell-2-"]').first()
  await celda.click()
  await pagina.waitForTimeout(900)
  await pagina.screenshot({ path: join(destino, 'panel-lateral.png') })
  console.log('  panel -> panel-lateral.png')
}

if (!pedidas.length || pedidas.includes('ayuda')) {
  await pagina.goto(`${base}/capacity`, { waitUntil: 'networkidle' })
  await pagina.waitForTimeout(800)
  await pagina.locator('button[aria-label="Ayuda"]').first().hover()
  await pagina.waitForTimeout(900)
  await pagina.screenshot({ path: join(destino, 'ayuda.png') })
  console.log('  ayuda -> ayuda.png')
}

await navegador.close()

if (errores.length) {
  console.log('\nErrores de consola:')
  for (const error of [...new Set(errores)].slice(0, 20)) console.log(`  - ${error}`)
} else {
  console.log('\nSin errores de consola.')
}
