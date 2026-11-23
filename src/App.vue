<script setup>
import { ref, shallowRef } from 'vue';
import { Activity, BookOpen, CalendarClock, Calculator, Info, Pill, ShieldCheck , HeartPulse } from '@lucide/vue';
import GuidelineTab from './components/GuidelineTab.vue';
import DosingTab from './components/DosingTab.vue';
import TwdDesignTab from './components/TwdDesignTab.vue';
import FollowUpTab from './components/FollowUpTab.vue';
import About from './components/About.vue';
import Badge from './components/ui/Badge.vue';
import Button from './components/ui/Button.vue';
import Card from './components/ui/Card.vue';
import CardContent from './components/ui/CardContent.vue';

const tabs = [
  { name: 'Guideline', label: 'Guideline', icon: BookOpen, component: GuidelineTab },
  { name: 'Dosing', label: 'Dosing', icon: Calculator, component: DosingTab },
  { name: 'Tablet cal', label: 'Follow-up', icon: CalendarClock, component: FollowUpTab },
  { name: 'TWD Design', label: 'TWD Design', icon: Pill, component: TwdDesignTab },
  { name: 'Info', label: 'Info', icon: Info, component: About },
];

const activeTabName = ref('Guideline');
const activeTab = shallowRef(GuidelineTab);
const sharedOriginalTWD = ref(null);
const sharedRecommendedTWD = ref(null);

function selectTab(tab) {
  activeTabName.value = tab.name;
  activeTab.value = tab.component;
}

function updateSharedTWDs({ originalTWD, recommendedTWD }) {
  sharedOriginalTWD.value = originalTWD;
  sharedRecommendedTWD.value = recommendedTWD;
}
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <header class="border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div class="flex min-w-0 items-center gap-3">
          <div class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <HeartPulse  :size="23" aria-hidden="true" />
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h1 class="truncate text-lg font-extrabold tracking-tight sm:text-xl">Quick Warfarin</h1>
              <Badge variant="outline" class="hidden sm:inline-flex">V2.3</Badge>
            </div>
            <p class="truncate text-xs text-muted-foreground sm:text-sm">Clinical dosing companion · Thai-first interface</p>
          </div>
        </div>
        <Badge variant="success" class="shrink-0">
          <Activity :size="14" aria-hidden="true" />
          Local tool
        </Badge>
      </div>
    </header>

    <main class="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-10 lg:px-8">
      <section class="mb-6 rounded-3xl border border-primary/15 bg-gradient-to-br from-white via-white to-muted p-5 shadow-sm sm:p-7">
        <div class="max-w-3xl">
          <Badge variant="danger" class="mb-3">Warfarin safety workspace</Badge>
          <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">Make the next dose decision clearer.</h2>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Use the calculator, regimen library, and follow-up planner in one focused workspace. Always confirm the final plan against your local clinical protocol.
          </p>
        </div>
      </section>

      <nav class="mb-5 hidden gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2 md:flex" role="tablist" aria-label="Quick Warfarin sections">
        <Button
          v-for="tab in tabs"
          :key="tab.name"
          :variant="activeTabName === tab.name ? 'default' : 'ghost'"
          class="min-w-32 flex-1 justify-start"
          role="tab"
          :aria-selected="activeTabName === tab.name"
          @click="selectTab(tab)"
        >
          <component :is="tab.icon" :size="17" aria-hidden="true" />
          <span class="truncate">{{ tab.label }}</span>
        </Button>
      </nav>

      <Card class="overflow-hidden shadow-md shadow-primary/5">
        <CardContent class="p-4 sm:p-7">
          <Transition name="fade" mode="out-in">
            <KeepAlive>
              <component
                :is="activeTab"
                :originalTWD="sharedOriginalTWD"
                :recommendedTWD="sharedRecommendedTWD"
                @update-shared-twds="updateSharedTWDs"
              />
            </KeepAlive>
          </Transition>
        </CardContent>
      </Card>
    </main>

    <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-8px_30px_rgba(125,25,36,0.08)] backdrop-blur md:hidden" role="tablist" aria-label="Quick Warfarin sections">
      <div class="mx-auto flex max-w-lg justify-around gap-1">
        <button
          v-for="tab in tabs"
          :key="`${tab.name}-mobile`"
          type="button"
          class="flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/20"
          :class="activeTabName === tab.name ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'"
          role="tab"
          :aria-selected="activeTabName === tab.name"
          @click="selectTab(tab)"
        >
          <component :is="tab.icon" :size="18" aria-hidden="true" />
          <span>{{ tab.label }}</span>
        </button>
      </div>
    </nav>
  </div>
</template>
