// composables/useOrderForm.ts
export type PaymentMethod = 'transfer' | 'cod'

export interface OrderFormState {
  name: string
  whatsapp: string
  province: string
  address: string
  payment: PaymentMethod
}

export interface OrderFormErrors {
  name?: string
  whatsapp?: string
  province?: string
  address?: string
}

export function useOrderForm() {
  const form = reactive<OrderFormState>({
    name: '',
    whatsapp: '',
    province: '',
    address: '',
    payment: 'transfer',
  })

  const errors = reactive<OrderFormErrors>({})
  const isSubmitting = ref(false)
  const showSuccessTransfer = ref(false)
  const showSuccessCod = ref(false)

  // Tracking Configuration
  // WEBAPP_URL disembunyikan pakai Proxy Fungsi Cloudflare agar tidak dilacak/diblokir AdBlocker
  const PROXY_WEBAPP_URL = '/api/webhook'
  const WA_NUMBER = '6289636262836'

  const CONVERSION_TRANSFER = 'AW-17042830900/rcB5CJmq64UcELTs074_'
  const CONVERSION_COD      = 'AW-17042830900/iELeCOme9IUcELTs074_'

  // Spam Protection (Nomor WA Bocil/Iseng)
  // Format bebas (boleh awalan 08 atau 628)
  const BLACKLIST_NUMBERS = [
    '08111111111',
    '08222222222'
  ]

  // Pricing & Bidding logic
  const productName  = 'AidTech Hearing Aid'
  const priceNormal  = 'Rp399.000'
  const pricePromo   = 'Rp295.000'
  const productValue = 295000
  const COD_FEE      = 8000

  // ── GCLID Capture ──
  // Tangkap GCLID dari URL saat user mendarat, simpan di sessionStorage agar tidak hilang saat navigasi
  function getCapturedGclid(): string {
    if (typeof window === 'undefined') return ''
    // Prioritas 1: Ambil dari URL saat ini
    const urlParams = new URLSearchParams(window.location.search)
    const fromUrl = urlParams.get('gclid') || ''
    if (fromUrl) {
      localStorage.setItem('aid_gclid', fromUrl)
      return fromUrl
    }
    // Prioritas 2: Ambil dari localStorage (persistent lintas sesi)
    return localStorage.getItem('aid_gclid') || ''
  }

  // Total Bayar (Dinamis untuk Frontend User)
  const totalPriceNumber = computed(() => {
    return productValue + (form.payment === 'cod' ? COD_FEE : 0)
  })

  const totalPriceString = computed(() => {
    return `Rp ${totalPriceNumber.value.toLocaleString('id-ID')}`
  })

  // ── Validation ──
  function validate(): boolean {
    delete errors.name
    delete errors.whatsapp
    delete errors.province
    delete errors.address

    let valid = true

    if (!form.name.trim()) {
      errors.name = 'Nama lengkap wajib diisi'
      valid = false
    } else if (form.name.trim().length < 2) {
      errors.name = 'Nama minimal 2 karakter'
      valid = false
    }

    const wa = form.whatsapp.trim().replace(/\s|-/g, '')
    const waCleanCheck = wa.replace(/^0/, '62')
    const isSpam = BLACKLIST_NUMBERS.some(b => b.replace(/^0/, '62') === waCleanCheck)

    if (!wa) {
      errors.whatsapp = 'Nomor WhatsApp wajib diisi'
      valid = false
    } else if (!/^(08|628)\d{8,11}$/.test(wa)) {
      errors.whatsapp = 'Format nomor WhatsApp tidak valid (contoh: 08123456789)'
      valid = false
    } else if (isSpam) {
      errors.whatsapp = 'Kami menolak pesanan Anda. Sistem mendeteksi aktivitas mencurigakan dari nomor ini.'
      valid = false
    }

    if (!form.province) {
      errors.province = 'Pilih provinsi Jawa'
      valid = false
    }

    if (!form.address.trim()) {
      errors.address = 'Alamat lengkap wajib diisi'
      valid = false
    } else if (form.address.trim().length < 10) {
      errors.address = 'Mohon isi alamat lengkap (jalan, kelurahan, kecamatan)'
      valid = false
    }

    return valid
  }

  // ── Abandoned Cart Tracker (AeroLink Blueprint) ──
  let abandonedTimeout: ReturnType<typeof setTimeout> | null = null
  let abandonedSent = false
  let beginCheckoutSent = false
  let userDataSent = false // Flag: hash no HP sudah dikirim ke gtag

  watch(
    form,
    async (newForm) => {
      // 1. Trigger Begin Checkout (sekali saja saat awal ngetik masuk)
      if (!beginCheckoutSent && newForm.whatsapp.trim().length >= 2) {
        beginCheckoutSent = true
        if (typeof window !== 'undefined' && (window as any).gtag) {
          ;(window as any).gtag('event', 'begin_checkout', {
            value: 295000,
            currency: 'IDR',
            transaction_id: getOrCreateTrxId(),
            items: [
              {
                item_id: 'ABD-01',
                item_name: 'Aid Tech Hearing Aid',
                price: 295000,
                quantity: 1
              }
            ]
          })
        }
      }

      // 2. Inject Hashed Phone ke gtag user_data (UPDATE TERUS SELAMA NGETIK)
      // Ini memastikan hash yang dikirim adalah nomor LENGKAP (misal 11-13 digit), bukan berhenti di 8 digit.
      const cleanWa = newForm.whatsapp.replace(/[^0-9]/g, '')
      if (cleanWa.length >= 8 && typeof window !== 'undefined' && (window as any).gtag) {
        const formatted = getCleanWaForAds()
        const hashed = await computeSHA256(formatted)
        ;(window as any).gtag('set', 'user_data', {
          sha256_phone_number: [hashed]
        })
      }

      // 3. Trigger Abandoned Tracker
      if (abandonedSent) return
      const clean = newForm.whatsapp.replace(/[^0-9]/g, '')
      if (clean.length >= 8) { // Cukup panjang untuk dianggap valid lead
         if (abandonedTimeout) clearTimeout(abandonedTimeout)
         abandonedTimeout = setTimeout(() => {
            triggerAbandoned()
         }, 5000)
      }
    },
    { deep: true }
  )

  function triggerAbandoned() {
    if (abandonedSent) return
    abandonedSent = true
    
    // Cek Spam saat Abandoned Tracker jalan
    const waCleanCheck = form.whatsapp.trim().replace(/\s|-/g, '').replace(/^0/, '62')
    if (BLACKLIST_NUMBERS.some(b => b.replace(/^0/, '62') === waCleanCheck)) return 

    const isCod = form.payment === 'cod'
    const conversionValue = isCod ? 100000 : 249000 // Nilai khusus untuk algoritma Google Ads

    const trxId = getOrCreateTrxId()

    const payload = {
        isAbandoned: true,
        nama: form.name,
        wa: form.whatsapp,
        provinsi: form.province,
        alamat: form.address,
        varian: productName,
        pembayaran: isCod ? 'COD' : 'Transfer',
        total: conversionValue, 
        realTotal: totalPriceNumber.value,
        transaction_id: trxId,
        device: getDeviceType(),
        gclid: getCapturedGclid()
    }
    
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
         // Bypass adblock API routing
         navigator.sendBeacon(PROXY_WEBAPP_URL, JSON.stringify(payload))
    } else if (typeof window !== 'undefined') {
         // Kirim lewat proxy anti-adblock dengan keepalive
         fetch(PROXY_WEBAPP_URL, {
           method: 'POST',
           body: JSON.stringify(payload),
           keepalive: true // Berjalan di background walau tab ditutup user seketika
         }).catch(e => console.error('Error WebApp Abandoned:', e))
    }
  }

  // ── Build WA URL ──
  function buildWaUrl(): string {
    const paymentLabel = form.payment === 'transfer'
      ? 'Transfer Bank'
      : 'COD (Bayar di Tempat)'

    const msg = [
      '🧾 *DETAIL PEMESANAN*',
      '━━━━━━━━━━━━━━━',
      `🛍️ *Produk:* ${productName}`,
      `🏷️ *Harga:* ${pricePromo} (Hemat dari ${priceNormal})`,
      `✨ *Promo:* Gratis Ongkir`,
      form.payment === 'cod' ? `🛵 *Layanan COD:* Rp 8.000` : '',
      '━━━━━━━━━━━━━━━',
      `👤 *Nama:* ${form.name.trim()}`,
      `📞 *WhatsApp:* ${form.whatsapp.trim()}`,
      `🗺️ *Provinsi:* ${form.province}`,
      `📍 *Alamat:* ${form.address.trim()}`,
      `💳 *Pembayaran:* ${paymentLabel}`,
      '━━━━━━━━━━━━━━━',
      `💵 *TOTAL BAYAR:* ${totalPriceString.value}`,
      '━━━━━━━━━━━━━━━',
      form.payment === 'transfer' ? [
        '🏦 *DAFTAR REKENING (PILIH SALAH SATU):*',
        '• BRI: 7973-0100-8016-538',
        '• BCA: 8600-0000-81',
        '• MANDIRI: 1590-0051-8579-7',
        '• BNI: 0439-1054-61',
        '• BANK JAGO: 1066-4050-6650',
        '_A/n Jemmy Pranajaya Winterberg_',
        '━━━━━━━━━━━━━━━'
      ].join('\n') : '',
      'Halo Kak, pesanan sudah saya konfirmasi. Mohon segera diproses pengirimannya 🙏',
    ].filter(line => line !== '').join('\n')

    // Normalisasi awalan nomor
    let cleanAdminWa = WA_NUMBER.replace(/\D/g, '')          
    cleanAdminWa = cleanAdminWa.replace(/^0+/, '')           
    cleanAdminWa = cleanAdminWa.replace(/^62+/, '')           
    // Deteksi Mobile vs Desktop
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
    const isMobile = /Android|iPhone|iPad|iPod/i.test(ua)

    // JIKA MOBILE: Paksa pakai Protocol Native (Aplikasi WA murni) 
    // Menghindari nyasar ke api.whatsapp.com di browser Android/iOS
    if (isMobile) {
      return `whatsapp://send?phone=${cleanAdminWa}&text=${encodeURIComponent(msg)}`
    } 
    
    // JIKA DESKTOP: Pakai link web resmi agar muncul popup "Open WhatsApp?"
    return `https://wa.me/${cleanAdminWa}?text=${encodeURIComponent(msg)}`
  }

  // ── Utils for Google Ads & Environment ──
  function getDeviceType(): string {
    if (typeof navigator === 'undefined') return 'Unknown'
    const ua = navigator.userAgent
    if (/iPhone|iPod/.test(ua)) return 'iPhone'
    if (/iPad/.test(ua)) return 'iPad'
    if (/Android/.test(ua)) return 'Android'
    if (/Windows/.test(ua)) return 'Windows Desktop'
    if (/Mac OS X/.test(ua)) return 'Mac Desktop'
    if (/Linux/.test(ua)) return 'Linux Desktop'
    return 'Desktop/Other'
  }

  function getOrCreateTrxId() {
    if (typeof localStorage === 'undefined') return 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
    let tid = localStorage.getItem('aid_trx_id')
    if (!tid) {
      tid = 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
      localStorage.setItem('aid_trx_id', tid)
    }
    return tid
  }

  function getCleanWaForAds() {
    let w = form.whatsapp.trim().replace(/[^0-9]/g, '')
    if (w.startsWith('0')) return '+62' + w.substring(1)
    if (w.startsWith('62')) return '+' + w
    return w
  }

  async function computeSHA256(input: string) {
    const encoder = new TextEncoder()
    const data = encoder.encode(input)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  // ── Step 1: Submit (Transisi ke popup) ──
  async function submit() {
    if (!validate()) return
    
    if (form.payment === 'transfer') {
      showSuccessTransfer.value = true

      // Segera tangkap data ke Sheet Abandoned saat nomor rekening PERTAMA KALI TERLIHAT
      // Ini mencegah "ghost transfer" — user yang screenshot no rek lalu transfer tanpa konfirmasi
      if (!abandonedSent) {
        abandonedSent = true // Tandai agar tidak double-kirim
        if (abandonedTimeout) clearTimeout(abandonedTimeout)

        const payload = {
          isAbandoned: true,
          nama: form.name,
          wa: form.whatsapp,
          provinsi: form.province,
          alamat: form.address,
          varian: productName,
          pembayaran: 'Transfer',
          total: 249000,            // Bidding value
          realTotal: totalPriceNumber.value,
          transaction_id: getOrCreateTrxId(),
          device: getDeviceType(),
          gclid: getCapturedGclid(),
          status: 'Lihat Rekening' // Penanda: user sudah lihat no rek tapi belum konfirmasi
        }

        fetch(PROXY_WEBAPP_URL, {
          method: 'POST',
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(e => console.error('Ghost Transfer Capture Error:', e))
      }

    } else {
      showSuccessCod.value = true
    }
  }

  // ── Step 2: Confirm Order (Final eksekusi ke Google) ──
  async function confirmOrder() {
    if (isSubmitting.value) return
    isSubmitting.value = true

    // Deteksi Mobile vs Desktop
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''
    const isMobileDevice = /Android|iPhone|iPad|iPod/i.test(ua)

    // [DESKTOP ONLY] Buka tab kosong SECARA SINKRON langsung dari click event
    // Di mobile JANGAN buka tab → protocol whatsapp:// bikin tab blank nganggur
    let waWindow: Window | null = null
    if (!isMobileDevice && typeof window !== 'undefined') {
      waWindow = window.open('about:blank', '_blank')
    }
    
    // Baru matikan tracking abandoned jika user klik konfirmasi final
    if (abandonedTimeout) clearTimeout(abandonedTimeout)
    abandonedSent = true 

    try {
      const cleanWa = getCleanWaForAds()
      const hashedWa = await computeSHA256(cleanWa)
      const trxId = getOrCreateTrxId()
      
      const isCod = form.payment === 'cod'
      const conversionId = isCod ? CONVERSION_COD : CONVERSION_TRANSFER
      const conversionValue = isCod ? 100000 : 249000
      const realTotal = totalPriceNumber.value
      
      // Hapus TRX ID & GCLID agar transaksi berikutnya dapat ID baru
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('aid_trx_id')
        localStorage.removeItem('aid_gclid')
      }
      
      // 1. Eksekusi WebApp Payload via Server-Side Proxy + KeepAlive
      const payload = {
         isAbandoned: false,
         nama: form.name,
         wa: form.whatsapp,
         provinsi: form.province,
         alamat: form.address,
         varian: productName,
         pembayaran: isCod ? 'COD' : 'Transfer',
         total: conversionValue,
         realTotal: realTotal,
         transaction_id: trxId,
         device: getDeviceType(),
         gclid: getCapturedGclid()
      }
      
      fetch(PROXY_WEBAPP_URL, {
         method: 'POST',
         body: JSON.stringify(payload),
         keepalive: true
      }).catch(e => console.error('Error WebApp:', e))
      
      // 2. Siapkan data Conversion Event Google Ads untuk dipicu di halaman Thanks
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('aidtech_gtag_conv', JSON.stringify({
          hashedWa,
          conversionId,
          conversionValue,
          trxId
        }))
      }

      // Simpan WA URL di sessionStorage → dipakai halaman /thanks
      const finalWaUrl = buildWaUrl()
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('aidtech_wa_url', finalWaUrl)
      }

      // KRITIS: Lepas kunci scroll body dari popup form sebelum pindah halaman
      // Tanpa ini, halaman /thanks tidak bisa di-scroll karena body masih overflow:hidden
      if (typeof document !== 'undefined') {
        document.body.style.overflow = ''
      }

      if (isMobileDevice) {
        // MOBILE: Navigasi ke /thanks dulu, lalu thanks page auto-trigger buka WA app
        const router = useRouter()
        await router.push({ path: '/thanks', query: { type: isCod ? 'cod' : 'transfer' } })
      } else {
        // DESKTOP: Redirect tab kosong ke WA, lalu navigasi tab utama ke /thanks
        if (waWindow) {
          waWindow.location.href = finalWaUrl
        }
        const router = useRouter()
        await router.push({ path: '/thanks', query: { type: isCod ? 'cod' : 'transfer' } })
      }
      
    } catch (e) {
      if (waWindow) waWindow.close()
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    form,
    errors,
    isSubmitting,
    showSuccessTransfer,
    showSuccessCod,
    productName,
    priceNormal,
    pricePromo,
    totalPriceNumber,
    totalPriceString,
    validate,
    submit,
    confirmOrder,
    buildWaUrl
  }
}
