<template>
  <section class="py-6 px-1" aria-labelledby="pain-points-heading">
    <div class="mb-5 text-center px-2">
      <h2 id="pain-points-heading" class="text-xl font-extrabold text-slate-900 leading-tight">
        Solusi Tepat Untuk Kamu yang Punya Masalah Ini 👇
      </h2>
    </div>
    <div class="grid gap-3">
      
      <!-- Gamer -->
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-center relative overflow-hidden group">
        <div class="absolute right-0 top-0 w-12 h-full bg-gradient-to-l from-red-50 to-transparent"></div>
        <div class="bg-red-50 p-2.5 rounded-lg text-red-500 shrink-0">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="12" x2="10" y2="12"></line><line x1="8" y1="10" x2="8" y2="14"></line><line x1="15" y1="13" x2="15.01" y2="13"></line><line x1="18" y1="11" x2="18.01" y2="11"></line><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"></path></svg>
        </div>
        <div class="min-w-0 z-10">
          <h3 class="font-bold text-slate-900 text-base">Gamer</h3>
          <p class="text-sm text-slate-700">Ping 999ms? Kalah rank?</p>
        </div>
      </div>

      <!-- Streaming / WFH -->
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-center relative overflow-hidden group">
        <div class="absolute right-0 top-0 w-12 h-full bg-gradient-to-l from-amber-50 to-transparent"></div>
        <div class="bg-amber-50 p-2.5 rounded-lg text-amber-500 shrink-0">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line><polygon points="10 8 15 10 10 12 10 8"></polygon></svg>
        </div>
        <div class="min-w-0 z-10">
          <h3 class="font-bold text-slate-900 text-base">Streaming / WFH</h3>
          <p class="text-sm text-slate-700">Zoom patah? Netflix buffering?</p>
        </div>
      </div>

      <!-- Smart Home -->
      <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-center relative overflow-hidden group">
        <div class="absolute right-0 top-0 w-12 h-full bg-gradient-to-l from-blue-50 to-transparent"></div>
        <div class="bg-blue-50 p-2.5 rounded-lg text-blue-600 shrink-0">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        </div>
        <div class="min-w-0 z-10">
          <h3 class="font-bold text-slate-900 text-base">Smart Home</h3>
          <p class="text-sm text-slate-700">CCTV garasi offline?</p>
        </div>
      </div>

    </div>
  </section>
</template>

<script setup lang="ts">
// AeroLink Pain Points Component
</script>

<style scoped>
.grid {
  display: grid;
}
.gap-3 {
  gap: 0.75rem;
}
/* Remaining styling handled by global Tailwind-like classes already defined in main.css */
</style>
