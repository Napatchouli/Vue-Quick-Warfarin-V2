<script setup>
import { ExternalLink, HeartPulse, Mail, ShieldCheck } from '@lucide/vue';
import Badge from './ui/Badge.vue';
import Card from './ui/Card.vue';
import CardContent from './ui/CardContent.vue';
import CardDescription from './ui/CardDescription.vue';
import CardHeader from './ui/CardHeader.vue';
import CardTitle from './ui/CardTitle.vue';

const relatedProjects = [
  ['Emergency Box Recorder', 'https://script.google.com/macros/s/AKfycbwRdXgYAyu1HGD53V39Ste6-uk7MMaxZtB11Blo4aQvQO0ijlx_iyL-ZVhiCUaP8BFqAA/exec'],
  ["Chaibadan Hospital's DIS center", 'https://sites.google.com/view/cbd-dis-center/'],
  ['Norepinephrine Calculator', 'https://script.google.com/macros/s/AKfycbztTnHUJ4ameOG37Zq-H_5zvR7MFrROQCdmFtzhfHoVzbP_CLT8-RVEebvdm7dungH1pg/exec'],
  ['Fluid Calculator', 'https://script.google.com/macros/s/AKfycbyIepvlBaArfrAQNtzmmyoBpxAR5D-8meUTGd2l06q7xWK8zzyuaGUI80mUPrkZI8LJew/exec'],
];
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-start gap-3">
      <div class="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <HeartPulse :size="22" aria-hidden="true" />
      </div>
      <div>
        <h2 class="text-2xl font-extrabold tracking-tight">About this tool</h2>
        <p class="mt-1 text-sm text-muted-foreground">A lightweight clinical companion for clearer warfarin planning.</p>
      </div>
    </div>

    <div class="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <Badge variant="danger" class="w-fit">Purpose</Badge>
          <CardTitle>Designed for safer conversations</CardTitle>
          <CardDescription>Quick Warfarin turns INR and weekly-dose inputs into a visible plan that can be checked with local clinical practice.</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-4 text-sm leading-6 text-muted-foreground">
          <p>The tool helps organize dose adjustment, tablet combinations, and follow-up dispensing windows. It does not replace clinical judgment.</p>
          <div class="flex items-start gap-3 rounded-2xl bg-muted p-4 text-foreground">
            <ShieldCheck :size="19" class="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
            <p>Confirm the final dose against patient-specific factors, bleeding status, interactions, and the current local protocol.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reference and history</CardTitle>
          <CardDescription>Medication regimen data is maintained as a local bundled reference.</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-3 text-sm leading-6 text-muted-foreground">
          <p>Original version: <a class="font-semibold text-primary underline-offset-4 hover:underline" href="https://napatchouli.github.io/Demo/" target="_blank" rel="noopener noreferrer">Quick Warfarin V.1</a></p>
          <p>Reference contributors: Pharmacy teams at Chaibadan Hospital and Siriraj Hospital.</p>
          <p>Developer: ภก.ณภัทร สัมพัทธ์พงศ์ · โรงพยาบาลชัยบาดาล</p>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle>Other projects</CardTitle>
        <CardDescription>Related tools and services.</CardDescription>
      </CardHeader>
      <CardContent class="grid gap-3 sm:grid-cols-2">
        <a v-for="[label, href] in relatedProjects" :key="href" :href="href" target="_blank" rel="noopener noreferrer" class="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted">
          <span>{{ label }}</span>
          <ExternalLink :size="16" class="shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </CardContent>
    </Card>

    <div class="flex flex-wrap gap-3">
      <a href="mailto:n.sampatpong@gmail.com" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted">
        <Mail :size="17" class="text-primary" aria-hidden="true" />
        Contact developer
      </a>
      <a href="https://www.facebook.com/napat.sampatpong" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-muted">
        <ExternalLink :size="17" class="text-primary" aria-hidden="true" />
        Facebook
      </a>
    </div>
  </div>
</template>
