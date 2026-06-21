<template>
  <section class="section section--blue-bg benefits" aria-labelledby="benefits-title">
    <div class="text-center mb-6">
      <h2 id="benefits-title" class="text-2xl font-black text-slate-800 tracking-tight">Kekuatan AeroLink</h2>
      <p class="text-xs text-slate-600 mt-1 font-medium">Hasil nyata setelah pemasangan</p>
    </div>

    <ul class="benefits__grid" role="list" aria-label="Daftar keunggulan AeroLink">
      <li v-for="(b, i) in benefits" :key="i" class="benefit-card card group" role="listitem">
        <div class="benefit-card__icon-wrap">
          <span class="benefit-card__icon" aria-hidden="true">{{ b.icon }}</span>
        </div>
        <div class="benefit-card__content">
          <h3 class="benefit-card__title">{{ b.title }}</h3>
          <p class="benefit-card__text">{{ b.text }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
const benefits = [
  { 
    icon: '🧱', 
    title: 'Tembus Halangan Semen!',
    text: 'Mengandalkan antena internal berdaya tembus tinggi, sinyal dijamin tetap stabil walau terhalang dinding tebal.' 
  },
  { 
    icon: '📏', 
    title: 'Jangkauan Lebar 50 Meter',
    text: 'Satu alat menduplikasi pancaran sinyal WiFi berkali lipat. Koneksi stabil sampai ke garasi atau teras luar.' 
  },
  { 
    icon: '📶', 
    title: 'Dual Mode Stability',
    text: 'Mendukung mode Repeater dan AP untuk fleksibilitas maksimal sesuai kebutuhan denah rumah Anda.' 
  },
  { 
    icon: '⚡', 
    title: 'Kecepatan 300Mbps',
    text: 'Bukan sekadar konek, tapi kencang! Nonton Netflix 4K atau mabar Mobile Legends tanpa putus-putus.' 
  }
]
</script>

<style scoped>
.section--blue-bg {
  background: #f0f7ff;
}
.benefits__grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}
.benefit-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);
  padding: var(--space-4);
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 1rem;
  transition: all 0.3s ease;
}
.benefit-card:hover {
  border-color: #bfdbfe;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.05);
}
.benefit-card__icon-wrap {
  width: 48px;
  height: 48px;
  border-radius: 0.75rem;
  background: #eff6ff;
  border: 1px solid #dbeafe;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.benefit-card__icon {
  font-size: 1.5rem;
  line-height: 1;
}
.benefit-card__title {
  font-weight: 800;
  font-size: 0.875rem;
  color: #1e293b;
  margin-bottom: 2px;
}
.benefit-card__text {
  font-size: 0.75rem;
  color: #475569;
  line-height: 1.5;
}
</style>
