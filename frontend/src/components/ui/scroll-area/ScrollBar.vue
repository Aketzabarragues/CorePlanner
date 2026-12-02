<script setup>
import { computed } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { ScrollAreaScrollbar, ScrollAreaThumb } from "reka-ui";
import { cn } from "@/lib/utils";

const props = defineProps({
  orientation: { type: String, required: false, default: "vertical" },
  forceMount: { type: Boolean, required: false },
  asChild: { type: Boolean, required: false },
  as: { type: [String, Object, Function], required: false },
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const delegatedProps = reactiveOmit(props, "class");

const barClass = computed(() =>
  cn(
    'flex touch-none select-none transition-colors',
    props.orientation === 'vertical'
      ? 'h-full w-2.5 border-l border-l-transparent p-px'
      : 'h-2.5 flex-col border-t border-t-transparent p-px',
    props.class,
  ),
);
</script>

<template>
  <ScrollAreaScrollbar
    v-bind="delegatedProps"
    :class="barClass"
  >
    <ScrollAreaThumb class="relative flex-1 rounded-full bg-border" />
  </ScrollAreaScrollbar>
</template>
