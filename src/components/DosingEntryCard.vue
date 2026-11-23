<script setup>
import { ref, watch } from 'vue';
import { Minus, Plus, Trash2 } from '@lucide/vue';
import { adjustTabletsPerDay, normalizeTabletsPerDay } from '../utils/warfarin.js';
import Button from './ui/Button.vue';

const props = defineProps({ modelValue: Object, index: Number });
const emit = defineEmits(['update:modelValue', 'remove']);
const dayLabels = { 0: 'อา', 1: 'จ', 2: 'อ', 3: 'พ', 4: 'พฤ', 5: 'ศ', 6: 'ส' };
const availableDosages = [1, 2, 3, 4, 5];
const entry = ref(props.modelValue);

watch(() => entry.value.allDays, (newValue) => {
  Object.keys(entry.value.days).forEach(dayIndex => { entry.value.days[dayIndex] = newValue; });
});

watch(() => entry.value.days, () => {
  const areAllDaysSelected = Object.values(entry.value.days).every(value => value === true);
  if (entry.value.allDays !== areAllDaysSelected) entry.value.allDays = areAllDaysSelected;
}, { deep: true });

watch(entry, newValue => emit('update:modelValue', newValue), { deep: true });

function remove() {
  emit('remove', entry.value.id);
}

function validateTablets() {
  entry.value.tabletsPerDay = normalizeTabletsPerDay(entry.value.tabletsPerDay);
}

function incrementTablets() {
  entry.value.tabletsPerDay = adjustTabletsPerDay(entry.value.tabletsPerDay, 0.5);
}

function decrementTablets() {
  entry.value.tabletsPerDay = adjustTabletsPerDay(entry.value.tabletsPerDay, -0.5);
}
</script>

<template>
  <article class="relative rounded-2xl border border-border bg-card p-4 shadow-sm transition-all duration-200 hover:border-primary/30 hover:shadow-md sm:p-5">
    <div class="mb-4 flex items-center justify-between gap-3">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Medication {{ index + 1 }}</p>
        <h3 class="mt-1 font-bold">Weekly dosing pattern</h3>
      </div>
      <Button variant="ghost" size="icon" aria-label="Remove medication" @click="remove">
        <Trash2 :size="17" aria-hidden="true" />
      </Button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2">
      <label class="flex flex-col gap-2 text-sm font-semibold">
        Tablet strength
        <select v-model.number="entry.dosage" class="min-h-11 rounded-xl border border-input bg-card px-3 text-foreground shadow-sm">
          <option v-for="dose in availableDosages" :key="dose" :value="dose">{{ dose }} mg</option>
        </select>
      </label>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-semibold" :for="`tablets-${entry.id}`">Tablets per day</label>
        <div class="flex items-center gap-2">
          <Button variant="outline" size="icon" :disabled="entry.tabletsPerDay <= 0.25" aria-label="Decrease tablets per day" @click="decrementTablets">
            <Minus :size="17" aria-hidden="true" />
          </Button>
          <input :id="`tablets-${entry.id}`" v-model.number="entry.tabletsPerDay" type="number" step="0.25" min="0.25" max="10" class="min-h-11 min-w-0 flex-1 rounded-xl border border-input bg-card px-3 text-center font-semibold shadow-sm" @blur="validateTablets" />
          <Button variant="outline" size="icon" :disabled="entry.tabletsPerDay >= 10" aria-label="Increase tablets per day" @click="incrementTablets">
            <Plus :size="17" aria-hidden="true" />
          </Button>
        </div>
        <p class="text-xs text-muted-foreground">Use 0.25-tablet steps.</p>
      </div>
    </div>

    <fieldset class="mt-5">
      <legend class="mb-3 text-sm font-semibold">Administration days</legend>
      <div class="flex flex-wrap gap-2">
        <label class="cursor-pointer">
          <input v-model="entry.allDays" type="checkbox" class="peer sr-only" />
          <span class="flex min-h-10 items-center rounded-xl border border-border bg-muted px-3 text-sm font-semibold text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground">ทุกวัน</span>
        </label>
        <label v-for="(label, dayIndex) in dayLabels" :key="dayIndex" class="cursor-pointer">
          <input v-model="entry.days[dayIndex]" type="checkbox" class="peer sr-only" />
          <span class="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-border px-3 text-sm font-semibold text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground">{{ label }}</span>
        </label>
      </div>
    </fieldset>
  </article>
</template>
