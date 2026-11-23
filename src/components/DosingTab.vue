<script setup>
import { computed, ref, watch } from 'vue';
import { AlertTriangle, Calculator, Pill, RotateCcw, ShieldAlert } from '@lucide/vue';
import warfarinDatabase from '../assets/Warfarin_DB_from_colab_V2.json';
import { calculateDoseAdjustment, validateDosingInput } from '../utils/warfarin.js';
import Alert from './ui/Alert.vue';
import AlertDescription from './ui/AlertDescription.vue';
import AlertTitle from './ui/AlertTitle.vue';
import Badge from './ui/Badge.vue';
import Button from './ui/Button.vue';
import Card from './ui/Card.vue';
import CardContent from './ui/CardContent.vue';
import CardDescription from './ui/CardDescription.vue';
import CardHeader from './ui/CardHeader.vue';
import CardTitle from './ui/CardTitle.vue';

const emit = defineEmits(['update-shared-twds']);
const currentINR = ref(2.5);
const totalWarfarin = ref(21);
const resultMessage = ref('');
const resultType = ref('info');
const showResult = ref(true);
const majorBleeding = ref(false);
const availableStrengths = ref({ 2: true, 3: true, 5: true });
const foundRegimens = ref([]);

watch([currentINR, totalWarfarin, majorBleeding], recalculate, { immediate: true });
watch(availableStrengths, recalculate, { deep: true });

function recalculate() {
  if (currentINR.value === null && totalWarfarin.value === null) return;
  calculateInrDosing();
}

function getSelectedStrengths() {
  return Object.keys(availableStrengths.value)
    .filter(strength => availableStrengths.value[strength])
    .map(Number);
}

function findMatchingRegimens(minDose, maxDose, targetDose) {
  const selectedStrengths = getSelectedStrengths();
  if (selectedStrengths.length === 0 || targetDose === undefined) return [];

  return warfarinDatabase
    .filter(regimen => {
      const inRange = regimen.TWD >= minDose - 0.5 && regimen.TWD <= maxDose + 0.5;
      return inRange && regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength));
    })
    .sort((a, b) => Math.abs(a.TWD - targetDose) - Math.abs(b.TWD - targetDose));
}

function calculateInrDosing() {
  const input = validateDosingInput(currentINR.value, totalWarfarin.value);
  if (!input) {
    foundRegimens.value = [];
    resultMessage.value = 'Please enter an INR from 0.5 to 10 and a weekly dose from 0 to 70 mg.';
    resultType.value = 'danger';
    showResult.value = true;
    emit('update-shared-twds', { originalTWD: null, recommendedTWD: null });
    return;
  }

  const { inr, twd } = input;
  foundRegimens.value = [];

  if (majorBleeding.value) {
    resultMessage.value = '<strong>Major bleeding requires urgent management.</strong> Follow the major-bleeding protocol: Vitamin K1 10 mg IV plus FFP, with repeat Vitamin K1 every 12 hours if needed.';
    resultType.value = 'danger';
    showResult.value = true;
    emit('update-shared-twds', { originalTWD: twd, recommendedTWD: null });
    return;
  }

  const adjustment = calculateDoseAdjustment(inr, twd);
  const messages = {
    low: ['Low INR detected.', 'Increase weekly dose by 10-20%.', 'warning'],
    'below-range': ['INR below target range.', 'Increase weekly dose by 5-10%.', 'warning'],
    'in-range': ['INR within target range.', 'Continue the current dose.', 'success'],
    'slightly-high': ['INR slightly elevated.', 'Reduce weekly dose by 5-10%.', 'warning'],
    high: ['High INR detected.', 'Hold for 1 day, then reduce weekly dose by 10%.', 'danger'],
    critical: ['Critical INR level.', 'Hold 1-2 doses and consider Vitamin K1 1 mg orally.', 'danger'],
    severe: ['Severe INR elevation.', 'Consider Vitamin K1 5-10 mg orally under urgent clinical guidance.', 'danger'],
  };
  const [title, guidance, alertType] = messages[adjustment.action];
  resultType.value = alertType;

  let resultHTML = `<strong>${title}</strong> ${guidance}`;
  resultHTML += `<p class="mt-2">Current weekly dose: <strong>${twd} mg</strong></p>`;

  if (adjustment.targetDose !== undefined) {
    const rangeText = adjustment.minDose === adjustment.maxDose
      ? `${adjustment.targetDose} mg`
      : `${adjustment.minDose} - ${adjustment.maxDose} mg`;
    resultHTML += `<p>Suggested weekly dose: <strong>${rangeText}</strong></p>`;
    foundRegimens.value = findMatchingRegimens(adjustment.minDose, adjustment.maxDose, adjustment.targetDose);
  }

  if (adjustment.targetDose !== undefined && getSelectedStrengths().length === 0) {
    resultHTML += '<p class="mt-2"><strong>Select at least one available tablet strength to see regimens.</strong></p>';
  }

  resultMessage.value = resultHTML;
  showResult.value = true;
  emit('update-shared-twds', { originalTWD: twd, recommendedTWD: adjustment.recommendedTWD });
}

function resetForm() {
  currentINR.value = null;
  totalWarfarin.value = null;
  majorBleeding.value = false;
  showResult.value = false;
  foundRegimens.value = [];
  availableStrengths.value = { 2: true, 3: true, 5: true };
  emit('update-shared-twds', { originalTWD: null, recommendedTWD: null });
}

const calculatePercentChange = (regimenTWD, originalTWD) => {
  if (!Number.isFinite(Number(originalTWD)) || Number(originalTWD) === 0) return 'n/a';
  const percentChange = (regimenTWD / originalTWD) * 100;
  return percentChange > 100
    ? `+${(percentChange - 100).toFixed(2)}`
    : `-${(100 - percentChange).toFixed(2)}`;
};

const selectedStrengthSummary = computed(() => getSelectedStrengths().join(', ') || 'None');
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex items-start gap-3">
        <div class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Calculator :size="22" aria-hidden="true" />
        </div>
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight">Dosing calculator</h2>
          <p class="mt-1 text-sm text-muted-foreground">Adjust total weekly dose from the current INR.</p>
        </div>
      </div>
      <Badge variant="outline">Available 3-70 mg</Badge>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Inputs</CardTitle>
        <CardDescription>Enter the current result and the patient’s weekly warfarin dose.</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-5">
        <fieldset>
          <legend class="mb-3 text-sm font-semibold">Available tablet strengths</legend>
          <div class="flex flex-wrap gap-2">
            <label v-for="strength in [2, 3, 5]" :key="strength" class="cursor-pointer">
              <input v-model="availableStrengths[strength]" type="checkbox" class="peer sr-only" />
              <span class="flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 text-sm font-semibold text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground">
                <Pill :size="16" aria-hidden="true" /> {{ strength }} mg
              </span>
            </label>
          </div>
          <p class="mt-2 text-xs text-muted-foreground">Selected: {{ selectedStrengthSummary }} mg</p>
        </fieldset>

        <label class="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-sm">
          <input v-model="majorBleeding" type="checkbox" class="mt-1 size-5 accent-[var(--destructive)]" />
          <span><strong class="text-destructive">Major bleeding present</strong><span class="mt-1 block text-muted-foreground">Show urgent management only and suppress dose-regimen suggestions.</span></span>
        </label>

        <div class="grid gap-5 md:grid-cols-2">
          <label class="flex flex-col gap-2 text-sm font-semibold">
            Current INR
            <input v-model.number="currentINR" type="number" min="0.5" max="10" step="0.1" class="min-h-11 rounded-xl border border-input bg-card px-3 font-bold shadow-sm" @input="currentINR = Number(currentINR).toFixed(2)" />
            <input v-model.number="currentINR" type="range" min="0.5" max="10" step="0.1" class="accent-[var(--primary)]" aria-label="Current INR slider" />
            <span class="flex justify-between text-xs font-normal text-muted-foreground"><span>0.5</span><span>5.0</span><span>10.0</span></span>
          </label>
          <label class="flex flex-col gap-2 text-sm font-semibold">
            Total warfarin (mg/wk)
            <input v-model.number="totalWarfarin" type="number" min="0" max="70" step="0.5" class="min-h-11 rounded-xl border border-input bg-card px-3 font-bold shadow-sm" />
            <input v-model.number="totalWarfarin" type="range" min="0" max="70" step="0.5" class="accent-[var(--primary)]" aria-label="Total weekly warfarin slider" />
            <span class="flex justify-between text-xs font-normal text-muted-foreground"><span>0 mg</span><span>35 mg</span><span>70 mg</span></span>
          </label>
        </div>

        <div class="flex justify-end">
          <Button variant="outline" @click="resetForm"><RotateCcw :size="16" aria-hidden="true" /> Reset</Button>
        </div>
      </CardContent>
    </Card>

    <Transition name="fade">
      <Alert v-if="showResult" :variant="resultType">
        <AlertTitle class="flex items-center gap-2">
          <ShieldAlert v-if="majorBleeding" :size="18" aria-hidden="true" />
          <AlertTriangle v-else :size="18" aria-hidden="true" />
          Recommendation
        </AlertTitle>
        <AlertDescription><div v-html="resultMessage"></div></AlertDescription>

        <div v-if="foundRegimens.length > 0" class="mt-5 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-3">
            <h3 class="font-bold">Suggested tablet regimens</h3>
            <Badge variant="outline">{{ foundRegimens.length }} options</Badge>
          </div>
          <Card v-for="(regimen, index) in foundRegimens" :key="`${regimen.TWD}-${index}`" class="bg-card/80">
            <CardContent class="p-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="font-bold text-primary">Regimen {{ index + 1 }} · {{ regimen.TWD }} mg/wk</p>
                <Badge variant="outline">{{ calculatePercentChange(regimen.TWD, totalWarfarin) }}%</Badge>
              </div>
              <ul class="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                <li v-if="regimen.Warfarin_2_mg && availableStrengths[2]"><strong class="text-foreground">2 mg:</strong> {{ regimen.Warfarin_2_mg }}</li>
                <li v-if="regimen.Warfarin_3_mg && availableStrengths[3]"><strong class="text-foreground">3 mg:</strong> {{ regimen.Warfarin_3_mg }}</li>
                <li v-if="regimen.Warfarin_5_mg && availableStrengths[5]"><strong class="text-foreground">5 mg:</strong> {{ regimen.Warfarin_5_mg }}</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </Alert>
    </Transition>
  </div>
</template>
