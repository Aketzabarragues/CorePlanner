# SESSION.md

Estado de la sesion: **marca configurable de la organizacion** (nombre, logo de la
aplicacion y logo/mensaje de la pantalla de acceso).

Tanda anterior, ya publicada: el catalogo completo de shadcn-vue (58 primitivos
instalados) y la migracion de los 7 componentes propios a envoltorios.

## 1) Objetivo actual

Que el nombre y la marca de la aplicacion sean de la empresa y los sustituya el
gerente desde Configuracion > Marca, sin recompilar. Por defecto "CorePlanner" y
una marca grafica abstracta: **el distintivo "CP" se retira del producto** por
ambiguedad.

Fuera de alcance: colores, tipografias o fondos propios de la pantalla de acceso
(eso es personalizacion del tema, no de la marca).

## 2) Cambios realizados

### Backend

- `backend/models.py`: `OrganizationBranding`, fila unica con `id` siempre 1
  (`CheckConstraint("id = 1")`). Campos: `app_name`, `logo_filename`,
  `login_logo_filename`, `login_message`. A `NULL` = valor por defecto.
- `backend/services/branding.py` (nuevo): validacion pura. El tipo se decide por
  los **primeros bytes**, nunca por la extension ni por el `Content-Type` del
  cliente. Sin Pillow: las dimensiones se leen de la cabecera (IHDR del PNG, SOF
  del JPEG, VP8X/VP8/VP8L del WebP). El SVG se parsea y se rechazan los que
  declaran `<!DOCTYPE` o `<!ENTITY`. Limites: `LOGO_PESO_MAX = 512 KB`,
  `LOGO_LADO_MAX = 1024 px`.
- `backend/services/branding_repository.py` (nuevo): la fila, los textos por
  partes y los ficheros. Escritura atomica (temporal + `os.replace`), nombre fijo
  por ranura (`logo.<ext>`, `login.<ext>`), sin huerfanos al cambiar de extension y
  retirada del fichero si el commit falla. URL con el `mtime` como cache-busting.
- `backend/api/branding.py` (nuevo): `GET` **publico** (la unica ruta sin token que
  expone datos de la organizacion, con cuatro campos exactos), `PATCH`, `POST /logo` y
  `DELETE /logo` con `require_manager()` y `slot=app|login`.
- `backend/main.py`: `StaticFilesSeguridad` sirve `/uploads` con
  `Content-Security-Policy: sandbox` y `nosniff` (para que un SVG same-origin no
  ejecute scripts). El directorio se crea antes del mount, que lo exige.
- `backend/config.py`: `uploads_dir` (`COREPLANNER_UPLOADS_DIR`).
- `backend/tests/test_branding.py` (nuevo): 12 pruebas.

### Frontend

- `frontend/src/stores/branding.js` (nuevo): la marca del cliente. `load()` va
  sin token y no bloquea el primer pintado; si falla, se conservan los valores por
  defecto. `aplicarADocumento()` fija el titulo de la pestana y el favicon.
- `frontend/src/api/client.js`: `brandingApi` y, en `fetchApi`, no se fija
  `Content-Type` cuando el cuerpo es `FormData` (el navegador pone el boundary).
- `frontend/src/components/settings/BrandingPanel.vue` (nuevo) y la pestana
  "Marca" de Configuracion (solo del gerente): nombre, logo, logo y mensaje del
  acceso.
- `frontend/public/favicon.svg` (nuevo): la marca por defecto, glifo abstracto de
  carga por semana, sin letras.
- `frontend/src/components/AppShell.vue` y `frontend/src/views/LoginView.vue`:
  consumen el store con una sola regla de pintado (logo propio, si no badge con
  la inicial del nombre, si no la marca por defecto).
- `frontend/vite.config.js`: proxy de `/uploads` al backend.
- `frontend/src/tests/branding.spec.js` y `brandingPanel.spec.js` (nuevos), mas
  ajustes en `AppShell.spec.js` y `LoginView.spec.js`.

## 3) Decisiones tecnicas

1. **El tipo del fichero se decide por los bytes.** La extension y el
   `Content-Type` los falsifica quien sube.
2. **Los limites viven en una sola constante** (`backend/services/branding.py`) y
   el backend, el frontend y la ayuda del panel citan esos numeros.
3. **El GET publico expone cuatro campos exactos** y nada mas: es la unica ruta
   sin autenticacion, ampliar su respuesta es ampliar lo que se ve sin entrar.
4. **La marca se decide en un solo orden** en los tres sitios: logo propio, si
   no badge con la inicial, si no la marca por defecto. Una sola letra, para no
   formar siglas no deseadas.
5. **`/uploads` va con `sandbox` y `nosniff`**: sin eso, un SVG del gerente
   seria un XSS almacenado de mismo origen.
6. **PATCH parcial con tres estados**: ausente no toca, `""` limpia, `null`
   explicito limpia. La distincion la hace `model_dump(exclude_unset=True)` en el
   router; si se colapsa con `.get()`, el `null` explicito se pierde.
7. **La vista previa del acceso en el panel reproduce la tarjeta real**
   (`max-w-sm`), no una maqueta mas ancha que lo que se vera.

## 4) Pendientes / Siguiente paso inmediato

- **Sin commit**: las politicas y el commit esperan confirmacion explicita del usuario.
- Revisar el diff completo y preparar el commit (mensaje
  `feat(marca): nombre y logo configurables por el gerente`).
- Opcional, fuera de alcance: `docs/capturas/` con las capturas de la marca.
- Los 3 tests preexistentes que fallan en `SettingsView.spec.js` son por fecha
  (`LaborCalendarPanel` muestra `currentMonthKey()`, diciembre 2026, y el mock
  ancla los dias no laborables a noviembre 2026). Verificado en arbol limpio: no
  los ha tocado esta tanda.
