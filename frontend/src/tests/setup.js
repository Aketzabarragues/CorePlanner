/**
 * Polyfills de jsdom para los primitivos de reka-ui que usan APIs de
 * navegador que jsdom no implementa. Solo lo que reka-ui invoca de verdad
 * en los componentes usados (Button, Badge, Card, Avatar, Progress,
 * Popover, Tooltip, Select, Sheet):
 *
 * - Captura de puntero: `SelectTrigger` lee `hasPointerCapture` y llama a
 *   `releasePointerCapture` en cada `pointerdown` del disparador.
 *
 * No se polifila `ResizeObserver`: reka solo lo instancia para el flechazo
 * de `PopperContent` (que no usamos) y el componente propio `GanttChart`
 * exige que siga ausente en jsdom (ver `GanttChart.spec.js`).
 */

if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.releasePointerCapture = () => {}
}
