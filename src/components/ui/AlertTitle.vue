<script setup>
import { computed } from 'vue';
import { cn } from '../../lib/utils';

const props = defineProps({ class: { type: String, default: '' } });
const classes = computed(() => cn('mb-1 font-bold', props.class));
</script>

<template><h4 :class="classes"><slot /></h4></template>
