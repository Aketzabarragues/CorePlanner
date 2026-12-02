# SESSION.md

Estado de la sesion: **integracion de shadcn-vue como base de los componentes de UI**.

## 1) Objetivo actual

Que shadcn-vue sea la base de los componentes de UI del frontend, en lugar de
mantener a mano controles paralelos. El sistema de tokens (`--cp-*` en
`frontend/src/assets/tokens.css`) manda: shadcn-vue se mapea a el, nunca al
reves. Alcance de esta tanda: la instalacion y la migracion de los componentes
propios que hacian el mismo trabajo que un primitivo.

Fuera de alcance, por decision expresa: unificar `AppIcon.vue` con
`lucide-vue-next` (documentada la convivencia, no migrado).

## 2) Cambios realizados

### Instalacion y configuracion

- Dependencias nuevas: `reka-ui`, `class-variance-authority`, `clsx`,
  `tailwind-merge`, `lucide-vue-next` (runtime) y `tailwindcss-animate` (dev).
- `frontend/components.json` (config del CLI de shadcn-vue, `new-york`, sin
  TypeScript) y `frontend/jsconfig.json` (alias `@` -> `src`).
- `frontend/src/lib/utils.js` con `cn()`: `clsx` + `twMerge` extendido con los
  grupos propios del proyecto. Sin la extension, `text-cp-sm` se clasifica como
  color y `cn('text-cp-sm', 'text-texto')` pierde una de las dos clases.
- `frontend/tailwind.config.js`: claves de color que espera shadcn-vue
  (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`,
  `muted`, `accent`, `destructive`, `border`, `input`, `ring`) apuntando a los
  tokens `--cp-*`; radios `lg`/`md`/`sm` a `--cp-radio-control` y sus restas;
  plugin `tailwindcss-animate`. Ningun color `cp-*` tocado.

### Primitivos

- 57 ficheros en `frontend/src/components/ui/`: button, badge, card, select,
  popover, sheet, table, progress, tooltip, avatar. Generados con el CLI y
  adaptados: `card` acepta `as` (el proyecto usa `<section>` y `<h2>`), `sheet`
  acepta `modal` con su contexto (`SheetContext.js`), overlay con token
  (`bg-overlay/40`), sintaxis de Tailwind v3 en `SelectContent`.

### Componentes migrados (envoltorios finos, API publica sin cambios)

| Componente | Primitivo |
| --- | --- |
| `BaseCard.vue` | `ui/card` (`Card as="section"`, `CardTitle as="h2"`) |
| `PersonAvatar.vue` | `ui/avatar` (`Avatar` + `AvatarFallback`) |
| `KpiCard.vue` | `ui/card` + `ui/progress` (`role="progressbar"`) |
| `HelpTip.vue` | `ui/tooltip` (abre al foco y al pasar el raton) |
| `SidePanel.vue` | `ui/sheet` (modo no modal sin velo ni cierre por clic fuera) |
| `FilterField.vue` | `ui/select` (centinela para la opcion vacia) |
| `GanttTooltip.vue` / `CalendarTooltip.vue` | `ui/card` para la caja; el posicionamiento sigue siendo propio |

### Tests

- Nuevos: `cn.spec.js`, `ui.spec.js` (humo de los primitivos), `setup.js`
  (polyfills de jsdom), `helpers/select.js` (elegir opcion en un `ui/select`).
- Adaptados al DOM con portal: `pageHeader`, `sidePanel`, `filterField`,
  `KanbanView`, `CapacityMatrix`, `ActivityView`, `CalendarView`, `GanttView`,
  `PeopleView`, `ProjectsView`, `TaskListView`. Ninguna asercion se debilito:
  cambia el acceso al DOM, no lo que se afirma.
- `CapacityMatrix.vue`: el desglose ya no se monta sin celda (`v-if="breakdown"`),
  porque al cerrar el panel `breakdown` pasa a null antes de que el portal se
  desmonte y el render fallaba.

## 3) Decisiones tecnicas

- **El CLI de shadcn-vue es la via fiable**: respeta `components.json`, genera
  JS, y no toca `tokens.css` ni `tailwind.config.js` al anadir componentes. No
  acepta `framework` en `components.json` (es de shadcn para React) y exige
  `jsconfig.json`.
- **`HelpTip` usa `Tooltip`, no `Popover`**: `PopoverContent` impone
  `role="dialog"` despues de fusionar los atributos, y el patron del proyecto
  es "boton de ayuda con tooltip". `Tooltip` da `role="tooltip"` y
  `aria-describedby`, y abre al recibir el foco.
- **Los globos del Gantt y del calendario no usan el posicionamiento de reka**:
  son decorativos (`aria-hidden`, `pointer-events-none`) y siguen al puntero en
  coordenadas del viewport; el motor de colisiones de Floating UI no aplica.
  Adoptan la caja de `ui/card` y conservan el posicionamiento propio.
- **No se polifila `ResizeObserver`**: `GanttChart.spec.js` afirma que sigue
  ausente en jsdom y `GanttChart.vue` depende de esa ausencia. Solo se polifila
  la captura de puntero, que reka si necesita.
- `border` (ancho) y `border-borde` (color) estan en el mismo grupo de
  `tailwind-merge`: hay que declarar `border border-borde` para que el borde
  no se pierda.
- `lucide-vue-next` entra como dependencia de los primitivos (chevron del
  desplegable, cruz del panel) y convive con `AppIcon.vue`, sin tocarlo.

## 4) Pendientes / siguiente paso inmediato

- Revisar las capturas de `frontend/docs/capturas/` (generadas con
  `frontend/scripts/capturar.mjs`) y decidir si el aspecto de los desplegables y
  del panel lateral es el que se quiere.
- Commit local de la tanda (sin push), si el usuario lo pide.
- Unificar `AppIcon.vue` con `lucide-vue-next`, si se decide en otra tanda.
- Sin tocar: los 3 tests de `SettingsView.spec.js` que fallan por un fixture
  caducado por fecha (el festivo esta fijado en `2026-11-02` y la vista
  muestra el mes en curso). Preexistentes, no de esta tanda.
- Anotado: `borderRadius.sm/md/lg` de Tailwind ahora valen
  `--cp-radio-control` y sus restas. Afecta a los 5 usos de `rounded-sm` del
  proyecto (leyenda de `LaborMonthGrid` y los fantasmas de arrastre).
