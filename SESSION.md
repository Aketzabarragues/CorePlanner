# Estado de la sesion

## 1) Objetivo actual

Tanda de tokens del frontend: llevarla al registro visual actual
(Linear/Vercel/Stripe): tipografia neutra con `tabular-nums` en las cifras, radio
pequeno y consistente, bordes finos, un solo acento y sin etiquetas en
VERSALITAS. Cambia tokens centralizados, no pantallas.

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

## 4) Pendientes / siguiente paso inmediato

- Revision visual del usuario (Panel y Capacidad al menos). No hay navegador en
  este entorno: las capturas no se pudieron sacar.
- El item activo del lateral y el radio base no se han visto renderizados.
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
- Opcionales sin pedir: tema oscuro (infra `[data-tema]` lista), `.ics` del Gantt.
