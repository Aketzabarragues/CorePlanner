<script setup>
import { computed } from "vue";
import { cn } from "@/lib/utils";
import { useCarousel } from "./useCarousel";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const { carouselRef, orientation } = useCarousel();

const trackClass = computed(() =>
  cn(
    'flex',
    orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col',
    props.class,
  ),
);
</script>

<template>
  <div ref="carouselRef" class="overflow-hidden">
    <div
      :class="trackClass"
      v-bind="$attrs"
    >
      <slot />
    </div>
  </div>
</template>
