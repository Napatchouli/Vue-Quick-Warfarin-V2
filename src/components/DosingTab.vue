<script setup>
import { ref, computed, watch } from 'vue';
import warfarinDatabase from '../assets/Warfarin_DB_from_colab_V2.json';

const props = defineProps(['originalTWD', 'recommendedTWD']);
const emit = defineEmits(['update:originalTWD', 'update:recommendedTWD']);

const currentINR = ref(2.5);
const totalWarfarin = ref(21);
const resultMessage = ref('');
const resultType = ref('info');
const showResult = ref(true);
const adjustmentPercentage = ref(0);
const availableStrengths = ref({ 2: true, 3: true, 5: true });
const foundRegimens = ref([]);

const adjustmentOptions = [
  { label: '-10%', value: -10 },
  { label: '-7.5%', value: -7.5 },
  { label: '-5%', value: -5 },
  { label: '0%', value: 0 },
  { label: '+5%', value: 5 },
  { label: '+7.5%', value: 7.5 },
  { label: '+10%', value: 10 }
];

// Watch for changes in INR or totalWarfarin to auto-calculate
watch([currentINR, totalWarfarin], () => {
  if (currentINR.value && totalWarfarin.value) {
    calculateInrDosing();
  }
}, { immediate: true });

// Calculate adjusted dose based on percentage
const adjustedDose = computed(() => {
  if (!totalWarfarin.value) return null;
  const adjustedValue = totalWarfarin.value * (1 + adjustmentPercentage.value / 100);
  return Math.round(adjustedValue * 2) / 2;
});

function findMatchingRegimens(targetDose) {
  const selectedStrengths = Object.keys(availableStrengths.value)
    .filter(strength => availableStrengths.value[strength])
    .map(Number);

  if (selectedStrengths.length === 0) {
    return [];
  }

  // Find exact matches first
  let matches = warfarinDatabase.filter(regimen => {
    const isTwdMatch = regimen.TWD === targetDose;
    if (!isTwdMatch) return false;
    return regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength));
  });

  // If no exact matches, find closest matches within ±0.5 mg
  if (matches.length === 0) {
    matches = warfarinDatabase.filter(regimen => {
      const isTwdClose = Math.abs(regimen.TWD - targetDose) <= 0.5;
      if (!isTwdClose) return false;
      return regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength));
    });
  }

  return matches;
}

function calculateInrDosing() {
  const inr = parseFloat(currentINR.value);
  const twd = parseFloat(totalWarfarin.value);

  if (isNaN(inr) || isNaN(twd)) {
    resultMessage.value = 'กรุณากรอกข้อมูล INR และขนาดยาต่อสัปดาห์ให้ถูกต้อง';
    resultType.value = 'danger';
    showResult.value = true;
    return;
  }

  // ---- [โค้ดที่แก้ไข] เพิ่ม 2 บรรทัดนี้กลับเข้ามา ----
  let message = '';
  let alertType = 'info';
  // ---------------------------------------------

  let newDose_1 = twd;
  let newDose_2 = twd;

  // --- Logic การคำนวณ (เหมือนเดิม) ---
  if (inr < 1.5) {
    newDose_1 = twd * 1.10;
    newDose_2 = twd * 1.20;
    message = '<strong>Low INR detected!</strong> แนะนำให้เพิ่มขนาดยาต่อสัปดาห์ 10-20%.';
    alertType = 'warning';
  } else if (inr >= 1.5 && inr < 2.0) {
    newDose_1 = twd * 1.05;
    newDose_2 = twd * 1.10;
    message = '<strong>INR below target range.</strong> แนะนำให้เพิ่มขนาดยาต่อสัปดาห์ 5-10%.';
    alertType = 'warning';
  } else if (inr >= 2.0 && inr <= 3.0) {
    message = '<strong>INR within target range.</strong> ให้ใช้ขนาดยาเดิมต่อไป';
    alertType = 'success';
  } else if (inr > 3.0 && inr < 4.0) {
    newDose_1 = twd * 0.95;
    newDose_2 = twd * 0.90;
    message = '<strong>INR slightly elevated.</strong> แนะนำให้ลดขนาดยาต่อสัปดาห์ 5-10%.';
    alertType = 'warning';
  } else if (inr >= 4.0 && inr < 5.0) {
    newDose_1 = twd * 0.90;
    message = '<strong>High INR detected!</strong> แนะนำให้งดยา 1 วัน จากนั้นลดขนาดยาต่อสัปดาห์ลง 10%.';
    alertType = 'danger';
    newDose_2 = 0;
  } else if (inr >= 5.0 && inr < 9.0) {
    message = '<strong>Critical INR level!</strong> แนะนำให้งดยา 1-2 วัน และพิจารณาให้ Vitamin K1 1 mg ชนิดรับประทาน';
    alertType = 'danger';
  } else if (inr >= 9.0) {
    message = '<strong>Severe INR elevation!</strong> แนะนำให้ Vitamin K1 5-10 mg ชนิดรับประทาน';
    alertType = 'danger';
  }

  newDose_1 = Math.round(newDose_1 * 2) / 2;
  newDose_2 = Math.round(newDose_2 * 2) / 2;

  let resultHTML = `<p>${message}</p>`;
  resultHTML += `<p><strong>ขนาดยาเดิมต่อสัปดาห์:</strong> ${twd} mg</p>`;

  let targetDose;
  if (adjustmentPercentage.value !== 0) {
    targetDose = adjustedDose.value;
    resultHTML += `<p><strong>ขนาดยาใหม่ที่แนะนำ:</strong> ${targetDose} mg (${adjustmentPercentage.value > 0 ? '+' : ''}${adjustmentPercentage.value}%)</p>`;
  } else if ((inr < 2.0 && inr > 0) || (inr > 3.0 && inr < 4.0)) {
    const dose1_text = (inr < 2.0) ? newDose_1 : newDose_2;
    const dose2_text = (inr < 2.0) ? newDose_2 : newDose_1;
    targetDose = dose1_text;
    resultHTML += `<p><strong>ขนาดยาใหม่ที่แนะนำ:</strong> ${dose1_text} - ${dose2_text} mg</p>`;
  } else if (inr >= 4.0 && inr < 5.0) {
    targetDose = newDose_1;
    resultHTML += `<p><strong>ขนาดยาใหม่ที่แนะนำ:</strong> ${newDose_1} mg</p>`;
  }

  // Find matching regimens if we have a target dose
  if (targetDose) {
    foundRegimens.value = findMatchingRegimens(targetDose);
    if (foundRegimens.value.length > 0) {
      resultHTML += '<div class="mt-4"><strong>รูปแบบการจัดยาที่แนะนำ:</strong></div>';
      foundRegimens.value.forEach((regimen, index) => {
        resultHTML += `<div class="mt-2 pl-4">
          <div class="font-medium">Regimen #${index + 1}</div>
          <ul class="list-disc list-inside">
            ${regimen.Warfarin_2_mg && availableStrengths.value[2] ? `<li>Warfarin 2 mg: ${regimen.Warfarin_2_mg}</li>` : ''}
            ${regimen.Warfarin_3_mg && availableStrengths.value[3] ? `<li>Warfarin 3 mg: ${regimen.Warfarin_3_mg}</li>` : ''}
            ${regimen.Warfarin_5_mg && availableStrengths.value[5] ? `<li>Warfarin 5 mg: ${regimen.Warfarin_5_mg}</li>` : ''}
          </ul>
        </div>`;
      });
    }
  }

  emit('update-shared-twds', {
    originalTWD: twd,
    recommendedTWD: newDose_1
  });

  resultMessage.value = resultHTML;
  resultType.value = alertType;
  showResult.value = true;
}

function resetForm() {
    currentINR.value = null;
    totalWarfarin.value = null;
    adjustmentPercentage.value = 0;
    showResult.value = false;
    foundRegimens.value = [];
    availableStrengths.value = { 2: true, 3: true, 5: true };
    emit('update-shared-twds', {
        originalTWD: null,
        recommendedTWD: null
    });
}

const alertClasses = computed(() => {
  return {
    'bg-blue-100 border-blue-500 text-blue-700': resultType.value === 'info',
    'bg-green-100 border-green-500 text-green-700': resultType.value === 'success',
    'bg-yellow-100 border-yellow-500 text-yellow-700': resultType.value === 'warning',
    'bg-red-100 border-red-500 text-red-700': resultType.value === 'danger',
  };
});
</script>

<template>
  <div>
    <div class="flex gap-2">
      <h2 class="text-xl font-bold text-blue-600 mb-4">Dosing Calculator</h2>
      <h3 class="text-xl font-light text-gray-500 mb-4">Available 3-70 mg</h3>
    </div>

    <div class="mb-6">
      <label class="block text-sm font-medium text-gray-500 mb-2">Available Strength</label>
      <div class="flex items-center gap-4 sm:gap-6">
        <label v-for="strength in [2, 3, 5]" :key="strength" class="flex items-center space-x-2 cursor-pointer">
          <input 
            type="checkbox"
            :id="'w' + strength"
            v-model="availableStrengths[strength]"
            class="h-5 w-5 rounded border-gray-300 text-blue-600 accent-blue-600 focus:ring-blue-500"
          />
          <span class="text-gray-700">{{ strength }} mg</span>
        </label>
      </div>
    </div>

    <div class="space-y-6">
      <div>
        <div class="flex justify-between items-center mb-2">
          <label for="currentINR" class="block text-sm font-medium text-gray-700">Current INR</label>
          <input
            type="number"
            v-model.number="currentINR"
            class="w-24 px-3 py-1 text-right border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            min="0.5"
            max="10"
            step="0.1"
          />
        </div>
        <input
          type="range"
          id="currentINR"
          v-model.number="currentINR"
          min="0.5"
          max="10"
          step="0.1"
          class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          @input="currentINR = Number(currentINR).toFixed(2)"
        />
        <div class="flex justify-between text-xs text-gray-500 mt-1">
          <span>0.5</span>
          <span>10.0</span>
        </div>
      </div>

      <div>
        <div class="flex justify-between items-center mb-2">
          <label for="totalWarfarin" class="block text-sm font-medium text-gray-700">Total Warfarin (mg/wk)</label>
          <input
            type="number"
            v-model.number="totalWarfarin"
            class="w-24 px-3 py-1 text-right border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            min="0"
            max="70"
            step="0.5"
          />
        </div>
        <input
          type="range"
          id="totalWarfarin"
          v-model.number="totalWarfarin"
          min="0"
          max="70"
          step="0.5"
          class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div class="flex justify-between text-xs text-gray-500 mt-1">
          <span>0 mg</span>
          <span>70 mg</span>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Quick Adjustment</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="option in adjustmentOptions"
            :key="option.value"
            @click="adjustmentPercentage = option.value"
            class="px-3 py-1.5 border rounded-full text-sm font-medium transition-colors duration-200"
            :class="adjustmentPercentage === option.value ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-100'"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div class="flex items-center justify-center">
        <button
          @click="resetForm"
          class="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          Reset
        </button>
      </div>
    </div>

    <Transition name="fade">
      <div
        v-if="showResult"
        class="mt-6 p-4 border-l-4 rounded-r-lg"
        :class="alertClasses"
        role="alert"
        v-html="resultMessage"
      >
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* CSS สำหรับ Transition การแสดงผลลัพธ์ */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>