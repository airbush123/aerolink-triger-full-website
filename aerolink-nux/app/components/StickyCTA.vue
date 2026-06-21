<template>
  <Transition name="slide-up">
    <div v-if="show" class="sticky-cta">
      <div class="sticky-cta__inner">
        <!-- Top: Price & Badge -->
        <div class="sticky-cta__header">
          <div class="header-price">
            <span class="price-old">Rp 399.000</span>
            <span class="price-new">Rp 295.000</span>
          </div>
          <div class="header-badge">
            STOCK SISA 5 UNIT!
          </div>
        </div>

        <!-- Main Button -->
        <button @click="openForm" class="btn btn--primary sticky-cta__btn">
          PESAN SEKARANG
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="btn-icon"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>

        <!-- Bottom: Trust Badges -->
        <div class="sticky-cta__footer">
          <span class="trust-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Gratis Ongkir Jawa
          </span>
          <span class="trust-badge trust-badge--cod">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
            Bisa COD
          </span>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const { openForm } = useModal()
const show = ref(false)

const handleScroll = () => {
  // Show after 400px scroll
  show.value = window.scrollY > 400
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.sticky-cta {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 100;
  display: flex;
  justify-content: center;
}

.sticky-cta__inner {
  background: white;
  width: 100%;
  max-width: 480px;
  padding: var(--space-3) var(--space-4) calc(var(--space-2) + env(safe-area-inset-bottom));
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08); /* shadow above */
  border-top: 1px solid var(--border);
}

/* Header */
.sticky-cta__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: var(--space-3);
}
.header-price {
  display: flex;
  flex-direction: column;
}
.price-old {
  font-size: 0.75rem;
  color: var(--text-light);
  text-decoration: line-through;
  line-height: 1;
  margin-bottom: 2px;
}
.price-new {
  color: #059669; /* emerald-600 */
  font-size: 1.25rem;
  font-weight: 800;
  line-height: 1;
}
.header-badge {
  background: #FEF2F2;
  color: #DC2626;
  border: 1px solid #FECACA;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  letter-spacing: 0.05em;
}

/* Button */
.btn--primary {
  background: var(--primary);
  color: white;
  width: 100%;
  border-radius: var(--radius-md);
  box-shadow: 0 4px 10px rgba(13, 148, 136, 0.3);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-2);
  padding: 14px var(--space-4);
  font-size: 1rem;
}
.btn--primary:hover {
  background: var(--primary-dark);
}

/* Footer Badges */
.sticky-cta__footer {
  display: flex;
  justify-content: center;
  gap: var(--space-3);
  margin-top: var(--space-3);
}
.trust-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.75rem;
  color: var(--primary-dark);
  font-weight: 600;
  background: var(--surface-2);
  padding: 4px 10px;
  border-radius: 100px;
  border: 1px solid rgba(13, 148, 136, 0.2);
}
.trust-badge svg {
  color: #059669; /* green check */
}
.trust-badge--cod {
  color: #2563eb; /* blue text */
  background: #eff6ff; /* blue background */
  border-color: #bfdbfe;
}
.trust-badge--cod svg {
  color: #2563eb; /* blue check */
}

/* Animation */
.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease;
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
