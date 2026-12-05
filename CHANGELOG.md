# Changelog

Formato [Keep a Changelog](https://keepachangelog.com/es/1.1.0/).
Versionado segun [SemVer](https://semver.org/lang/es/).

## [Unreleased]

### Added

- **marca**: nombre, logo de la aplicacion y logo y mensaje de la pantalla de acceso
  configurables por el gerente desde Configuracion > Marca, sin recompilar. El backend
  gana `OrganizationBranding` (fila unica, id=1; un campo a `NULL` significa "usa el
  valor por defecto"), el servicio puro `backend/services/branding.py` y el router
  `backend/api/branding.py`. `GET /api/branding` es **la unica ruta sin token que expone
  datos de la organizacion**:
  la pantalla de acceso la necesita antes de autenticar, asi que devuelve exactamente
  cuatro campos y nada mas. El tipo del logo se decide por los **primeros bytes** del
  fichero, nunca por la extension ni por el `Content-Type` del cliente (los dos los
  puede falsificar quien sube): sin Pillow y sin dependencias nuevas, las dimensiones se
  leen de la cabecera. Limites de 512 KB y 1024 x 1024 px. Los ficheros van en
  `backend/uploads/branding/`, con escritura atomica y nombre fijo por ranura, y se
  sirven desde `/uploads` con `Content-Security-Policy: sandbox` y `nosniff`, para que
  un SVG same-origin no pueda ejecutar scripts. En el frontend: `stores/branding.js`
  (carga sin token, sin bloquear el primer pintado y con los valores por defecto si
  falla), `brandingApi`, la pestana "Marca" de Configuracion con su panel, y la regla
  unica de pintado en el lateral y en el acceso (logo propio, si no badge con la
  inicial del nombre, si no la marca por defecto).
- **frontend**: `frontend/public/favicon.svg`, la marca por defecto: un glifo abstracto
  de carga por semana, sin letras. El distintivo "CP" se retira del producto por
  ambiguedad.
- **frontend**: el catalogo completo de shadcn-vue en `frontend/src/components/ui/`: los 48
  primitivos que faltaban, junto a los 10 que ya habia (58 carpetas, 379 ficheros), para
  poder maquetar demos sin instalar primitivos bajo demanda. Traen ocho dependencias
  nuevas: `embla-carousel-vue` (carousel), `@unovis/vue` y `@unovis/ts` (chart),
  `vaul-vue` (drawer), `vee-validate`, `@vee-validate/zod` y `zod` (form), y
  `vue-sonner` (sonner). El catalogo de referencia esta en `docs/componentes-ui.md`.
- **frontend**: shadcn-vue como base de los componentes de UI. Se instalan `reka-ui`,
  `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-vue-next` y el plugin
  `tailwindcss-animate`. Los primitivos viven en `frontend/src/components/ui/` (button,
  badge, card, select, popover, sheet, table, progress, tooltip, avatar), generados con
  el CLI de shadcn-vue y adaptados al armazon del proyecto. El helper de clases es
  `frontend/src/lib/utils.js`, con `cn()`: extiende `tailwind-merge` con los grupos
  propios (`font-size` `cp-*`, `rounded` y `shadow`), porque con `twMerge` a secas
  `text-cp-sm` se clasifica como color y `cn('text-cp-sm', 'text-texto')` perderia una de
  las dos clases.
- **frontend**: `frontend/components.json` (configuracion del CLI) y `frontend/jsconfig.json`
  (resolucion del alias `@` para el editor). El color y el radio NO se duplican: shadcn-vue
  se mapea a las variables `--cp-*` de `frontend/src/assets/tokens.css`.

### Changed

- **frontend**: segunda ola de componentes propios migrados a los primitivos de
  shadcn-vue, sin cambiar la API publica ni los sitios de uso. `SegmentedControl` se
  monta sobre `ui/toggle-group` (`ToggleGroup` + `ToggleGroupItem` en modo `single`): el
  `role="group"` del contenedor y el `aria-pressed` de cada boton los aporta reka, asi que
  ya no se mantienen a mano. Los controles de las cabeceras del Gantt y del calendario
  (`frontend/src/views/GanttView.vue` y `frontend/src/views/CalendarView.vue`, solo dentro
  del `PageHeader`) pasan a `ui/button` y `ui/toggle`, con el criterio de la naturaleza
  del control: lo que enciende y apaga un estado (la ruta critica y el modo ampliado) va
  a `Toggle`, y lo que es una accion (periodo, zoom, exportacion, plan completo,
  colapsar y expandir) va a `Button`. Se conservan todos los `data-testid`, `aria-label`,
  `title`, textos, iconos y estados deshabilitados.
- **frontend**: `AppIcon` dibuja los iconos con `lucide-vue-next` en vez de trazados SVG
  de Heroicons a mano. El mapa queda en los 30 nombres que el repo usa de verdad, cada
  uno con su icono de lucide; las tres claves sin uso (`chevronDown`, `chevronUp` y
  `globe`) se retiran. El trazo se fija a 1.5 (lucide usa 2 por defecto) y el tamano lo
  hereda del contenedor. La API publica no cambia: una sola prop `name`.
- **frontend**: los componentes propios que hacian el mismo trabajo que un primitivo se
  reescriben por dentro como envoltorios finos, sin cambiar su API publica ni los sitios
  de uso: `BaseCard` (`ui/card`), `PersonAvatar` (`ui/avatar`), `KpiCard` (`ui/card` +
  `ui/progress`, con la barra como `role="progressbar"`), `HelpTip` (`ui/tooltip`),
  `SidePanel` (`ui/sheet`, con el modo no modal que usa la matriz de capacidad) y
  `FilterField` (`ui/select`). Los globos de datos del Gantt y del calendario adoptan la
  caja de `ui/card`, pero conservan su propio posicionamiento por coordenadas del
  puntero: el motor de colisiones de reka no aplica a un globo decorativo que sigue al
  raton sobre el lienzo.
- **frontend**: `tailwind.config.js` gana las claves de color que shadcn-vue espera
  (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`,
  `accent`, `destructive`, `border`, `input`, `ring`), apuntando a los tokens `--cp-*`
  existentes, y los radios `lg`/`md`/`sm` pasan a valer `--cp-radio-control` y sus
  restas. Ningun color `cp-*` existente se toca.
- **frontend**: las claves `sidebar-*` del `tailwind.config.js` apuntan a los tokens
  `--cp-lateral-*` que ya tenia el lateral de la app (`sidebar` -> `--cp-lateral-fondo`,
  `sidebar-foreground` -> `--cp-lateral-texto`, `sidebar-accent` ->
  `--cp-lateral-activo-fondo`, `sidebar-border` -> `--cp-lateral-borde`), sin variables
  nuevas.
- **frontend**: `verify:css` escapa `^` y `=` dos veces dentro de un selector de atributo,
  como hace el generador de CSS. Antes daba por ausentes cuatro clases
  `data-[motion^=...]`, que en realidad si llegaban al bundle.
- **frontend**: `lucide-vue-next` entra como dependencia de los primitivos de `ui/` (el
  chevron del desplegable, la cruz del panel) y convive con `AppIcon.vue`, que no se
  toca: unificar los dos sistemas de iconos es decision para otra tanda.


- **frontend**: rediseno de todas las vistas segun el boceto `docs/diseno_nuevo.html`.
  Un unico `PersonAvatar` sustituye a ocho avatares escritos a mano; Gantt (barras
  pastel, filas 40/36 px, barra de herramientas), Capacidad, Calendario, Personas,
  Actividad, Departamentos (rejilla), Proyectos (tabla por departamento), Mi trabajo y
  Configuracion (accion primaria en la cabecera con `useConfigAccion`) toman su aspecto.
  El directorio de Personas pierde la columna Habilidades, que vive en Competencias.
- **frontend**: el registro visual pasa al actual (Linear/Vercel/Stripe). Las etiquetas,  las cabeceras de tabla y las insignias dejan de ir en versalitas con `tracking`: van en
  caja normal y la jerarquia la sostienen el peso (`font-semibold`, `font-bold`) y el
  color. Las cifras (KPI, horas, porcentajes, contadores y semanas) llevan `tabular-nums`.
  La barra lateral usa el azul de la marca (`#0064B4`) en el item activo, donde antes
  llevaba un azul de la paleta por defecto de Tailwind: un solo acento en toda la app.
  El radio base pasa a 8 px (`rounded` toma `--cp-radio-control`) y los fondos de las
  celdas de capacidad bajan un paso de saturacion: el relleno es el soporte y la senal
  la llevan la barra, el borde y el triangulo de la sobrecarga.
- **frontend**: la matriz de capacidad deja de ser una maraña de cajas. La celda es una
  casilla de una rejilla: sin caja ni borde de estado (el filete lo pone la tabla), con
  el valor y la capacidad en dos lineas y la barra fina al pie. La linea "libre X h"
  baja al detalle de celda. La leyenda pasa a ser una fila de insignias con el rango
  delante (sin repetir "0 h Sin carga" ni "sin capacidad Capacidad desconocida"), los
  tres avisos del equipo quedan en su propia fila y la cabecera de semana se compacta
  en una linea. El total de equipo deja de mostrar `157.76999999999998`: se cuantiza a
  centimas de hora.
- **frontend**: la tarjeta del tablero pasa a tres filas (titulo, meta y estado) y a los
  controles del sistema. El responsable y el estado son campos compactos de 28 px, las
  horas son una cifra discreta en vez de un rectangulo azul, y las fechas van en formato
  corto ("2 – 4 nov", con el ISO en el `title`). Las columnas tienen ancho maximo y
  quedan alineadas a la izquierda, para que las tarjetas no se estiren al ancho de la
  pantalla.
- **frontend**: la cabecera del calendario pasa a una linea. La celda de dia lleva el
  numero y el nombre ("2 Lun"); el festivo baja a una segunda linea de la celda como texto
  de color, sin caja, con el alcance en el `title` (en la linea del numero no cabia: la
  columna de dia mide unos 67 px). "Hoy" deja de ser una pastilla azul: se marca la celda
  y el numero va en el color de marca. La clave ISO de la semana sale del DOM visible y
  queda en el `title` de la celda del rango. La barra pinta el nombre del proyecto solo
  si ocupa tres o mas dias, y su nombre accesible lo nombra siempre. La columna de
  nombres pasa a 200 px, como ya decia la metrica del motor.
- **frontend**: el panel deja de mezclar dos estilos de caja. Los bloques "Personas con
  sobrecarga", "Proyectos por estado" y "Tareas por estado" eran secciones con la caja y
  la cabecera hechas a mano; ahora son tarjetas del sistema, y los dos repartos por estado
  se fusionan en una sola ("Reparto por estado") con dos columnas. El panel pasa de cinco
  filas de contenido a cuatro: el desglose por equipo baja a dos tercios con las
  aprobaciones al lado. El primer indicador pierde la insignia "Media 69 %", que competia
  con la cifra grande: el dato baja a la nota ("Media del periodo: 69 %").

### Fixed

- **frontend**: el proximo festivo de Mi trabajo salia como `2027-01-04 · -8 h h`; ahora
  `04 ene · -8 h`. La bitacora mostraba la clave cruda del estado (`en_revision`) en
  vez de su etiqueta.

### Added

- **frontend**: la bitacora tiene filtros de persona, de proyecto y de tipo de evento, y
  se aplican en el servidor (`GET /api/activity` acepta `actor_id` y `action`): antes era
  un scroll infinito. Los tres viajan en la URL. Personas lleva el buscador en la
  cabecera.
- **frontend**: las cabeceras de vista llevan un boton de ayuda con el texto que explica
  la pantalla (calendario, capacidad, Gantt, proyectos, personas, actividad y
  configuracion). El tooltip se abre al pasar por encima, al enfocar y al hacer clic, y
  se cierra con `Escape`.
- **frontend**: sistema de tokens de diseño. `frontend/src/assets/tokens.css` pasa a
  ser el único fichero de valores (105 tokens en variables `--cp-*`) y
  `tailwind.config.js` los mapea a clases semánticas (`bg-tarjeta`, `text-texto-tenue`,
  `border-borde`, `bg-primario-fuerte`…). Los tokens se nombran por función, no por
  tono ni por marca: la escala `siemens` desaparece del código y con ella todas las
  clases de la paleta por defecto de Tailwind en las plantillas. Un test
  (`frontend/src/tests/tokens.spec.js`) falla si alguien vuelve a escribir un color
  a mano en una plantilla.
- **frontend**: tipografías locales. Inter (cuerpo), JetBrains Mono (cifras, códigos y
  semanas) y Space Grotesk (títulos) se sirven desde el propio paquete, con los
  `.woff2` empaquetados por Vite: sin CDN ni peticiones a la red en runtime.
- **frontend**: tres componentes comunes nuevos: `KpiCard` (tarjeta de indicador,
  pulsable, con insignia y barra), `BaseCard` (tarjeta de sección con cabecera) y
  `HelpTip` (botón de ayuda con tooltip que se lee también con teclado).

- **frontend**: el calendario tiene modo ampliado: la rejilla ocupa la ventana entera, por encima
  del armazon, y `Escape` sale. Es el mismo boton que el del diagrama de Gantt.
- **frontend**: el calendario deja de ser una rejilla de solo lectura y gana el
  mismo juego de interacciones que el diagrama de Gantt: mover una tarea a
  otro dia arrastrarla, redimensionarla por sus dos extremos, moverla y
  redimensionarla con el teclado, un menu contextual con las acciones de la
  tarea, el globo de la tarea al pasar el puntero y el alta de tarea en un dia
  concreto con doble clic en un hueco. La rejilla pasa a ser un motor propio
  (`frontend/src/components/calendar/`), como el del Gantt: el reparto de
  tareas en filas por persona y en carriles vive en un modulo puro
  (`frontend/src/utils/calendarLayout.js`), el destino de un arrastre se decide
  con una geometria medida sobre la tabla
  (`frontend/src/utils/calendarGeometry.js`) en vez de consultar el DOM por
  selector, y la barra lleva las asas, el foco unico y la etiqueta accesible
  que ya tenia el Gantt. `WeekLanes.vue` y `WeekGrid.vue` se sustituyen: no
  quedan alias ni envoltorios.

### Changed

- **frontend**: la matriz de capacidad ocupa el alto disponible y su scroll vertical vive
  dentro de la tabla, como en el calendario y en el diagrama de Gantt: antes estaba
  limitada a `70vh` y la pagina crecia por debajo. El aviso de dias no laborables se
  recoloca dentro de la tabla para que no quede fuera de la pantalla.
- **frontend**: el resumen de la matriz de capacidad toma el formato del boceto: los tres
  chips (celdas sobrecargadas, huecos libres y uso medio del equipo) llevan un punto de
  color delante y la leyenda de la escala se va a la derecha, con el rango delante de la
  etiqueta ("85-100 % Óptimo"). Los rangos salen de los umbrales de `utils/load.js`, no
  escritos a mano. Se retira el aviso amarillo que explicaba el triangulo de sobrecarga:
  el triangulo y el porcentaje siguen en la celda.

- **frontend**: el armazon y la barra de vista adoptan las medidas del boceto. El lateral
  baja de 256 a 240 px, la fila de marca mide 56 px con el nombre del producto a 14 px y
  la version a 11 px en mono, y los controles de la barra se ven de 26 a 32 px (antes
  40). La zona tactil no baja de 40 px: se amplia con un pseudo-elemento transparente de
  10 px por lado sobre un contenedor `relative`; en `<select>` e `<input>` el pseudo no
  se pinta (son elementos reemplazados), asi que va en el `<span>` que los envuelve y
  el clic en la franja sigue activando el control.
- **frontend**: las acciones de la cabecera quedan al extremo derecho. El `PageHeader`
  pasa a dos grupos (el titulo con sus filtros a la izquierda, las acciones a la
  derecha) con `justify-between`, como el boceto: en una linea las acciones se pegan al
  borde y, cuando no caben y bajan a su propia linea, quedan a la izquierda. El grupo
  de acciones del shell (estado del proyecto y "Nueva Tarea") solo existe en el espacio
  de proyecto, para que la cabecera global no se lleve un hueco vacio.
- **frontend**: la cabecera del Gantt se reparte como la del boceto: la escala temporal
  baja del grupo de filtros al de acciones y abre la segunda linea, y el rango que se
  esta viendo pasa de `sr-only` a una insignia mono visible entre los botones de
  anterior y "Hoy".
- **frontend**: el buscador de proyectos baja a 32 px, con `w-60` y el texto del boceto
  ("Buscar por codigo, cliente o proyecto..."), y la etiqueta del dia de la bitacora
  lleva el relativo delante de la fecha ("Ayer · 25 nov 2026").

- **frontend**: la cabecera de vista vive en la barra superior de la aplicacion. El shell
  la pinta y cada vista publica en ella su titulo, su insignia, su ayuda, sus filtros y
  sus acciones; las vistas ya no pintan una cabecera dentro del contenido. Las migas de
  pan salen de la barra (el contexto del proyecto sigue en el menu lateral) y el menu
  lateral baja la letra a la del diseno sin bajar el area tactil.
- **frontend**: el diagrama de Gantt ajusta la columna de tareas al ancho que necesitan sus
  filas y deja de poner barra de scroll horizontal cuando el conjunto cabe; la linea de
  "Hoy" pasa a discontinua (se leia como una columna mas) y cada boton de la cabecera
  tiene su propio icono.
- **frontend**: la vista de proyectos pasa de tabla a una card por proyecto, agrupada por
  area, y el avatar de cada persona se pinta con el color de su departamento.
- **frontend**: las competencias se leen en texto ("3 · Experto") en el directorio, en la
  matriz de competencias y en el perfil.
- **frontend**: las celdas de la matriz de capacidad miden todas lo mismo, y una tarea
  asignada con 0 horas se ve (un anillo hueco) en vez de parecer que esa persona no tiene
  nada asignado.
- **frontend**: las cabeceras de vista caben en una linea: los filtros van junto al titulo
  (con la etiqueta en linea, no encima) y las acciones a la derecha. El subtitulo
  desaparece (su texto va en el boton de ayuda), los filtros se ensanchan para que no se
  recorten y el tooltip de ayuda se ancla al otro lado para que no tape los filtros.
  Configuracion lleva la tira de pestanas en la cabecera y la lista de tareas sus
  filtros.
- **frontend**: toda la interfaz se pinta con tokens: barra lateral, cabeceras de
  vista, tablas, tarjetas, tablero, calendario, diagrama de Gantt, diálogos y avisos.
  Sin cambios de comportamiento: rutas, estado en la URL, permisos, `data-testid` y
  textos visibles siguen igual.
- **frontend**: la escala de carga de la celda de capacidad pasa a 28 tokens propios,
  uno por estado, con los contrastes medidos (texto ≥ 4,5:1 y borde ≥ 3:1 contra su
  propio fondo). La regla no cambia: la sobrecarga lleva triángulo y porcentaje, y la
  capacidad desconocida no lleva barra ni porcentaje.
- **frontend**: el calendario laboral, el navegador de periodo y el segmentado de las
  vistas comparten un mismo aspecto de pastilla; la cabecera de vista admite filtros y
  el botón de ayuda.

- **frontend**: el estado de la vista del calendario (que vista se ve, el mes,
  la semana y el dia, y su ida y vuelta con la URL) pasa a un composable
  propio (`frontend/src/composables/useCalendarioEstado.js`) con sus tests, y
  el guardado de fechas se confirma con un aviso flotante, como en el Gantt.

- **frontend**: los estados de tarea dejan de ser una constante del frontend: la
  lista sale del backend y es por proyecto. El tablero, la lista de tareas, mi
  trabajo, el resumen de proyectos, el diagrama de Gantt, el panel, la bitacora
  y el detalle de la tarea leen los estados del proyecto que les toca. El color
  se calcula en el navegador y se pinta con estilos en linea (el hex es un
  dato del servidor, no una clase): el texto de la pila se oscurece hasta
  llegar a 4.5:1 de contraste contra su fondo. Con el color tal cual, tres de
  los cuatro estados por defecto se quedaban entre 2.79:1 y 4.33:1.
- **frontend**: el diagrama de Gantt deja de llevar los colores a mano: sus
  ~30 hexadecimales pasan a clases del sistema de diseño (`gantt.css` con
  `@apply` de Tailwind) y la tipografia del SVG sale tambien de las clases. La
  paleta de personas sigue siendo dato, no estilo. Las filas se resaltan a la
  vez en la columna de nombres y en el diagrama, y la fila de la barra
  enfocada se marca con su propio tinte.
- **frontend**: el selector segmentado (escala del Gantt, modo de la celda,
  vista del calendario) y los campos de filtro de las tres vistas pasan a dos
  componentes comunes (`SegmentedControl` y `FilterField`). Se conserva el
  marcado y los `data-testid` de antes, y los selectores que no exponian estado
  accesible (`aria-pressed`, `role="group"`) ahora lo hacen.
- **frontend**: la cabecera del eje del Gantt se afina. En la escala de dia, una banda
  agrupa todos los dias del mes ("nov 2026") y debajo van el numero del dia y la inicial
  del dia de la semana. La rejilla muestra los dias dentro de la semana (escala de
  semana) y las semanas dentro del mes (escala de mes), con un trazo mas claro que el
  del limite de celda. El alto de la cabecera pasa a 64 px en el eje y en la columna de
  nombres.
- **frontend**: el diagrama de Gantt deja de depender de la libreria
  `frappe-gantt`. Lo dibuja un motor propio (`frontend/src/components/gantt/`:
  grafico, eje, barra, cabecera de grupo y columna de nombres) sobre el mismo
  feed del backend, que no cambia. El rango visible pasa a vivir en la URL
  (`?from=` y `?to=`), el permiso de escritura se resuelve por barra (el del
  proyecto de cada tarea), los dias no laborables globales se sombrean en la
  rejilla, el teclado mueve y redimensiona, y soltar una barra fuera del
  diagrama cancela en vez de guardar.
- **frontend**: agrupar por persona, proyecto o departamento usa el
  identificador como clave, no el nombre: dos personas homonimas ya no se
  fusionan en un mismo grupo.
- **frontend**: el aviso de tareas sin fechas pasa a un banner con el plural
  correcto.
- **frontend**: el Gantt abre el alta de tarea con doble clic en el hueco de una
  fila y el detalle con clic en la barra. El alta usa el mismo `ModalDialog` y
  `TaskForm` del desglose de celda, con las fechas precargadas, y solo se
  ofrece cuando hay un proyecto en contexto y permiso de escritura en el.
- **frontend**: el cuerpo del diagrama reserva el alto de la cabecera (48 px),
  como la columna de nombres, y no se mueve al desplazar: el scroll lo hace el
  panel. Antes las barras no cuadraban con su fila.
- **frontend**: el Kanban pasa al contrato comun de interaccion. Contadores por
  columna con tareas y horas (los totales los calcula el backend), arrastre
  con posicion dentro de la columna, alta inline al pie de cada columna y
  edicion inline del titulo, las horas y el responsable. Mover y reordenar
  usan `PUT /projects/{id}/tasks/order`.
- **frontend**: el formulario de proyecto lleva un interruptor "Provisional" y la
  lista marca esos proyectos. El feed del Gantt lleva el flag y sus barras se
  distinguen en contorno.
- **frontend**: el Calendario pasa al contrato comun. Arrastrar una barra a otro
  dia mueve la tarea conservando la duracion (el mismo PATCH que el Gantt) y
  la semana de destino se resuelve por donde se suelta; la vista de dia
  permite crear una tarea para ese dia y editar horas, responsable y estado
  en linea.
- **backend**: el feed del Gantt, que es tambien el del calendario, incluye las
  horas estimadas de la tarea. La insignia de horas de la vista de dia salia
  en "0 h" porque el dato noviaja.
- **frontend**: el gesto de arrastre vive en `composables/useArrastre.js`, que
  usan el Kanban y el Gantt. El destino (una columna o un desplazamiento en
  dias) lo resuelve quien invoca el composable.
- **frontend**: el fantasma del arrastre del Gantt se developaba en la
  plantilla como una referencia anidada, que no se desarrolla sola: el cuadro
  del fantasma se veia siempre. Ahora las referencias van en primer nivel.
- **frontend**: todos los dialogos de la aplicacion pasan por `ModalDialog`:
  altas y ediciones (tarea, persona, competencia, departamento, proyecto,
  miembro y dia no laborable), detalle de tarea y ficha de persona. El
  componente gana `size`, `subtitle` y pie de acciones fijo; el boton del pie
  envia el formulario del cuerpo con la funcion `submit` que expone el dialogo.
- **frontend**: el detalle de tarea pasa de `TaskDetailPanel.vue` a
  `TaskDetailDialog.vue` y la ficha de persona de `PersonDrawer.vue` a
  `PersonDialog.vue`, ambos sobre `ModalDialog`.
- **frontend**: el alta de dia no laborable deja de ser un formulario embebido en
  la pagina de configuracion y se abre en un modal.
- **frontend**: `TaskForm.vue` queda como puro cuerpo de formulario, sin cabecera
  ni botones; la accion principal vive en el pie del dialogo.
- **docs**: `README.md` y `docs/especificaciones.md` describen ya el dialogo
  unico. `SidePanel` queda documentado como excepcion: la columna lateral no
  modal del desglose de celda de la matriz.

### Added

- **estados**: los estados de tarea son de cada proyecto. Cada proyecto define
  los suyos (clave, etiqueta, color y avance) en la tabla `task_statuses`, en
  vez de la lista global fija de cuatro. Los cuatro por defecto (Backlog, En
  Desarrollo, Pruebas (FAT/SAT) y Completado, con avances 0/50/75/100) se
  siembran en todos los proyectos, nuevos o ya existentes, y no cambian. El
  tablero se dibuja con las columnas del proyecto, el diagrama de Gantt usa el
  avance del estado de SU proyecto y el resumen cuenta como completadas las
  tareas con avance 100. La clave la genera el servidor a partir de la etiqueta
  y no se puede cambiar; el color sale de la paleta cerrada de dieciocho. En la
  configuracion del proyecto, el gerente anade, edita, reordena y borra estados:
  borrar uno en uso exige indicar a que estado pasan sus tareas, y el ultimo
  estado del proyecto no se puede borrar.
- **frontend**: el diagrama de Gantt tiene selector de rango: un boton "Rango"
  abre un panel con dos campos de fecha ("Desde" y "Hasta") y los atajos *Todo
  el plan*, *Esta semana*, *Este mes* y *Proximas 4 semanas*. El tramo elegido
  vive en la URL (`?from=` y `?to=`), asi que el enlace se puede compartir. Por
  defecto sigue mandando el plan completo.
- **frontend**: el diagrama de Gantt tiene menu contextual. Con el clic derecho
  (o con `Mayus+F10` sobre la barra enfocada) salen las operaciones que ya
  existen: abrir el detalle, ir al tablero del proyecto, reasignar, cambiar el
  estado y copiar las fechas; en la cabecera de un grupo, colapsarlo o
  desplegarlo; en el hueco de una fila, crear una tarea. Sin permiso de
  escritura, de la barra solo salen las dos primeras.
- **frontend**: el diagrama de Gantt destaca la ruta critica. El feed marca las
  tareas de la cadena mas larga de cada proyecto (con la funcion pura que ya
  existia) y, con el interruptor "Ruta critica", la barra lleva un marco y las
  flechas de la cadena mas trazo. Se distingue por forma, no solo por color.
- **frontend**: el panel de nombres del Gantt admite columnas elegibles (persona,
  inicio, fin, duracion, horas y estado) y ordenables por cabecera. La eleccion
  y la orden van en la URL (`?cols=`, `?sort=`) y la ordenacion se aplica dentro
  de cada grupo, sin mover los grupos.
- **frontend**: la fila de cada grupo del Gantt lleva una barra de resumen, de la
  primera a la ultima fecha de sus tareas, y los grupos se pueden colapsar: la
  cabecera de grupo es un boton con `aria-expanded` y el estado vive en la URL
  (`?collapsed=`), con claves por identificador y no por nombre.
- **frontend**: el diagrama de Gantt tiene zoom continuo (Ctrl+rueda sobre el
  diagrama, mas botones de detalle y "Ajustar al ancho"), con el dia que esta
  bajo el puntero siempre en su sitio; panel de nombres redimensionable con un
  asa; modo ampliado a pantalla completa, que se sale con `Escape`; y el boton
  "Hoy" ademas de mover el rango, centra la columna de hoy.
- **frontend**: el diagrama de Gantt marca la columna del raton con una cruz
  vertical y la fecha de ese dia, y al pasar por encima de una barra muestra un
  globo con sus datos: inicio, fin, duracion, avance y sus dependencias (que
  tareas requiere y que tareas dependen de ella).
- **backend**: la exportacion `.ics` del proyecto. Un formateador puro escribe el
  calendario segun RFC 5545 (`DTEND` exclusivo, `UID` estable por tarea,
  plegado a 75 octetos contando bytes UTF-8, escapado del texto y fin de linea
  CRLF) y el endpoint `GET /api/projects/{id}/calendar.ics` lo sirve como
  fichero adjunto. Las tareas sin fechas no se exportan.
- **frontend**: el diagrama de Gantt dibuja las flechas de dependencia (del fin del
  requisito al inicio de la dependiente; los vinculos `relates` van discontinuos
  y sin punta) y marca las barras que violan el orden. Al arrastrar una barra, si
  el movimiento arrastra otras tareas, se propone la cascada y se decide: nada
  se guarda solo.
- **frontend**: el detalle de una tarea lleva una seccion "Dependencias" con sus
  requisitos y sus dependientes, y un formulario para anadir un vinculo (el
  selector ofrece las tareas del proyecto menos la propia). Un ciclo rechazado
  por el backend se ve en el banner de la seccion.
- **backend**: dependencias entre tareas. La tabla `task_dependencies` une una tarea
  dependiente con su requisito (`precedes`, que restringe, o `relates`, que no).
  Un modulo puro resuelve el ciclo, las violaciones de orden, el orden topologico
  (`graphlib` de la stdlib), la cascada PROPUESTA y la ruta critica. La API
  permite anadir y quitar vinculos, consultar los de una tarea y pedir la
  propuesta de cascada sin modificar nada.
- **backend**: servidor MCP. `backend/mcp_server/` expone la API a un agente por
  stdio con ocho tools de solo lectura: quien es el token, los proyectos
  visibles, la matriz de capacidad, quien esta sobrecargado, la capacidad de un
  proyecto, las horas reales, las tareas de un proyecto y los incidentes que
  necesitan aprobacion. El servidor es un cliente HTTP de la propia API, asi
  que el agente ve exactamente lo que ve la persona de su token. El SDK va como
  extra opcional y el catalogo de tools es un contrato con test.
- **backend**: los incidentes de capacidad. El umbral que exige aprobacion no es una
  alerta: abre un incidente que alguien tiene que resolver, en la misma
  transaccion que el cambio de tarea que lo provoco. Uno por politica, persona
  y semana, y uno resuelto no se reabre. El gerente ve todos, el jefe de
  departamento los de su departamento y el tecnico solo los suyos.
- **backend**: la politica de capacidad. La tabla `capacity_policies` define, para una
  persona o un departamento, el umbral de aviso y el que exige aprobacion; el
  motor puro `capacity_policy.py` evalua las politicas sobre las celdas y el
  informe de capacidad lleva por celda el veredicto (`policy_verdict`) y la
  politica aplicada. Sin politica no hay veredicto y la celda se comporta como
  hasta ahora.
- **backend**: horas reales. La tabla `time_entries` registra, por persona, tarea
  y dia, las horas imputadas; el informe de capacidad lleva `hours_actual` por
  celda, que es `null` cuando nadie ha imputado (un cero afirmaria algo que el
  dato no sostiene). Cada persona imputa sobre si misma y las mutaciones van a
  la bitacora.
- **frontend**: el panel global lleva un bloque "Necesitan aprobacion" con los
  incidentes pendientes: quien es, la semana, la carga frente a la capacidad y
  el umbral superado. Aprobar y rechazar, con nota opcional, y solo si quien
  entra puede resolverlos.
- **frontend**: la politica de capacidad se configura en una pestana nueva de
  Configuracion (solo el gerente) y la matriz marca el veredicto de cada celda
  con un simbolo y un texto, no solo con color. El fondo de la celda no
  cambia: el veredicto es ortogonal al estado de carga. El detalle de celda
  explica que umbral se ha superado y que hace falta.
- **frontend**: se imputan horas desde el detalle de la tarea (seccion "Horas
  imputadas", con la lista, el total y el formulario) y el desglose de celda
  lee el plan contra el real: "registrado 6 h · plan 12 h · -6 h", o "sin
  imputar" cuando nadie ha registrado, que no es lo mismo que cero.
- **backend**: `projects.is_provisional`: un proyecto se puede marcar como no
  firmado. El informe de capacidad separa la carga confirmada de la
  provisional (la celda lleva `hours` y `hours_provisional`, y el desglose por
  proyecto lleva `provisional`), y lo provisional no sobrecarga a nadie:
  `is_overloaded` se calcula con la carga confirmada.
- **frontend**: la matriz y el detalle de celda muestran la **capacidad libre**
  como metrica de primera clase, con `loadFree` en la escala de carga. Un
  interruptor "Contar lo provisional" (que vive en la URL, `?provisional=1`)
  cambia la lectura de la celda: sin el, solo cuenta lo firmado; con el, toda
  la carga planificada. Lo provisional se pinta en contorno, no con un color
  nuevo.
- **frontend**: `utils/ganttScale.js` (escalas y aritmetica de dias en UTC),
  `utils/ganttLayout.js` (modelo del diagrama y operaciones de arrastre),
  `utils/ganttMetrics.js` (medidas) y `composables/useGanttDrag.js`
  (arrastre y redimension). Todo con tests unitarios.
- **frontend**: tests de `GanttChart`, `useGanttDrag` y de la vista del Gantt
  sobre el motor propio.
- **frontend**: `frontend/src/tests/TaskForm.spec.js` y
  `frontend/src/tests/ModalDialog.spec.js`, con cobertura del formulario de tarea
  y del envio desde el pie del dialogo.

### Removed

- **frontend**: la dependencia `frappe-gantt` del `package.json`.
- **frontend**: `TaskDetailPanel.vue`, `PersonDrawer.vue` y sus specs, ya sin uso
  tras la migracion.

### Fixed

- **frontend**: la insignia de "Solo lectura" del calendario salia cortada por el medio
  ("Solo lectu"): el contenido del slot de contexto se pintaba con margenes negativos
  que descuadraban el ancho. La insignia de contexto de la cabecera tiene ahora tono
  (`ok`, `aviso`, `peligro`, `info`, `neutro`), con la misma convencion que los `TONOS`
  de `KpiCard`, y el calendario la pide con el suyo. El slot sigue existiendo para el
  contenido rico y ahora corta por el final.
- **frontend**: Mi trabajo duplicaba la unidad de las horas libres ("40 h h libres"):
  `formatHours` ya devuelve la unidad y la plantilla le anadia otra.
- **frontend**: la etiqueta de una barra del diagrama de Gantt se recorta al ancho de la
  barra. Un titulo largo se salia de la barra y su cola quedaba blanca sobre el fondo:
  ilegible. Ahora cada barra lleva su propio recorte.
- **frontend**: el texto de las barras de tarea del Gantt y del calendario elige blanco o
  texto oscuro segun el color del proyecto, para llegar a 4,5:1 de contraste. Con los
  tonos claros de la paleta (el ocre) el texto blanco se quedaba por debajo.
- **panel**: la serie "Uso del equipo por semana" vuelve a dibujar las barras. Una sola
  persona sin horario hacia que la capacidad de la semana se publicara como desconocida y
  el grafico se quedaba plano. Ahora la capacidad de la semana es la suma de las
  capacidades conocidas, igual que la del equipo y la de cada departamento, y el grafico
  declara cuantas personas quedan fuera del denominador.
- **frontend**: la vista mensual del calendario ya no pinta la vista de dia debajo. La cadena de
  vistas estaba mal atada (`v-else` colgaba del aviso de "semana sin tareas"), de modo que el mes
  acababa en la lista de tareas del dia. Ahora cada vista se pinta sola.
- **frontend**: el calendario tiene un solo scroll vertical, como el diagrama de Gantt. La vista
  ocupa el alto disponible y la rejilla se desplaza dentro de su marco; antes la pagina y la
  rejilla se desplazaban las dos.
- **frontend**: el calendario conserva la duracion en dias laborables al mover una
  tarea. Una tarea de lunes a viernes movida al jueves acababa en lunes: el fin de
  semana se comia dos de los cinco dias, porque la duracion se contaba en dias
  naturales. Ahora acaba el miercoles de la semana siguiente, y las flechas del
  teclado y los items del menu mueven y alargan tambien un dia laborable.
- **frontend**: la cabecera del calendario pone el dia, el numero y el evento en
  tres filas. El numero y la pilora de festivo salian pegados en la misma linea.
- **frontend**: el arrastre del calendario se ve como el del diagrama de Gantt:
  pilora con la franja del color del proyecto, la etiqueta y el rango; la barra
  arrastrada baja al 60 %; el rango nuevo se sombrea en la fila de la persona de
  la tarea y no en la columna entera; y el globo se esconde mientras dura el
  gesto.
- **frontend**: el guard `verify:css` escapa tambien la coma al buscar una
  clase en el bundle: las clases arbitrarias con comas estan en el CSS con las
  comas escapadas y el guard las daba por ausentes.
- **frontend**: un rango de fechas invalido en el enlace del Gantt (invertido,
  con una fecha que no existe o mal formada) ya no deja el diagrama en blanco:
  avisa en linea y muestra el plan completo.
- **frontend**: la insignia "Hoy" del Gantt sale en las tres escalas: antes solo
  aparecia en la de dia y en Semana y Mes la rama del eje era codigo muerto.
- **frontend**: al abrir un proyecto al que no se tiene acceso hay un solo aviso
  (el de la vista) y sin boton "Reintentar", que no puede arreglar un 403. El
  armazon ya no anade un segundo banner global por el 403 de los miembros.
- **frontend**: el Calendario guarda su vista en la URL (`view`, `day`,
  `month`), asi que el enlace se puede compartir y la recarga reproduce la
  vista. Los valores del modo de la capacidad son los del contrato (`hours`,
  `pct`, `projects`).
- **frontend**: el aviso de tareas sin fechas del Calendario concuerda en
  singular y en plural.
- **frontend**: al arrastrar o redimensionar una barra del Gantt, el azul de destino ya no
  es un recuadro que tapa todo el diagrama: es la fila de la tarea, con el ancho del rango
  nuevo, de modo que se ve cuanto crece o se encoge.
- **frontend**: el nombre del festivo ya no pisa las fechas en la cabecera del Gantt. La
  cabecera pasa a tres bandas (numero o nombre, rango o ano, festivo) y el festivo
  lleva su insignia en la tercera, con la etiqueta recortada al ancho de la celda.
- **frontend**: arrastrar y soltar una barra del Gantt ya no deja tres scrollbars.
  El aviso "Fechas actualizadas" empujaba la vista, que hacia crecer la pagina.
  Ahora la columna del armazon y `main` llevan `min-h-0` (la pagina nunca
  crece), la vista del Gantt es una columna flex que ocupa el alto de `main` y
  el diagrama se queda con el espacio sobrante con `max-h-full`, en vez del tope
  fijo de pantalla. Queda un solo scroll: el del panel del diagrama.
- **frontend**: el diagrama de Gantt ocupa todo el ancho del panel. La escala
  de tiempo se estira: los pixeles por dia suben hasta llenar el ancho
  disponible, sin bajar nunca del valor natural de la escala (Dia 44, Semana
  14, Mes 5), asi que el rango ya no deja un hueco a la derecha. El lienzo lo
  estira el CSS, sin medirlo en JavaScript.
- **frontend**: las flechas verticales del Gantt mueven el foco real del teclado
  a la barra siguiente, no solo el estado interno: sin eso el teclado se
  quedaba en la barra anterior.
- **frontend**: el nombre de un festivo se recorta al ancho de su celda en la
  cabecera del Gantt, con puntos suspensivos, en vez de desbordarse sobre la
  columna siguiente.
