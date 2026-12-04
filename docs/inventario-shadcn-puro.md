# Inventario shadcn-puro — entregable único

- **Fecha:** 2026-12-04
- **Rama:** `shadcn-puro` (base `Main` `f2ff059`)
- **Repo:** `/root/proyectos/CorePlanner`

**Nota de alcance: Solo inventario. Nada borrado ni reescrito.**

Consolida los informes 01–04 (`_informes/01_assets-imports.md` … `04_intocable-logica.md`). Deduplicado por literal exacto de ruta de fichero; sin datos añadidos ajenos a esos informes.

---

## 1. Assets a retirar y sus imports

### 1.1 Ficheros bajo `frontend/src/assets/` a retirar o reescribir

| Ruta | Propósito |
|---|---|
| `frontend/src/assets/tokens.css` (155 l.) | Fichero único de tokens de diseño: `--cp-*` en canales RGB (colores, tipografías, radios, sombras); base de todos los colores/medidas del frontend. |
| `frontend/src/assets/fonts.css` (77 l.) | `@font-face` de Inter, JetBrains Mono y Space Grotesk (latin/latin-ext) apuntando a `./fonts/*.woff2`; sin CDN. |
| `frontend/src/assets/main.css` (10 l.) | Punto de entrada CSS: importa `fonts.css` y `tokens.css`, activa `@tailwind base/components/utilities` y fija `body { @apply bg-lienzo text-texto antialiased; }`. |
| `frontend/src/assets/gantt.css` (508 l.) | Estilos del motor propio del Gantt, fuera de capa de Tailwind (gana a utilidades): geometría SVG, paleta `persona-*`/`proyecto-*` con datos del backend, columna de nombres. |
| `frontend/src/assets/fonts/` (9 ficheros) | Binarios empaquetados por el build: 6 `.woff2` (inter, jetbrains-mono, space-grotesk × latin/latin-ext) + 3 licencias OFL (`LICENSE-inter.txt`, `LICENSE-jetbrains-mono.txt`, `LICENSE-space-grotesk.txt`). |

Nota del informe 01: `gantt.css` no es solo estilo propio; su paleta de `persona-*` refleja datos devueltos por el backend (índice de paleta por posición de persona), así que parte de él es contrato de datos, no vocabulario visual.

### 1.2 Puntos de importación

Importaciones directas:

- `frontend/src/main.js:6` — `import './assets/main.css'`
- `frontend/src/main.js:10` — `import './assets/gantt.css'` (comentario en líneas 8-9: "Se importa el ultimo para que sus reglas ganen…")
- `frontend/src/assets/main.css:1` — `@import './fonts.css';`
- `frontend/src/assets/main.css:2` — `@import './tokens.css';`

Indirectos / referencias no-`import`:

- `frontend/components.json:7` — `"css": "src/assets/tokens.css",` (lo usa el CLI de shadcn-vue al añadir componentes).
- `frontend/tailwind.config.js` — no importa el fichero, pero **todo el tema** consume los `--cp-*` declarados en `tokens.css`. Retirar `tokens.css` rompe el config.
- `frontend/index.html` — **no importa ningún CSS** (solo `frontend/index.html:10` — `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`). El CSS entra solo vía `main.js`.
- `frontend/postcss.config.js` y `frontend/vite.config.js` — sin referencias a `assets/` (verificado con rg).

Referencias documentales (no rompen el build, pero nombran el fichero):

- `frontend/src/tests/tokens.spec.js:10` — cita `tokens.css` como fuente; `:113-115` — test que lee `tokens.css` con `readFileSync`. **Test guardián: si se retira `tokens.css` este fichero falla.**
- `frontend/src/components/gantt/GanttNamesColumn.vue:161`, `frontend/src/components/gantt/GanttBar.vue:200,226`, `frontend/src/tests/GanttChart.spec.js:1258` — comentarios que citan `gantt.css` como fuente del gris de reserva.
- `frontend/src/assets/fonts.css:4` — comentario interno citando la ruta de los `.woff2`.

Cadena completa: `main.js:6 → main.css → (fonts.css + tokens.css)`; `fonts.css → fonts/*.woff2`; `main.js:10 → gantt.css` (independiente).

### 1.3 `tailwind.config.js`: claves que mapean tokens propios

Todo el bloque `theme.extend` depende de `tokens.css` (fichero de 177 l.):

- **Colores (líneas 11-95)** — patrón `'nombre': 'rgb(var(--cp-X) / <alpha-value>)'`: marca (`primario`, `primario-medio`, `primario-fuerte`, `primario-suave`, `sobre-primario`); superficie (`lienzo`, `tarjeta`, `tarjeta-suave`, `cabecera`, `overlay`); texto (`texto`, `texto-suave`, `texto-tenue`, `texto-inverso`, `texto-marca`); borde (`borde`, `borde-suave`, `borde-fuerte`, `foco`); lateral (11 claves `lateral-*`); estado (`ok-*`, `aviso-*`, `peligro-*`, `info-*`, `neutro-*`, 4 sufijos c/u); carga (7 estados × 4 sufijos `_fondo/_texto/_barra/_borde`); alias shadcn-vue (l. 94-96: `background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `sidebar` con subclaves) apuntando a los mismos `--cp-*`.
- **`fontFamily` (l. 146-150)**: `sans`, `mono`, `titulo` vía `var(--cp-fuente-*)`.
- **`fontSize` (l. 152-161)**: `cp-micro`, `cp-xs`, `cp-sm`, `cp-base`, `cp-titulo`, `cp-kpi`, `cp-display` vía `var(--cp-texto-*)`.
- **`borderRadius` (l. 162-170)**: `DEFAULT/tarjeta/control/pastilla/avatar` vía `--cp-radio-*`; `lg/md/sm` shadcn calcados de `--cp-radio-control`.
- **`boxShadow` (l. 171-177)**: `tarjeta`, `control`, `primaria`, `flotante`, `foco` vía `--cp-sombra-*`.

Retirar el sistema propio implica reescribir o borrar `colors`, `fontFamily`, `fontSize`, `borderRadius` y `boxShadow` enteras; solo sobreviven `content` y `plugins: [tailwindcssAnimate]`.

### 1.4 Riesgos si se retira cada fichero sin sustituto

- **`tokens.css`**: rompe todo el `tailwind.config.js` (clases `bg-tarjeta`, `text-texto`, `lateral-*`, `ok-*`, `carga-*`, `cp-*`, sombras, radios dejarían de generar CSS → interfaz sin color/tipografía/medidas) y rompe `frontend/src/tests/tokens.spec.js` (lee el fichero con `readFileSync`). Además `components.json:7` lo apunta al CLI de shadcn.
- **`fonts.css` + `fonts/`**: la app pierde Inter, JetBrains Mono y Space Grotesk. El contrato del proyecto es "sin CDN": el build empaqueta los `.woff2`; sin sustituto hay que añadir los `@font-face`/paquete nuevo a mano o aceptar fuentes del sistema. `tailwind.config.js fontFamily` referencia `--cp-fuente-*` que viven en `tokens.css`.
- **`main.css`**: pierde los `@tailwind base/components/utilities` (Tailwind entero deja de inyectarse) y el `body` con `bg-lienzo text-texto`. Es el único punto que arrastra `fonts.css` y `tokens.css`; retirarlo sin reemplazar deja la app sin Tailwind.
- **`gantt.css`**: el motor propio del Gantt pierde toda la geometría del SVG (las clases Tailwind no llegan dentro del SVG), la paleta de personas/proyectos y la anchura de la columna de nombres; `GanttChart.spec.js` y los tests de `GanttBar` asumen el gris de reserva de `gantt.css`. Además `main.js:10` lo importa tras `main.css` a propósito (fuera de capa, gana a utilidades): cualquier sustituto debe respetar ese orden o se pierde la especificidad.
- **Guard de `verify:css`** (`frontend/scripts/verify-css.mjs`, `npm run verify:css`): comprueba que las clases de las plantillas llegan al CSS del bundle; si se retiran tokens sin reemplazar clases equivalentes, el guard no lo detecta por sí solo (mira CSS emitido, no referencias rotas), pero tras la migración la lista de clases válidas cambia y hay que pasar `npm run verify:css` + `npm test` (incluye `tokens.spec.js`) como red.
- **`index.html`**: sin riesgo de CSS (no lo importa); solo el favicon, ajeno a tokens.

---
## 2. Componentes propios de presentacion a eliminar

Alcance del informe 02: `frontend/src/components/**` salvo `ui/`, `gantt/`, `calendar/`. 38 ficheros. Veredictos: **eliminar** (envoltorio fino de un primitivo shadcn invocable directo), **reescribir** (sobrevive pero hay que tocar plantillas/consumidores, o delega en shadcn a medias), **conservar** (mezcla lógica: stores, api, composables, cálculo; no es presentación pura).

Deduplicación aplicada: las rutas aparecen una sola vez por componente; donde varios componentes comparten consumidor se lista en cada fila.

| Componente | Veredicto | Vistas/consumidores que lo usan hoy |
|---|---|---|
| `components/AppIcon.vue` | reescribir (sustituir por lucide/shadcn icons) | 16 importadores: `views/PanelView.vue:17`, `views/CalendarView.vue:34`, `views/PeopleView.vue:15`, `views/GanttView.vue:43`, `views/DepartmentsView.vue:13`, `views/ProjectsView.vue:21`, `views/TaskListView.vue:17`, `components/AppShell.vue:14`, `components/CapacityMatrix.vue:49`, `components/LoadBars.vue:14`, `components/SidebarMobileTrigger.vue:12`, `components/common/AlertBanner.vue:24`, `components/common/VisibilityPanel.vue:16`, `components/gantt/GanttColumnsPanel.vue:12`, `components/gantt/GanttRangePanel.vue:17`, `components/gantt/GanttNamesColumn.vue:34`. Usos en plantilla además en CalendarView (810, 831, 863), GanttView (1947, 2077-2120), PeopleView (154, 186, 201), PanelView (624). |
| `components/AppShell.vue` | conservar (mezcla: `meApi/tasksApi`, 4 stores, `useDialog`, navigation utils) | `App.vue` (armazón); consume AppIcon:14, ModalDialog:15, SidebarMobileTrigger/RouteWatcher:16-17, AlertBanner:19, TaskForm:18 |
| `components/CapacityMatrix.vue` | conservar (api client, 3 composables, 3 stores, calculo load) | Solo router: `router/index.js:3`; rutas `:37` (`/capacity`) y `:75` (`/projects/:id/capacity`). Consume AppIcon:49, CellBreakdown:50, AlertBanner:51, FilterField:53, PageHeader:54, SegmentedControl:55, SidePanel:56, VisibilityPanel:57 |
| `components/CellBreakdown.vue` | conservar (revisar imports internos: `utils/load`, `utils/kanban`, `utils/weeks`, embebe ModalDialog+TaskForm) | Solo `components/CapacityMatrix.vue:50`, plantilla :1748 |
| `components/DayDetail.vue` | conservar (revisar imports internos: store `taskStatuses`, `utils/kanban`, `utils/month`) | Solo `views/CalendarView.vue:42`, plantilla :993 |
| `components/LaborMonthGrid.vue` | conservar (cuasi-pura, solo `utils/month`) | Solo `components/settings/LaborCalendarPanel.vue:28`, plantilla :249 |
| `components/LoadBars.vue` | conservar (mezcla ligera: `utils/load`, `utils/weeks`, AppIcon) | `views/PanelView.vue:23`, `views/MyWorkView.vue:22`; plantillas PanelView:577, MyWorkView:298 |
| `components/ModalDialog.vue` | reescribir (debe apoyarse en shadcn `ui/dialog`; hoy no importa `ui/`); envoltura pura + composable `useDialog` | 5 vistas + 10 componentes: `views/PanelView.vue:21`, `views/CalendarView.vue:44`, `views/GanttView.vue:47`, `views/ProjectSettingsView.vue:20`, `views/MembersView.vue:13`; `components/AppShell.vue:15`, `components/CellBreakdown.vue:23`, `components/TaskDetailDialog.vue:20`, `components/people/PersonDialog.vue:16`, `components/settings/MembersPanel.vue:17`, `components/settings/LaborCalendarPanel.vue:29`, `components/settings/ProjectsPanel.vue:18`, `components/settings/CapacityPolicyPanel.vue:18`, `components/settings/DepartmentsPanel.vue:17`, `components/settings/PeoplePanel.vue:17`, `components/settings/SkillsPanel.vue:17`. Tests: `tests/CalendarView.spec.js:7`, `tests/ModalDialog.spec.js` |
| `components/SidebarMobileTrigger.vue` | eliminar o reescribir (vive del contexto de `ui/sidebar`); pura (solo AppIcon) | Solo `components/AppShell.vue:16-17`; plantilla AppShell:455 |
| `components/SidebarRouteWatcher.vue` | conservar (lógica mínima `watch` de router, sin UI) | Solo `components/AppShell.vue:16-17`; plantilla AppShell:260 |
| `components/TaskDetailDialog.vue` | conservar (api client, 2 stores, 4 utils) | `views/CalendarView.vue:45`, `views/GanttView.vue:51`, `views/TaskListView.vue:21`, `views/KanbanView.vue:30`; plantillas CalendarView:1017, GanttView:2330, TaskListView:344, KanbanView:739. Consume AlertBanner:18, AsyncState:19, ModalDialog:20 |
| `components/TaskForm.vue` | reescribir (maquetar con shadcn form/inputs); pura (solo `vue`) | `views/CalendarView.vue:46`, `views/GanttView.vue:52`, `components/AppShell.vue:18`, `components/CellBreakdown.vue:24`; usos plantilla CalendarView:1036, GanttView:2346, AppShell:535, CellBreakdown:286. Test: `tests/TaskForm.spec.js:4` |
| `common/AlertBanner.vue` | reescribir (envoltura de shadcn `ui/alert`); pura + AppIcon | 6 vistas + 7 componentes + 8 paneles: `views/CalendarView.vue:35`, `views/GanttView.vue:42`, `views/KanbanView.vue:27`, `views/LoginView.vue:12`, `views/MyWorkView.vue:18`, `views/ProjectSettingsView.vue:17`; `components/AppShell.vue:19`, `components/CapacityMatrix.vue:51`, `components/TaskDetailDialog.vue:18`, `components/common/AsyncState.vue`, `components/common/ToastHost.vue`, `components/people/PersonDialog.vue`; `components/settings/MembersPanel.vue:18`, `LaborCalendarPanel.vue:27`, `BrandingPanel.vue:19`, `ProjectsPanel.vue:19`, `CapacityPolicyPanel.vue:19`, `DepartmentsPanel.vue:18`, `PeoplePanel.vue:18`, `SkillsPanel.vue:18`. Plantillas múltiples: CalendarView:869/888/949, GanttView:2177/2190 |
| `common/AsyncState.vue` | reescribir (shadcn `ui/skeleton`/`alert`); pura + AlertBanner | 14 vistas + 2 componentes: `views/SettingsView.vue:27`, `views/PanelView.vue:18`, `views/CalendarView.vue:36`, `views/PeopleView.vue:16`, `views/ActivityView.vue:19`, `views/DepartmentsView.vue:14`, `views/GanttView.vue:44`, `views/KanbanView.vue:28`, `views/MembersView.vue:12`, `views/MyWorkView.vue:19`, `views/ProjectSettingsView.vue:18`, `views/ProjectSummaryView.vue:17`, `views/ProjectsView.vue:22`, `views/TaskListView.vue:22`; `components/TaskDetailDialog.vue:19`, `components/people/PersonDialog.vue:15` |
| `common/BaseCard.vue` | eliminar (llamar `ui/card` directo); pura | Solo `views/PanelView.vue:19` y `views/MyWorkView.vue:20`; plantillas PanelView:426/498/571/585/645/678+ |
| `common/ColorPicker.vue` | conservar (sin primitivo shadcn equivalente); pura + `utils/palette` | `views/ProjectSettingsView.vue:19`, `components/settings/ProjectsPanel.vue:20`, `components/settings/DepartmentsPanel.vue:19`; plantillas ProjectSettingsView:396/654, ProjectsPanel:235, DepartmentsPanel:166 |
| `common/ContextMenu.vue` | conservar (lógica de interaccion: posicionamiento DOM propio; revisar contra `ui/context-menu` de reka) | `views/CalendarView.vue:37`, `views/GanttView.vue:45`; plantillas CalendarView:1086, GanttView:2319 |
| `common/FilterField.vue` | eliminar o reescribir; pura (envuelve `ui/select`) | `views/CalendarView.vue:38`, `views/PeopleView.vue:17`, `views/GanttView.vue:46`, `views/ActivityView.vue:20`, `views/ProjectsView.vue:23`, `views/TaskListView.vue:19`; `components/CapacityMatrix.vue:53` |
| `common/HelpTip.vue` | eliminar; pura (envuelve `ui/tooltip`) | Solo `components/common/PageHeader.vue:22` (plantilla :123, :171) |
| `common/KpiCard.vue` | eliminar o reescribir; pura (envuelve `ui/card` + `ui/progress`, RouterLink) | Solo `views/PanelView.vue:20` (plantillas :344, :364, :387, :396) |
| `common/PageHeader.vue` | conservar (Teleport acoplado al armazón); cuasi-pura + HelpTip | 14 vistas + 1 componente: `views/SettingsView.vue:37`, `views/PanelView.vue:22`, `views/CalendarView.vue:43`, `views/PeopleView.vue:18`, `views/GanttView.vue:48`, `views/ActivityView.vue:21`, `views/DepartmentsView.vue:15`, `views/KanbanView.vue:29`, `views/MembersView.vue:14`, `views/MyWorkView.vue:21`, `views/ProjectSettingsView.vue:21`, `views/ProjectSummaryView.vue:18`, `views/ProjectsView.vue:24`, `views/TaskListView.vue:20`; `components/CapacityMatrix.vue:54` |
| `common/PersonAvatar.vue` | conservar; pura + `utils/people`, `utils/statusColor` | `views/GanttView.vue:49`, `views/DepartmentsView.vue:16`, `views/ActivityView.vue:35`, `views/ProjectsView.vue:25`; `components/CapacityMatrix.vue:28`, `components/people/PeopleDirectory.vue:15`, `components/people/PersonDialog.vue:20`, `components/people/SkillsMatrix.vue:14`, `components/settings/PeoplePanel.vue:19`; `components/calendar/CalendarWeek.vue:45` |
| `common/SegmentedControl.vue` | reescribir (evaluar `ui/toggle-group` de reka); pura (solo props) | `views/CalendarView.vue:39`, `views/PeopleView.vue:19`, `views/GanttView.vue:50`; `components/CapacityMatrix.vue:55`; plantillas CalendarView:790, PeopleView:139, GanttView:2000, CapacityMatrix:1326 |
| `common/SidePanel.vue` | eliminar; pura (envuelve `ui/sheet`) | Solo `components/CapacityMatrix.vue:56` (plantilla :1731) |
| `common/ToastHost.vue` | conservar (store `toast`); | Solo `App.vue:12`, plantilla :22 |
| `common/VisibilityPanel.vue` | reescribir (shadcn checkbox/popover); pura + AppIcon | `views/CalendarView.vue:40`, `views/GanttView.vue:53`; `components/CapacityMatrix.vue:57`; plantillas CalendarView:778, GanttView:2162, CapacityMatrix:1291 |
| `people/PeopleDirectory.vue` | reescribir (lista/tabla shadcn); pura + PersonAvatar | Solo `views/PeopleView.vue` (import :20; plantilla :213) |
| `people/PersonDialog.vue` | conservar (api client, 2 stores, utils people) | Solo `views/PeopleView.vue` (import :21; plantilla :227) |
| `people/SkillsMatrix.vue` | conservar; pura + `utils/people`, PersonAvatar | Solo `views/PeopleView.vue` (import :22; plantilla :220) |
| `settings/BrandingPanel.vue` | conservar (api + 2 stores) | Solo `views/SettingsView.vue` (import :28-36; plantilla :224-271) |
| `settings/CapacityPolicyPanel.vue` | conservar (api + 2 stores + `useConfigAccion`) | Solo `views/SettingsView.vue` |
| `settings/DepartmentsPanel.vue` | conservar (api + 2 stores + utils) | Solo `views/SettingsView.vue` |
| `settings/LaborCalendarPanel.vue` | conservar (api + 2 stores + 4 utils) | Solo `views/SettingsView.vue` |
| `settings/MembersPanel.vue` | conservar (api + 2 stores + `useConfigAccion`) | Solo `views/SettingsView.vue` |
| `settings/PeoplePanel.vue` | conservar (api + 2 stores + `useConfigAccion`) | Solo `views/SettingsView.vue` |
| `settings/ProjectsPanel.vue` | conservar (api + 2 stores + utils) | Solo `views/SettingsView.vue` |
| `settings/RolesPanel.vue` | conservar (pura, sin imports externos; contrato de UI propio que shadcn no cubre) | Solo `views/SettingsView.vue` |
| `settings/SkillsPanel.vue` | conservar (api + 2 stores + `useConfigAccion`) | Solo `views/SettingsView.vue` |

Nota transversal (informe 02): los 9 paneles de `settings/` usan el composable `useConfigAccion` (acción primaria en cabecera) — lógica de vista, no presentación.

Excluidos por definición (motores, fuera del alcance de esta sección): `components/gantt/**` y `components/calendar/**`. Ojo: consumen componentes que sí cambian — AppIcon en `gantt/GanttColumnsPanel.vue:12`, `gantt/GanttRangePanel.vue:17`, `gantt/GanttNamesColumn.vue:34`; PersonAvatar en `calendar/CalendarWeek.vue:45`. Si esos componentes se sustituyen, los imports de gantt/calendar quedan tocados.

---

## 3. Clases del vocabulario propio en plantillas, vista por vista

Alcance del informe 03: `frontend/src` y `frontend/index.html`, **excluyendo** `components/ui/` y los componentes eliminar/reescribir del informe 02 (AppIcon, ModalDialog, TaskForm, SidebarMobileTrigger, common/{AlertBanner,AsyncState,BaseCard,FilterField,HelpTip,KpiCard,SegmentedControl,SidePanel,VisibilityPanel}, people/PeopleDirectory).

Vocabulario real extraído de `frontend/tailwind.config.js` (`theme.extend`):
- colores: `primario{,-medio,-fuerte,-suave}`, `sobre-primario`, `lienzo`, `tarjeta{,-suave}`, `cabecera`, `overlay`, `texto{,-suave,-tenue,-inverso,-marca}`, `borde{,-suave,-fuerte}`, `foco`, `lateral-*` (11 claves), `ok-*`, `aviso-*`, `peligro-*`, `info-*`, `neutro-*` (4 sufijos c/u), `carga-*` (7 estados × 4 sufijos), más los alias shadcn (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`, `sidebar-*`) — estos últimos son nombres de shadcn, NO del vocabulario propio, y no se buscan.
- tipografía: `font-titulo`; `text-cp-{micro,xs,sm,base,titulo,kpi,display}`
- radio: `rounded-{tarjeta,control,pastilla,avatar}` (y DEFAULT=control); sombra: `shadow-{tarjeta,control,primaria,flotante,foco}`
- variables CSS: `--cp-*`

Formato: cabecera `ruta — N ocurrencias` y tabla `Literal | Lineas` (agrupado por literal; `(+N)` = N líneas más con ese literal). La ruta del fichero está en el encabezado de cada tabla, de modo que cada celda de línea es `ruta:línea`. Recuento total fuera de tests: **3274 ocurrencias, 215 literales distintos**.

### 3.1 Vistas (`frontend/src/views/*.vue`), por densidad

#### src/views/ProjectSettingsView.vue — 226 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 339, 344, 348, 353, 361, 366, 379, 384, 406, 440, 481, 627 … (+11) |
| `text-texto` | 339, 344, 348, 353, 361, 366, 379, 384, 537, 545, 554, 565 … (+10) |
| `rounded-control` | 344, 353, 366, 384, 406, 440, 465, 466, 467, 554, 565, 576 … (+10) |
| `ring-foco` | 344, 353, 366, 384, 406, 440, 554, 565, 576, 586, 632, 645 … (+7) |
| `bg-tarjeta` | 316, 344, 353, 366, 384, 422, 554, 565, 576, 586, 632, 645 … (+6) |
| `text-cp-xs` | 322, 397, 412, 433, 486, 512, 537, 545, 554, 565, 576, 586 … (+6) |
| `text-texto-tenue` | 322, 344, 353, 366, 384, 397, 412, 433, 486, 517, 554, 565 … (+5) |
| `bg-tarjeta-suave` | 344, 353, 366, 384, 465, 466, 467, 486, 505, 527, 554, 565 … (+5) |
| `border-borde-fuerte` | 344, 353, 366, 384, 554, 565, 576, 632, 645, 658, 680, 723 … (+2) |
| `border-borde` | 316, 422, 487, 490, 493, 496, 774 |
| `border-foco` | 344, 353, 366, 384, 632, 645, 723 |
| `border-borde-suave` | 317, 395, 427, 505, 653 |
| `text-texto-marca` | 319, 430, 777, 786 |
| `rounded-tarjeta` | 316, 422, 774 |
| `shadow-tarjeta` | 316, 422, 774 |
| `font-titulo` | 319, 430, 777 |
| `text-cp-titulo` | 319, 430, 777 |
| `bg-primario-fuerte` | 406, 440, 689 |
| `text-sobre-primario` | 406, 440, 689 |
| `bg-primario-medio` | 406, 440, 689 |
| `rounded-pastilla` | 512, 527, 531 |
| `bg-peligro-fondo` | 586, 760, 760 |
| `border-peligro-borde` | 586, 760 |
| `text-peligro-texto` | 586, 760 |
| `text-cp-micro` | 517 |
| `text-texto-suave` | 705 |

#### src/views/PanelView.vue — 195 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 317, 323, 436, 517, 606, 627, 635, 650, 672, 691, 714, 738 … (+10) |
| `rounded-control` | 317, 323, 549, 557, 617, 635, 695, 706, 744, 764, 797, 803 … (+3) |
| `text-cp-xs` | 438, 460, 487, 523, 535, 549, 557, 592, 607, 610, 628, 660 … (+3) |
| `text-texto` | 317, 452, 517, 606, 627, 650, 691, 734, 740, 754, 760, 791 … (+1) |
| `text-texto-tenue` | 356, 438, 475, 487, 519, 523, 607, 628, 672, 714, 748, 768 |
| `ring-foco` | 317, 323, 549, 557, 635, 706, 797, 811, 818, 826 |
| `text-texto-marca` | 356, 379, 411, 478, 635, 706, 744, 764 |
| `text-peligro-texto` | 379, 463, 477, 540, 557, 610, 803, 818 |
| `rounded-pastilla` | 460, 535, 592, 610, 654, 665, 667, 700 |
| `bg-tarjeta` | 317, 549, 557, 635, 706, 811, 818 |
| `bg-tarjeta-suave` | 317, 617, 635, 665, 706, 797, 811 |
| `bg-neutro-fondo` | 145, 464, 592, 695, 744, 764 |
| `bg-peligro-fondo` | 463, 540, 557, 610, 803, 818 |
| `border-borde-fuerte` | 317, 635, 706, 797, 811 |
| `text-aviso-texto` | 143, 411, 541, 700 |
| `text-neutro-texto` | 145, 464, 592, 695 |
| `border-borde-suave` | 449, 513, 602, 688 |
| `text-texto-suave` | 455, 660, 788, 811 |
| `bg-ok-fondo` | 142, 549, 621 |
| `text-ok-texto` | 142, 549, 621 |
| `bg-aviso-fondo` | 143, 541, 700 |
| `bg-primario-medio` | 323, 667, 826 |
| `text-cp-kpi` | 355, 378, 410 |
| `border-peligro-borde` | 557, 803, 818 |
| `bg-neutro-punto` | 152, 761 |
| `bg-primario-fuerte` | 323, 826 |
| `text-sobre-primario` | 323, 826 |
| `border-borde` | 438, 617 |
| `font-titulo` | 734, 754 |
| `text-cp-base` | 734, 754 |
| `bg-info-fondo` | 144 |
| `text-info-texto` | 144 |
| `bg-ok-punto` | 149 |
| `bg-aviso-punto` | 150 |
| `bg-info-punto` | 151 |
| `border-ok-borde` | 549 |
| `text-cp-micro` | 654 |

#### src/views/ProjectSummaryView.vue — 146 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto-tenue` | 280, 302, 309, 319, 326, 328, 334, 341, 345, 351, 381, 442 … (+4) |
| `text-cp-sm` | 264, 271, 280, 292, 309, 326, 341, 366, 455, 474, 477, 481 … (+1) |
| `bg-tarjeta` | 226, 227, 264, 301, 318, 333, 350, 377, 450, 455, 492 |
| `text-texto-marca` | 226, 264, 306, 323, 338, 366, 380, 412, 452, 455 |
| `text-cp-xs` | 251, 328, 345, 381, 419, 433, 469, 475, 485 |
| `border-borde` | 301, 318, 333, 350, 377, 403, 418, 450, 485 |
| `bg-tarjeta-suave` | 264, 286, 313, 403, 436, 455, 469 |
| `rounded-tarjeta` | 301, 318, 333, 350, 377, 450, 492 |
| `text-cp-micro` | 302, 319, 334, 351, 361, 407, 442 |
| `text-texto` | 227, 419, 433, 469, 474, 477 |
| `rounded-pastilla` | 251, 313, 314, 361, 387, 407 |
| `rounded-control` | 264, 271, 286, 292, 403, 455 |
| `shadow-tarjeta` | 301, 318, 333, 350, 377, 450 |
| `ring-foco` | 264, 271, 292, 455 |
| `border-borde-fuerte` | 264, 455, 492 |
| `text-cp-kpi` | 306, 323, 338 |
| `text-cp-titulo` | 380, 412, 452 |
| `bg-primario-medio` | 271, 438 |
| `font-titulo` | 380, 452 |
| `bg-ok-fondo` | 210 |
| `text-ok-texto` | 210 |
| `bg-aviso-fondo` | 211 |
| `text-aviso-texto` | 211 |
| `bg-neutro-fondo` | 212 |
| `text-neutro-texto` | 212 |
| `bg-ok-punto` | 215 |
| `bg-aviso-punto` | 216 |
| `bg-neutro-punto` | 217 |
| `shadow-control` | 226 |
| `text-texto-suave` | 227 |
| `bg-primario-fuerte` | 271 |
| `text-sobre-primario` | 271 |
| `bg-primario` | 314 |
| `border-borde-suave` | 465 |
| `rounded-avatar` | 469 |

#### src/views/GanttView.vue — 118 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 1934, 1960, 1966, 1977, 2016, 2037, 2047, 2070, 2082, 2095, 2112, 2126 … (+5) |
| `text-cp-sm` | 1934, 1966, 1977, 2047, 2082, 2145, 2208, 2355, 2364, 2386, 2390, 2404 … (+1) |
| `border-borde-fuerte` | 1938, 2016, 2037, 2070, 2082, 2095, 2112, 2126, 2146, 2257, 2355, 2404 |
| `bg-tarjeta` | 1938, 1966, 1977, 2016, 2037, 2070, 2082, 2095, 2112, 2126, 2146, 2257 |
| `text-texto-tenue` | 1966, 1977, 2016, 2037, 2070, 2082, 2095, 2126, 2208, 2262, 2398 |
| `text-texto-suave` | 1966, 1977, 2016, 2037, 2070, 2095, 2112, 2126, 2238, 2386 |
| `bg-tarjeta-suave` | 1960, 2016, 2037, 2070, 2082, 2095, 2112, 2126, 2126 |
| `ring-foco` | 1966, 1977, 2070, 2082, 2095, 2126 |
| `bg-primario-fuerte` | 1937, 2047, 2146, 2364, 2413 |
| `text-sobre-primario` | 1937, 2047, 2146, 2364, 2413 |
| `text-texto` | 1938, 1966, 1977, 2082, 2146 |
| `border-primario-fuerte` | 1937, 2047, 2146 |
| `text-cp-xs` | 2030, 2238, 2262 |
| `rounded-pastilla` | 2030, 2257 |
| `bg-lienzo` | 1889 |
| `bg-neutro-fondo` | 2030 |
| `text-neutro-texto` | 2030 |
| `bg-primario-medio` | 2047 |
| `text-cp-micro` | 2398 |

#### src/views/KanbanView.vue — 109 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-xs` | 510, 535, 602, 613, 626, 635, 647, 671, 678, 685, 712, 716 … (+5) |
| `rounded-control` | 544, 559, 589, 602, 626, 647, 671, 678, 685, 703, 712, 716 … (+3) |
| `bg-tarjeta` | 533, 545, 559, 589, 602, 626, 685, 703, 712, 716, 756 |
| `text-texto-tenue` | 510, 535, 549, 602, 635, 678, 685, 703, 712, 772 |
| `text-texto` | 548, 579, 589, 602, 626, 685, 703, 712, 716, 762 |
| `ring-foco` | 589, 602, 626, 647, 685, 703, 712, 716, 725 |
| `border-borde-fuerte` | 533, 589, 626, 703, 712, 716 |
| `text-cp-sm` | 534, 547, 579, 589, 703, 762 |
| `border-borde` | 545, 559, 602, 678, 693 |
| `border-primario` | 545, 559, 671, 756 |
| `text-texto-suave` | 613, 764, 767 |
| `bg-tarjeta-suave` | 544, 602 |
| `border-borde-suave` | 602, 647 |
| `rounded-tarjeta` | 533 |
| `text-texto-marca` | 534 |
| `text-cp-micro` | 549 |
| `shadow-tarjeta` | 559 |
| `bg-primario-suave` | 671 |
| `text-primario-fuerte` | 671 |
| `bg-primario-fuerte` | 725 |
| `text-sobre-primario` | 725 |
| `bg-primario-medio` | 725 |

#### src/views/ProjectsView.vue — 92 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-xs` | 362, 363, 371, 416, 419, 428, 448, 454, 460, 474, 481, 504 |
| `text-texto-tenue` | 283, 290, 339, 363, 383, 448, 454, 464, 474, 504 |
| `bg-tarjeta-suave` | 269, 290, 317, 354, 396, 466 |
| `text-texto-suave` | 269, 366, 371, 419, 428, 460 |
| `rounded-control` | 269, 290, 317, 371, 481 |
| `border-borde` | 269, 349, 354, 371, 383 |
| `text-texto-marca` | 272, 317, 362, 374, 416 |
| `bg-tarjeta` | 290, 317, 339, 349, 371 |
| `rounded-pastilla` | 410, 466, 468, 510 |
| `text-cp-sm` | 269, 290, 317 |
| `border-borde-fuerte` | 290, 317, 339 |
| `ring-foco` | 290, 317, 396 |
| `text-cp-micro` | 383, 464, 510 |
| `rounded-tarjeta` | 339, 349 |
| `bg-ok-punto` | 197 |
| `bg-aviso-punto` | 199 |
| `bg-neutro-punto` | 201 |
| `bg-ok-fondo` | 209 |
| `text-ok-texto` | 209 |
| `bg-aviso-fondo` | 211 |
| `text-aviso-texto` | 211 |
| `bg-info-fondo` | 213 |
| `text-info-texto` | 213 |
| `bg-neutro-fondo` | 215 |
| `text-neutro-texto` | 215 |
| `text-texto` | 290 |
| `border-foco` | 290 |
| `text-cp-base` | 339 |
| `shadow-tarjeta` | 349 |
| `font-titulo` | 362 |
| `border-borde-suave` | 396 |
| `--cp-borde` | 411 |
| `ring-tarjeta` | 438 |
| `bg-primario` | 468 |

#### src/views/MembersView.vue — 84 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 145, 151, 168, 194, 212, 221, 233, 237, 246, 250, 262, 272 … (+1) |
| `border-borde` | 167, 171, 172, 173, 174, 175, 183, 187, 190, 205, 209 |
| `rounded-control` | 151, 194, 212, 237, 250, 262, 272, 280 |
| `text-texto` | 183, 194, 205, 233, 237, 246, 250, 272 |
| `ring-foco` | 151, 194, 212, 237, 250, 272, 280 |
| `bg-tarjeta` | 167, 183, 194, 212, 237, 250, 272 |
| `bg-tarjeta-suave` | 170, 194, 237, 250, 272 |
| `border-borde-fuerte` | 194, 237, 250, 272 |
| `border-foco` | 194, 237, 250 |
| `text-texto-tenue` | 145, 221 |
| `bg-primario-fuerte` | 151, 280 |
| `text-sobre-primario` | 151, 280 |
| `bg-primario-medio` | 151, 280 |
| `text-texto-suave` | 187, 190 |
| `border-peligro-borde` | 212, 262 |
| `text-peligro-texto` | 212, 262 |
| `bg-peligro-fondo` | 212, 262 |
| `rounded-tarjeta` | 167 |
| `shadow-tarjeta` | 167 |

#### src/views/MyWorkView.vue — 79 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 247, 323, 374, 398, 421, 432, 447, 462 |
| `rounded-control` | 247, 292, 363, 391, 398, 424, 447 |
| `bg-tarjeta-suave` | 247, 292, 327, 383, 391, 417 |
| `rounded-pastilla` | 309, 327, 329, 336, 383, 437 |
| `text-cp-xs` | 316, 336, 343, 349, 422, 437 |
| `text-texto-tenue` | 316, 323, 343, 374, 422, 462 |
| `text-texto-suave` | 247, 292, 349, 383, 402 |
| `text-texto` | 352, 402, 421, 432, 447 |
| `text-texto-marca` | 249, 253, 320, 401 |
| `text-cp-micro` | 292, 309, 363, 383 |
| `border-borde-suave` | 349, 417, 462 |
| `bg-tarjeta` | 401, 402, 447 |
| `border-borde` | 247, 292 |
| `bg-neutro-fondo` | 336, 424 |
| `text-neutro-texto` | 336, 424 |
| `ring-foco` | 398, 447 |
| `bg-primario-fuerte` | 309 |
| `text-sobre-primario` | 309 |
| `text-cp-display` | 320 |
| `border-aviso-borde` | 363 |
| `bg-aviso-fondo` | 363 |
| `text-aviso-texto` | 363 |
| `shadow-control` | 401 |
| `border-borde-fuerte` | 447 |

#### src/views/DepartmentsView.vue — 73 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-xs` | 236, 254, 294, 314, 331, 359 |
| `text-cp-sm` | 194, 276, 283, 306, 350 |
| `text-texto-tenue` | 236, 264, 306, 314, 331 |
| `rounded-control` | 194, 225, 254, 272 |
| `text-texto` | 194, 240, 287, 354 |
| `bg-tarjeta` | 194, 220, 343 |
| `bg-tarjeta-suave` | 194, 254, 272 |
| `ring-foco` | 194, 276, 354 |
| `border-borde` | 220, 272, 343 |
| `border-borde-suave` | 225, 261, 312 |
| `text-texto-marca` | 233, 283, 345 |
| `rounded-pastilla` | 279, 294, 359 |
| `rounded-tarjeta` | 220, 343 |
| `shadow-tarjeta` | 220, 343 |
| `font-titulo` | 233, 345 |
| `text-cp-titulo` | 233, 345 |
| `text-primario-medio` | 276, 354 |
| `--cp-tarjeta-suave` | 117 |
| `--cp-texto-suave` | 118 |
| `bg-ok-fondo` | 128 |
| `text-ok-texto` | 128 |
| `bg-aviso-fondo` | 130 |
| `text-aviso-texto` | 130 |
| `bg-info-fondo` | 132 |
| `text-info-texto` | 132 |
| `bg-neutro-fondo` | 134 |
| `text-neutro-texto` | 134 |
| `bg-ok-punto` | 142 |
| `bg-aviso-punto` | 144 |
| `bg-neutro-punto` | 146 |
| `border-borde-fuerte` | 194 |
| `text-texto-suave` | 254 |
| `text-cp-micro` | 264 |
| `--cp-neutro-punto` | 280 |
| `ring-tarjeta` | 321 |

#### src/views/CalendarView.vue — 53 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 800, 804, 825, 838, 855, 959, 1068 |
| `text-texto` | 804, 825, 855, 959, 1076 |
| `bg-tarjeta` | 800, 855, 959, 1068 |
| `text-texto-tenue` | 804, 818, 825, 1007 |
| `bg-tarjeta-suave` | 804, 825, 855, 959 |
| `ring-foco` | 804, 825, 838, 855 |
| `border-borde` | 800, 855, 1068 |
| `text-cp-sm` | 814, 838, 959 |
| `bg-primario-fuerte` | 838, 1055, 1077 |
| `text-sobre-primario` | 838, 1055, 1077 |
| `text-cp-xs` | 897, 1007, 1076 |
| `border-borde-fuerte` | 959, 1046 |
| `bg-lienzo` | 742 |
| `shadow-control` | 800 |
| `text-texto-marca` | 814 |
| `bg-primario-medio` | 838 |
| `text-texto-suave` | 855 |
| `text-aviso-texto` | 897 |
| `rounded-pastilla` | 1077 |
| `text-cp-micro` | 1077 |

#### src/views/ActivityView.vue — 46 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-tarjeta-suave` | 299, 331, 341, 356, 365, 395 |
| `rounded-control` | 299, 356, 365, 374, 395 |
| `text-texto-suave` | 299, 332, 352, 356, 365 |
| `border-borde` | 299, 326, 331, 356 |
| `text-cp-sm` | 299, 350, 395 |
| `bg-tarjeta` | 317, 326, 395 |
| `text-texto-tenue` | 317, 362, 381 |
| `text-cp-xs` | 332, 362, 381 |
| `rounded-tarjeta` | 317, 326 |
| `border-borde-fuerte` | 317, 395 |
| `text-texto` | 351, 395 |
| `text-cp-micro` | 356, 374 |
| `text-texto-marca` | 302 |
| `text-cp-base` | 317 |
| `divide-borde` | 326 |
| `shadow-tarjeta` | 326 |
| `divide-borde-suave` | 337 |
| `ring-foco` | 395 |

#### src/views/TaskListView.vue — 42 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-xs` | 249, 260, 308, 314, 317, 320, 329 |
| `border-borde-suave` | 289, 293, 303, 306, 314, 317, 320 |
| `text-texto-tenue` | 249, 260, 265, 272, 327 |
| `text-texto` | 264, 296, 317, 328 |
| `text-texto-suave` | 303, 314, 320 |
| `border-borde` | 253, 260 |
| `text-cp-sm` | 254, 327 |
| `bg-tarjeta-suave` | 256, 289 |
| `ring-foco` | 264, 296 |
| `text-texto-marca` | 265, 272 |
| `rounded-tarjeta` | 253 |
| `bg-tarjeta` | 253 |
| `shadow-tarjeta` | 253 |
| `rounded-control` | 264 |
| `text-primario-medio` | 296 |
| `rounded-pastilla` | 308 |

#### src/views/LoginView.vue — 36 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 89, 93, 99, 104, 110, 121 |
| `rounded-control` | 78, 99, 110, 121 |
| `text-texto` | 93, 99, 104, 110 |
| `bg-tarjeta` | 54, 99, 110 |
| `text-cp-titulo` | 78, 88 |
| `text-sobre-primario` | 78, 121 |
| `border-borde-fuerte` | 99, 110 |
| `bg-tarjeta-suave` | 99, 110 |
| `border-foco` | 99, 110 |
| `ring-foco` | 99, 110 |
| `rounded-tarjeta` | 54 |
| `border-borde` | 54 |
| `shadow-tarjeta` | 54 |
| `bg-primario` | 78 |
| `text-primario-fuerte` | 88 |
| `text-texto-tenue` | 89 |
| `bg-primario-fuerte` | 121 |

#### src/views/PeopleView.vue — 26 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto-tenue` | 153, 160, 181, 196 |
| `rounded-control` | 160, 178, 181, 196 |
| `bg-tarjeta-suave` | 160, 181, 196 |
| `text-texto` | 160, 181, 196 |
| `ring-foco` | 160, 181, 196 |
| `text-cp-sm` | 160, 189 |
| `bg-tarjeta` | 160, 178 |
| `border-borde-fuerte` | 160 |
| `border-foco` | 160 |
| `border-borde` | 178 |
| `shadow-control` | 178 |
| `text-texto-marca` | 189 |

#### src/views/SettingsView.vue — 17 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 185, 193, 210 |
| `text-cp-sm` | 193, 210 |
| `ring-foco` | 193, 210 |
| `bg-tarjeta` | 196, 197 |
| `bg-tarjeta-suave` | 185 |
| `text-texto-marca` | 196 |
| `shadow-control` | 196 |
| `text-texto-suave` | 197 |
| `text-texto` | 197 |
| `bg-primario-fuerte` | 210 |
| `text-sobre-primario` | 210 |
| `bg-primario-medio` | 210 |

### 3.2 Otros ficheros (componentes que se conservan, App.vue, router, utils, assets)

#### src/components/TaskDetailDialog.vue — 288 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto` | 500, 505, 510, 514, 525, 529, 539, 544, 549, 554, 559, 566 … (+22) |
| `rounded-control` | 505, 514, 529, 544, 554, 566, 577, 591, 598, 605, 613, 628 … (+18) |
| `text-cp-sm` | 500, 505, 510, 514, 525, 529, 539, 544, 549, 554, 559, 566 … (+17) |
| `text-cp-xs` | 491, 613, 621, 634, 652, 659, 673, 695, 696, 699, 702, 708 … (+16) |
| `text-texto-tenue` | 505, 514, 529, 544, 554, 566, 577, 577, 605, 606, 621, 628 … (+16) |
| `ring-foco` | 505, 514, 529, 544, 554, 566, 577, 598, 605, 613, 628, 634 … (+15) |
| `border-borde-fuerte` | 505, 514, 529, 544, 554, 566, 577, 598, 613, 628, 666, 708 … (+7) |
| `bg-tarjeta` | 505, 514, 529, 544, 554, 566, 577, 613, 628, 666, 708, 722 … (+7) |
| `border-foco` | 505, 514, 529, 544, 554, 566, 577, 628, 666, 722, 731, 738 … (+2) |
| `bg-tarjeta-suave` | 505, 514, 529, 544, 554, 566, 577, 613, 649, 708, 775, 874 |
| `border-borde-suave` | 584, 642, 682, 752, 838, 856 |
| `text-sobre-primario` | 634, 673, 744, 830, 882, 899 |
| `font-titulo` | 585, 643, 683, 753, 839 |
| `text-cp-titulo` | 585, 643, 683, 753, 839 |
| `text-texto-marca` | 585, 643, 683, 753, 839 |
| `bg-primario-fuerte` | 634, 673, 744, 830, 899 |
| `bg-primario-medio` | 634, 673, 744, 830, 899 |
| `text-texto-suave` | 695, 699, 849 |
| `border-borde` | 605, 649 |
| `text-peligro-texto` | 860, 868 |
| `rounded-pastilla` | 491 |
| `border-peligro-borde` | 860 |
| `bg-peligro-fondo` | 860 |
| `bg-peligro-texto` | 882 |

#### src/components/settings/LaborCalendarPanel.vue — 188 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 215, 227, 236, 266, 274, 284, 327, 358, 366, 392, 403, 411 … (+9) |
| `text-texto` | 215, 227, 327, 333, 358, 386, 392, 396, 403, 407, 411, 419 … (+7) |
| `rounded-control` | 215, 227, 236, 284, 346, 358, 366, 392, 403, 411, 424, 438 … (+4) |
| `bg-tarjeta` | 209, 215, 227, 261, 358, 366, 392, 403, 411, 424, 438, 467 … (+3) |
| `ring-foco` | 215, 227, 236, 284, 358, 366, 392, 403, 411, 424, 438, 459 … (+2) |
| `text-cp-xs` | 243, 295, 307, 328, 333, 338, 346, 386, 396, 407, 419, 433 … (+1) |
| `bg-tarjeta-suave` | 215, 227, 333, 358, 392, 403, 411, 424, 438, 477, 527 |
| `border-borde-fuerte` | 215, 227, 358, 392, 403, 411, 424, 438, 527 |
| `text-texto-tenue` | 243, 295, 316, 338, 470, 477, 503 |
| `text-texto-suave` | 266, 274, 328, 494, 495, 496, 497 |
| `border-borde` | 209, 261, 467, 475 |
| `border-borde-suave` | 211, 315, 324, 468 |
| `font-titulo` | 222, 271, 299, 469 |
| `text-texto-marca` | 222, 271, 299, 469 |
| `rounded-tarjeta` | 209, 261, 467 |
| `shadow-tarjeta` | 209, 261, 467 |
| `bg-primario-fuerte` | 236, 284, 459 |
| `text-sobre-primario` | 236, 284, 459 |
| `bg-primario-medio` | 236, 284, 459 |
| `text-peligro-texto` | 366, 498, 536 |
| `bg-aviso-fondo` | 93, 346 |
| `text-aviso-texto` | 93, 346 |
| `text-cp-base` | 222, 271 |
| `text-cp-titulo` | 299, 469 |
| `rounded-pastilla` | 307, 333 |
| `text-cp-micro` | 316, 477 |
| `border-peligro-borde` | 366, 536 |
| `bg-peligro-fondo` | 366, 536 |
| `bg-info-fondo` | 92 |
| `text-info-texto` | 92 |
| `bg-neutro-fondo` | 94 |
| `text-neutro-texto` | 94 |
| `border-aviso-borde` | 346 |
| `divide-borde-suave` | 487 |

#### src/components/settings/PeoplePanel.vue — 144 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 144, 162, 180, 182, 200, 211, 219, 235, 239, 242, 247, 250 … (+15) |
| `text-texto` | 162, 235, 239, 242, 247, 250, 255, 258, 262, 269, 273, 285 … (+8) |
| `rounded-control` | 193, 211, 239, 247, 255, 262, 273, 289, 298, 306, 319, 337 … (+1) |
| `bg-tarjeta` | 142, 211, 239, 247, 255, 262, 273, 289, 298, 306, 319, 337 |
| `bg-tarjeta-suave` | 145, 211, 239, 247, 255, 262, 273, 289, 298, 306, 319, 337 |
| `ring-foco` | 211, 239, 247, 255, 262, 273, 289, 298, 306, 319, 337, 346 |
| `border-borde-fuerte` | 211, 239, 247, 255, 262, 273, 289, 298, 306, 319, 337 |
| `text-texto-tenue` | 145, 164, 186, 219, 298 |
| `text-texto-marca` | 125, 202, 211 |
| `border-borde` | 127, 134, 142 |
| `text-cp-xs` | 164, 174, 193 |
| `border-info-borde` | 122, 133 |
| `bg-info-fondo` | 122, 133 |
| `text-info-texto` | 122, 133 |
| `bg-neutro-fondo` | 127, 134 |
| `text-neutro-texto` | 127, 134 |
| `text-texto-suave` | 180, 185 |
| `border-primario-medio` | 125 |
| `bg-primario-suave` | 125 |
| `rounded-tarjeta` | 142 |
| `shadow-tarjeta` | 142 |
| `text-cp-micro` | 145 |
| `divide-borde-suave` | 156 |
| `rounded-pastilla` | 174 |
| `text-peligro-texto` | 202 |
| `bg-primario-fuerte` | 346 |
| `text-sobre-primario` | 346 |
| `bg-primario-medio` | 346 |

#### src/components/CapacityMatrix.vue — 122 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-pastilla` | 1313, 1318, 1411, 1418, 1425, 1440, 1487, 1493, 1659, 1674, 1677, 1712 … (+1) |
| `border-borde` | 1334, 1425, 1456, 1465, 1475, 1501, 1507, 1693, 1701, 1721 |
| `text-texto-tenue` | 189, 1337, 1354, 1447, 1481, 1521, 1696, 1738 |
| `bg-tarjeta` | 442, 1318, 1334, 1425, 1440, 1456, 1507 |
| `rounded-control` | 1304, 1334, 1337, 1354, 1365, 1648 |
| `border-borde-suave` | 1440, 1507, 1544, 1684, 1701, 1721 |
| `text-texto-suave` | 442, 1304, 1425, 1450, 1534 |
| `ring-foco` | 1313, 1337, 1354, 1365, 1552 |
| `bg-tarjeta-suave` | 1337, 1354, 1462, 1463, 1465 |
| `text-texto` | 1337, 1354, 1478, 1518 |
| `text-cp-sm` | 1346, 1365, 1478, 1572 |
| `border-aviso-borde` | 185, 1397, 1493 |
| `bg-aviso-fondo` | 185, 1397, 1493 |
| `text-aviso-texto` | 185, 1397, 1493 |
| `text-cp-xs` | 1304, 1408, 1450 |
| `bg-texto` | 1487, 1674, 1712 |
| `border-borde-fuerte` | 176, 189 |
| `border-peligro-borde` | 186, 1411 |
| `bg-peligro-fondo` | 186, 1411 |
| `text-peligro-texto` | 186, 1411 |
| `bg-primario-fuerte` | 1314, 1365 |
| `shadow-control` | 1334, 1425 |
| `text-texto-marca` | 1346, 1430 |
| `rounded-tarjeta` | 1397, 1456 |
| `bg-lienzo` | 1691, 1693 |
| `bg-borde-fuerte` | 1314 |
| `text-sobre-primario` | 1365 |
| `bg-primario-medio` | 1365 |
| `bg-peligro-punto` | 1414 |
| `border-info-borde` | 1418 |
| `bg-info-fondo` | 1418 |
| `text-info-texto` | 1418 |
| `bg-info-punto` | 1421 |
| `bg-neutro-punto` | 1428 |
| `text-texto-inverso` | 1487 |
| `ring-primario` | 1552 |
| `text-carga-vacio-texto` | 1557 |
| `text-cp-micro` | 1575 |
| `border-texto-tenue` | 1589 |
| `bg-texto-tenue` | 1590 |
| `bg-neutro-fondo` | 1648 |

#### src/components/settings/CapacityPolicyPanel.vue — 87 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 123, 162, 175, 187, 192, 198, 203, 219, 227, 230, 238, 269 … (+1) |
| `text-texto` | 162, 187, 192, 198, 203, 219, 227, 230, 238, 269 |
| `bg-tarjeta` | 122, 162, 192, 203, 227, 238, 255, 269 |
| `bg-tarjeta-suave` | 124, 153, 162, 192, 203, 227, 238, 269 |
| `ring-foco` | 162, 192, 203, 227, 238, 250, 269, 278 |
| `border-borde-fuerte` | 153, 162, 192, 203, 227, 238, 269 |
| `rounded-control` | 162, 192, 203, 227, 238, 269, 278 |
| `text-texto-suave` | 143, 144, 145, 243 |
| `text-texto-tenue` | 124, 153, 175 |
| `rounded-pastilla` | 149, 250, 255 |
| `text-cp-xs` | 149, 243 |
| `bg-primario-fuerte` | 251, 278 |
| `rounded-tarjeta` | 122 |
| `border-borde` | 122 |
| `shadow-tarjeta` | 122 |
| `text-cp-micro` | 124 |
| `divide-borde-suave` | 134 |
| `text-primario-fuerte` | 140 |
| `border-ok-borde` | 152 |
| `bg-ok-fondo` | 152 |
| `text-ok-texto` | 152 |
| `bg-borde-fuerte` | 251 |
| `text-sobre-primario` | 278 |
| `bg-primario-medio` | 278 |

#### src/components/settings/ProjectsPanel.vue — 82 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 136, 169, 187, 191, 194, 198, 205, 209, 221, 225, 237, 266 … (+1) |
| `text-texto` | 148, 169, 187, 191, 194, 198, 205, 209, 221, 225, 237, 266 |
| `bg-tarjeta` | 134, 169, 191, 198, 209, 225, 249, 266 |
| `ring-foco` | 169, 191, 198, 209, 225, 244, 266, 275 |
| `bg-tarjeta-suave` | 137, 169, 191, 198, 209, 225, 266 |
| `rounded-control` | 169, 191, 198, 209, 225, 266, 275 |
| `border-borde-fuerte` | 169, 191, 198, 209, 225, 266 |
| `text-texto-tenue` | 137, 157, 254 |
| `text-texto-suave` | 163, 164, 165 |
| `text-cp-micro` | 137, 157 |
| `bg-borde-fuerte` | 150, 245 |
| `rounded-pastilla` | 244, 249 |
| `bg-primario-fuerte` | 245, 275 |
| `rounded-tarjeta` | 134 |
| `border-borde` | 134 |
| `shadow-tarjeta` | 134 |
| `divide-borde-suave` | 146 |
| `text-cp-xs` | 254 |
| `text-sobre-primario` | 275 |
| `bg-primario-medio` | 275 |

#### src/components/AppShell.vue — 78 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-xs` | 300, 312, 406, 414, 477, 483, 489, 496 |
| `bg-lateral-hover` | 316, 347, 347, 347, 377, 377, 377, 419 |
| `text-texto-inverso` | 311, 316, 347, 377, 406, 411, 419 |
| `text-lateral-texto-tenue` | 312, 316, 355, 380, 414, 419 |
| `rounded-control` | 300, 316, 419, 505 |
| `text-cp-sm` | 347, 377, 411, 505 |
| `text-lateral-texto` | 347, 347, 377, 377 |
| `rounded-pastilla` | 477, 483, 489, 496 |
| `text-sobre-primario` | 300, 505, 553 |
| `ring-foco` | 316, 419, 505 |
| `bg-lienzo` | 251, 521 |
| `bg-neutro-fondo` | 489, 496 |
| `text-neutro-texto` | 489, 496 |
| `bg-primario-fuerte` | 505, 553 |
| `bg-primario` | 300 |
| `text-cp-base` | 311 |
| `text-cp-micro` | 336 |
| `text-lateral-titulo-seccion` | 336 |
| `border-lateral-activo-borde` | 347 |
| `bg-lateral-activo-fondo` | 347 |
| `text-lateral-activo-texto` | 347 |
| `text-lateral-activo-icono` | 354 |
| `border-lateral-borde` | 402 |
| `rounded-avatar` | 406 |
| `bg-lateral-avatar` | 406 |
| `border-borde` | 452 |
| `bg-cabecera` | 452 |
| `bg-ok-fondo` | 477 |
| `text-ok-texto` | 477 |
| `bg-aviso-fondo` | 483 |
| `text-aviso-texto` | 483 |
| `bg-primario-medio` | 505 |
| `border-borde-fuerte` | 544 |

#### src/components/people/PersonDialog.vue — 70 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto-tenue` | 204, 211, 213, 215, 217, 221, 225, 241, 259, 267, 320, 329 … (+3) |
| `text-texto` | 203, 212, 214, 216, 218, 222, 226, 232, 252, 296, 304, 315 … (+2) |
| `rounded-control` | 337, 349, 360, 370, 378, 388, 404, 416 |
| `border-borde-fuerte` | 337, 349, 360, 370, 388, 404 |
| `text-texto-suave` | 266, 301, 388, 401 |
| `border-borde` | 301, 324, 397 |
| `text-cp-xs` | 204, 301 |
| `bg-borde` | 259, 311 |
| `bg-tarjeta-suave` | 259, 301 |
| `rounded-tarjeta` | 324, 397 |
| `bg-primario-fuerte` | 378, 416 |
| `text-texto-inverso` | 378, 416 |
| `text-cp-base` | 203 |
| `divide-borde-suave` | 250 |
| `text-primario-fuerte` | 259 |
| `text-primario-medio` | 272 |
| `text-peligro-texto` | 280 |
| `rounded-pastilla` | 301 |
| `bg-primario-medio` | 311 |
| `bg-neutro-fondo` | 349 |

#### src/components/settings/MembersPanel.vue — 62 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 95, 98, 116, 124, 134, 138, 146, 150, 158, 162, 180, 189 |
| `text-texto` | 111, 116, 134, 138, 146, 150, 158, 162, 180 |
| `bg-tarjeta` | 93, 116, 138, 150, 162, 180 |
| `bg-tarjeta-suave` | 99, 116, 138, 150, 162, 180 |
| `rounded-control` | 116, 138, 150, 162, 180, 189 |
| `ring-foco` | 116, 138, 150, 162, 180, 189 |
| `border-borde-fuerte` | 116, 138, 150, 162, 180 |
| `text-texto-tenue` | 99, 124 |
| `rounded-tarjeta` | 93 |
| `border-borde` | 93 |
| `shadow-tarjeta` | 93 |
| `text-texto-marca` | 95 |
| `text-cp-micro` | 99 |
| `divide-borde-suave` | 106 |
| `text-texto-suave` | 112 |
| `bg-primario-fuerte` | 189 |
| `text-sobre-primario` | 189 |
| `bg-primario-medio` | 189 |

#### src/components/CellBreakdown.vue — 59 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 295, 304, 319, 346, 360, 371, 378, 387, 394, 406, 413, 421 … (+2) |
| `border-borde-fuerte` | 295, 311, 332, 378, 394, 406, 413, 447 |
| `text-texto-tenue` | 223, 246, 275, 313, 343, 429 |
| `bg-primario-fuerte` | 304, 319, 387, 439 |
| `text-sobre-primario` | 304, 319, 387, 439 |
| `text-texto` | 226, 237, 447 |
| `border-borde` | 332, 371, 435 |
| `text-peligro-texto` | 133, 421 |
| `text-aviso-texto` | 133, 360 |
| `rounded-pastilla` | 260, 262 |
| `rounded-tarjeta` | 311, 331 |
| `bg-borde` | 260 |
| `bg-tarjeta` | 331 |
| `bg-neutro-fondo` | 346 |
| `text-texto-suave` | 346 |
| `border-aviso-borde` | 360 |
| `bg-aviso-fondo` | 360 |
| `text-cp-micro` | 360 |
| `bg-lienzo` | 371 |
| `border-peligro-borde` | 421 |

#### src/components/gantt/GanttRangePanel.vue — 58 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 140, 160, 180, 189, 202, 210, 218, 226, 236 |
| `text-cp-sm` | 148, 167, 176, 180, 185, 189, 195, 236 |
| `border-borde-fuerte` | 140, 180, 189, 202, 210, 218, 226 |
| `text-cp-micro` | 151, 163, 170, 202, 210, 218, 226 |
| `bg-tarjeta` | 140, 160, 202, 210, 218, 226 |
| `text-texto` | 140, 167, 202, 210, 218, 226 |
| `bg-tarjeta-suave` | 202, 210, 218, 226 |
| `text-texto-tenue` | 147, 163, 170 |
| `bg-primario-fuerte` | 151, 236 |
| `text-sobre-primario` | 151, 236 |
| `rounded-pastilla` | 151 |
| `ring-borde` | 160 |
| `text-peligro-texto` | 195 |
| `bg-primario-medio` | 236 |

#### src/components/settings/SkillsPanel.vue — 56 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 103, 123, 141, 149, 159, 167, 178, 188, 195, 202, 212, 220 |
| `rounded-control` | 123, 195, 202, 212, 220 |
| `text-texto` | 123, 130, 188, 195, 212 |
| `bg-tarjeta` | 97, 123, 195, 212 |
| `bg-tarjeta-suave` | 104, 123, 195, 212 |
| `text-texto-tenue` | 104, 149, 178, 195 |
| `ring-foco` | 123, 195, 212, 220 |
| `border-borde-fuerte` | 123, 195, 212 |
| `text-primario-medio` | 141, 159 |
| `text-peligro-texto` | 167, 202 |
| `rounded-tarjeta` | 97 |
| `border-borde` | 97 |
| `shadow-tarjeta` | 97 |
| `text-cp-micro` | 104 |
| `divide-borde-suave` | 111 |
| `text-texto-suave` | 133 |
| `border-peligro-borde` | 202 |
| `bg-peligro-fondo` | 202 |
| `bg-primario-fuerte` | 220 |
| `text-sobre-primario` | 220 |
| `bg-primario-medio` | 220 |

#### src/components/DayDetail.vue — 54 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 224, 244, 257, 267, 284, 311 |
| `bg-tarjeta-suave` | 177, 201, 307, 311 |
| `text-cp-xs` | 181, 203, 240, 317 |
| `text-sobre-primario` | 224, 257, 267, 284 |
| `text-texto` | 272, 277, 293, 311 |
| `border-borde` | 176, 177, 307 |
| `text-cp-micro` | 210, 229, 233 |
| `text-texto-tenue` | 210, 302, 317 |
| `text-cp-sm` | 228, 302, 311 |
| `text-aviso-texto` | 170, 181 |
| `bg-tarjeta` | 176, 311 |
| `border-peligro-borde` | 168 |
| `bg-peligro-fondo` | 168 |
| `text-peligro-texto` | 168 |
| `border-aviso-borde` | 170 |
| `bg-aviso-fondo` | 170 |
| `border-info-borde` | 171 |
| `bg-info-fondo` | 171 |
| `text-info-texto` | 171 |
| `rounded-tarjeta` | 176 |
| `text-cp-base` | 178 |
| `text-texto-marca` | 178 |
| `rounded-pastilla` | 185 |
| `border-borde-suave` | 197 |
| `text-texto-suave` | 203 |
| `divide-borde-suave` | 215 |
| `border-borde-fuerte` | 311 |

#### src/components/settings/DepartmentsPanel.vue — 50 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 100, 127, 145, 149, 152, 156, 176, 185 |
| `text-texto` | 113, 127, 145, 149, 152, 156, 176 |
| `bg-tarjeta` | 98, 127, 149, 156, 176 |
| `bg-tarjeta-suave` | 101, 127, 149, 156, 176 |
| `rounded-control` | 127, 149, 156, 176, 185 |
| `ring-foco` | 127, 149, 156, 176, 185 |
| `border-borde-fuerte` | 127, 149, 156, 176 |
| `rounded-tarjeta` | 98 |
| `border-borde` | 98 |
| `shadow-tarjeta` | 98 |
| `text-cp-micro` | 101 |
| `text-texto-tenue` | 101 |
| `divide-borde-suave` | 108 |
| `bg-borde-fuerte` | 115 |
| `text-texto-suave` | 121 |
| `bg-primario-fuerte` | 185 |
| `text-sobre-primario` | 185 |
| `bg-primario-medio` | 185 |

#### src/components/settings/BrandingPanel.vue — 46 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 139, 158, 189, 213, 232, 239, 270 |
| `text-texto` | 139, 158, 213, 239 |
| `text-cp-xs` | 149, 150, 285, 290 |
| `text-texto-tenue` | 150, 232, 285, 290 |
| `border-borde` | 121, 146, 219 |
| `rounded-control` | 146, 189, 270 |
| `text-texto-suave` | 149, 189, 270 |
| `rounded-tarjeta` | 121, 219 |
| `bg-tarjeta` | 121, 219 |
| `shadow-tarjeta` | 121, 219 |
| `bg-primario-fuerte` | 172, 253 |
| `text-sobre-primario` | 172, 253 |
| `border-borde-fuerte` | 189, 270 |
| `bg-tarjeta-suave` | 189, 270 |
| `bg-lienzo` | 146 |
| `border-borde-suave` | 212 |
| `text-cp-titulo` | 229 |
| `text-primario-fuerte` | 229 |

#### src/components/common/PageHeader.vue — 35 ocurrencias

| Literal | Lineas |
|---|---|
| `font-titulo` | 99, 167 |
| `text-cp-titulo` | 99, 167 |
| `text-texto-marca` | 99, 167 |
| `rounded-pastilla` | 111, 192 |
| `text-cp-xs` | 111, 192 |
| `bg-borde` | 129, 176 |
| `border-ok-borde` | 42 |
| `bg-ok-fondo` | 42 |
| `text-ok-texto` | 42 |
| `border-aviso-borde` | 43 |
| `bg-aviso-fondo` | 43 |
| `text-aviso-texto` | 43 |
| `border-peligro-borde` | 44 |
| `bg-peligro-fondo` | 44 |
| `text-peligro-texto` | 44 |
| `border-info-borde` | 45 |
| `bg-info-fondo` | 45 |
| `text-info-texto` | 45 |
| `border-neutro-borde` | 46 |
| `bg-neutro-fondo` | 46 |
| `text-neutro-texto` | 46 |
| `bg-ok-punto` | 49 |
| `bg-aviso-punto` | 50 |
| `bg-peligro-punto` | 51 |
| `bg-info-punto` | 52 |
| `bg-neutro-punto` | 53 |
| `border-borde` | 60 |
| `bg-tarjeta-suave` | 60 |
| `text-texto-suave` | 60 |

#### src/components/settings/RolesPanel.vue — 32 ocurrencias

| Literal | Lineas |
|---|---|
| `border-borde` | 17, 25, 33, 41 |
| `bg-tarjeta` | 17, 33, 48 |
| `rounded-tarjeta` | 17, 33 |
| `shadow-tarjeta` | 17, 33 |
| `border-borde-suave` | 18, 34 |
| `font-titulo` | 19, 35 |
| `text-cp-titulo` | 19, 35 |
| `text-texto-marca` | 19, 35 |
| `rounded-control` | 25, 41 |
| `bg-tarjeta-suave` | 25, 41 |
| `text-cp-sm` | 27, 43 |
| `text-texto` | 27, 43 |
| `text-cp-xs` | 28, 48 |
| `text-texto-suave` | 28, 48 |
| `rounded-pastilla` | 48 |

#### src/components/gantt/GanttNamesColumn.vue — 28 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-micro` | 333, 379, 412, 421 |
| `border-borde` | 303, 315, 354 |
| `ring-foco` | 325, 354, 445 |
| `text-texto-tenue` | 365, 379, 412 |
| `bg-tarjeta-suave` | 315, 354 |
| `text-texto-marca` | 325, 376 |
| `bg-tarjeta` | 325, 354 |
| `text-cp-sm` | 376, 407 |
| `text-cp-xs` | 325 |
| `rounded-pastilla` | 372 |
| `border-borde-suave` | 393 |
| `text-texto` | 407 |
| `text-texto-suave` | 421 |
| `bg-borde-fuerte` | 454 |
| `bg-primario` | 454 |

#### src/components/gantt/GanttTooltip.vue — 26 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto-tenue` | 95, 102, 106, 110, 116, 120, 126, 139 |
| `text-texto-suave` | 103, 107, 111, 117, 121, 133 |
| `text-cp-micro` | 95, 126, 139 |
| `text-cp-xs` | 96, 100, 133 |
| `rounded-control` | 89 |
| `border-borde` | 89 |
| `bg-tarjeta` | 89 |
| `text-texto` | 96 |
| `rounded-pastilla` | 139 |
| `bg-tarjeta-suave` | 139 |

#### src/components/LaborMonthGrid.vue — 26 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto-tenue` | 66, 92, 112 |
| `bg-info-fondo` | 26, 144 |
| `bg-aviso-fondo` | 27, 140 |
| `bg-neutro-fondo` | 28, 136 |
| `text-cp-xs` | 66, 134 |
| `bg-tarjeta-suave` | 78, 84 |
| `text-cp-sm` | 91, 111 |
| `text-texto` | 92, 112 |
| `text-cp-micro` | 100, 120 |
| `text-info-texto` | 26 |
| `text-aviso-texto` | 27 |
| `text-neutro-texto` | 28 |
| `border-borde` | 77 |
| `bg-tarjeta` | 78 |
| `ring-primario-medio` | 84 |
| `text-texto-suave` | 134 |

#### src/components/calendar/CalendarDayHeader.vue — 21 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-micro` | 123, 135, 143, 151 |
| `border-borde` | 83, 85, 96 |
| `bg-tarjeta` | 83 |
| `text-cp-xs` | 89 |
| `text-texto-marca` | 89 |
| `bg-aviso-fondo` | 101 |
| `bg-primario-suave` | 103 |
| `text-cp-sm` | 114 |
| `ring-foco` | 114 |
| `text-primario-fuerte` | 115 |
| `text-texto` | 115 |
| `text-primario-medio` | 115 |
| `text-texto-tenue` | 123 |
| `text-peligro-texto` | 135 |
| `text-aviso-texto` | 143 |
| `text-info-texto` | 151 |

#### src/components/calendar/CalendarTooltip.vue — 19 ocurrencias

| Literal | Lineas |
|---|---|
| `text-lateral-texto` | 63, 77, 81, 85, 89, 93 |
| `text-lateral-texto-tenue` | 69, 76, 80, 84, 88, 92 |
| `text-cp-xs` | 63, 74 |
| `rounded-control` | 63 |
| `bg-lateral-fondo` | 63 |
| `text-cp-micro` | 69 |
| `text-cp-sm` | 70 |
| `text-lateral-activo-texto` | 70 |

#### src/components/gantt/GanttColumnsPanel.vue — 17 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 39, 59 |
| `bg-tarjeta` | 39, 59 |
| `text-texto` | 39, 69 |
| `text-texto-tenue` | 46, 62 |
| `text-cp-sm` | 47, 69 |
| `text-cp-micro` | 50, 62 |
| `border-borde-fuerte` | 39 |
| `rounded-pastilla` | 50 |
| `bg-primario-fuerte` | 50 |
| `text-sobre-primario` | 50 |
| `ring-borde` | 59 |

#### src/components/common/ContextMenu.vue — 17 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-neutro-fondo` | 351, 351, 387, 387 |
| `text-texto-tenue` | 351, 363, 387 |
| `rounded-control` | 336, 376 |
| `border-borde-fuerte` | 336, 376 |
| `bg-tarjeta` | 336, 376 |
| `text-texto-suave` | 351, 387 |
| `ring-primario` | 351, 387 |

#### src/components/people/SkillsMatrix.vue — 16 ocurrencias

| Literal | Lineas |
|---|---|
| `text-texto-tenue` | 48, 61, 84 |
| `bg-tarjeta-suave` | 48, 75 |
| `text-texto-suave` | 58, 75 |
| `text-cp-xs` | 61, 75 |
| `rounded-tarjeta` | 46 |
| `border-borde` | 46 |
| `bg-tarjeta` | 46 |
| `divide-borde-suave` | 56 |
| `bg-primario-medio` | 71 |
| `bg-borde` | 71 |
| `rounded-pastilla` | 75 |

#### src/components/LoadBars.vue — 15 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-pastilla` | 154, 160 |
| `bg-carga-vacio-fondo` | 86 |
| `border-carga-vacio-borde` | 87 |
| `border-texto-tenue` | 131 |
| `text-peligro-texto` | 142 |
| `text-cp-sm` | 148 |
| `text-texto` | 148 |
| `text-cp-xs` | 151 |
| `text-texto-tenue` | 151 |
| `bg-primario-fuerte` | 154 |
| `text-sobre-primario` | 154 |
| `border-aviso-borde` | 160 |
| `bg-aviso-fondo` | 160 |
| `text-aviso-texto` | 160 |

#### src/components/gantt/GanttChart.vue — 12 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-tarjeta` | 815, 1134 |
| `rounded-tarjeta` | 815 |
| `border-borde` | 815 |
| `rounded-control` | 1134 |
| `border-primario` | 1134 |
| `text-cp-xs` | 1139 |
| `text-texto` | 1139 |
| `rounded-pastilla` | 1140 |
| `bg-primario-fuerte` | 1140 |
| `text-cp-micro` | 1140 |
| `text-sobre-primario` | 1140 |

#### src/components/calendar/CalendarWeek.vue — 12 ocurrencias

| Literal | Lineas |
|---|---|
| `border-borde-suave` | 259, 304 |
| `bg-tarjeta-suave` | 261, 304 |
| `text-cp-xs` | 285, 288 |
| `--cp-neutro-punto` | 208 |
| `border-borde` | 270 |
| `bg-tarjeta` | 270 |
| `text-texto` | 285 |
| `text-texto-tenue` | 288 |
| `bg-aviso-fondo` | 309 |

#### src/components/calendar/CalendarBar.vue — 9 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-tarjeta` | 125, 146 |
| `text-cp-micro` | 174, 180 |
| `rounded-control` | 143 |
| `border-borde-fuerte` | 146 |
| `text-texto` | 146 |
| `text-sobre-primario` | 147 |
| `text-cp-xs` | 171 |

#### src/components/common/PersonAvatar.vue — 6 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-avatar` | 15, 48 |
| `text-cp-micro` | 35, 36 |
| `text-cp-sm` | 37 |
| `text-cp-base` | 38 |

#### src/components/common/ColorPicker.vue — 4 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-pastilla` | 28 |
| `border-tarjeta` | 28 |
| `shadow-control` | 28 |
| `ring-primario-fuerte` | 29 |

#### src/components/common/ToastHost.vue — 3 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-lateral-fondo` | 8 |
| `border-lateral-borde` | 8 |
| `text-lateral-texto` | 8 |

#### src/components/calendar/CalendarGrid.vue — 1 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-base` | 267 |

### 3.3 Tests (`frontend/src/tests/`) — 265 ocurrencias

Los specs repiten los literales de los componentes que prueban (p. ej. `tokens.spec.js` vigila que no aparezcan colores de la paleta de Tailwind ni hex; los specs de vistas fijan clases propias). Al migrar se reescriben junto a cada vista/componente. Los 10 literales con más apariciones: `bg-aviso-fondo` (21), `text-cp-sm` (20), `rounded-control` (19), `rounded-pastilla` (16), `bg-tarjeta-suave` (16), `border-borde-fuerte` (14), `bg-tarjeta` (14), `border-borde` (11), `rounded-avatar` (8), `shadow-tarjeta` (7).

#### src/tests/CapacityMatrix.spec.js — 38 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-carga-sobrecarga-alta-fondo` | 285, 401, 1635, 1799 |
| `bg-texto-tenue` | 304, 382, 1463 |
| `bg-texto` | 308, 325, 328 |
| `text-carga-sobrecarga-alta-texto` | 286, 1800 |
| `text-cp-xs` | 794, 818 |
| `text-texto-suave` | 794, 818 |
| `rounded-control` | 797, 822 |
| `border-borde-fuerte` | 797, 822 |
| `bg-tarjeta-suave` | 797, 822 |
| `text-cp-sm` | 797, 822 |
| `bg-aviso-fondo` | 1767, 1805 |
| `bg-carga-vacio-fondo` | 306 |
| `border-carga-vacio-borde` | 307 |
| `border-texto-tenue` | 372 |
| `bg-carga-libre-fondo` | 400 |
| `--cp-neutro-fondo` | 884 |
| `bg-peligro-punto` | 1227 |
| `bg-info-punto` | 1228 |
| `bg-neutro-punto` | 1229 |
| `text-aviso-texto` | 1768 |
| `bg-peligro-fondo` | 1779 |
| `text-peligro-texto` | 1780 |
| `bg-carga-media-fondo` | 1803 |

#### src/tests/CalendarView.spec.js — 38 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-aviso-fondo` | 1330, 1333, 1907, 1911, 1918, 1923, 1929, 1949, 1957, 1963, 2539, 2543 … (+4) |
| `rounded-pastilla` | 1330, 1352, 2636 |
| `border-borde-suave` | 1983, 1991, 1996 |
| `bg-ok-fondo` | 1352, 1355 |
| `bg-primario-suave` | 488 |
| `text-primario-fuerte` | 489 |
| `bg-primario-medio` | 632 |
| `border-aviso-borde` | 1333 |
| `text-aviso-texto` | 1333 |
| `bg-aviso-punto` | 1335 |
| `border-ok-borde` | 1355 |
| `text-ok-texto` | 1355 |
| `rounded-control` | 1376 |
| `border-borde-fuerte` | 1377 |
| `bg-tarjeta-suave` | 1378 |
| `text-cp-sm` | 1379 |
| `border-borde` | 2558 |
| `bg-tarjeta` | 2559 |

#### src/tests/pageHeader.spec.js — 20 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-pastilla` | 127, 141, 155, 182, 184, 195, 209 |
| `border-borde` | 130, 214 |
| `bg-tarjeta-suave` | 130, 214 |
| `text-texto-suave` | 130, 214 |
| `text-cp-titulo` | 111 |
| `text-texto-marca` | 112 |
| `border-aviso-borde` | 144 |
| `bg-aviso-fondo` | 144 |
| `text-aviso-texto` | 144 |
| `bg-aviso-punto` | 146 |
| `bg-neutro-punto` | 196 |

#### src/tests/cn.spec.js — 22 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 7, 8, 8, 12, 12, 29, 30, 30 |
| `shadow-tarjeta` | 14, 32, 32 |
| `text-texto` | 8, 8 |
| `rounded-pastilla` | 13, 13 |
| `bg-tarjeta` | 15, 15 |
| `rounded-tarjeta` | 31, 31 |
| `text-cp-micro` | 12 |
| `rounded-avatar` | 13 |
| `bg-primario` | 15 |

#### src/tests/SettingsView.spec.js — 16 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-info-fondo` | 428, 460 |
| `bg-neutro-fondo` | 431, 455 |
| `text-texto-marca` | 434, 444 |
| `rounded-tarjeta` | 380 |
| `border-borde` | 381 |
| `bg-tarjeta` | 382 |
| `bg-tarjeta-suave` | 389 |
| `rounded-avatar` | 397 |
| `--cp-neutro-fondo` | 399 |
| `rounded-pastilla` | 429 |
| `bg-primario-suave` | 433 |
| `text-peligro-texto` | 447 |
| `text-texto-tenue` | 471 |

#### src/tests/PeopleView.spec.js — 16 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-avatar` | 276, 293, 414, 423 |
| `rounded-control` | 383, 453 |
| `bg-neutro-fondo` | 454, 501 |
| `border-borde-fuerte` | 384 |
| `bg-tarjeta-suave` | 385 |
| `text-cp-sm` | 386 |
| `bg-info-fondo` | 467 |
| `text-info-texto` | 468 |
| `bg-aviso-fondo` | 498 |
| `bg-peligro-fondo` | 499 |
| `bg-ok-fondo` | 500 |

#### src/tests/ProjectSettingsView.spec.js — 13 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-tarjeta` | 498, 508, 515 |
| `rounded-control` | 498 |
| `border-borde-fuerte` | 498 |
| `text-cp-sm` | 498 |
| `bg-primario-fuerte` | 503 |
| `text-sobre-primario` | 503 |
| `rounded-tarjeta` | 508 |
| `border-borde` | 508 |
| `shadow-tarjeta` | 508 |
| `text-peligro-texto` | 515 |
| `border-peligro-borde` | 515 |

#### src/tests/LoginView.spec.js — 11 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 123, 170 |
| `rounded-tarjeta` | 117 |
| `border-borde` | 118 |
| `bg-tarjeta` | 119 |
| `shadow-tarjeta` | 120 |
| `border-borde-fuerte` | 124 |
| `bg-tarjeta-suave` | 125 |
| `text-cp-sm` | 126 |
| `bg-primario-fuerte` | 129 |
| `text-sobre-primario` | 130 |

#### src/tests/KanbanView.spec.js — 9 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 893, 898 |
| `border-borde` | 893, 898 |
| `bg-tarjeta-suave` | 893 |
| `bg-tarjeta` | 898 |
| `shadow-tarjeta` | 898 |
| `text-cp-xs` | 904 |
| `text-texto-suave` | 904 |

#### src/tests/ProjectSummaryView.spec.js — 8 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-pastilla` | 230 |
| `bg-ok-fondo` | 231 |
| `bg-tarjeta-suave` | 232 |
| `text-texto-marca` | 236 |
| `rounded-tarjeta` | 239 |
| `border-borde` | 239 |
| `bg-tarjeta` | 239 |
| `shadow-tarjeta` | 239 |

#### src/tests/TaskForm.spec.js — 8 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 71, 75 |
| `border-borde-fuerte` | 71, 75 |
| `bg-tarjeta-suave` | 71, 75 |
| `text-cp-sm` | 71, 75 |

#### src/tests/CellBreakdown.spec.js — 8 ocurrencias

| Literal | Lineas |
|---|---|
| `text-aviso-texto` | 135, 163 |
| `border-borde-fuerte` | 119 |
| `rounded-control` | 135 |
| `border-aviso-borde` | 135 |
| `bg-aviso-fondo` | 135 |
| `text-cp-micro` | 135 |
| `text-peligro-texto` | 176 |

#### src/tests/TaskListView.spec.js — 8 ocurrencias

| Literal | Lineas |
|---|---|
| `border-borde-fuerte` | 283, 287 |
| `bg-tarjeta-suave` | 283, 290 |
| `rounded-control` | 283 |
| `text-cp-sm` | 283 |
| `border-borde` | 292 |
| `text-cp-xs` | 293 |

#### src/tests/PersonAvatar.spec.js — 7 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-micro` | 34, 39 |
| `ring-tarjeta` | 76, 79 |
| `text-cp-sm` | 44 |
| `text-cp-base` | 49 |
| `rounded-avatar` | 70 |

#### src/tests/MembersView.spec.js — 6 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 208 |
| `bg-primario-fuerte` | 209 |
| `text-sobre-primario` | 210 |
| `bg-tarjeta-suave` | 214 |
| `border-borde` | 215 |
| `bg-tarjeta` | 216 |

#### src/tests/tokens.spec.js — 6 ocurrencias

| Literal | Lineas |
|---|---|
| `--cp-primario` | 41 |
| `--cp-lienzo` | 42 |
| `--cp-tarjeta` | 43 |
| `--cp-texto` | 44 |
| `--cp-borde` | 45 |
| `--cp-lateral-fondo` | 46 |

#### src/tests/TaskDetailDialog.spec.js — 6 ocurrencias

| Literal | Lineas |
|---|---|
| `border-borde-fuerte` | 544, 548 |
| `bg-tarjeta` | 544, 549 |
| `rounded-control` | 544 |
| `text-cp-sm` | 544 |

#### src/tests/GanttView.spec.js — 5 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 441 |
| `border-borde-fuerte` | 441 |
| `bg-tarjeta-suave` | 441 |
| `text-cp-sm` | 441 |
| `rounded-avatar` | 1060 |

#### src/tests/AppShell.spec.js — 4 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-lateral-activo-fondo` | 422, 423 |
| `rounded-control` | 226 |
| `bg-lateral-hover` | 421 |

#### src/tests/statusColor.spec.js — 3 ocurrencias

| Literal | Lineas |
|---|---|
| `--cp-texto` | 89, 93, 104 |

#### src/tests/load.spec.js — 3 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-carga-sobrecarga-alta-fondo` | 83 |
| `text-carga-sobrecarga-alta-texto` | 84 |
| `bg-carga-sobrecarga-alta-barra` | 85 |

#### src/tests/kanban.spec.js — 2 ocurrencias

| Literal | Lineas |
|---|---|
| `--cp-neutro-fondo` | 72 |
| `--cp-neutro-punto` | 73 |

#### src/tests/VisibilityPanel.spec.js — 2 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-control` | 131 |
| `rounded-pastilla` | 135 |

#### src/tests/toastHost.spec.js — 2 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-lateral-fondo` | 29, 41 |

#### src/tests/ActivityView.spec.js — 1 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-xs` | 219 |

#### src/tests/sidePanel.spec.js — 1 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-overlay` | 107 |

#### src/tests/segmentedControl.spec.js — 1 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-tarjeta` | 45 |

#### src/tests/ProjectsView.spec.js — 1 ocurrencias

| Literal | Lineas |
|---|---|
| `rounded-pastilla` | 384 |

### 3.4 Utils y librería (clases producidas desde JS, no plantillas)

#### src/utils/load.js — 27 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-carga-vacio-fondo` | 45 |
| `text-carga-vacio-texto` | 46 |
| `bg-carga-vacio-barra` | 47 |
| `border-carga-vacio-borde` | 48 |
| `bg-carga-capacidad-desconocida-fondo` | 52 |
| `text-carga-capacidad-desconocida-texto` | 53 |
| `border-carga-capacidad-desconocida-borde` | 55 |
| `bg-carga-libre-fondo` | 59 |
| `text-carga-libre-texto` | 60 |
| `bg-carga-libre-barra` | 61 |
| `border-carga-libre-borde` | 62 |
| `bg-carga-media-fondo` | 66 |
| `text-carga-media-texto` | 67 |
| `bg-carga-media-barra` | 68 |
| `border-carga-media-borde` | 69 |
| `bg-carga-optimo-fondo` | 73 |
| `text-carga-optimo-texto` | 74 |
| `bg-carga-optimo-barra` | 75 |
| `border-carga-optimo-borde` | 76 |
| `bg-carga-sobrecarga-leve-fondo` | 80 |
| `text-carga-sobrecarga-leve-texto` | 81 |
| `bg-carga-sobrecarga-leve-barra` | 82 |
| `border-carga-sobrecarga-leve-borde` | 83 |
| `bg-carga-sobrecarga-alta-fondo` | 87 |
| `text-carga-sobrecarga-alta-texto` | 88 |
| `bg-carga-sobrecarga-alta-barra` | 89 |
| `border-carga-sobrecarga-alta-borde` | 90 |

#### src/utils/activity.js — 18 ocurrencias

| Literal | Lineas |
|---|---|
| `border-borde` | 135, 137, 139 |
| `bg-neutro-fondo` | 135, 137, 139 |
| `text-neutro-texto` | 135, 137, 139 |
| `border-aviso-borde` | 127 |
| `bg-aviso-fondo` | 127 |
| `text-aviso-texto` | 127 |
| `border-ok-borde` | 131 |
| `bg-ok-fondo` | 131 |
| `text-ok-texto` | 131 |
| `border-info-borde` | 133 |
| `bg-info-fondo` | 133 |
| `text-info-texto` | 133 |

#### src/utils/statusColor.js — 8 ocurrencias

| Literal | Lineas |
|---|---|
| `--cp-texto` | 121, 128, 139 |
| `--cp-neutro-fondo` | 24, 28 |
| `--cp-neutro-texto` | 25, 29 |
| `--cp-neutro-punto` | 33 |

#### src/lib/utils.js — 2 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-sm` | 10 |
| `text-texto` | 11 |

### 3.5 Assets (uso de `--cp-*` y clases propias dentro de CSS)

#### src/assets/tokens.css — 113 ocurrencias

Definición del sistema de tokens: 113 apariciones de `--cp-*` (líneas 8-123: colores, laterales, estados ok/aviso/peligro/info/neutro, escala de carga 7×4, radios `--cp-radio-*` l. 105-108, sombras `--cp-sombra-*` l. 109-113, fuentes `--cp-fuente-*` l. 114-116, tipografías `--cp-texto-*` l. 117-123, tramas `--cp-trama-*` l. 126-152). Se elimina en bloque, no se inventaría línea a línea.

#### src/assets/gantt.css — 19 ocurrencias

| Literal | Lineas |
|---|---|
| `text-cp-micro` | 146, 228, 234, 240, 289 |
| `--cp-primario` | 324, 328, 332, 335 |
| `--cp-borde-fuerte` | 207, 211, 254 |
| `--cp-trama-a` | 98 |
| `--cp-trama-b` | 106 |
| `--cp-trama-rayado-a` | 116 |
| `--cp-trama-rayado-b` | 119 |
| `text-cp-sm` | 225 |
| `text-cp-xs` | 281 |
| `--cp-primario-medio` | 450 |

#### src/assets/main.css — 2 ocurrencias

| Literal | Lineas |
|---|---|
| `bg-lienzo` | 9 |
| `text-texto` | 9 |

### 3.6 Recuento total por clase (excluyendo tests), de mayor a menor

Total fuera de tests: **3274** ocurrencias, 215 literales distintos. Top:

| Literal | Ocurrencias | | Literal | Ocurrencias |
|---|---|---|---|---|
| `text-cp-sm` | 299 | | `text-sobre-primario` | 56 |
| `rounded-control` | 272 | | `bg-primario-fuerte` | 53 |
| `text-texto` | 259 | | `border-borde-suave` | 49 |
| `text-texto-tenue` | 223 | | `rounded-tarjeta` | 42 |
| `bg-tarjeta` | 205 | | `bg-primario-medio` | 33 |
| `text-cp-xs` | 188 | | `text-peligro-texto` | 30 |
| `bg-tarjeta-suave` | 174 | | `bg-neutro-fondo` | 30 |
| `ring-foco` | 173 | | `shadow-tarjeta` | 30 |
| `border-borde-fuerte` | 151 | | `border-foco` | 28 |
| `border-borde` | 111 | | `text-aviso-texto` | 24 |
| `text-texto-suave` | 94 | | `font-titulo` | 23 |
| `rounded-pastilla` | 76 | | `bg-aviso-fondo` | 22 |
| `text-cp-micro` | 70 | | `text-cp-titulo` | 22 |
| `text-texto-marca` | 64 | | `text-neutro-texto` | 20 |
| | | | `bg-peligro-fondo` | 19 |

Resto de literales con ≤18 ocurrencias (extracto completo del informe 03, sección 4): `border-peligro-borde` (16), `text-lateral-texto-tenue` (12), `bg-info-fondo` (12), `text-info-texto` (12), `text-cp-base` (11), `text-lateral-texto` (11), `divide-borde-suave` (11), `border-aviso-borde` (10), `text-texto-inverso` (10), `bg-ok-fondo` (10), `text-ok-texto` (10), `bg-lienzo` (9), `bg-lateral-hover` (8), `shadow-control` (8), `text-primario-medio` (7), `bg-neutro-punto` (7), `bg-borde-fuerte` (6), `border-info-borde` (6), `text-primario-fuerte` (6), `bg-borde` (6), `text-cp-kpi` (6), `bg-primario` (5), `border-primario` (5), `bg-ok-punto` (5), `bg-aviso-punto` (5), `--cp-primario` (5), `--cp-trama-a` (5), `rounded-avatar` (4), `--cp-neutro-punto` (4), `border-ok-borde` (4), `--cp-texto` (4), `--cp-borde-fuerte` (4), `--cp-trama-b` (4), `bg-primario-suave` (3), `ring-primario` (3), `bg-info-punto` (3), `--cp-neutro-fondo` (3), `--cp-neutro-texto` (3), `bg-texto` (3), `--cp-trama-rayado-a` (3), `--cp-trama-rayado-b` (3), `border-primario-fuerte` (3), `bg-carga-vacio-fondo` (2), `border-carga-vacio-borde` (2), `border-texto-tenue` (2), `ring-borde` (2), `text-lateral-activo-texto` (2), `border-lateral-borde` (2), `bg-lateral-fondo` (2), `bg-peligro-punto` (2), `text-carga-vacio-texto` (2), `--cp-primario-medio` (2), `--cp-tarjeta-suave` (2), `--cp-texto-suave` (2), `--cp-borde` (2), `--cp-trama-fin-de-semana` (2), `ring-tarjeta` (2); y con 1 ocurrencia cada uno: `text-lateral-titulo-seccion`, `border-lateral-activo-borde`, `bg-lateral-activo-fondo`, `text-lateral-activo-icono`, `bg-lateral-avatar`, `bg-cabecera`, `border-primario-medio`, `border-tarjeta`, `ring-primario-fuerte`, `border-neutro-borde`, `ring-primario-medio`, `bg-carga-vacio-barra`, toda la escala `carga-*` restante (capacidad-desconocida, libre, media, óptimo, sobrecarga-leve, sobrecarga-alta: 3 variantes c/u), `bg-peligro-texto`, `bg-texto-tenue`, todos los `--cp-*` sueltos de tokens.css (l. 8-123: `--cp-primario-fuerte`, `--cp-primario-suave`, `--cp-sobre-primario`, `--cp-lienzo`, `--cp-tarjeta`, `--cp-cabecera`, `--cp-overlay`, `--cp-texto-tenue`, `--cp-texto-inverso`, `--cp-texto-marca`, `--cp-borde-suave`, `--cp-foco`, las 11 `--cp-lateral-*`, las 4×3 `--cp-ok/aviso/peligro/info-*`, `--cp-neutro-borde`, `--cp-radio-*` (4), `--cp-sombra-*` (5), `--cp-fuente-*` (3), `--cp-texto-*` (7)), `text-cp-display`, `divide-borde`.

---

## 4. Intocable: logica, no presentacion

Regla general (informe 04): cualquier fichero que calcula, filtra, carga datos del backend o contiene aritmética de fechas/horas **no se reescribe a ciegas**; solo se puede tocar el marcado/plantilla con verificación del comportamiento existente (tests Vitest primero). `backend/` intocable (fuera de la migración por decisión del usuario).

| Ruta | Qué hace | Por qué es intocable |
|---|---|---|
| `frontend/src/stores/auth.js` | Sesión y token en localStorage; login demo tras `VITE_DEMO_AUTO_LOGIN` | Estado de sesión + contrato de tokens con backend; tocarlo rompe login/401/refresh |
| `frontend/src/stores/branding.js` | Carga `GET /api/branding` (única ruta sin token), valores por defecto, no bloquea primer pintado | Datos del backend; fallo de petición conserva defaults |
| `frontend/src/stores/projects.js` | Proyecto seleccionado, color y alcance | Estado compartido por toda la app; el alcance decide qué se pide |
| `frontend/src/stores/taskStatuses.js` | Lista de estados por proyecto del backend, indexada por proyecto | Fuente única de estados para tablero/Gantt/resumen; clave generada por servidor |
| `frontend/src/stores/toast.js` | Pila global de avisos: push con variante, autoclose, reemplazo por key | Estado global; contrato con `ToastHost` (montado en App.vue) |
| `frontend/src/api/client.js` | Cliente HTTP: token Bearer, auto-refresh en 401, `error.status`; sin cache | Contrato HTTP con backend; solo un 401 cierra sesión (regla de oro) |
| `frontend/src/composables/useArrastre.js` | Esqueleto del gesto de arrastre (puntero/teclado), común Kanban y Gantt | Aritmética de movimiento y cancelación; base de los dos motores |
| `frontend/src/composables/useGanttDrag.js` | Arrastre y redimension de barras del Gantt sobre useArrastre | Mutaciones que envían PATCH al backend; geometría en días |
| `frontend/src/composables/useCalendarioDrag.js` | Arrastre/redimension del calendario | Ídem Gantt: cálculo de días laborables y PATCH |
| `frontend/src/composables/useCalendarioEstado.js` | Estado compartido del calendario (filtros, rango, selección) | Estado reactivo de la vista; lo consumen grid/filas/barras |
| `frontend/src/composables/useVisibilidad.js` | Visibilidad por proyecto (leer/escribir) | Deriva permisos del estado de auth/proyectos |
| `frontend/src/composables/useProyectoFiltro.js` | Filtro `?project=` en URL | Estado de vista en URL; acota datos |
| `frontend/src/composables/useTaskReload.js` | Recarga tras mutación de tarea | Coordinación de recargas; contrato de eventos |
| `frontend/src/composables/useDialog.js` | Estado de diálogo abierto/cerrar | Control de overlays; lo usan las vistas |
| `frontend/src/composables/useConfigAccion.js` | Registro de la acción primaria de una pestaña de configuración | Contrato de slots `#actions` de PageHeader; lo consumen seis pestañas |
| `frontend/src/utils/ganttScale.js` | Escalas y aritmética de días en UTC del Gantt | Motor; base de toda la geometría y el arrastre |
| `frontend/src/utils/ganttLayout.js` | Modelo del diagrama y operaciones de arrastre | Motor puro; testado (Vitest) |
| `frontend/src/utils/ganttMetrics.js` | Medidas del diagrama | Motor |
| `frontend/src/utils/ganttColumns.js` | Columnas elegibles del panel de nombres, valores y ordenación | Motor; `?cols=`, `?sort=` en URL |
| `frontend/src/utils/gantt.js` | Helpers del feed del Gantt | Contrato con feed JSON del backend |
| `frontend/src/utils/calendarLayout.js` | Rejilla de la semana y reparto en carriles (sin solape) | Motor puro; recorte a días laborables |
| `frontend/src/utils/calendarGeometry.js` | Hit-test puro sobre geometría medida y días laborables | Motor puro; testado |
| `frontend/src/utils/calendarMetrics.js` | Medidas de la rejilla | Motor |
| `frontend/src/utils/load.js` | Escala de carga y capacidad libre (`loadFree`) | Aritmética de capacidad reflejo del backend; `loadRatio` null = UNKNOWN |
| `frontend/src/utils/weeks.js` | Semanas ISO | Contrato de fechas con backend (año ISO, `valid_from <= lunes`) |
| `frontend/src/utils/labor.js` | Días laborables en cliente | Cohere con el motor de capacidad; no inventar límites |
| `frontend/src/utils/month.js` | Rejilla mensual del calendario de trabajo | Cálculo de calendario |
| `frontend/src/utils/statusColor.js` | Pildora y barra a partir del hex del estado, contraste 4.5:1 | Cálculo de contraste WCAG; contrato de accesibilidad |
| `frontend/src/utils/palette.js` | Paleta cerrada y reparto | Dato de dominio (backend también lo usa); no es estilo libre |
| `frontend/src/utils/people.js` | Helpers de personas | Datos |
| `frontend/src/utils/activity.js` | Formatos/agrupaciones del feed de actividad | Contrato con datos del backend |
| `frontend/src/utils/kanban.js` | Etiqueta, pila y barra de un estado con la lista del proyecto | Lógica del tablero sobre estados del backend |
| `frontend/src/utils/navigation.js` | `GLOBAL_SECTIONS` / `PROJECT_SECTIONS`: menú único en dos contextos | Estructura de navegación; AppShell la consume |
| `frontend/src/utils/plural.js` | Plurales | Helper; presentación menor, pero puro y testado: no tocar |
| `frontend/src/router/index.js` | Tabla de rutas (contexto de proyecto en ruta) | Contrato de navegación y guards |
| `frontend/src/router/guards.js` | Guarda de sesión y redirección por rol | Seguridad de acceso en cliente |
| `frontend/src/components/gantt/**` | GanttChart (svg), GanttAxis, GanttBar, GanttGroupRow, GanttNamesColumn, GanttColumnsPanel, GanttRangePanel, GanttTooltip | Motor propio del diagrama: geometría medida, `precedes` con más trazo, modo ampliado `fixed inset-0`, sin Teleport; el contrato DOM load-bearing está testado |
| `frontend/src/components/calendar/**` | CalendarGrid, CalendarWeek, CalendarDayHeader, CalendarBar, CalendarTooltip | Motor propio del calendario: geometría medida, hit-test, contrato DOM (`tbody[data-semana]`, `data-day`, primer `<th>`, columnas iguales) |
| `frontend/src/lib/utils.js` | `cn()`: clsx + tailwind-merge extendido con grupos propios (`cp-*`, `rounded-*`, `shadow-*`) | **Lógica, no presentación**: sin la extensión twMerge trata `text-cp-sm` como color y descarta una clase. Toca `tailwind.config.js` si cambia; los `cva` de shadcn lo consumen |
| `frontend/src/assets/gantt.css` | Clases `persona-0..N` (`--persona-color`) | **Dato del backend, no estilo**: el backend elige el índice según posición de la persona; el comentario del fichero lo declara explícitamente. Cambiar hexs rompe el color guardado |
| `frontend/scripts/verify-css.mjs` | Comprueba que todas las clases Tailwind de las plantillas llegan al bundle | Herramienta de verificación; la migración depende de ella (`npm run verify:css`). Si cambia la forma de escanear, se ajusta pero no se elimina |
| `frontend/vite.config.js` | Alias `@`→`src`, proxy `/api`→`:8000`, puerto 5173 | Infraestructura de build/dev; no parte de la capa de presentación |
| `frontend/package.json` | Scripts (`dev`, `build`, `test`, `verify:css`), deps, Vitest | Manifiesto; solo se toca para añadir primitivos shadcn-vue con acuerdo (regla: sin dependencias nuevas sin acuerdo) |
| `frontend/tailwind.config.js` | Tokens `--cp-*` → clases semánticas + claves en inglés que espera shadcn-vue | Puente tokens↔shadcn; cambiar sin mapear tokens rompe toda la apariencia; se ajusta con la migración pero es lógica de mapeo, no libre |
| `frontend/src/main.js` | Crea app, monta Pinia y router | Arranque; presentación mínima pero punto de montaje del armazón |

### 4.1 Vistas: lógica con presentación encima (no reescribir a ciegas)

Todas las vistas usan `filter`/`reduce`/`sort` sobre datos del feed. La regla: la parte de `<script setup>` (datos, filtros, computed) queda; solo puede reescribirse la plantilla. Las más densas en lógica:

| Vista | Parte de datos (intocable) | Parte de plantilla (ámbito) |
|---|---|---|
| `PanelView.vue` | Agregados: `averageUtilization` (reduce), `overloadedPeople` (map+sort), `pendingByProblem`, `activeProjects`, `columnasFilaDesglose`, `pendingIncidents` filter | KpiCards, tablas, bloques |
| `MyWorkView.vue` | `visibleTasks` por pestaña (pendiente/hecho/semana), `weekTasks`, `overloaded`, `nextHoliday`, `currentWeek` | Tarjetas de semana |
| `TaskListView.vue` | Filtrado y orden de tareas, `useTaskReload` | Tabla/filas |
| `KanbanView.vue` | Columnas y pilas vía `utils/kanban.js`, arrastre vía `useArrastre` | Tarjetas de columna |
| `GanttView.vue` | Feed del motor: `ganttLayout`/`ganttScale`, `useGanttDrag`, `?critical=1`, modo ampliado, menú contextual | Panel de nombres, barras |
| `CalendarView.vue` | `useCalendarioDrag`/`useCalendarioEstado`, geometría y hit-test | Rejilla y filas |
| `ProjectSummaryView.vue` | Progress por estado (feed backend) | Secciones |
| `DepartmentsView.vue`, `MembersView.vue`, `PeopleView.vue`, `ProjectsView.vue`, `ActivityView.vue`, `ProjectSettingsView.vue` | Filtros/búsquedas sobre feeds y paginación | Listados |

Vistas sin lógica densa (solo presentación tras fetch): `LoginView.vue`, `SettingsView.vue` (contenedor de paneles). `CapacityMatrix.vue`, `CellBreakdown.vue`, `DayDetail.vue`, `LaborMonthGrid.vue`, `LoadBars.vue`, `TaskDetailDialog.vue` también llevan cálculo derivado (celdas de capacidad, desglose): tratar como lógica.

---

## Conflictos y decisiones pendientes

Lo que los cuatro informes dejan abierto:

1. **`AppIcon.vue` con 16 consumidores** (informe 02): sustituirlo por lucide/shadcn icons toca las 16 rutas importadoras, tres de ellos motores excluidos por definición (`gantt/GanttColumnsPanel.vue:12`, `gantt/GanttRangePanel.vue:17`, `gantt/GanttNamesColumn.vue:34`). Decisión pendiente: qué set de iconos y si los motores se tocan o se deja un shim.
2. **`ModalDialog.vue` sobre `useDialog` propio** (informes 02 y 04): el informe 02 lo manda a reescribir apoyándose en shadcn `ui/dialog` (hoy no importa `ui/`); el informe 04 marca `useDialog.js` como intocable (control de overlays que usan las vistas). Conviven: el composable queda, el componente pasa a apoyarse en `ui/dialog`. Hay que decidir si `useDialog` sigue siendo el mecanismo de apertura o shadcn trae el suyo.
3. **`gantt.css` con paleta que es contrato de datos del backend** (informes 01 y 04): el informe 01 lo lista entre los assets a retirar/reescribir; el informe 04 lo marca intocable en su parte `persona-0..N` porque el backend elige el índice de color por posición de persona. Solución implícita: reescribir la geometría/estilo propio pero preservar los hexs/contrato de la paleta. Hay que partir el fichero en "estilo retirable" y "datos intocables".
4. **`tokens.spec.js` guardián que lee `tokens.css`** (informe 01): si se retira `tokens.css`, ese test falla por construcción (`readFileSync` l. 113-115). Decisión pendiente: si el guardian se adapta a los tokens shadcn, se reescribe o se elimina.
5. **`fonts.css` sin CDN** (informes 01 y 04): el contrato del proyecto es empaquetar los `.woff2` localmente. Si la migración cambia las tipografías, hay que mantener el "sin CDN" o aceptar fuentes del sistema; los `--cp-fuente-*` que consume `tailwind.config.js` viven en `tokens.css`.
6. **`tailwind.config.js`: puente, no libre** (informes 01 y 04): retirar el sistema propio obliga a reescribir `colors`, `fontFamily`, `fontSize`, `borderRadius` y `boxShadow` enteras (solo sobreviven `content` y `plugins`), pero el informe 04 lo marca intocable "salvo ajuste con la migración". Los alias shadcn en inglés (l. 94-96) ya apuntan a `--cp-*`: si se retiran esos tokens, hay que repuntarlos a los nuevos.
7. **`verify:css` como red** (informe 01): el guard no detecta referencias rotas, solo clases que no llegan al bundle. La migración debe pasar `npm run verify:css` + `npm test` antes/después (ninguno se ejecutó: pasadas de solo lectura).
8. **Componentes en ambos veredictos según matiz** (informe 02): `SidebarMobileTrigger.vue` ("eliminar o reescribir"), `FilterField.vue` ("eliminar o reescribir"), `KpiCard.vue` ("eliminar o reescribir") no tienen veredicto único; hay que elegir caso por caso.
9. **`ContextMenu.vue`** (informe 02): conservado por su posicionamiento DOM propio, pero con la instrucción de revisar contra `ui/context-menu` de reka — posible solapamiento con el primitivo.
10. **`useConfigAccion.js` y PageHeader** (informes 02 y 04): el contrato de slots `#actions` lo consumen seis pestañas de configuración; PageHeader se conserva por su Teleport al shell. Cualquier cambio en el host de la acción primaria afecta a los 9 paneles de `settings/`.
