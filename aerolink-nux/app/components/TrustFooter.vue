<template>
  <footer class="section trust-footer" role="contentinfo" aria-label="Informasi pembayaran dan kepercayaan">
    <!-- COD Badge -->
    <div class="trust-footer__cod text-center">
      <div class="cod-badge" role="img" aria-label="Bisa bayar di tempat, COD tersedia">
        <span class="cod-badge__icon" aria-hidden="true">🚚</span>
        <div class="cod-badge__text">
          <span class="cod-badge__title font-bold">COD</span>
          <span class="cod-badge__subtitle text-xs">BAYAR SAAT BARANG SAMPAI</span>
        </div>
      </div>
      <p class="text-xs text-muted mt-2">ATAU TRANSFER DENGAN AMAN MELALUI:</p>
    </div>

    <!-- Payment Methods -->
    <div class="payment-methods" role="list" aria-label="Metode pembayaran yang diterima">
      <div v-for="(bank, i) in banks" :key="i" class="payment-bank" role="listitem" :aria-label="bank.name">
        <span class="payment-bank__name font-bold" :style="{ color: bank.color }">
          {{ bank.label }}
        </span>
      </div>
    </div>

    <!-- Quality guarantees -->
    <div class="quality-section text-center">
      <h3 class="quality-section__title">KUALITAS DAN PELAYANAN TERJAMIN</h3>
      <div class="quality-badges" role="list" aria-label="Jaminan kualitas">
        <div v-for="(q, i) in qualityItems" :key="i" class="quality-item" role="listitem">
          <span class="quality-item__icon" aria-hidden="true">{{ q.icon }}</span>
          <span class="quality-item__label text-xs font-semi">{{ q.label }}</span>
        </div>
      </div>
      <p class="text-danger font-bold text-sm mt-3">JANGAN SAMPAI TERTIPU BARANG KW!</p>
    </div>

    <!-- Copyright -->
    <div class="trust-footer__copyright text-center text-xs text-muted">
      <p>© {{ currentYear }} Aid Tech Hearing Aid. Semua hak dilindungi.</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const currentYear = new Date().getFullYear()

const banks = [
  { name: 'BCA', label: 'BCA', color: '#0060AE' },
  { name: 'BNI', label: 'BNI', color: '#F15A24' },
  { name: 'Mandiri', label: 'mandiri', color: '#003868' },
  { name: 'BRI', label: 'BRI', color: '#00529C' },
  { name: 'JAGO', label: 'Jago', color: '#FE5000' },
]

const qualityItems = [
  { icon: '📦', label: 'PACKING AMAN' },
  { icon: '🛒', label: 'BELANJA AMAN' },
  { icon: '✅', label: 'BARANG ORIGINAL' },
  { icon: '🚀', label: 'PENGIRIMAN CEPAT' },
]
</script>

<style scoped>
.trust-footer {
  background: var(--surface);
  padding-bottom: var(--space-12);
}
.mt-2 { margin-top: var(--space-2); }
.mt-3 { margin-top: var(--space-3); }

/* ── COD Badge ── */
.cod-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  background: linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 100%);
  border: 2px solid #F59E0B;
  border-radius: var(--radius-full);
  padding: var(--space-2) var(--space-5);
  margin-bottom: var(--space-3);
}
.cod-badge__icon {
  font-size: 1.5rem;
}
.cod-badge__text {
  text-align: left;
}
.cod-badge__title {
  display: block;
  color: var(--accent-dark);
  font-size: 1rem;
}
.cod-badge__subtitle {
  display: block;
  color: var(--text-muted);
}

/* ── Payment Methods ── */
.payment-methods {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: var(--space-4);
  padding: var(--space-4) 0;
  margin-bottom: var(--space-6);
}
.payment-bank {
  padding: var(--space-2) var(--space-3);
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}
.payment-bank__name {
  font-size: 0.8125rem;
  letter-spacing: 0.03em;
}

/* ── Quality ── */
.quality-section {
  padding: var(--space-6) 0;
}
.quality-section__title {
  font-size: 1.125rem;
  margin-bottom: var(--space-4);
  color: var(--text);
}
.quality-badges {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}
.quality-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-3);
  background: var(--primary-50);
  border-radius: var(--radius-md);
  border: 1px solid var(--primary-light);
}
.quality-item__icon {
  font-size: 1.5rem;
}

/* Copyright */
.trust-footer__copyright {
  margin-top: var(--space-8);
  padding-top: var(--space-4);
  border-top: 1px solid var(--border);
}
</style>
