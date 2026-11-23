<script setup>
import { computed, ref } from 'vue';
import { CalendarClock, CalendarDays, ClipboardList, PackagePlus } from '@lucide/vue';
import { addDaysToToday, addFollowUpPeriod, parseDateInput } from '../utils/warfarin.js';
import Badge from './ui/Badge.vue';
import Button from './ui/Button.vue';
import Card from './ui/Card.vue';
import CardContent from './ui/CardContent.vue';
import CardDescription from './ui/CardDescription.vue';
import CardHeader from './ui/CardHeader.vue';
import CardTitle from './ui/CardTitle.vue';
import DosingEntryCard from './DosingEntryCard.vue';

const dosingEntries = ref([
  { id: Date.now(), dosage: 3, tabletsPerDay: 1, days: { 0: false, 1: true, 2: true, 3: true, 4: true, 5: true, 6: false }, allDays: false },
]);
const startDate = ref(addDaysToToday(0));
const endDate = ref(addDaysToToday(28));
const dayLabels = { 0: 'อา', 1: 'จ', 2: 'อ', 3: 'พ', 4: 'พฤ', 5: 'ศ', 6: 'ส' };
const followupDate = { 0: '1 week', 1: '2 week', 2: '3 week', 3: '1 month', 4: '3 month', 5: '6 month' };
const selectedFollowUp = ref('');

function addEntry() {
  dosingEntries.value.push({
    id: Date.now(), dosage: 3, tabletsPerDay: 0.5,
    days: { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false, 6: false }, allDays: false,
  });
}

function removeEntry(id) {
  dosingEntries.value = dosingEntries.value.filter(entry => entry.id !== id);
}

function calculateFollowUpDate(period) {
  const nextDate = addFollowUpPeriod(startDate.value, period);
  if (nextDate) endDate.value = nextDate;
}

const totalWeeklyDose = computed(() => dosingEntries.value.reduce((total, entry) => {
  return total + Object.keys(entry.days).reduce((sum, dayIndex) => (
    sum + (entry.days[dayIndex] ? entry.dosage * entry.tabletsPerDay : 0)
  ), 0);
}, 0));

const dispensingSummary = computed(() => {
  const start = parseDateInput(startDate.value);
  const end = parseDateInput(endDate.value);
  if (!start || !end || end < start) return { error: 'Please choose a valid dispensing date range.' };

  const summary = {};
  let currentDate = new Date(start);
  while (currentDate <= end) {
    const dayOfWeek = currentDate.getDay();
    dosingEntries.value.forEach(entry => {
      if (!entry.days[dayOfWeek]) return;
      const daysPattern = Object.values(entry.days).map(value => value ? '1' : '0').join('');
      const key = `${entry.dosage}-${daysPattern}-${entry.tabletsPerDay}`;
      if (!summary[key]) {
        summary[key] = { key, totalTablets: 0, dosage: entry.dosage, tabletsPerDay: entry.tabletsPerDay, days: entry.days, allDays: entry.allDays };
      }
      summary[key].totalTablets += Number(entry.tabletsPerDay) || 0;
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return Object.values(summary).map(item => ({ ...item, totalTablets: Math.ceil(item.totalTablets) }));
});

function getSelectedDaysText(entry) {
  if (entry.allDays) return 'ทุกวัน';
  const selected = Object.keys(entry.days).filter(dayIndex => entry.days[dayIndex]).map(dayIndex => dayLabels[dayIndex]);
  return selected.length > 0 ? selected.join(', ') : 'ไม่ได้ระบุวัน';
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex items-start gap-3">
        <div class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CalendarClock :size="22" aria-hidden="true" />
        </div>
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight">TWD & follow-up</h2>
          <p class="mt-1 text-sm text-muted-foreground">Build a weekly medication plan and dispensing window.</p>
        </div>
      </div>
      <Badge variant="outline">Planning workspace</Badge>
    </div>

    <div class="flex flex-col gap-4">
      <DosingEntryCard v-for="(entry, index) in dosingEntries" :key="entry.id" v-model="dosingEntries[index]" :index="index" @remove="removeEntry" />
      <div class="flex justify-center sm:justify-start">
        <Button variant="outline" @click="addEntry">
          <PackagePlus :size="18" aria-hidden="true" />
          Add medication
        </Button>
      </div>
    </div>

    <Card class="border-primary/20 bg-primary/[0.03]">
      <CardContent class="flex items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <p class="text-sm font-semibold text-muted-foreground">Total weekly dose</p>
          <p class="mt-1 text-3xl font-extrabold tracking-tight text-primary">{{ totalWeeklyDose.toFixed(2) }} <span class="text-base font-semibold">mg/wk</span></p>
        </div>
        <ClipboardList :size="34" class="text-primary/30" aria-hidden="true" />
      </CardContent>
    </Card>

    <div class="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2"><CalendarDays :size="19" class="text-primary" aria-hidden="true" /> Dispensing window</CardTitle>
          <CardDescription>Choose a follow-up interval or set dates manually.</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-5">
          <label class="flex flex-col gap-2 text-sm font-semibold">
            Start date
            <input v-model="startDate" type="date" class="min-h-11 rounded-xl border border-input bg-card px-3 text-foreground shadow-sm" />
          </label>
          <fieldset class="flex flex-col gap-2">
            <legend class="text-sm font-semibold">Follow-up interval</legend>
            <div class="grid grid-cols-2 gap-2">
              <label v-for="(label, key) in followupDate" :key="key" class="cursor-pointer">
                <input v-model="selectedFollowUp" type="radio" :value="label" class="peer sr-only" @change="calculateFollowUpDate(label)" />
                <span class="flex min-h-10 items-center justify-center rounded-xl border border-border px-3 text-sm font-medium text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground hover:bg-muted">{{ label }}</span>
              </label>
            </div>
          </fieldset>
          <label class="flex flex-col gap-2 text-sm font-semibold">
            Follow-up date
            <input v-model="endDate" type="date" class="min-h-11 rounded-xl border border-input bg-card px-3 text-foreground shadow-sm" />
          </label>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dispensing summary</CardTitle>
          <CardDescription>Totals are grouped by strength, dose quantity, and weekly pattern.</CardDescription>
        </CardHeader>
        <CardContent>
          <div v-if="dispensingSummary.error" class="rounded-xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">{{ dispensingSummary.error }}</div>
          <div v-else-if="dispensingSummary.length > 0" class="flex flex-col gap-3">
            <div v-for="item in dispensingSummary" :key="item.key" class="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/40 p-4">
              <div>
                <p class="font-bold">Warfarin {{ item.dosage }} mg</p>
                <p class="text-sm text-muted-foreground">{{ item.tabletsPerDay }} tablets · {{ getSelectedDaysText(item) }}</p>
              </div>
              <div class="text-right">
                <p class="text-2xl font-extrabold text-primary">{{ item.totalTablets }}</p>
                <p class="text-xs font-semibold text-muted-foreground">tablets</p>
              </div>
            </div>
          </div>
          <div v-else class="rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">No medication is scheduled in this date range.</div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
