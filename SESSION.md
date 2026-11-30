# Estado de la sesion

## 1) Objetivo actual

Tanda de tokens del frontend: llevarla al registro visual actual
(Linear/Vercel/Stripe): tipografia neutra con `tabular-nums` en las cifras, radio
pequeno y consistente, bordes finos, un solo acento y sin etiquetas en
VERSALITAS. Despues, por componentes: la vista de Capacidad, la de Tablero, la de
Calendario y el Panel, que se veian sobrecargadas.

Commits locales de checkpoint (sin push, sin merge):

- `c4e0c42` radio base: `borderRadius.DEFAULT` apunta a `--cp-radio-control`
  (8 px). Solo afecta a la clase `rounded` a secas.
- `d3a6155` acento unico: los tokens del item activo del lateral
  (`lateral-activo-fondo/-borde/-icono`, `lateral-avatar`) pasan a la familia
  del azul de marca (hue ~207). De paso, `text-white` -> `text-sobre-primario`
  en el boton Guardar del Calendario.
- `384b7cc` barrido de versalitas: fuera las 39 ocurrencias de `uppercase` de
  las plantillas (30 ficheros) y su tracking. La jerarquia la sostienen el peso
  y el color; `tabular-nums` en las cifras que faltaban. Los 4 tests que
  afirmaban las clases de versalita comprueban ahora lo contrario y el peso.
- `39b98f6` celdas de capacidad mas claras: cada estado baja un paso en su
  rampa; texto, barra y borde intactos.
- `fc2be5e` entrada del CHANGELOG.
- `cb3d7d9` matriz de capacidad como rejilla: la celda sin caja ni borde de
  estado, sin linea "libre X h" (baja al detalle de celda), leyenda en
  insignias, avisos en su propia fila, cabecera de semana a una linea y el
  total de equipo quantizado (ya no sale 157.76999999999998).
- `761af08` tarjeta del tablero a tres filas y a los controles del sistema.
- `5466609` calendario: cabecera de dias a una linea, festivo como texto de color en
  su propia linea, "Hoy" marcando la celda, clave ISO al `title`, proyecto en
  la barra solo si ocupa 3+ dias, columna de nombres a 200 px.
- `?` panel: una sola voz de caja (los 3 bloques manuales pasan a `BaseCard`),
  "Proyectos por estado" y "Tareas por estado" fusionados, cinco filas de
  contenido en vez de cinco, y la media del periodo a la nota del primer KPI.

## 2) Cambios realizados

- `frontend/tailwind.config.js`: `borderRadius.DEFAULT` -> `var(--cp-radio-control)`.
- `frontend/src/assets/tokens.css`: 4 tokens del lateral al azul de marca; 5
  tokens `-fondo` de la escala de carga un paso mas claros.
- `frontend/src/components/` (22) y `frontend/src/views/` (8): sin `uppercase`
  ni `tracking`; `font-medium`/`font-semibold` donde la versalita sostenia la
  jerarquia; `tabular-nums` en KPI, horas, porcentajes, contadores y semanas.
- `frontend/src/tests/` (4): `SettingsView`, `ProjectSettingsView`,
  `ActivityView` y `DepartmentsView`.
- `docs/especificaciones.md` (seccion 19 y la cabecera compartida de la 36) y
  `CHANGELOG.md`.

Validacion: `npm test` 59 ficheros / 1167 tests en verde, `npm run verify:css`
OK, `npm run build` OK. Sin backend tocado.

## 3) Decisiones tecnicas

- **No hay CDN de fuentes**: Inter ya estaba en el repo (`Inter Variable` en
  `src/assets/fonts/`, expuesta por `--cp-fuente-sans`). Anadir Google Fonts
  duplicaba la descarga y contradecia la decision vigente.
- **El acento no se cambia, se unifica**: la marca es `#0064B4`; el lateral
  activo llevaba literales de la paleta de Tailwind (hue 217-221). Ahora todo el
  lateral habla la familia de la marca.
- **No se toca la clase de las plantillas**: los nombres `bg-carga-*-fondo` no
  cambian; el suavizado son los valores del token. Por eso `load.spec.js` no
  cambia.
- **La version alta de la escalera es el peso**: en las cabeceras de tabla el
  peso lo declara cada `th`; no se anade `font-medium` al `thead` cuando sus
  celdas ya traen peso.
- **Un agente local a la vez**: `explorer`, `fixer` y `deep-context` comparten la
  unica GPU local.
- **La capacidad se lee en el detalle de celda, no en la celda**: quitar la linea
  "libre X h" de la matriz no es cosmetico, cambia lo que dice la pantalla; el
  contrato esta en `docs/especificaciones.md` (seccion 54) y en el cerebro
  privado.
- **La celda de capacidad no es una ficha**: el estado lo dice el relleno y la
  barra, y el filete lo pone la tabla (`border-separate border-spacing-0`).
  El borde de estado sigue existiendo como token, pero solo lo usan la muestra
  de la leyenda y la previsualizacion de arrastre.
- **El tablero se toca solo en `KanbanView.vue`**: `utils/kanban.js` y
  `utils/statusColor.js` los usan unas 10 vistas (My Work, resumen, detalle de
  tarea, Gantt, calendario...), asi que las pastillas de estado se pintan con
  estilos en linea y no se tocan.
- **El orden de los `<select>` de la tarjeta es contrato**: responsable y luego
  estado; lo indexan varios tests.
- **`CALENDAR_METRICS` no lo importa nadie**: la geometria real se mide del DOM
  (`CalendarGrid.vue:239-240` mide el primer `th` y divide el ancho entre 7).
  El fichero es documentacion, no codigo. Queda decidir si se borra o si se
  conecta de verdad para que las medidas sean la fuente.
- **`BaseCard` tiene ya una prop `compacta`** (`p-4` en vez de `p-5`): la usa solo
  la tabla del desglose del panel. El comportamiento por defecto no cambia, asi
  que las demas vistas que la usan (Personas, Proyectos, Miembros, Competencias,
  Politica) no se ven afectadas.

## 4) Pendientes / siguiente paso inmediato

- Revision visual del usuario. El lateral, el radio base, la matriz de
  capacidad, el tablero y el calendario no se han visto renderizados.
- **Sin push de la tanda de tokens**: los commits de `c4e0c42` a `fc2be5e` estan
  en local; `origin/Main` esta en `3e21619`.
- La cabecera de semana en una linea ensancha la columna (~128 px): a 1440 px la
  tabla ya no cabe entera y hace scroll horizontal. A 1920 px si cabe. Si molesta,
  el ajuste minimo es `px-1` en la cabecera o el rango a `text-[9px]`.
- Sin tocar, anotado para cuando se quiera:
  - `--cp-lateral-hover-opacidad`, `--cp-lateral-activo-fondo-opacidad` y
    `--cp-lateral-activo-borde-opacidad` no los consume nadie (las clases
    llevan el opaco a pelo): tokens muertos.
  - `carga-media-fondo` y `carga-capacidad-desconocida-fondo` comparten relleno
    (slate-100); se separan por el borde, la barra y el texto. Si el relleno
    tiene que seguir portando senal, la salida es de borde
    (`--cp-carga-capacidad-desconocida-borde` a slate-400), no de fondo.
  - Quedan clases `white` de Tailwind en `DayDetail.vue` (`bg-white/20`,
    `bg-white/10`, `border-white/40`): velos alfa, no colores de estado.
  - Hay tres "fecha corta" distintas en el frontend (`ganttColumns.js`,
    `MyWorkView.vue`, `PanelView.vue`): el tablero reutiliza
    `shortMonthName` de `utils/month.js` en vez de anadir una cuarta.
  - `CALENDAR_METRICS` no lo importa nadie (ver arriba).
- Siguiente por el mismo camino: la vista de proyecto (`ProjectSummaryView`) y
  la de Personas, si siguen pidiendo.
- Opcionales sin pedir: tema oscuro (infra `[data-tema]` lista), `.ics` del Gantt.
