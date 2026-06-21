<template>
  <div class="thanks-page">
    <!-- Animated Background -->
    <div class="thanks-bg" aria-hidden="true">
      <div class="blob blob--1"></div>
      <div class="blob blob--2"></div>
    </div>

    <div class="thanks-card">
      <!-- Success Icon -->
      <div class="success-ring">
        <div class="success-circle">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
      </div>

      <!-- Heading -->
      <h1 class="thanks-title">TERIMA KASIH!</h1>
      <p class="thanks-subtitle">
        {{ isCod ? 'Pesanan COD Anda Berhasil Dikirim 🚚' : 'Pesanan Transfer Anda Berhasil Diterima 💸' }}
      </p>

      <!-- Info Box -->
      <div class="info-box">
        <p class="info-text">
          Pesanan Anda sedang kami proses. Admin kami akan segera menghubungi Anda melalui
          <strong>WhatsApp</strong> untuk konfirmasi pengiriman.
        </p>

        <!-- COD Info -->
        <div v-if="isCod" class="alert-box alert-box--blue">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4"></path><path d="M12 16h.01"></path></svg>
          <span>Siapkan uang tunai saat paket tiba. Kurir tidak membawa kembalian.</span>
        </div>

        <!-- Transfer Info -->
        <div v-if="!isCod" class="alert-box alert-box--orange">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span>Selesaikan transfer dalam <strong>2 jam</strong> agar pesanan segera diproses.</span>
        </div>

        <div class="alert-box alert-box--teal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          <span>Pastikan WhatsApp Anda aktif agar admin dapat menghubungi Anda.</span>
        </div>
      </div>

      <!-- WA button -->
      <a :href="waUrl" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp mt-6" id="btn-open-wa">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
        CHAT ADMIN SEKARANG
      </a>

      <!-- Copy Box (Fallback) -->
      <div class="copy-box" @click="copyNumber">
        <div class="copy-info">
          <span class="copy-label">Atau salin nomor Admin (CS):</span>
          <strong class="copy-number">0817-897-772</strong>
        </div>
        <div class="copy-btn" :class="{ 'is-copied': isCopied }">
          <svg v-if="!isCopied" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
      </div>
    </div>

    <!-- Back Button (Outside Card) -->
    <div class="bottom-actions">
      <nuxt-link to="/" class="btn btn--ghost mt-6" id="btn-back-home">
        KEMBALI KE HALAMAN UTAMA
      </nuxt-link>

      <!-- Brand Footer -->
      <p class="thanks-brand">AidTech — Hearing Aid Terbaik untuk Indonesia</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const type = computed(() => route.query.type as string)
const isCod = computed(() => type.value === 'cod')

// Default WA URL using wa.me for intent triggering
const waUrl = ref('https://wa.me/62817897772')
const isCopied = ref(false)

const copyNumber = async () => {
  try {
    await navigator.clipboard.writeText('0817897772')
    isCopied.value = true
    setTimeout(() => { isCopied.value = false }, 2000)
  } catch (err) {
    console.error('Failed to copy', err)
  }
}

onMounted(() => {
  // 1. Ambil URL WA dari session
  const storedWaUrl = sessionStorage.getItem('aidtech_wa_url')
  if (storedWaUrl) {
    waUrl.value = storedWaUrl
    sessionStorage.removeItem('aidtech_wa_url')

    // MOBILE AUTO-OPEN: Langsung trigger buka app WA setelah halaman thanks tampil
    // Protocol whatsapp:// akan meluncurkan app tanpa mengubah URL browser
    // Jadi user tetap di halaman Thanks setelah WA terbuka
    const ua = navigator.userAgent
    const isMobile = /Android|iPhone|iPad|iPod/i.test(ua)
    if (isMobile) {
      setTimeout(() => {
        window.location.href = storedWaUrl
      }, 500) // Delay 500ms agar halaman thanks sempat render dulu
    }
  }

  // 2. Eksekusi Konversi Google Ads (Tembak Pixel di Halaman Thanks)
  const gtagPayloadRaw = sessionStorage.getItem('aidtech_gtag_conv')
  if (gtagPayloadRaw && typeof window !== 'undefined' && (window as any).gtag) {
    try {
      const p = JSON.parse(gtagPayloadRaw)
      
      // Kirim hash WA
      ;(window as any).gtag('set', 'user_data', {
        sha256_phone_number: [p.hashedWa]
      })

      // Kirim event Konversi
      ;(window as any).gtag('event', 'conversion', {
        send_to: p.conversionId,
        value: p.conversionValue,
        currency: 'IDR',
        transaction_id: p.trxId
      })
    } catch (e) {
      console.error('Error firing Thanks Page Conversion:', e)
    } finally {
      sessionStorage.removeItem('aidtech_gtag_conv')
    }
  }
})

useSeoMeta({
  title: 'Terima Kasih — AidTech Hearing Aid',
  description: 'Pesanan Anda berhasil diterima. Admin kami akan segera menghubungi Anda melalui WhatsApp.',
  robots: 'noindex, nofollow'
})
</script>

<style scoped>
/* ── Page Layout ── */
.thanks-page {
  min-height: 100vh;
  padding: 48px 16px 80px;
  position: relative;
  background: var(--bg);
  display: block;
  overflow-y: auto; /* Paksa scroll vertical jalan di semua browser mobile */
}

/* ── Animated Blobs ── */
.thanks-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.18;
  animation: float 8s ease-in-out infinite;
}
.blob--1 {
  width: 320px;
  height: 320px;
  background: var(--primary);
  top: -80px;
  right: -80px;
  animation-delay: 0s;
}
.blob--2 {
  width: 260px;
  height: 260px;
  background: var(--accent);
  bottom: -60px;
  left: -60px;
  animation-delay: 4s;
}
@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-20px) scale(1.05); }
}

.thanks-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 440px;
  margin: 0 auto; /* Tengah horizontal */
  background: var(--surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  padding: 40px 24px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  animation: slideUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(40px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* ── Success Icon ── */
.success-ring {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: var(--primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  animation: popIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s both;
}
.success-circle {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-teal);
}
@keyframes popIn {
  from { opacity: 0; transform: scale(0.4); }
  to   { opacity: 1; transform: scale(1); }
}

/* ── Heading ── */
.thanks-title {
  font-size: 2rem;
  font-weight: 900;
  color: var(--text);
  letter-spacing: -0.01em;
  margin-bottom: 6px;
}

.thanks-subtitle {
  font-size: 1rem;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 24px;
}

/* ── Info Box ── */
.info-box {
  width: 100%;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.info-text {
  font-size: 0.9rem;
  color: var(--text);
  line-height: 1.6;
}

/* ── Alert Boxes ── */
.alert-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.5;
}
.alert-box svg {
  flex-shrink: 0;
  margin-top: 2px;
}
.alert-box--teal {
  background: var(--primary-light);
  color: var(--primary-dark);
}
.alert-box--blue {
  background: #EFF6FF;
  color: #1E40AF;
}
.alert-box--orange {
  background: #FFF7ED;
  color: #C2410C;
}

/* ── Copy Box ── */
.copy-box {
  width: 100%;
  margin-top: 16px;
  padding: 14px 16px;
  background: var(--surface-2);
  border: 1px dashed var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: var(--transition);
}
.copy-box:hover {
  border-color: var(--primary);
  background: var(--primary-50);
}
.copy-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}
.copy-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}
.copy-number {
  font-size: 1.1rem;
  letter-spacing: 0.05em;
  color: var(--text);
}
.copy-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  transition: var(--transition);
}
.copy-btn.is-copied {
  background: var(--success);
  border-color: var(--success);
  color: #fff;
}

/* ── Buttons ── */
.mt-3 { margin-top: 12px; }
.mt-6 { margin-top: 24px; }

.btn--whatsapp {
  font-size: 1rem;
  min-height: 56px;
  animation: pulseWa 2.5s ease-in-out infinite;
}
@keyframes pulseWa {
  0%, 100% { box-shadow: 0 6px 20px rgba(37,211,102,.3); }
  50%        { box-shadow: 0 6px 28px rgba(37,211,102,.55); }
}

.btn--ghost {
  font-size: 0.9rem;
  min-height: 48px;
  color: var(--text); /* Warna lebih gelap untuk lulus Lighthouse Accessibility 100 */
}

/* ── Bottom Actions ── */
.bottom-actions {
  text-align: center;
  max-width: 440px;
  margin: 0 auto;
  margin-top: 32px;
  padding-bottom: 24px;
}

/* ── Brand Footer ── */
.thanks-brand {
  margin-top: 24px;
  font-size: 0.75rem;
  color: var(--text-light);
}
</style>
