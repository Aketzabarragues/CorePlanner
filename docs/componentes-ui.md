# Componentes de UI

Los componentes de `frontend/src/components/ui/` son codigo del proyecto: el
catalogo del CLI de shadcn-vue, instalado completo (58 carpetas) y adaptado al
armazon. Cada carpeta re-exporta sus primitivos `.vue` desde su `index.js`
(`import { X } from '@/components/ui/x'`). El color, el radio y la tipografia
salen de los tokens `--cp-*` de `frontend/src/assets/tokens.css`, mapeados en
`frontend/tailwind.config.js`; el contrato de la adaptacion esta en
`.operator/specs/shadcn-vue.md`. La mayoria de los primitivos son envoltorios
finos de `reka-ui` (con `@vueuse/core` para el estado); cinco componentes
traen una dependencia de npm nueva, que se lista abajo.

## Como elegir uno

Si buscas un control de entrada (texto, casilla, interruptor, selector), mira
los grupos de controles; si buscas un panel flotante o un dialogo, mira los
grupos de superposicion (`dialog`, `sheet`, `drawer`, `popover`, `tooltip`,
`dropdown-menu`, `context-menu`, `menubar`, `hover-card`, `command`,
`combobox`); si buscas mostrar datos, mira `table`, `card`, `empty`, `item`,
`badge`, `progress`; si buscas navegar (`tabs`, `breadcrumb`, `pagination`,
`navigation-menu`, `stepper`, `carousel`) o estructurar el layout (`sidebar`,
`resizable`, `accordion`, `collapsible`, `scroll-area`), van en su grupo.

## Catalogo

Las notas marcan: la dependencia nueva (si la trae), los iconos
(`lucide-vue-next`, o "sin iconos") y las particularidades del proyecto
(`card` acepta `as` porque el proyecto usa `<section>` y `<h2>`; `sheet`
acepta `modal` y expone su contexto en `SheetContext.js` para el panel no
modal).

| Componente | Que es | Notas |
|---|---|---|
| `accordion` | Acordeon de secciones apiladas (`Accordion`, `Item`, `Trigger`, `Content`). | Re-exports de `reka-ui`; iconos lucide. |
| `alert` | Banda de alerta con titulo y descripcion. | Sin iconos. |
| `alert-dialog` | Dialogo de alerta (accion destructiva) con `Action` y `Cancel`. | Re-exports de `reka-ui`; sin iconos propios. |
| `aspect-ratio` | Contenedor que mantiene una relacion de aspecto para el contenido. | Un solo `.vue`, re-exports de `reka-ui`. |
| `avatar` | Avatar con imagen, fallback y estado de carga. | Re-exports de `reka-ui`. |
| `badge` | Insignia de texto. | Un solo `.vue`, sin iconos. |
| `breadcrumb` | Miga de pan con separadores, pagina actual y elipsis. | Re-exports de `reka-ui`; iconos lucide. |
| `button` | Boton, con variantes por `cva`. | Un solo `.vue`. |
| `button-group` | Grupo de botones contiguos con separadores y texto interior. | Sin iconos. |
| `calendar` | Rejilla de un mes (dia por dia, cabecera, prev/next). | Re-exports de `reka-ui`; iconos lucide; los botones usan `ui/button`. |
| `card` | Tarjeta de seccion (header, titulo, contenido, pie). | Acepta `as` en `Card.vue` y `CardTitle.vue` (el proyecto usa `<section>` y `<h2>`); sin iconos. |
| `carousel` | Carrusel de slides con botones prev/next. | Depende de `embla-carousel-vue`; iconos lucide; los botones usan `ui/button`. |
| `chart` | Piezas de grafico: crosshair, leyenda, tooltips y `defaultColors`. | Depende de `@unovis/vue` y `@unovis/ts` (los colores leen `--vis-primary-color`/`--vis-secondary-color`); la leyenda usa `ui/button` y el tooltip `ui/card`. |
| `checkbox` | Casilla de seleccion. | Re-exports de `reka-ui`; icono lucide. |
| `collapsible` | Seccion colapsable con trigger. | Re-exports de `reka-ui`; sin iconos propios. |
| `combobox` | Combobox de seleccion con filtro (raiz de `reka-ui`). | Sin iconos propios. |
| `command` | Paleta de comandos: lista filtrable de entradas, con `CommandDialog` (la paleta dentro de un dialogo). | Re-exports de `reka-ui`; iconos lucide; `CommandDialog` usa `ui/dialog`. |
| `context-menu` | Menu contextual (clic derecho) con items, submenus y shortcuts. | Re-exports de `reka-ui`; iconos lucide. |
| `dialog` | Dialogo modal con titulo, descripcion, pie y variante scroll. | Re-exports de `reka-ui`; icono lucide (cerrar). |
| `drawer` | Panel deslizable desde el borde de la pantalla. | Depende de `vaul-vue`. |
| `dropdown-menu` | Menu desplegable con items, checkbox, radio, submenus y shortcuts. | Re-exports de `reka-ui`; iconos lucide. |
| `empty` | Estado vacio: media, titulo, descripcion y contenido de accion. | Sin iconos. |
| `field` | Campo de formulario: etiqueta, leyenda, descripcion, error y separadores. | Sin iconos; usa `ui/label` y `ui/separator`. |
| `form` | Formulario por campos validados (re-exports de `vee-validate`). | Depende de `vee-validate`, `@vee-validate/zod` y `zod`; `FormLabel` usa `ui/label`. |
| `hover-card` | Tarjeta al pasar el puntero, sin clic. | Re-exports de `reka-ui`. |
| `input` | Campo de texto simple. | Un solo `.vue`, sin iconos. |
| `input-group` | Campo de texto con addons, botones y texto adheridos. | Sin iconos; usa `ui/button`, `ui/input` y `ui/textarea`. |
| `item` | Fila de lista estructurada: media, titulo, descripcion, acciones, footer y separador. | Sin iconos. |
| `kbd` | Tecla (`<kbd>`) y grupo de tecas. | Sin iconos. |
| `label` | Etiqueta de campo. | Re-exports de `reka-ui`. |
| `menubar` | Barra de menus (tipo menu de aplicacion) con submenus, radio y checkbox. | Re-exports de `reka-ui`; iconos lucide. |
| `navigation-menu` | Menu de navegacion horizontal con trigger, lista y viewport. | Re-exports de `reka-ui`; icono lucide (chevron de trigger). |
| `number-field` | Campo numerico con botones de incremento y decremento. | Re-exports de `reka-ui`; iconos lucide (`Plus`, `Minus`). |
| `pagination` | Paginacion con first/last, prev/next, items y elipsis. | Iconos lucide; los botones usan `ui/button`. |
| `pin-input` | Entrada PIN de casillas separadas. | Re-exports de `reka-ui`; icono lucide (separador). |
| `popover` | Popover anclado al puntero. | Re-exports de `reka-ui`. |
| `progress` | Barra de progreso. | Re-exports de `reka-ui`. |
| `radio-group` | Grupo de opciones de radio. | Re-exports de `reka-ui`. |
| `range-calendar` | Rejilla de fechas con rango de seleccion (de/hasta). | Re-exports de `reka-ui`; iconos lucide; los botones usan `ui/button`. |
| `resizable` | Paneles redimensionables (grupo + asa). | Re-exports de `reka-ui`. |
| `scroll-area` | Zona de scroll con barra propia. | Re-exports de `reka-ui`. |
| `select` | Selector desplegable con grupos, etiquetas y flechas de scroll. | Re-exports de `reka-ui`; iconos lucide (chevrons). |
| `separator` | Linea separadora horizontal o vertical. | Re-exports de `reka-ui`. |
| `sheet` | Panel lateral modal o no modal con header, pie y trigger. | Acepta `modal` y expone su contexto en `SheetContext.js` (el panel no modal deja el fondo usable: sin velo y sin clic fuera que cierre); re-exports de `reka-ui`. |
| `sidebar` | Barra lateral de aplicacion: grupo, menus, submenu, input, rail, trigger y proveedor de contexto. | Re-exports de `reka-ui` + `SidebarProvider` con cookie de estado; iconos lucide; compone `ui/button`, `ui/sheet`, `ui/separator`, `ui/skeleton`, `ui/tooltip` e `ui/input`. |
| `skeleton` | Bloque de carga (placeholder). | Un solo `.vue`. |
| `slider` | Deslizador de un solo valor. | Re-exports de `reka-ui`. |
| `sonner` | Toasts globales (re-exporta `Toaster` de `vue-sonner`). | Depende de `vue-sonner`. |
| `spinner` | Indicador de carga girando. | Sin iconos. |
| `stepper` | Indicador de pasos: items con titulo, descripcion, trigger y separador. | Re-exports de `reka-ui`. |
| `switch` | Interruptor de dos estados. | Re-exports de `reka-ui`. |
| `table` | Tabla: cabecera, cuerpo, pie, celdas y estado vacio. | Sin iconos. |
| `tabs` | Pestanas con lista de triggers. | Re-exports de `reka-ui`. |
| `tags-input` | Entrada de etiquetas multi-valor con borrado por etiqueta. | Re-exports de `reka-ui`; icono lucide (borrar). |
| `textarea` | Campo de texto multi-linea. | Un solo `.vue`. |
| `toggle` | Boton de estado (pressed/unpressed). | Re-exports de `reka-ui`. |
| `toggle-group` | Grupo de toggles contiguos. | Sin iconos; usa `ui/toggle`. |
| `tooltip` | Globo de ayuda al pasar el puntero, con `TooltipProvider`. | Re-exports de `reka-ui`. |

## Dependencias

Las cinco dependencias nuevas que anaden los componentes del catalogo, con la
version instalada en `frontend/package.json`:

| Dependencia | Version | La trae |
|---|---|---|
| `embla-carousel-vue` | `^8.6.0` | `carousel` |
| `@unovis/vue` | `^1.8.1` | `chart` |
| `@unovis/ts` | `^1.8.1` | `chart` |
| `vaul-vue` | `^0.4.1` | `drawer` |
| `vee-validate` | `^4.15.1` | `form` |
| `@vee-validate/zod` | `^4.15.1` | `form` |
| `zod` | `^3.25.76` | `form` |
| `vue-sonner` | `^2.0.9` | `sonner` |

El resto del catalogo solo usa `reka-ui` y `@vueuse/core`, que ya estaban.
`lucide-vue-next` (`^1.0.0`) tampoco es nueva: los iconos (chevrons, cruces,
mas/menos) salen de ella donde el componente los necesita.

## Componentes propios migrados

Los que ya son envoltorios finos de un primitivo del catalogo, en
`frontend/src/components/`:

| Componente | Primitivo que usa por dentro |
|---|---|
| `BaseCard` (common) | `ui/card`: `Card`, `CardContent`, `CardHeader`, `CardTitle`. |
| `PersonAvatar` (common) | `ui/avatar`: `Avatar`, `AvatarFallback`. |
| `KpiCard` (common) | `ui/card` (`Card`) + `ui/progress` (`Progress`). |
| `HelpTip` (common) | `ui/tooltip`: `Tooltip`, `TooltipProvider`, `TooltipTrigger`, `TooltipContent`. |
| `SidePanel` (common) | `ui/sheet` (el panel no modal de la capacidad, sobre `modal=false`). |
| `FilterField` (common) | `ui/select` (selector desplegable con etiqueta). |
| `CalendarTooltip` (calendar) | `ui/card`: `Card`, `CardHeader`, `CardContent` (globo del calendario). |
| `GanttTooltip` (gantt) | `ui/card`: `Card`, `CardHeader`, `CardContent` (globo del Gantt). |
