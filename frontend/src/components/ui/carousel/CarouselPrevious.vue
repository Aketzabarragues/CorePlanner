<script setup>
import { computed } from "vue";
import { ArrowLeft } from "lucide-vue-next";
import { cn } from "@/lib/utils";
import { Button } from '@/components/ui/button';
import { useCarousel } from "./useCarousel";

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});

const { orientation, canScrollPrev, scrollPrev } = useCarousel();

const navClass = computed(() =>
  cn(
    'touch-manipulation absolute h-8 w-8 rounded-full p-0',
    orientation === 'horizontal'
      ? '-left-12 top-1/2 -translate-y-1/2'
      : '-top-12 left-1/2 -translate-x-1/2 rotate-90',
    props.class,
  ),
);
</script>

<template>
  <Button
    :disabled="!canScrollPrev"
    :class="navClass"
    variant="outline"
    @click="scrollPrev"
  >
    <slot>
      <ArrowLeft class="h-4 w-4 text-current" />
      <span class="sr-only">Previous Slide</span>
    </slot>
  </Button>
</template>
