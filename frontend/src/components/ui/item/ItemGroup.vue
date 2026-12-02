<script setup>
import { cn } from "@/lib/utils";

const props = defineProps({
  class: {
    type: [Boolean, null, String, Object, Array],
    required: false,
    skipCheck: true,
  },
});
</script>

<template>
  <div
    role="list"
    data-slot="item-group"
    :class="cn('flex flex-col', props.class)"
  >
    <slot />
  </div>
</template>
