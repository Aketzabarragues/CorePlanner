<script setup>
import { computed } from "vue";
import { ArrowRight } from "lucide-vue-next";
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

const { orientation, canScrollNext, scrollNext } = useCarousel();

const navClass = computed(() =>
  cn(
    'touch-manipulation absolute h-8 w-8 rounded-full p-0',
    orientation === 'horizontal'
      ? '-right-12 top-1/2 -translate-y-1/2'
      : '-bottom-12 left-1/2 -translate-x-1/2 rotate-90',
    props.class,
  ),
);
</script>

<template>
  <Button
    :disabled="!canScrollNext"
    :class="navClass"
    variant="outline"
    @click="scrollNext"
  >
    <slot>
      <ArrowRight class="h-4 w-4 text-current" />
      <span class="sr-only">Next Slide</span>
    </slot>
  </Button>
</template>
