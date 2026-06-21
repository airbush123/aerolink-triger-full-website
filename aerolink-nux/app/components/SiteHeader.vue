<template>
  <div class="site-header-wrapper">
    <!-- Top Nav: Logo + CTA -->
    <header class="site-header" role="banner">
      <div class="site-header__inner">
        <!-- Logo -->
        <a href="/" class="site-header__logo" aria-label="Aid Tech Hearing Aid - Halaman Utama">
          <img src="/favicon.png" alt="AidTech Logo" class="site-header__logo-img" width="28" height="28" />
          <span class="site-header__brand">Aid<span class="text-accent">Tech</span></span>
        </a>

        <!-- CTA Button -->
        <button
          @click="openForm"
          class="site-header__cta"
          aria-label="Pesan Alat Bantu Dengar Sekarang"
          id="header-cta-btn"
        >
          Pesan Sekarang
        </button>
      </div>
    </header>

    <!-- Fake Search Bar -->
    <div class="search-bar" role="search" aria-label="Cari produk">
      <div class="search-bar__inner" @click="openForm" tabindex="0" role="button" aria-label="Cari Alat Bantu Dengar dan pesan">
        <svg class="search-bar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <span class="search-bar__placeholder">Cari "Alat Bantu Dengar"...</span>
        <button class="search-bar__btn" tabindex="-1" aria-hidden="true">CARI</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { openForm } = useModal()
</script>

<style scoped>
.site-header-wrapper {
  position: sticky;
  top: 0;
  z-index: 200;
  background: var(--surface);
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

/* Top Bar */
.site-header {
  border-bottom: 1px solid var(--border);
}
.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  max-width: 480px;
  margin: 0 auto;
}

.site-header__logo {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  text-decoration: none;
  color: var(--primary);
}
.site-header__logo-img {
  width: 28px;
  height: 28px;
  object-fit: contain;
}
.site-header__brand {
  font-family: var(--font-heading);
  font-weight: 800;
  font-size: 1.25rem;
  color: var(--primary-dark);
  letter-spacing: -0.02em;
}

.site-header__cta {
  background: var(--primary);
  color: #fff;
  font-weight: 700;
  font-size: 0.875rem;
  padding: var(--space-2) var(--space-4);
  border-radius: 100px;
  letter-spacing: 0.01em;
  transition: background var(--transition), transform var(--transition);
  white-space: nowrap;
}
.site-header__cta:hover {
  background: var(--primary-dark);
  transform: scale(1.03);
}
.site-header__cta:active {
  transform: scale(0.97);
}

/* Search Bar */
.search-bar {
  padding: var(--space-2) var(--space-4);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.search-bar__inner {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--surface-2);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  cursor: pointer;
  transition: border-color var(--transition), box-shadow var(--transition);
  max-width: 480px;
  margin: 0 auto;
}
.search-bar__inner:hover,
.search-bar__inner:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(13,148,136,.12);
  outline: none;
}
.search-bar__icon {
  color: var(--text-light);
  flex-shrink: 0;
}
.search-bar__placeholder {
  flex: 1;
  font-size: 0.9rem;
  color: var(--text-light);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.search-bar__btn {
  background: var(--primary);
  color: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  flex-shrink: 0;
  letter-spacing: 0.05em;
}
</style>
