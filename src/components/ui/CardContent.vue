<script setup>
import { computed } from 'vue';
import { cn } from '../../lib/utils';

const props = defineProps({ class: { type: String, default: '' } });
const classes = computed(() => cn('px-5 pb-5 sm:px-6 sm:pb-6', props.class));
</script>

<template><div :class="classes"><slot /></div></template>
