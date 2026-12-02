export { default as ChartCrosshair } from "./ChartCrosshair.vue";
export { default as ChartLegend } from "./ChartLegend.vue";
export { default as ChartSingleTooltip } from "./ChartSingleTooltip.vue";
export { default as ChartTooltip } from "./ChartTooltip.vue";

export function defaultColors(count = 3) {
  const quotient = Math.floor(count / 2);
  const remainder = count % 2;

  const primaryCount = quotient + remainder;
  const secondaryCount = quotient;
  // Los colores salen de los tokens del proyecto, no de las variables --vis-*
  // del catalogo: esas no existen aqui y dejarian el grafico sin color.
  return [
    ...Array.from(new Array(primaryCount).keys()).map(
      (i) => `rgb(var(--cp-primario) / ${1 - (1 / primaryCount) * i})`,
    ),
    ...Array.from(new Array(secondaryCount).keys()).map(
      (i) => `rgb(var(--cp-primario-medio) / ${1 - (1 / secondaryCount) * i})`,
    ),
  ];
}

export * from "./interface";
