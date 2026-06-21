<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="isFormOpen" class="modal-overlay" @click.self="closeForm" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-container">
          <!-- Header (Hidden in Success screens for cleaner look) -->
          <div v-if="!showSuccessTransfer && !showSuccessCod" class="modal-header">
            <h2 id="modal-title" class="modal-title">Form Pemesanan</h2>
            <button class="modal-close" @click="closeForm" aria-label="Tutup form">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div class="modal-content">
            <!-- 1. SUCCESS TRANSFER SCREEN -->
            <div v-if="showSuccessTransfer" class="checkout-step success-step text-center">
              <div class="success-icon success-icon--green">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
              </div>
              <h2 class="success-title mt-4">MENUNGGU TRANSFER</h2>
              <p class="success-sub mt-2">
                Transfer tepat sejumlah di bawah ini agar pesanan diproses cepat.
              </p>

              <div class="total-box mt-6 dashed-blue">
                <span class="total-box__label">TOTAL TRANSFER</span>
                <div class="total-box__value">{{ totalPriceString }}</div>
              </div>

              <div class="transfer-box mt-6 mb-4">
                <h4 class="summary-title text-text text-center">TUJUAN TRANSFER</h4>
                <div class="bank-list">
                  <div v-for="bank in bankAccounts" :key="bank.name" class="bank-item">
                    <div class="bank-info">
                      <span class="bank-name">{{ bank.name }}</span>
                      <span class="bank-number">{{ bank.number }}</span>
                    </div>
                    <button type="button" @click="copyToClipboard(bank.number)" class="btn-copy">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                      Salin
                    </button>
                  </div>
                </div>
                <div class="account-holder text-center mt-4">
                  A/N JEMMY PRANAJAYA WINTERBERG
                </div>
              </div>

              <button @click="confirmOrder" class="btn btn--primary btn--large mt-6 shadow-glow">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="mr-2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                KONFIRMASI TRANSFER
              </button>

              <button @click="backToForm" class="btn-back mt-6">Batal</button>
            </div>

            <!-- 2. SUCCESS COD SCREEN -->
            <div v-else-if="showSuccessCod" class="checkout-step success-step text-center">
              <div class="success-icon success-icon--blue">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>
              </div>
              <h2 class="success-title mt-4">KONFIRMASI COD</h2>
              
              <div class="total-box mt-6 dashed-blue">
                <p class="text-sm text-dark px-4">
                  Data Anda belum masuk. Paket akan dikirim setelah Anda klik tombol konfirmasi di bawah.
                </p>
                <p class="text-sm text-dark mt-2">
                  Siapkan uang <span class="price-highlight">{{ totalPriceString }}</span> untuk kurir.
                </p>
              </div>

              <button @click="confirmOrder" class="btn btn--primary btn--large mt-6 shadow-glow btn--double-line">
                <div class="btn-label-large">SAYA JANJI AKAN TANGGUNG JAWAB</div>
                <div class="btn-label-small">KLIK DI SINI UNTUK PROSES PESANAN</div>
              </button>

              <p class="text-danger font-black text-xs mt-4 uppercase">
                WAJIB KLIK TOMBOL DI ATAS AGAR PAKET DIKIRIM!
              </p>

              <button @click="backToForm" class="btn-back mt-6">Batal</button>
            </div>

            <!-- 3. MAIN FORM STEP -->
            <div v-else class="checkout-step">
              <!-- Product Card -->
              <div class="product-card">
                <div class="product-card__image">
                  <img src="~/assets/images/product-form.png" alt="Aid Tech Hearing Aid" width="80" height="80" />
                </div>
                <div class="product-card__info">
                  <span class="badge badge--promo">PROMO HARI INI</span>
                  <h3 class="product-name">Aid Tech Hearing Aid</h3>
                  <div class="product-price">Rp 295.000</div>
                </div>
              </div>

              <form @submit.prevent="submit" novalidate class="order-form">
                <!-- Name -->
                <div class="form-group">
                  <label for="input-name" class="form-label">NAMA PENERIMA</label>
                  <input
                    id="input-name"
                    v-model.trim="form.name"
                    type="text"
                    class="form-input"
                    :class="{ 'form-input--error': errors.name }"
                    placeholder="Nama lengkap penerima"
                    required
                  />
                  <p v-if="errors.name" class="form-error">{{ errors.name }}</p>
                </div>

                <!-- WhatsApp -->
                <div class="form-group">
                  <label for="input-wa" class="form-label">NO. WHATSAPP AKTIF</label>
                  <input
                    id="input-wa"
                    v-model.trim="form.whatsapp"
                    type="tel"
                    class="form-input"
                    :class="{ 'form-input--error': errors.whatsapp }"
                    placeholder="08123456789"
                    required
                  />
                  <p v-if="errors.whatsapp" class="form-error">{{ errors.whatsapp }}</p>
                </div>

                <!-- Province (Java Only) -->
                <div class="form-group">
                  <label for="input-province" class="form-label">PROVINSI</label>
                  <select
                    id="input-province"
                    v-model="form.province"
                    class="form-input form-select"
                    :class="{ 'form-input--error': errors.province }"
                    required
                  >
                    <option value="" disabled>— Pilih Provinsi (Area Pulau Jawa) —</option>
                    <option v-for="p in javaProvinces" :key="p" :value="p">{{ p }}</option>
                  </select>
                  <p v-if="errors.province" class="form-error">{{ errors.province }}</p>
                </div>

                <!-- Address -->
                <div class="form-group">
                  <label for="input-address" class="form-label">ALAMAT LENGKAP</label>
                  <textarea
                    id="input-address"
                    v-model.trim="form.address"
                    class="form-input form-textarea"
                    :class="{ 'form-input--error': errors.address }"
                    placeholder="Nama Jalan, RT/RW, Kec, Kode Pos, Patokan..."
                    rows="3"
                    required
                  ></textarea>
                  <p v-if="errors.address" class="form-error">{{ errors.address }}</p>
                </div>

                <!-- Payment Method -->
                <div class="form-group">
                  <label class="form-label">METODE PEMBAYARAN</label>
                  <div class="payment-grid">
                    <label class="payment-card" :class="{ 'payment-card--active': form.payment === 'transfer' }">
                      <input type="radio" value="transfer" v-model="form.payment" />
                      <span class="payment-card__label">Transfer Bank</span>
                    </label>
                    <label class="payment-card" :class="{ 'payment-card--active': form.payment === 'cod' }">
                      <input type="radio" value="cod" v-model="form.payment" />
                      <div class="payment-card__content">
                        <span class="payment-card__label">COD</span>
                        <span class="payment-card__sub">Bayar di Tempat</span>
                      </div>
                    </label>
                  </div>
                </div>

                <!-- Bank List for Transfer (Step 1) -->
                <div v-if="form.payment === 'transfer'" class="transfer-box mt-4 mb-4">
                  <h4 class="summary-title text-text">TUJUAN TRANSFER</h4>
                  <div class="bank-list">
                    <div v-for="bank in bankAccounts" :key="bank.name" class="bank-item">
                      <div class="bank-info">
                        <span class="bank-name">{{ bank.name }}</span>
                        <span class="bank-number">{{ bank.number }}</span>
                      </div>
                      <button type="button" @click="copyToClipboard(bank.number)" class="btn-copy">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                        Salin
                      </button>
                    </div>
                  </div>
                  <div class="account-holder text-center mt-4">
                    A/N JEMMY PRANAJAYA WINTERBERG
                  </div>
                </div>

                <div class="order-summary">
                  <h4 class="summary-title">RINGKASAN</h4>
                  <div class="summary-row">
                    <span>Aid Tech (1x)</span>
                    <span class="font-bold">Rp 295.000</span>
                  </div>
                  <div class="summary-row">
                    <span>Ongkos Kirim</span>
                    <span class="badge badge--success">GRATIS</span>
                  </div>
                  <div v-if="form.payment === 'cod'" class="summary-row">
                    <span>Biaya Admin COD</span>
                    <span class="font-bold">Rp 8.000</span>
                  </div>
                  <div class="summary-total mt-4">
                    <span class="total-label">TOTAL BAYAR</span>
                    <span class="total-value">{{ totalPriceString }}</span>
                  </div>
                </div>

                <!-- Submit -->
                <button type="submit" class="btn btn--primary btn--large mt-6" :disabled="isSubmitting">
                  <span>{{ isSubmitting ? 'Memproses...' : 'SELESAIKAN PESANAN' }}</span>
                </button>

                <div class="secure-badge mt-4 text-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" class="mr-1"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  Data Anda aman & terenkripsi
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const { isFormOpen, closeForm } = useModal()
const { 
  form, errors, isSubmitting, 
  showSuccessTransfer, showSuccessCod,
  productName, pricePromo, totalPriceString,
  submit, confirmOrder, buildWaUrl
} = useOrderForm()

const javaProvinces = [
  'Banten',
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur'
]

const bankAccounts = [
  { name: 'BRI', number: '7973-0100-8016-538' },
  { name: 'BCA', number: '8600-0000-81' },
  { name: 'MANDIRI', number: '1590-0051-8579-7' },
  { name: 'BNI', number: '0439-1054-61' },
  { name: 'BANK JAGO', number: '1066-4050-6650' }
]

const copyToClipboard = (text: string) => {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      alert(`Nomor rekening ${text} berhasil disalin!`)
    })
  }
}

const backToForm = () => {
  showSuccessTransfer.value = false
  showSuccessCod.value = false
}

// (confirmOrder di-handle oleh useOrderForm sepenuhnya)

// Reset states on escape or close
const handleEsc = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && isFormOpen.value) {
    closeForm()
    backToForm()
  }
}

watch(isFormOpen, (newVal) => {
  if (!newVal) backToForm()
})

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', handleEsc)
  }
})
onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleEsc)
  }
})
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(15, 23, 42, 0.75);
  backdrop-filter: blur(8px);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-container {
  width: 100%;
  max-width: 480px;
  background: #fff;
  border-radius: var(--radius-xl);
  position: relative;
  max-height: 95vh;
  overflow-y: auto;
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
  animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalPop {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

/* Header */
.modal-header {
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 2;
}
.modal-title {
  font-size: 1.125rem;
  font-weight: 800;
  color: var(--primary-dark);
}
.modal-close {
  width: 32px;
  height: 32px;
  background: var(--surface-2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  transition: all 0.2s;
}

.modal-content {
  padding: var(--space-5);
}

/* Success Step Base */
.success-step {
  padding: var(--space-4) 0;
}
.success-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}
.success-icon--green { background: #10b981; color: #fff; }
.success-icon--blue { background: #3b82f6; color: #fff; }

.success-title {
  font-size: 1.25rem;
  font-weight: 900;
  color: var(--primary-dark);
  letter-spacing: 0.05em;
}
.success-sub {
  font-size: 0.8125rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.total-box {
  padding: var(--space-5) var(--space-4);
  border-radius: var(--radius-lg);
  background: #f8fafc;
}
.dashed-blue {
  border: 1.5px dashed #3b82f6;
  background: #eff6ff80;
}
.total-box__label {
  font-size: 0.65rem;
  font-weight: 900;
  color: #2563eb;
  letter-spacing: 0.1em;
  display: block;
  margin-bottom: 4px;
}
.total-box__value {
  font-size: 2.25rem;
  font-weight: 900;
  color: var(--primary-dark);
}

.price-highlight {
  background: #dbeafe;
  color: #1e40af;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 900;
  font-size: 1.125rem;
}

/* Product Card */
.product-card {
  display: flex;
  gap: var(--space-4);
  background: #fff;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  margin-bottom: var(--space-6);
}
.product-card__image {
  width: 80px;
  height: 80px;
  background: var(--surface-2);
  border-radius: var(--radius-md);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}
.product-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.product-card__info {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}
.badge--promo {
  background: #2563eb;
  color: #fff;
  font-size: 0.65rem;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 4px;
  width: fit-content;
}
.product-name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text);
}
.product-price {
  font-size: 1.125rem;
  font-weight: 800;
}

/* Form Groups */
.form-group {
  margin-bottom: var(--space-5);
}
.form-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 800;
  color: var(--primary-dark);
  margin-bottom: var(--space-2);
  letter-spacing: 0.05em;
}
.form-input {
  width: 100%;
  padding: 14px var(--space-4);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-lg);
  font-size: 1rem;
  color: var(--text);
}
.form-input:focus { border-color: var(--primary); outline: none; }
.form-input--error { border-color: #ef4444; }
.form-error { color: #ef4444; font-size: 0.75rem; margin-top: 4px; font-weight: 500; }

/* Payment Grid */
.payment-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}
.payment-card {
  border: 1.5px solid var(--border);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-2);
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 70px;
}
.payment-card input { display: none; }
.payment-card__label { font-weight: 700; font-size: 0.9375rem; color: var(--text-muted); }
.payment-card__sub { font-size: 0.7rem; color: var(--text-muted); display: block; }
.payment-card--active { border-color: #2563eb; background: #eff6ff; }
.payment-card--active .payment-card__label { color: #2563eb; }
.payment-card--active .payment-card__sub { color: #3b82f6; }

/* Transfer List (Inside Transfer details & Success screen) */
.transfer-box { border: 3px solid #1e293b; border-radius: var(--radius-xl); padding: var(--space-5); background: #ffffff; }
.bank-list { display: flex; flex-direction: column; gap: var(--space-3); width: 100%; }
.bank-item { background: #fff; border: 1.5px solid var(--border); border-radius: var(--radius-lg); padding: var(--space-3) var(--space-4); display: flex; justify-content: space-between; align-items: center; }
.bank-info { display: flex; flex-direction: column; }
.bank-name { font-size: 0.65rem; font-weight: 800; color: var(--text-muted); }
.bank-number { font-size: 1.125rem; font-weight: 800; color: var(--text); }
.btn-copy { background: #fff; border: 1.5px solid var(--border); padding: 6px 12px; border-radius: var(--radius-md); font-size: 0.75rem; font-weight: 700; display: flex; align-items: center; gap: 4px; color: var(--text-muted); }
.account-holder { text-align: center; font-weight: 800; font-size: 0.8125rem; margin-top: var(--space-4); color: var(--primary-dark); }
.text-text { color: #1e293b !important; }

/* Buttons */
.btn-back { background: none; border: none; font-size: 0.875rem; color: var(--text-muted); font-weight: 600; text-decoration: underline; cursor: pointer; }
.shadow-glow { box-shadow: 0 10px 25px rgba(2, 132, 199, 0.4); }

.btn--double-line { flex-direction: column; line-height: 1.2; padding: 14px 20px; }
.btn-label-large { font-size: 1rem; font-weight: 900; }
.btn-label-small { font-size: 0.7rem; font-weight: 600; opacity: 0.9; }

/* Summary */
.order-summary { border: 1.5px solid var(--border); border-radius: var(--radius-xl); padding: var(--space-5); margin-top: var(--space-6); margin-bottom: var(--space-6); background: #fdfdfd; }
.summary-title { font-size: 0.75rem; font-weight: 900; color: var(--text-muted); margin-bottom: var(--space-4); letter-spacing: 0.05em; }
.summary-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.9375rem; margin-bottom: 8px; }
.badge--success { background: #ecfdf5; color: #059669; font-size: 0.75rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; }
.summary-total { border-top: 1.5px solid var(--border); padding-top: var(--space-4); display: flex; justify-content: space-between; align-items: center; }
.total-label { font-weight: 900; font-size: 1rem; }
.total-value { font-size: 1.375rem; font-weight: 900; }

.btn--large { width: 100%; padding: 18px; font-size: 1.125rem; border-radius: var(--radius-lg); font-weight: 900; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.mt-2 { margin-top: var(--space-2); }
.mt-3 { margin-top: var(--space-3); }
.mt-4 { margin-top: var(--space-4); }
.mt-6 { margin-top: var(--space-6); }
.text-center { text-align: center; }
.text-left { text-align: left; }
.mr-2 { margin-right: 8px; }
.px-4 { padding-left: var(--space-4); padding-right: var(--space-4); }
.uppercase { text-transform: uppercase; }
.font-black { font-weight: 900; }
</style>
