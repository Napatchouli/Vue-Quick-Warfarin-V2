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
const availableStrengths = ref({ 2: true, 3: true, 5: true });
const foundRegimens = ref([]);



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

function findMatchingRegimens(minDose, maxDose) {
  const selectedStrengths = Object.keys(availableStrengths.value)
    .filter(strength => availableStrengths.value[strength])
    .map(Number);

  if (selectedStrengths.length === 0) {
    return [];
  }

  // Find all matches within the range (including ±0.5 mg tolerance)
  return warfarinDatabase.filter(regimen => {
    const isWithinRange = regimen.TWD >= minDose - 0.5 && regimen.TWD <= maxDose + 0.5;
    if (!isWithinRange) return false;
    return regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength));
  });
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
  if ((inr < 2.0 && inr > 0) || (inr > 3.0 && inr < 4.0)) {
    const dose1_text = (inr < 2.0) ? newDose_1 : newDose_2;
    const dose2_text = (inr < 2.0) ? newDose_2 : newDose_1;
    targetDose = dose1_text;
    resultHTML += `<p><strong>ขนาดยาใหม่ที่แนะนำ:</strong> ${dose1_text} - ${dose2_text} mg</p>`;
  } else if (inr >= 4.0 && inr < 5.0) {
    targetDose = newDose_1;
    resultHTML += `<p><strong>ขนาดยาใหม่ที่แนะนำ:</strong> ${newDose_1} mg</p>`;
  }

  // Find matching regimens within the recommended range
  let minDose = targetDose;
  let maxDose = targetDose;
  
  // If there's a range (e.g., from INR < 2.0 or > 3.0 cases)
  if ((inr < 2.0 && inr > 0) || (inr > 3.0 && inr < 4.0)) {
    minDose = Math.min(newDose_1, newDose_2);
    maxDose = Math.max(newDose_1, newDose_2);
  }

  if (targetDose) {
    foundRegimens.value = warfarinDatabase.filter(regimen => {
      const selectedStrengths = Object.keys(availableStrengths.value)
        .filter(strength => availableStrengths.value[strength])
        .map(Number);
      
      if (selectedStrengths.length === 0) return false;
      
      const isWithinRange = regimen.TWD >= minDose - 0.5 && regimen.TWD <= maxDose + 0.5;
      return isWithinRange && regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength));
    });

    // Sort regimens by proximity to target dose
    foundRegimens.value.sort((a, b) => Math.abs(a.TWD - targetDose) - Math.abs(b.TWD - targetDose));

    // Clear previous regimens if no target dose
    if (!targetDose) {
      foundRegimens.value = [];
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
    showResult.value = false;
    foundRegimens.value = [];
    availableStrengths.value = { 2: true, 3: true, 5: true };
    emit('update-shared-twds', {
        originalTWD: null,
        recommendedTWD: null
    });
}

const calculatePercentChange = (regimenTWD, originalTWD) => {
  const percentChange = (regimenTWD / originalTWD) * 100;
  if (percentChange > 100) {
    return '+' + parseFloat(percentChange - 100).toFixed(2);
  } else {
    return '-' + parseFloat(100 - percentChange).toFixed(2);
  }
};



// Function to find regimens within a dose range
const findRegimensInRange = (minDose, maxDose, targetDose) => {
  const selectedStrengths = Object.keys(availableStrengths.value)
    .filter(strength => availableStrengths.value[strength])
    .map(Number);

  if (selectedStrengths.length === 0) return [];

  const matches = warfarinDatabase.filter(regimen => {
    const isWithinRange = regimen.TWD >= minDose - 0.5 && regimen.TWD <= maxDose + 0.5;
    return isWithinRange && regimen.AvailableStrengths.every(strength => selectedStrengths.includes(strength));
  });

  // Sort by proximity to target dose
  return matches.sort((a, b) => Math.abs(a.TWD - targetDose) - Math.abs(b.TWD - targetDose));
};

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
            class="w-24 px-3 py-1 text-right font-bold text-white bg-blue-500 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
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
          <span>5.0</span>
          <span>10.0</span>
        </div>
      </div>

      <div>
        <div class="flex justify-between items-center mb-2">
          <label for="totalWarfarin" class="block text-sm font-medium text-gray-700">Total Warfarin (mg/wk)</label>
          <input
            type="number"
            v-model.number="totalWarfarin"
            class="w-24 px-3 py-1 text-right font-bold text-white bg-blue-500 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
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
          <span>35 mg</span>
          <span>70 mg</span>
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
      >
        <div v-html="resultMessage"></div>
        
        <!-- Regimen Cards -->
        <div v-if="foundRegimens.length > 0" class="mt-4">
          <div class="font-bold mb-4">รูปแบบการจัดยาที่แนะนำ:</div>
          <div class="space-y-4">
            <div v-for="(regimen, index) in foundRegimens" 
                 :key="index"
                 class="border border-gray-200 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
              <h4 class="font-bold text-blue-600 mb-2">
                Regimen #{{ index + 1 }} : {{ regimen.TWD }} mg/wk ; 
                ({{ calculatePercentChange(regimen.TWD, totalWarfarin) }}%)
              </h4>
              <ul class="list-disc list-inside text-gray-600 space-y-1">
                <li v-if="regimen.Warfarin_2_mg && availableStrengths[2]">
                  <strong>Warfarin 2 mg:</strong> {{ regimen.Warfarin_2_mg }}
                </li>
                <li v-if="regimen.Warfarin_3_mg && availableStrengths[3]">
                  <strong>Warfarin 3 mg:</strong> {{ regimen.Warfarin_3_mg }}
                </li>
                <li v-if="regimen.Warfarin_5_mg && availableStrengths[5]">
                  <strong>Warfarin 5 mg:</strong> {{ regimen.Warfarin_5_mg }}
                </li>
              </ul>

            </div>
          </div>
        </div>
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