<script setup>
import { computed } from 'vue';
import { cn } from '../../lib/utils';

const props = defineProps({
  variant: { type: String, default: 'info' },
  class: { type: String, default: '' },
});

const classes = computed(() => cn(
  'rounded-2xl border p-4 shadow-sm transition-all duration-300',
  {
    'border-primary/20 bg-primary/5 text-foreground': props.variant === 'info',
    'border-success/25 bg-success/10 text-foreground': props.variant === 'success',
    'border-warning/30 bg-warning/10 text-foreground': props.variant === 'warning',
    'border-destructive/25 bg-destructive/10 text-foreground': props.variant === 'danger',
  },
  props.class,
));
</script>

<template><div role="alert" :class="classes"><slot /></div></template>
