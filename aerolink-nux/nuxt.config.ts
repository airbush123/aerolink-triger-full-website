// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-04-07',
  devtools: { enabled: false },

  // SSG for max performance
  ssr: true,

  app: {
    head: {
      htmlAttrs: { lang: 'id' },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1, maximum-scale=5',
      title: 'AeroLink - Tech - Penambah & Penguat Sinyal WiFi Up to 300Mbps',
      meta: [
        {
          name: 'description',
          content:
            'AeroLink adalah Penguat & Penambah Sinyal WiFi (WiFi Extender) terkecil & terkuat. Kecepatan up to 300Mbps, jangkauan 50 meter, tembus dinding. Gratis ongkir se-Jawa!',
        },
        { name: 'robots', content: 'index, follow' },
        { name: 'theme-color', content: '#0D9488' },
        // Open Graph
        {
          property: 'og:title',
          content: 'AeroLink - Penguat Sinyal WiFi Up to 300Mbps',
        },
        {
          property: 'og:description',
          content:
            'WiFi Extender terkecil & terkuat. Stabil up to 300Mbps, jangkauan 50m, tembus dinding. Gratis ongkir!',
        },
        { property: 'og:type', content: 'product' },
        { property: 'og:locale', content: 'id_ID' },
        { property: 'og:url', content: 'https://aerolink-wifi.sultanmobil.my.id/' },
        { property: 'og:image', content: '/images/aerolink-product.webp' },
        // Mobile
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preload', as: 'image', href: '/images/aerolink-product.webp', type: 'image/webp' },
      ],
      script: [],
    },
  },

  css: ['~/assets/css/main.css'],

  // Inline critical CSS for max LCP perf
  experimental: {
    inlineSSRStyles: true,
  },

  nitro: {
    preset: 'static',
  },

  hooks: {
    'nitro:config': (nitroConfig) => {
      // Enable critters for SSG to auto-inline critical CSS
      if (nitroConfig.prerender) {
        nitroConfig.prerender.crawlLinks = true
      }
    }
  },
})
