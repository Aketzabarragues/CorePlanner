<script setup>
import { CollapsibleContent } from "reka-ui";

const props = defineProps({
  forceMount: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: [String, Object, Function], required: false },
});
</script>

<template>
  <CollapsibleContent
    v-bind="props"
    class="overflow-hidden transition-[height] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
  >
    <slot />
  </CollapsibleContent>
</template>
