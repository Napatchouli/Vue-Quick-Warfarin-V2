<script setup>
import { BookOpen, Info } from '@lucide/vue';
import Badge from './ui/Badge.vue';
import Card from './ui/Card.vue';
import CardContent from './ui/CardContent.vue';
import CardDescription from './ui/CardDescription.vue';
import CardHeader from './ui/CardHeader.vue';
import CardTitle from './ui/CardTitle.vue';

const guidelines = [
  { inr: '< 1.5', management: '+ 10-20 %' },
  { inr: '1.5-1.9', management: '+ 5-10 %' },
  { inr: '2.0-3.0', management: 'continue same dose' },
  { inr: '3.1-3.9', management: '- 5-10 %' },
  { inr: '4.0-4.9', management: 'Hold for 1 day then -10 %' },
  { inr: '5.0-8.9 (no bleeding)', management: 'Hold 1-2 doses, Vit.K1 1 mg orally' },
  { inr: '> 9.0 (no bleeding)', management: 'Vit.K1 5-10 mg Orally' },
  { inr: 'Major Bleeding with Any INR', management: 'Vit.K1 10 mg IV + FFP, repeat Vit.K1 q 12 hr if needed' },
];
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div class="flex items-start gap-3">
        <div class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <BookOpen :size="22" aria-hidden="true" />
        </div>
        <div>
          <h2 class="text-2xl font-extrabold tracking-tight">Warfarin guideline</h2>
          <p class="mt-1 text-sm text-muted-foreground">Quick reference for INR management conversations.</p>
        </div>
      </div>
      <Badge variant="outline">Reference only</Badge>
    </div>

    <Card class="overflow-hidden">
      <CardHeader class="border-b border-border bg-muted/50">
        <CardTitle>INR management overview</CardTitle>
        <CardDescription>Use local protocol and patient context before acting on any row.</CardDescription>
      </CardHeader>
      <CardContent class="p-0">
        <div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <caption class="sr-only">Warfarin INR management guideline</caption>
            <thead class="bg-primary text-primary-foreground">
              <tr>
                <th scope="col" class="px-5 py-3 font-semibold">INR</th>
                <th scope="col" class="px-5 py-3 font-semibold">Management</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr v-for="item in guidelines" :key="item.inr" class="transition-colors hover:bg-muted/50">
                <th scope="row" class="whitespace-nowrap px-5 py-4 font-semibold text-primary">{{ item.inr }}</th>
                <td class="px-5 py-4 text-foreground">{{ item.management }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <div class="flex items-start gap-3 rounded-2xl border border-warning/25 bg-warning/10 p-4 text-sm text-warning-foreground">
      <Info :size="18" class="mt-0.5 shrink-0" aria-hidden="true" />
      <p>These rows are a quick reference, not a substitute for assessment of bleeding, indication, interactions, and local policy.</p>
    </div>
  </div>
</template>
