<script setup>
import { computed, ref, watch } from 'vue';
import { Check, ClipboardList, RotateCcw, Search } from '@lucide/vue';
import warfarinDatabase from '../assets/Warfarin_DB_from_colab_V2.json';
import Badge from './ui/Badge.vue';
import Button from './ui/Button.vue';
import Card from './ui/Card.vue';
import CardContent from './ui/CardContent.vue';
import CardDescription from './ui/CardDescription.vue';
import CardHeader from './ui/CardHeader.vue';
import CardTitle from './ui/CardTitle.vue';

const props = defineProps(['originalTWD', 'recommendedTWD']);
const localOriginalTWD = ref(props.originalTWD);
const localTargetTWD = ref(props.recommendedTWD);
const availableStrengths = ref({ 2: true, 3: true, 5: true });
const foundRegimens = ref([]);
const showResult = ref(false);
const noStrengthSelected = ref(false);

watch(() => props.originalTWD, value => { localOriginalTWD.value = value; });
watch(() => props.recommendedTWD, value => { localTargetTWD.value = value; });
watch(availableStrengths, () => { if (showResult.value) findRegimens(); }, { deep: true });

function findRegimens() {
  const value = localTargetTWD.value;
  const twd = value === null || value === '' ? NaN : Number(value);
  noStrengthSelected.value = false;

  if (!Number.isFinite(twd) || twd < 0 || twd > 70) {
    foundRegimens.value = [];
    showResult.value = true;
    return;
  }

  const selectedStrengths = Object.keys(availableStrengths.value).filter(strength => availableStrengths.value[strength]).map(Number);
  if (selectedStrengths.length === 0) {
    foundRegimens.value = [];
    noStrengthSelected.value = true;
    showResult.value = true;
    return;
  }

  foundRegimens.value = warfarinDatabase.filter(regimen => (
    regimen.TWD === twd && regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength))
  ));
  showResult.value = true;
}

function resetForm() {
  localOriginalTWD.value = null;
  localTargetTWD.value = null;
  foundRegimens.value = [];
  noStrengthSelected.value = false;
  showResult.value = false;
  availableStrengths.value = { 2: true, 3: true, 5: true };
}

const percentChangeText = computed(() => {
  const original = Number(localOriginalTWD.value);
  const target = Number(localTargetTWD.value);
  if (!Number.isFinite(original) || !Number.isFinite(target) || original <= 0) return '';
  const change = ((target - original) / original) * 100;
  return `${change >= 0 ? 'increase' : 'decrease'} ${Math.abs(change).toFixed(1)}%`;
});

const resultTitle = computed(() => {
  if (noStrengthSelected.value) return 'Please select at least one tablet strength.';
  if (foundRegimens.value.length > 0) return `${foundRegimens.value.length} regimen options for TWD ${localTargetTWD.value} mg`;
  return `No regimen found for TWD ${localTargetTWD.value ?? '—'} mg`;
});

const resultType = computed(() => noStrengthSelected.value ? 'warning' : foundRegimens.value.length > 0 ? 'success' : 'danger');
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex items-start gap-3">
        <div class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ClipboardList :size="22" aria-hidden="true" />
        </div>
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight">TWD design</h2>
          <p class="mt-1 text-sm text-muted-foreground">Find a practical tablet combination for the target weekly dose.</p>
        </div>
      </div>
      <Badge variant="outline">Available 3-70 mg</Badge>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Target weekly dose</CardTitle>
        <CardDescription>Use the recommended value from Dosing or enter a target manually.</CardDescription>
      </CardHeader>
      <CardContent class="flex flex-col gap-5">
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="flex flex-col gap-2 text-sm font-semibold">
            Original TWD (mg/wk)
            <input v-model="localOriginalTWD" type="number" min="0" max="70" step="0.5" class="min-h-11 rounded-xl border border-input bg-card px-3 shadow-sm" placeholder="Optional" />
          </label>
          <label class="flex flex-col gap-2 text-sm font-semibold">
            Target TWD (mg/wk)
            <input v-model="localTargetTWD" type="number" min="0" max="70" step="0.5" class="min-h-11 rounded-xl border border-input bg-card px-3 shadow-sm" placeholder="Enter target dose" @keyup.enter="findRegimens" />
          </label>
        </div>

        <fieldset>
          <legend class="mb-3 text-sm font-semibold">Available tablet strengths</legend>
          <div class="flex flex-wrap gap-2">
            <label v-for="strength in [2, 3, 5]" :key="strength" class="cursor-pointer">
              <input v-model="availableStrengths[strength]" type="checkbox" class="peer sr-only" />
              <span class="flex min-h-10 items-center gap-2 rounded-xl border border-border px-3 text-sm font-semibold text-muted-foreground transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"><Check :size="15" aria-hidden="true" /> {{ strength }} mg</span>
            </label>
          </div>
        </fieldset>

        <div class="flex flex-wrap justify-end gap-2">
          <Button variant="outline" @click="resetForm"><RotateCcw :size="16" aria-hidden="true" /> Reset</Button>
          <Button @click="findRegimens"><Search :size="16" aria-hidden="true" /> Find regimens</Button>
        </div>
      </CardContent>
    </Card>

    <Transition name="fade">
      <Card v-if="showResult">
        <CardHeader>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>{{ resultTitle }}</CardTitle>
            <Badge :variant="resultType">{{ percentChangeText || 'Result' }}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div v-if="foundRegimens.length > 0" class="grid gap-3 md:grid-cols-2">
            <div v-for="(regimen, index) in foundRegimens" :key="`${regimen.TWD}-${index}`" class="rounded-xl border border-border bg-muted/40 p-4">
              <p class="font-bold text-primary">Regimen {{ index + 1 }}</p>
              <ul class="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                <li v-if="regimen.Warfarin_2_mg && availableStrengths[2]"><strong class="text-foreground">2 mg:</strong> {{ regimen.Warfarin_2_mg }}</li>
                <li v-if="regimen.Warfarin_3_mg && availableStrengths[3]"><strong class="text-foreground">3 mg:</strong> {{ regimen.Warfarin_3_mg }}</li>
                <li v-if="regimen.Warfarin_5_mg && availableStrengths[5]"><strong class="text-foreground">5 mg:</strong> {{ regimen.Warfarin_5_mg }}</li>
              </ul>
            </div>
          </div>
          <p v-else class="rounded-xl border border-dashed border-border bg-muted/40 p-5 text-sm text-muted-foreground">Try another target dose or enable more tablet strengths.</p>
        </CardContent>
      </Card>
    </Transition>
  </div>
</template>
