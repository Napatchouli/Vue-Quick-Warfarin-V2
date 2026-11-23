<script setup>
import { computed } from 'vue';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const props = defineProps({
  variant: { type: String, default: 'secondary' },
  class: { type: String, default: '' },
});

const badgeVariants = cva('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors', {
  variants: {
    variant: {
      secondary: 'border-transparent bg-secondary text-secondary-foreground',
      outline: 'border-border bg-card text-muted-foreground',
      success: 'border-transparent bg-success/10 text-success',
      warning: 'border-transparent bg-warning/15 text-warning-foreground',
      danger: 'border-transparent bg-destructive/10 text-destructive',
    },
  },
  defaultVariants: { variant: 'secondary' },
});

const classes = computed(() => cn(badgeVariants({ variant: props.variant }), props.class));
</script>

<template><span :class="classes"><slot /></span></template>
