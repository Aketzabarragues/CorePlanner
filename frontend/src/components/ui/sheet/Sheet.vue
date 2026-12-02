<script setup>
import { DialogRoot, useForwardPropsEmits } from "reka-ui";
import { provideSheetContext } from "./SheetContext.js";

const props = defineProps({
  open: { type: Boolean, required: false },
  defaultOpen: { type: Boolean, required: false },
  modal: { type: Boolean, required: false },
  unmountOnHide: { type: Boolean, required: false },
});
const emits = defineEmits(["update:open"]);

const forwarded = useForwardPropsEmits(props, emits);

/**
 * El panel no modal deja el fondo usable: sin velo y sin clic fuera que
 * cierre. El contexto lo leen `SheetContent` y `SheetOverlay`.
 */
provideSheetContext(props.modal);
</script>

<template>
  <DialogRoot v-bind="forwarded">
    <slot />
  </DialogRoot>
</template>
