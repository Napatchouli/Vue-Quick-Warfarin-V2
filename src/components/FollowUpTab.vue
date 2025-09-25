<script setup>
import { ref, computed } from 'vue';
import DosingEntryCard from './DosingEntryCard.vue'; // <-- 1. Import component ลูก

// ---- Reactive State ----
const dosingEntries = ref([
  { id: Date.now(), dosage: 3, tabletsPerDay: 1, days: { 0: false, 1: true, 2: true, 3: true, 4: true, 5: true, 6: false }, allDays: false }
]);
const startDate = ref(new Date().toISOString().split('T')[0]);
const endDate = ref(getEndDatePlus(28));
const dayLabels = { 0: 'อา', 1: 'จ', 2: 'อ', 3: 'พ', 4: 'พฤ', 5: 'ศ', 6: 'ส' };
const followup_date = {0: '1 week',1:'2 week', 2:'3 week', 3:'1 month',4:'3 month',5:'6 month'}
const selectedFollowUp = ref(''); // Add this to reactive state section

// ---- Functions ----
function addEntry() {
  dosingEntries.value.push({
    id: Date.now(),
    dosage: 3,
    tabletsPerDay: 0.5,
    days: { 0: false, 1: false, 2: false, 3: false, 4: false, 5: false, 6: false },
    allDays: false
  });
}

function removeEntry(id) {
  dosingEntries.value = dosingEntries.value.filter(entry => entry.id !== id);
}

function getEndDatePlus(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function calculateFollowUpDate(period) {
  if (!startDate.value) return;
  const start = new Date(startDate.value);
  switch (period) {
    case '1 week': start.setDate(start.getDate() + 7); break;
    case '2 week': start.setDate(start.getDate() + 14); break;
    case '3 week': start.setDate(start.getDate() + 21); break;
    case '1 month': start.setDate(start.getDate() + 30); break;
    case '3 month': start.setDate(start.getDate() + 90); break;
    case '6 month': start.setDate(start.getDate() + 180); break;
  }
  endDate.value = start.toISOString().split('T')[0];
}

// ---- Computed Properties (เหมือนเดิม) ----
const totalWeeklyDose = computed(() => {
  // Logic เหมือนเดิม
  return dosingEntries.value.reduce((total, entry) => {
    const weeklyDoseForEntry = Object.keys(entry.days).reduce((sum, dayIndex) => {
      return sum + (entry.days[dayIndex] ? (entry.dosage * entry.tabletsPerDay) : 0);
    }, 0);
    return total + weeklyDoseForEntry;
  }, 0);
});

const dispensingSummary = computed(() => {
  if (!startDate.value || !endDate.value || new Date(endDate.value) < new Date(startDate.value)) {
    return { error: 'กรุณาเลือกช่วงวันที่ให้ถูกต้อง' };
  }
  
  const summary = {};
  let currentDate = new Date(startDate.value);
  let end = new Date(endDate.value);
  
  while (currentDate <= end) {
    const dayOfWeek = currentDate.getDay();
    dosingEntries.value.forEach(entry => {
      if (entry.days[dayOfWeek]) {
        const dosage = entry.dosage;
        const tablets = parseFloat(entry.tabletsPerDay) || 0;
        // Create a unique key based on dosage and administration pattern
        const daysPattern = Object.entries(entry.days).map(([day, value]) => value ? '1' : '0').join('');
        const key = `${dosage}-${daysPattern}-${entry.tabletsPerDay}`;
        
        if (!summary[key]) {
          summary[key] = {
            totalTablets: 0,
            dosage: entry.dosage,
            tabletsPerDay: entry.tabletsPerDay,
            days: entry.days,
            allDays: entry.allDays
          };
        }
        summary[key].totalTablets += tablets;
      }
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return Object.values(summary).map(item => ({
    ...item,
    totalTablets: Math.ceil(item.totalTablets)
  }));
});

function getSelectedDaysText(entry) {
    if (entry.allDays) return 'ทุกวัน';
    const selected = Object.keys(entry.days)
                        .filter(dayIndex => entry.days[dayIndex])
                        .map(dayIndex => dayLabels[dayIndex]);
    return selected.length > 0 ? `ทุก ${selected.join(', ')}` : 'ไม่ระบุวัน';
}
</script>

<template>
  <div>
    <h2 class="text-xl font-bold text-blue-600 mb-4">TWD & Follow-up Calculator</h2>

    <div class="space-y-4 mb-6">
      <DosingEntryCard
        v-for="(entry, index) in dosingEntries"
        :key="entry.id"
        v-model="dosingEntries[index]"  
        :index="index"
        @remove="removeEntry"
      />
    </div>
    <div class="space-y-4 mb-6 flex flex-col items-center">
      <button 
                @click="addEntry" 
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2"
            >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
                </svg>
                <span>เพิ่มรายการยา</span>
            </button>

    </div>
    <div class="sticky top-0 bg-white z-10 py-4 shadow-sm border-b mb-6">
        <div class="flex justify-between items-center">
            <div class="flex-1">
                <div class="text-2xl font-bold text-blue-700">{{ totalWeeklyDose.toFixed(2) }} mg/wk</div>
                <div class="text-sm text-gray-500">Total Weekly Dose (TWD)</div>
            </div>
            
        </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 align-middle">
        <!-- Date Selection Column -->
        <div class="md:col-span-1 space-y-4">
            <div class="bg-white p-4 rounded-lg border shadow-sm">
                <h3 class="text-lg font-semibold text-blue-600 mb-4">ระยะเวลาการจ่ายยา</h3>
                
                <div class="space-y-4">
                    <div>
                        <label for="startDate" class="block text-sm font-medium text-gray-700">วันที่เริ่มต้น</label>
                        <input 
                            type="date" 
                            id="startDate" 
                            v-model="startDate" 
                            class="mt-1 w-full p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                        >
                    </div>

                    <div class="space-y-2">
                        <label class="block text-sm font-medium text-gray-700">ระยะเวลานัด</label>
                        <div class="grid grid-cols-2 gap-2">
                            <label v-for="(label, key) in followup_date" 
                                   :key="key" 
                                   class="cursor-pointer">
                                <input type="radio" 
                                       v-model="selectedFollowUp" 
                                       :value="label" 
                                       class="sr-only peer"
                                       @change="calculateFollowUpDate(label)">
                                <div class="px-3 py-2 border rounded-lg text-sm font-medium text-center transition-colors duration-200 
                                          peer-checked:bg-blue-600 peer-checked:text-white peer-checked:border-blue-600 
                                          hover:bg-gray-50">
                                    {{ label }}
                                </div>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label for="endDate" class="block text-sm font-medium text-gray-700">วันที่นัดติดตาม</label>
                        <input 
                            type="date" 
                            id="endDate" 
                            v-model="endDate" 
                            class="mt-1 w-full p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500"
                        >
                    </div>
                </div>
            </div>
        </div>
           <!-- Summary Panel -->
    <div class="bg-gray-800 p-6 rounded-xl border shadow-sm space-y-6">
        <h3 class="text-lg font-bold text-white">สรุปการจ่ายยา</h3>
        
        <div v-if="dispensingSummary.error" 
             class="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <div class="flex items-center">
                <svg class="h-5 w-5 text-red-500 mr-2" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                </svg>
                <p class="text-red-700">{{ dispensingSummary.error }}</p>
            </div>
        </div>

        <div v-else-if="dispensingSummary.length > 0" 
             class="space-y-4">
            <div v-for="item in dispensingSummary" 
                 :key="item.dosage" 
                 class="bg-white p-4 rounded-lg border shadow-sm">
                <div class="flex justify-between items-start">
                    <div class="space-y-1">
                        <h4 class="font-semibold text-gray-800">
                            Warfarin {{ item.dosage }} mg
                        </h4>
                        <p class="text-sm text-gray-600">
                            {{ item.tabletsPerDay }} เม็ด, {{ getSelectedDaysText(item) }}
                        </p>
                    </div>
                    <div class="text-right">
                        <div class="text-2xl font-bold text-blue-600">
                            {{ item.totalTablets }}
                        </div>
                        <div class="text-sm text-gray-500">เม็ด</div>
                    </div>
                </div>
            </div>
        </div>

        <div v-else 
             class="bg-gray-50 p-4 rounded-lg border border-dashed text-center text-gray-500">
            ไม่มีรายการยาที่ต้องจ่ายในช่วงวันที่เลือก
        </div>
    </div>


            </div>
        </div>
    

</template>