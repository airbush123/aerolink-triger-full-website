<template>
  <section class="section section--teal-bg package" aria-labelledby="package-title">
    <!-- USP Row -->
    <div class="text-center">
      <h2 id="package-title">Mengapa Harus Memilih Hearing Aid?</h2>
    </div>
    
    <ul class="usp-list" role="list" aria-label="Keunggulan produk">
      <li v-for="(u, i) in usps" :key="i" class="check-item" role="listitem">
        <div class="check-item__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <span>{{ u }}</span>
      </li>
    </ul>

    <!-- Product Collage Image (shown after the last USP) -->
    <div class="product-collage">
      <img
        src="/images/product-collage.webp"
        alt="Paket Hearing Aid: alat bantu dengar, ear fitting, dan charger"
        class="product-collage__img"
        width="400"
        height="400"
        loading="lazy"
      />
    </div>

    <!-- Guarantee Badge -->
    <div class="guarantee-badge card text-center" role="img" aria-label="Garansi 100% uang kembali jika barang tidak sampai">
      <div class="guarantee-badge__icon" aria-hidden="true">🛡️</div>
      <p class="font-bold text-primary">GARANSI 100% UANG KEMBALI</p>
      <p class="text-xs text-muted">Jika barang tidak sampai, tanpa kirim balik, tanpa nota. Langsung kami ganti baru.</p>
    </div>

    <!-- Package Contents -->
    <div class="package-box card">
      <h3 class="package-box__title text-center">
        <span class="badge badge--primary">Paket Lengkap</span>
      </h3>
      <p class="text-center text-sm text-muted mb-4">Isi dalam setiap 1 Paket Hearing Aid:</p>
      <ul class="package-items" role="list" aria-label="Isi paket hearing aid">
        <li v-for="(item, i) in packageItems" :key="i" class="package-item" role="listitem">
          <span class="package-item__qty" aria-hidden="true">{{ item.qty }}</span>
          <span>{{ item.name }}</span>
        </li>
      </ul>
    </div>

    <!-- Pricing -->
    <div class="pricing card text-center" id="pricing" aria-labelledby="pricing-heading">
      <div class="badge badge--accent mb-3">Promo Spesial Hari Ini</div>
      <h3 id="pricing-heading" class="pricing__name">
        Alat Bantu Dengar – Hearing Aid
      </h3>
      <p class="pricing__normal text-sm">
        Harga normal: <s class="text-danger">Rp399.000</s>
      </p>
      <div class="pricing__promo" aria-live="polite">
        <span class="text-sm text-muted">Harga Promo</span>
        <span class="pricing__price text-accent">Rp295.000</span>
      </div>
      <div class="badge badge--primary mt-2">🚚 Gratis Ongkir Jawa</div>
    </div>
  </section>
</template>

<script setup lang="ts">
const { openForm } = useModal()
const usps = [
  'Kualitas Premium',
  'Suara jelas bisa diatur sampai 129 dB',
  'Terdapat penyimpanan dan gantungan jadi tidak mudah hilang',
  'Tanpa perlu kabel',
  'Baterai bisa di cas kembali',
  'Daya tahan kuat, bisa untuk 8-9 jam pemakaian',
  'Bergaransi resmi hingga 90 hari',
]

const packageItems = [
  { qty: '1x', name: 'Hearing Aid' },
  { qty: '4x', name: 'Silikon Earcup Pengganti' },
  { qty: '1x', name: 'Charger' },
  { qty: '1x', name: 'Tali Gantungan' },
  { qty: '1x', name: 'Pengatur Volume' },
  { qty: '1x', name: 'Panduan Penggunaan' },
]
</script>

<style scoped>
.package h2 {
  margin-bottom: var(--space-4);
}
.usp-list {
  margin-bottom: var(--space-4);
}
.usp-list .check-item span {
  font-weight: 500;
  font-size: 0.9375rem;
}

/* Product Collage */
.product-collage {
  margin-bottom: var(--space-4);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.product-collage__img {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}

/* Guarantee */
.guarantee-badge {
  margin-bottom: var(--space-4);
  border: 2px solid var(--primary-light);
  padding: var(--space-6) var(--space-5);
}
.guarantee-badge__icon {
  font-size: 2.5rem;
  margin-bottom: var(--space-2);
}

/* Package box */
.package-box {
  margin-bottom: var(--space-4);
}
.package-box__title {
  margin-bottom: var(--space-3);
}
.mb-4 { margin-bottom: var(--space-4); }
.package-items {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.package-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--border);
  font-size: 0.9375rem;
}
.package-item:last-child {
  border-bottom: none;
}
.package-item__qty {
  font-weight: 700;
  color: var(--primary);
  min-width: 28px;
}

/* Pricing */
.pricing {
  border: 2px solid var(--accent);
  padding: var(--space-6) var(--space-5);
}
.pricing__name {
  margin: var(--space-3) 0;
  color: var(--text);
}
.pricing__normal {
  margin-bottom: var(--space-2);
}
.pricing__promo {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: var(--space-3);
  margin: var(--space-3) 0;
}
.pricing__price {
  font-family: var(--font-heading);
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.mb-3 { margin-bottom: var(--space-3); }
.mt-2 { margin-top: var(--space-2); }
</style>
