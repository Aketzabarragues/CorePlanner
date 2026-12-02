<script setup>
import { computed } from "vue";
import { cn } from "@/lib/utils";
import { useCarousel } from "./useCarousel";

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const { orientation } = useCarousel();

const itemClass = computed(() =>
  cn(
    'min-w-0 shrink-0 grow-0 basis-full',
    orientation === 'horizontal' ? 'pl-4' : 'pt-4',
    props.class,
  ),
);
</script>

<template>
  <div
    role="group"
    aria-roledescription="slide"
    :class="itemClass"
  >
    <slot />
  </div>
</template>
