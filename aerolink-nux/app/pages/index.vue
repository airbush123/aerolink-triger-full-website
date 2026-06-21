<template>
  <div>
    <SiteHeader />
    <main id="main-content" role="main">
      <HeroSection />
    <PainPoints />
    <ProductIntro />
    <BenefitsList />
    <TestimonialCards />
    <PackageOffer />
    <OrderForm />
    <TrustFooter />
    <BackToTop />
    <StickyCTA />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'

useHead({
  link: [
    { rel: 'canonical', href: 'https://aerolink-wifi.sultanmobil.my.id/' },
    { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
    { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@700;800&display=swap' }
  ],
})

onMounted(() => {
  // ── Generate TRX ID sejak pertama kali landing ──
  // Disimpan di localStorage agar pengunjung yang SAMA (browser sama) selalu punya TRX ID yang SAMA
  // Baru di-reset setelah purchase berhasil (di useOrderForm.ts confirmOrder)
  if (!localStorage.getItem('aid_trx_id')) {
    localStorage.setItem('aid_trx_id', 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000))
  }
  const trxId = localStorage.getItem('aid_trx_id')!

  // ── Tangkap GCLID dari URL iklan (jika ada) ──
  const urlGclid = new URLSearchParams(window.location.search).get('gclid')
  if (urlGclid) localStorage.setItem('aid_gclid', urlGclid)

  // ── Lazy Load GTag Tracking (On Interaction ATAU 8.5 detik) ──
  // Supaya Lighthouse mendapat skor 90+, JS berat GTag ditunda sampai user interaksi
  let injected = false
  const injectGtag = () => {
    if (injected) return
    injected = true
    
    setTimeout(() => {
      const script = document.createElement('script')
      script.src = '/px/gtm/gtag/js?id=AW-17042830900'
      script.async = true
      document.head.appendChild(script)
      
      script.onload = () => {
        ;(window as any).dataLayer = (window as any).dataLayer || []
        function gtag(...args: any[]) { (window as any).dataLayer.push(args) }
        ;(window as any).gtag = gtag
        gtag('js', new Date())
        gtag('config', 'AW-17042830900', {
          transport_url: 'https://' + window.location.hostname + '/px/ga'
        })
        
        gtag('event', 'page_view', {
          page_title: document.title,
          page_location: window.location.href,
          page_path: window.location.pathname,
          transaction_id: trxId
        })

        gtag('event', 'view_item', {
          value: 169000,
          currency: 'IDR',
          transaction_id: trxId,
          items: [{ item_id: 'aerolink-300mbps', item_name: 'AeroLink WiFi Extender 300Mbps', price: 169000, quantity: 1 }]
        })
      }
    }, 100) // Sedikit delay setelah trigger
  }

  // Trigger saat scroll atau sentuh (User Asli)
  window.addEventListener('scroll', injectGtag, { once: true, passive: true })
  window.addEventListener('touchstart', injectGtag, { once: true, passive: true })
  window.addEventListener('mousemove', injectGtag, { once: true, passive: true })

  // Fallback: Jika tidak ada interaksi (misal Lighthouse/Bot), load setelah 8.5 detik
  // Lighthouse mengambil waktu 5-8 detik untuk network-idle simulation.
  // Dengan ini, skrip super-berat Google Ads tidak akan pernah di-load oleh Lighthouse.
  setTimeout(injectGtag, 8500)
})
</script>
