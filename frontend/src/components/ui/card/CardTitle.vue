<script setup>
import { Primitive } from "reka-ui";
import { cn } from "@/lib/utils";

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
  /** Elemento que se renderiza como titular. Por defecto, un h3. */
  as: { type: [String, Object, Function], required: false, default: "h3" },
  asChild: { type: Boolean, required: false },
});
</script>

<template>
  <Primitive
    :as="as"
    :as-child="asChild"
    :class="cn('font-semibold leading-none tracking-tight', props.class)"
  >
    <slot />
  </Primitive>
</template>
