<template>
  <header class="hero" aria-labelledby="hero-title">
    <div class="hero__content section">
      
      <div class="inline-flex items-center gap-2 bg-white border border-blue-100 shadow-sm px-3 py-1 rounded-full mb-4">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true"></span>
        <span class="text-[11px] font-bold text-blue-700 tracking-wider uppercase">System Online</span>
      </div>

      <h1 id="hero-title" class="hero__title">
        Ping Merah Berakhir <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-500">di Sini.</span>
      </h1>
      
      <p class="hero__subtitle">
        Hancurkan zona mati dengan WiFi repeater terkecil & terkuat. Stabil <strong class="text-slate-900">Up to 300Mbps</strong>.
      </p>

      <div class="hero__image-wrapper group">
        <img src="/images/aerolink-product.webp" alt="AeroLink WiFi Repeater" class="hero__image group-hover:scale-105 transition-transform duration-500" width="320" height="320" fetchpriority="high" decoding="sync" />
        <div class="absolute inset-0 border-[3px] border-blue-400/20 rounded-2xl pointer-events-none"></div>
        <div class="absolute bottom-2 left-2 bg-white/90 backdrop-blur border border-slate-200 shadow-sm px-2 py-0.5 rounded text-[11px] text-blue-700 font-mono font-bold z-10">
          2.4GHz
        </div>
      </div>

      <!-- Rating + Social Proof Badges -->
      <div class="hero__badges" aria-label="Rating dan penjualan produk">
        <div class="hero__badge" aria-label="Rating 4.9 dari 5 bintang">
          <span class="badge-star" aria-hidden="true">★</span>
          <span class="badge-text font-bold text-slate-700">4.9/5</span>
        </div>
        <div class="hero__badge-divider" aria-hidden="true"></div>
        <div class="hero__badge text-emerald-600" aria-label="Sudah terjual lebih dari 5000 unit">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <span class="badge-text font-bold text-slate-700">5k+ Terjual</span>
        </div>
      </div>

      <!-- Breadcrumb -->
      <nav class="hero__breadcrumb" aria-label="Breadcrumb kategori produk">
        <ol class="breadcrumb-list" itemscope itemtype="https://schema.org/BreadcrumbList">
          <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
            <span itemprop="name" class="hover:text-blue-600 transition-colors">Teknologi</span>
            <meta itemprop="position" content="1" />
          </li>
          <li aria-hidden="true">›</li>
          <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
            <span itemprop="name" class="hover:text-blue-600 transition-colors">Wifi</span>
            <meta itemprop="position" content="2" />
          </li>
          <li aria-hidden="true">›</li>
          <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
            <span itemprop="name" class="hover:text-blue-600 transition-colors">Penguat Sinyal</span>
            <meta itemprop="position" content="3" />
          </li>
          <li aria-hidden="true">›</li>
          <li itemprop="itemListElement" itemscope itemtype="https://schema.org/ListItem">
            <strong itemprop="name" class="text-slate-800 font-bold">AeroLink</strong>
            <meta itemprop="position" content="4" />
          </li>
        </ol>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
// HeroSection converted perfectly
</script>

<style scoped>
.hero {
  background: var(--surface);
  text-align: center;
  padding: var(--space-4) 0 0;
  position: relative;
  z-index: 10;
}
.hero__content.section {
  padding-bottom: 0;
}
.hero__title {
  margin-bottom: var(--space-3);
  font-size: clamp(1.75rem, 7vw, 2.25rem);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: #0f172a;
}
.hero__subtitle {
  font-size: 0.875rem;
  color: #334155;
  margin-bottom: var(--space-6);
  max-width: 24rem;
  margin-left: auto;
  margin-right: auto;
}
.hero__image-wrapper {
  margin: 0 auto var(--space-6);
  border-radius: 1rem;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(37, 99, 235, 0.2);
  background: #fff;
  border: 1px solid var(--border);
  position: relative;
  width: 320px;
  height: 320px;
}
.hero__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Rating Badges */
.hero__badges {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
  flex-wrap: nowrap;
  overflow-x: auto;
  padding-bottom: 8px;
}
.hero__badge {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 100px;
  padding: 6px 12px;
  font-size: 0.75rem;
  box-shadow: 0 1px 2px rgba(0,0,0,0.05);
  flex-shrink: 0;
}
.badge-star { font-size: 1rem; color: #f59e0b; line-height: 1; }

/* Breadcrumb */
.hero__breadcrumb {
  border-top: 1px solid var(--border);
  padding: 12px 16px;
  background: white;
  margin-left: -16px;
  margin-right: -16px;
  margin-bottom: 24px;
}
.breadcrumb-list {
  display: flex;
  align-items: center;
  gap: 6px;
  list-style: none;
  font-size: 0.6875rem;
  font-weight: 500;
  color: #475569;
}
</style>
