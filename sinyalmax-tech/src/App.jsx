import React, { useState, useEffect, useRef } from 'react';
import { Wifi, Zap, Gamepad2, ShieldCheck, Settings, MonitorPlay, Home, ChevronRight, Check, Search, Activity, X, Copy } from 'lucide-react';

const BLOCKED_NUMBERS = ['08123456789'];

function App() {
  const urlParams = new URLSearchParams(window.location.search);
  const fbclid = urlParams.get('fbclid') || '';
  const gclid = urlParams.get('gclid') || '';

  const [openFaq, setOpenFaq] = useState(null);
  const toggleFaq = (i) => setOpenFaq(openFaq === i ? null : i);
  const [showOrder, setShowOrder] = useState(false);
  const [payMethod, setPayMethod] = useState('transfer');
  const [copied, setCopied] = useState(null);
  const [codPromise, setCodPromise] = useState(false);
  const [showCodConfirm, setShowCodConfirm] = useState(false);
  const [showTransferConfirm, setShowTransferConfirm] = useState(false);
  const [transferConfirmed, setTransferConfirmed] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const [formData, setFormData] = useState({
    nama: '',
    wa: '',
    provinsi: '',
    alamat: ''
  });

  const formDataRef = useRef(formData);
  const payMethodRef = useRef(payMethod);
  const isSubmittingRef = useRef(false);
  const orderCompletedRef = useRef(false);
  const lastAbandonedRef = useRef("");

  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxJPtNfp4EzU63YNeblmtn20btwp-WQY9Y4-3_vV1G4qcNdI8BqgOTUSQViEF6AXvp6Cg/exec';

  useEffect(() => {
    formDataRef.current = formData;
    payMethodRef.current = payMethod;
  }, [formData, payMethod]);

  // =============================================
  // STRATEGI PROAKTIF: Kirim data abandoned 5 detik
  // setelah form diisi lengkap (TANPA harus nunggu
  // user tutup browser). Jauh lebih reliable!
  // =============================================
  useEffect(() => {
    if (orderCompletedRef.current) return;
    if (isSubmittingRef.current) return;
    if (!formData.nama || !formData.wa || !formData.alamat) return;

    const timer = setTimeout(() => {
      if (orderCompletedRef.current) return;
      if (isSubmittingRef.current) return;

      const currentDataStr = `${formData.nama}|${formData.wa}|${formData.provinsi}|${formData.alamat}|${payMethod}`;
      if (lastAbandonedRef.current === currentDataStr) return;
      lastAbandonedRef.current = currentDataStr;

      const abandonedData = {
        isAbandoned: true,
        nama: formData.nama,
        wa: formData.wa,
        varian: "AeroLink 300Mbps",
        provinsi: formData.provinsi,
        alamat: formData.alamat,
        pembayaran: payMethod === 'cod' ? 'COD' : 'Transfer',
        total: payMethod === 'cod' ? '174000' : '169000',
        fbclid: fbclid,
        gclid: gclid,
        transaction_id: 'TRX_AB_' + Date.now(),
        device: (/iPhone|iPad|iPod/i.test(navigator.userAgent)) ? 'iPhone' : (/Android/i.test(navigator.userAgent)) ? 'Android' : 'Desktop'
      };

      console.log('[AeroLink] Sending abandoned data...', abandonedData);
      // URLSearchParams = satu-satunya cara yang dijamin lolos no-cors ke Apps Script
      const params = new URLSearchParams();
      params.append('payload', JSON.stringify(abandonedData));
      fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: params
      }).then(() => console.log('[AeroLink] Abandoned sent OK')).catch((err) => console.error('[AeroLink] Abandoned error:', err));
    }, 5000); // 5 detik setelah form lengkap

    return () => clearTimeout(timer);
  }, [formData, payMethod]);

  // =============================================
  // BACKUP: sendBeacon saat close browser/tab
  // Pakai plain string (bukan Blob) biar Apps Script bisa parsing
  // =============================================
  useEffect(() => {
    const handleUnload = () => {
      const data = formDataRef.current;
      const method = payMethodRef.current;

      if (isSubmittingRef.current) return;
      if (orderCompletedRef.current) return;

      if (data.nama && data.wa && data.alamat) {
        const currentDataStr = `${data.nama}|${data.wa}|${data.provinsi}|${data.alamat}|${method}`;
        if (lastAbandonedRef.current === currentDataStr) return;
        lastAbandonedRef.current = currentDataStr;

        const abandonedData = {
          isAbandoned: true,
          nama: data.nama,
          wa: data.wa,
          varian: "AeroLink 300Mbps",
          provinsi: data.provinsi,
          alamat: data.alamat,
          pembayaran: method === 'cod' ? 'COD' : 'Transfer',
          total: method === 'cod' ? '174000' : '169000',
          fbclid: fbclid,
          gclid: gclid,
          transaction_id: 'TRX_AB_' + Date.now(),
          device: (/iPhone|iPad|iPod/i.test(navigator.userAgent)) ? 'iPhone' : (/Android/i.test(navigator.userAgent)) ? 'Android' : 'Desktop'
        };

        try {
          // sendBeacon pakai URLSearchParams — sama formatnya dengan fetch (payload=...)
          // agar doPost di Apps Script bisa parsing dengan benar
          const beaconParams = new URLSearchParams();
          beaconParams.append('payload', JSON.stringify(abandonedData));
          navigator.sendBeacon(SCRIPT_URL, beaconParams);
        } catch (e) { }
      }
    };

    window.addEventListener('beforeunload', handleUnload);
    const handleVisChange = () => {
      if (document.visibilityState === 'hidden') handleUnload();
    };
    document.addEventListener('visibilitychange', handleVisChange);

    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      document.removeEventListener('visibilitychange', handleVisChange);
    };
  }, []);

  // ViewContent tracking for Google Ads
  useEffect(() => {
    let hasFiredViewContent = false;
    const handleScroll = () => {
      if (!hasFiredViewContent && window.scrollY > 200) {
        hasFiredViewContent = true;
        if (typeof gtag !== 'undefined') {
          gtag('event', 'view_item', {
            currency: 'IDR',
            value: 169000,
            items: [{ item_id: 'aerolink-300mbps', item_name: 'AeroLink WiFi Extender 300Mbps' }]
          });
        }
        window.removeEventListener('scroll', handleScroll);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOrder = async () => {
    if (!formData.nama || !formData.wa || !formData.provinsi || !formData.alamat) {
      alert("Mohon lengkapi semua data pengiriman.");
      return;
    }

    // Cek nomor spam
    const cleanWa = formData.wa.replace(/[^0-9]/g, '');
    const isBlocked = BLOCKED_NUMBERS.some(num => cleanWa === num.replace(/[^0-9]/g, ''));
    if (isBlocked) {
      alert("Maaf, nomor WhatsApp ini tidak dapat digunakan untuk pemesanan.");
      return;
    }

    if (payMethod === 'cod' && !codPromise) {
      setShowCodConfirm(true);
      // Google Ads: AddToCart (COD modal shown)
      if (typeof gtag !== 'undefined') {
        gtag('event', 'add_to_cart', {
          currency: 'IDR',
          value: 174000,
          items: [{ item_id: 'aerolink-300mbps', item_name: 'AeroLink WiFi Extender 300Mbps' }]
        });
      }
      return;
    }

    if (payMethod === 'transfer' && !transferConfirmed) {
      setShowTransferConfirm(true);
      // Google Ads: AddToCart (Transfer modal shown)
      if (typeof gtag !== 'undefined') {
        gtag('event', 'add_to_cart', {
          currency: 'IDR',
          value: 169000,
          items: [{ item_id: 'aerolink-300mbps', item_name: 'AeroLink WiFi Extender 300Mbps' }]
        });
      }
      return;
    }

    // Reset flags for next order
    setCodPromise(false);
    setTransferConfirmed(false);

    setIsSubmitting(true);
    isSubmittingRef.current = true;
    orderCompletedRef.current = true;

    const total = payMethod === 'cod' ? 174000 : 169000;
    const adsValue = payMethod === 'cod' ? 50000 : 169000; // Hacks Google Ads algorithm to hate COD

    // --- 1 TRX ID YANG SAMA untuk gTag dan Google Sheets ---
    const trxId = `TRX_${Date.now()}`;
    const rawPhone = formData.wa;

    // DETEKSI DEVICE CUSTOMER
    const ua = navigator.userAgent || '';
    let deviceType = 'Desktop';
    if (/iPhone|iPad|iPod/i.test(ua)) deviceType = 'iPhone';
    else if (/Android/i.test(ua)) deviceType = 'Android';

    // ENHANCED CONVERSIONS: Kirim nomor mentah ke Proxy (SST)
    // Tidak pakai try-catch fallback — gtag tidak pernah throw,
    // fallback justru menyebabkan double konversi di Google Ads
    if (typeof gtag !== 'undefined') {
      if (payMethod === 'transfer') {
        gtag('event', 'conversion', {
          'send_to': 'AW-17042830900/rcB5CJmq64UcELTs074_',
          'value': adsValue,
          'currency': 'IDR',
          'transaction_id': trxId,
          'user_data': {
            'phone_number': rawPhone
          }
        });
      } else if (payMethod === 'cod') {
        gtag('event', 'conversion', {
          'send_to': 'AW-17042830900/iELeCOme9IUcELTs074_',
          'value': adsValue,
          'currency': 'IDR',
          'transaction_id': trxId,
          'user_data': {
            'phone_number': rawPhone
          }
        });
      }
    }

    // Send order data to Google Sheets (pakai trxId yang SAMA dengan gTag)
    const orderData = {
      nama: formData.nama,
      wa: formData.wa,
      varian: "AeroLink 300Mbps",
      provinsi: formData.provinsi,
      alamat: formData.alamat,
      pembayaran: payMethod === 'cod' ? 'COD' : 'Transfer',
      total: total,
      fbclid: fbclid,
      gclid: gclid,
      transaction_id: trxId,
      device: deviceType
    };

    console.log('[AeroLink] Sending order data...', orderData);
    // URLSearchParams = satu-satunya cara yang dijamin lolos no-cors ke Apps Script
    const orderParams = new URLSearchParams();
    orderParams.append('payload', JSON.stringify(orderData));
    fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: orderParams
    }).then(() => console.log('[AeroLink] Order sent OK')).catch(err => console.error('[AeroLink] Order error:', err));

    let text = '';

    if (payMethod === 'cod') {
      text = `🎫 *NEW ORDER - TIKET GOOGLE* 🎫\n\n` +
        `Halo Tim AeroLink, tolong proses pesanan saya berikut ini:\n\n` +
        `*DETAIL PESANAN:*\n` +
        `----------------------------\n` +
        `• Produk: AeroLink WiFi Extender 300Mbps\n` +
        `• Nama: ${formData.nama}\n` +
        `• No WhatsApp: ${formData.wa}\n` +
        `• Provinsi: ${formData.provinsi}\n` +
        `• Alamat Lengkap: ${formData.alamat}\n` +
        `• Pembayaran: *Bayar di Tempat (COD)*\n\n` +
        `*RINCIAN HARGA:*\n` +
        `----------------------------\n` +
        `• Harga Produk: Rp 169.000\n` +
        `• Ongkir: *GRATIS*\n` +
        `• Biaya COD: Rp 5.000\n` +
        `• *Total: Rp 174.000*\n\n` +
        `Mohon segera diproses. Terima kasih!`;
    } else {
      text = `🎫 *NEW ORDER - TIKET GOOGLE* 🎫\n\n` +
        `Halo Tim AeroLink, tolong proses pesanan saya berikut ini:\n\n` +
        `*DETAIL PESANAN:*\n` +
        `----------------------------\n` +
        `• Produk: AeroLink WiFi Extender 300Mbps\n` +
        `• Nama: ${formData.nama}\n` +
        `• No WhatsApp: ${formData.wa}\n` +
        `• Provinsi: ${formData.provinsi}\n` +
        `• Alamat Lengkap: ${formData.alamat}\n` +
        `• Pembayaran: *Transfer Bank*\n\n` +
        `*RINCIAN HARGA:*\n` +
        `----------------------------\n` +
        `• Harga Produk: Rp 169.000\n` +
        `• Ongkir: *GRATIS*\n` +
        `• *Total: Rp 169.000*\n\n` +
        `Mohon segera diproses. Terima kasih! _(Sertakan Bukti SS transfernya kak!)_`;
    }

    const encodedText = encodeURIComponent(text);
    const waNumber = '6289636262836';

    // KASIH JEDA 800ms AGAR GOOGLE TAG PUNYA WAKTU NGIRIM SINYAL KONVERSI
    setTimeout(() => {
      window.open(`https://wa.me/${waNumber}?text=${encodedText}`, '_blank');
    }, 800);

    // Show thank you page & close order form
    setTimeout(() => {
      setShowOrder(false);
      setShowThankYou(true);
      setIsSubmitting(false);
      isSubmittingRef.current = false;
      // Reset form
      setFormData({ nama: '', wa: '', provinsi: '', alamat: '' });
      setCodPromise(false);
      setTransferConfirmed(false);
      // Reset abandoned tracking for next session
      lastAbandonedRef.current = "";
      // Note: orderCompletedRef stays TRUE to permanently block abandoned event
    }, 1000);
  };

  const handleAbandonedCheck = async () => {
    // Only fire if they have filled the critical fields needed to re-contact them
    if (formData.nama && formData.wa && formData.alamat) {
      const currentDataStr = `${formData.nama}|${formData.wa}|${formData.provinsi}|${formData.alamat}|${payMethod}`;
      if (lastAbandonedRef.current === currentDataStr) return;
      lastAbandonedRef.current = currentDataStr;

      const abandonedData = {
        isAbandoned: true,
        nama: formData.nama,
        wa: formData.wa,
        varian: "AeroLink 300Mbps",
        provinsi: formData.provinsi,
        alamat: formData.alamat,
        pembayaran: payMethod === 'cod' ? 'COD' : 'Transfer',
        total: payMethod === 'cod' ? '174000' : '169000',
        fbclid: fbclid,
        gclid: gclid
      };

      try {
        // TODO: Masukkan link Google Sheets baru di sini
        await fetch('https://script.google.com/macros/s/AKfycbxJPtNfp4EzU63YNeblmtn20btwp-WQY9Y4-3_vV1G4qcNdI8BqgOTUSQViEF6AXvp6Cg/exec', {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(abandonedData)
        });
      } catch (error) {
        console.error("Failed logging abandoned form");
      }
    }
  };

  const copyToClip = (text, id) => {
    navigator.clipboard.writeText(text.replace(/-/g, ''));
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const jawaProvinces = ['DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Banten', 'DI Yogyakarta'];

  const banks = [
    { id: 'bri', name: 'BRI', no: '7973-0100-8016-538', color: 'blue' },
    { id: 'bca', name: 'BCA', no: '8600-0000-81', color: 'sky' },
    { id: 'mandiri', name: 'MANDIRI', no: '1590-0051-8579-7', color: 'indigo' },
    { id: 'bni', name: 'BNI', no: '0439-1054-61', color: 'emerald' },
  ];

  const faqs = [
    { q: 'Apa AeroLink bisa dipakai untuk semua provider?', a: 'Bisa banget! AeroLink kompatibel dengan semua provider internet rumah: IndiHome, Iconnet, Biznet, FirstMedia, MyRepublic, hingga modem Orbit dan tethering HP.' },
    { q: 'Gimana urutan pasangnya?', a: 'Gampang banget. Cukup colok ke stopkontak, sambungkan HP ke WiFi "AeroLink Tech", lalu masukkan password yang sama dengan WiFi rumah. Selesai dalam 60 detik!' },
    { q: 'Apa sanggup tembus dinding rumah yang tebal?', a: 'Sanggup! AeroLink dilengkapi antena internal berdaya tembus tinggi yang mampu menembus dinding beton, lemari, dan perabotan besar lainnya.' },
    { q: 'Ini bikin speed internet makin kencang ya?', a: 'Lebih tepatnya, AeroLink memperluas AREA sinyal. Jadi performa maksimal router Anda bisa dirasakan sampai ke sudut-sudut rumah tanpa hilang atau lemah.' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-200 selection:text-blue-900 mx-auto max-w-[480px] sm:border-x sm:border-slate-200 sm:shadow-2xl bg-white relative">
      {/* 
        This layout is specifically optimized for MOBILE devices up to 480px width.
        On desktop, it will appear as a centered phone-sized column.
      */}

      {/* --- Sticky Top Bar --- */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50" aria-label="Navigasi utama">
        <div className="px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Wifi className="text-blue-600 w-5 h-5 animate-pulse" aria-hidden="true" />
            <span className="font-bold text-base tracking-wider text-slate-900">AeroLink</span>
          </div>
          <button onClick={() => setShowOrder(true)} aria-label="Buka form pemesanan" className="bg-blue-600 text-white px-3 py-1.5 rounded-full text-xs font-bold hover:bg-blue-700 transition-colors shadow-sm">
            Pesan Sekarang
          </button>
        </div>
      </nav>

      <main className="px-4 pb-24 overflow-hidden relative">
        {/* --- Fake Search Bar (E-Commerce Style) --- */}
        <div className="pt-4 pb-2 relative z-20">
          <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-3 flex items-center justify-between cursor-pointer hover:border-blue-300 transition-colors">
            <div className="flex items-center gap-3 text-slate-600">
              <Search className="w-5 h-5" aria-hidden="true" />
              <span className="text-sm font-medium">Cari "Penguat Sinyal Wifi"...</span>
            </div>
            <div className="bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded">CARI</div>
          </div>
        </div>

        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-96 bg-grid-pattern opacity-60 pointer-events-none"></div>
        <div className="absolute top-40 left-1/2 -translate-x-1/2 w-full max-w-[400px] h-[400px] bg-blue-400/10 rounded-full blur-[80px] pointer-events-none"></div>

        {/* --- Hero Section --- */}
        <section className="pt-8 pb-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white border border-blue-100 shadow-sm px-3 py-1 rounded-full mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true"></span>
            <span className="text-[11px] font-bold text-blue-700 tracking-wider uppercase">System Online</span>
          </div>

          <h1 className="text-3xl font-black mb-3 leading-tight text-slate-900 tracking-tight">
            Ping Merah Berakhir <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-sky-500">di Sini.</span>
          </h1>
          <p className="text-slate-700 text-sm mb-6 max-w-sm mx-auto">
            Hancurkan zona mati dengan WiFi repeater terkecil & terkuat. Stabil <strong className="text-slate-900">Up to 300Mbps</strong>.
          </p>

          {/* Product Visual Mockup */}
          <div className="relative w-80 h-80 mx-auto mb-6 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgba(37,99,235,0.2)] border border-slate-200 bg-white group">
            <img
              src="/aerolink-product.webp"
              alt="AeroLink WiFi Repeater Device Plugged In"
              fetchpriority="high"
              width="320"
              height="320"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {/* Core Product Glow Overlay */}
            <div className="absolute inset-0 border-[3px] border-blue-400/20 rounded-2xl pointer-events-none"></div>

            {/* Metrics Labels */}
            <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur border border-slate-200 shadow-sm px-2 py-0.5 rounded text-[11px] text-blue-700 font-mono font-bold z-10">
              2.4GHz
            </div>
          </div>
          {/* Trust Badges */}
          <div className="flex justify-center gap-3 text-xs text-slate-700 font-medium whitespace-nowrap overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm shrink-0">
              <span className="text-amber-500 text-base leading-none" aria-hidden="true">★</span> 4.9/5
            </div>
            <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" /> 5k+ Terjual
            </div>
          </div>

          {/* Fake Permalink / Breadcrumb */}
          <div className="w-full mt-6 flex flex-col items-start px-2">
            <hr className="w-full border-t border-slate-200 mb-3" />
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span className="hover:text-blue-600 cursor-pointer transition-colors">Teknologi</span>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span className="hover:text-blue-600 cursor-pointer transition-colors">Wifi</span>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span className="hover:text-blue-600 cursor-pointer transition-colors">Penguat Sinyal</span>
              <ChevronRight className="w-3 h-3" aria-hidden="true" />
              <span className="text-slate-800 font-bold">AeroLink</span>
            </div>
          </div>
        </section>

        {/* --- Agitasi Masalah (Pain Points) --- */}
        <section className="py-6" aria-labelledby="pain-points-heading">
          <div className="mb-5 text-center px-2">
            <h2 id="pain-points-heading" className="text-xl font-extrabold text-slate-900 leading-tight">
              Solusi Tepat Untuk Kamu yang Punya Masalah Ini 👇
            </h2>
          </div>
          <div className="grid gap-3">
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-center relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-12 h-full bg-gradient-to-l from-red-50 to-transparent"></div>
              <div className="bg-red-50 p-2.5 rounded-lg text-red-500 shrink-0">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base">Gamer</h3>
                <p className="text-sm text-slate-700">Ping 999ms? Kalah rank?</p>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-center relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-12 h-full bg-gradient-to-l from-amber-50 to-transparent"></div>
              <div className="bg-amber-50 p-2.5 rounded-lg text-amber-500 shrink-0">
                <MonitorPlay className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base">Streaming / WFH</h3>
                <p className="text-sm text-slate-700">Zoom patah? Netflix buffering?</p>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex gap-3 items-center relative overflow-hidden group">
              <div className="absolute right-0 top-0 w-12 h-full bg-gradient-to-l from-blue-50 to-transparent"></div>
              <div className="bg-blue-50 p-2.5 rounded-lg text-blue-600 shrink-0">
                <Home className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 text-base">Smart Home</h3>
                <p className="text-sm text-slate-700">CCTV garasi offline?</p>
              </div>
            </div>
          </div>
        </section>

        {/* --- Objection Handling (Theme Matched) --- */}
        <section className="py-4 px-1">
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-4 shadow-sm relative overflow-hidden">

            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>

            <div className="flex items-center gap-2 mb-3 relative z-10">
              <div className="bg-amber-100 text-amber-600 p-1.5 rounded-lg shrink-0">
                <ShieldCheck className="w-5 h-5 flex-shrink-0" />
              </div>
              <h3 className="font-extrabold text-slate-800 text-sm uppercase tracking-wide">
                Informasi Penting Sebelum Membeli
              </h3>
            </div>

            <p className="font-bold text-slate-800 text-[13px] leading-relaxed mb-4 relative z-10">
              AeroLink adalah <span className="text-blue-800 font-extrabold bg-blue-50 px-1 rounded">PENGUAT SINYAL pintar</span>, bukan penyedia layanan internet / modem mandiri.
            </p>

            {/* Inner Content - Syarat Pakai */}
            <div className="bg-white/80 backdrop-blur-sm border border-amber-100 rounded-xl p-3.5 relative z-10 shadow-sm">
              <p className="text-emerald-700 font-bold text-sm mb-3 flex items-start gap-2">
                <Check className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={3} />
                Rumah Anda HARUS sudah berlangganan internet WiFi sebelumnya.
              </p>

              <div className="bg-slate-50 border border-slate-100 rounded p-2.5">
                <p className="text-slate-700 text-xs font-medium leading-relaxed">
                  ✅ <strong className="text-slate-800">100% Kompatibel</strong> dengan semua provider (Indihome, Iconnet, Biznet, FirstMedia, MyRepublic, Modem Orbit, hingga Tethering HP).
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* --- Fitur Teknis (Mobile Timeline Version) --- */}
        <section className="py-8">
          <h2 className="text-xl font-bold mb-6 text-center text-slate-900">Spesifikasi Ekstrem</h2>  
          <div className="space-y-5 relative before:absolute before:inset-0 before:ml-[22px] before:-translate-x-px before:h-full before:w-px before:bg-gradient-to-b before:from-transparent before:via-blue-200 before:to-transparent">

            {/* Feature 1 */}
            <div className="relative flex items-start gap-4">
              <div className="flex items-center justify-center w-11 h-11 rounded-full border-2 border-blue-500 bg-white text-blue-600 shadow-sm z-10 shrink-0 mt-2">
                <Zap className="w-5 h-5 fill-blue-50" />
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex-1 relative">
                <div className="absolute top-6 w-2 h-2 bg-white border-b border-l border-slate-200 rotate-45 -left-[5px]"></div>
                <h3 className="font-bold text-blue-700 mb-1.5 font-mono text-xs">SMART REPEATER CHIP</h3>
                <p className="text-slate-700 text-xs leading-relaxed">Optimasi bandwith 2.4GHz memastikan kecepatan kencang <strong className="text-slate-900">Up to 300Mbps</strong>.</p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="relative flex items-start gap-4">
              <div className="flex items-center justify-center w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-600 z-10 shrink-0 mt-2">
                <Wifi className="w-5 h-5" />
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex-1 relative">
                <div className="absolute top-6 w-2 h-2 bg-white border-b border-l border-slate-200 rotate-45 -left-[5px]"></div>
                <h3 className="font-bold text-slate-800 mb-1.5 font-mono text-xs">COMPACT & POWERFUL</h3>
                <p className="text-slate-700 text-xs leading-relaxed">Desain minimalis tanpa antena mencolok (<em className="text-slate-600 border-b border-slate-200 border-dashed">internal antenna array</em>), daya pantul kuat.</p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="relative flex items-start gap-4">
              <div className="flex items-center justify-center w-11 h-11 rounded-full border border-slate-200 bg-white text-slate-600 z-10 shrink-0 mt-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z" /><circle cx="12" cy="10" r="3" /></svg>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex-1 relative">
                <div className="absolute top-6 w-2 h-2 bg-white border-b border-l border-slate-200 rotate-45 -left-[5px]"></div>
                <h3 className="font-bold text-slate-800 mb-1.5 font-mono text-xs">RELAY 0.05 KM</h3>
                <p className="text-slate-700 text-xs leading-relaxed">Daya pancar menembus radius nirkabel hingga <strong className="text-slate-900">50 meter</strong>. Bebaskan garasi & taman.</p>
              </div>
            </div>

          </div>
        </section>

        {/* --- Proses Setup (Modern Tech Theme) --- */}
        <section className="py-8 relative">

          <div className="text-center mb-8 relative">
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-wide mb-1 flex items-center justify-center gap-2">
              <Zap className="w-5 h-5 text-blue-600 fill-blue-600" />
              Smart Sync 60 Detik
              <Zap className="w-5 h-5 text-blue-600 fill-blue-600" />
            </h2>
            <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Cara Pasang Super Gampang</p>
          </div>

          <div className="relative max-w-[340px] mx-auto space-y-4">

            {/* Step 1 */}
            <div className="group relative bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all rounded-xl p-4 overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-blue-100 to-transparent opacity-50 rounded-bl-full pointer-events-none"></div>
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 shadow-inner">
                  <span className="font-mono font-bold text-blue-700 text-lg">01</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-sm mb-0.5">COLOK KE LISTRIK</h3>
                  <p className="text-[11px] text-slate-600 leading-snug">Tinggal colok ke stopkontak terdekat. Alat otomatis menyala siap sinkronisasi.</p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="group relative bg-white border border-slate-200 shadow-sm hover:shadow-md hover:indigo-300 transition-all rounded-xl p-4 overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-indigo-100 to-transparent opacity-50 rounded-bl-full pointer-events-none"></div>
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 shadow-inner">
                  <span className="font-mono font-bold text-indigo-700 text-lg">02</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-sm mb-0.5">PILIH WIFI RUMAH</h3>
                  <p className="text-[11px] text-slate-600 leading-snug">Gunakan HP Anda, sambungkan ke jaringan WiFi bernama <strong className="text-slate-700">"AeroLink Tech"</strong>.</p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="group relative bg-white border border-slate-200 shadow-sm hover:shadow-md hover:emerald-300 transition-all rounded-xl p-4 overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-emerald-100 to-transparent opacity-50 rounded-bl-full pointer-events-none"></div>
              <div className="flex gap-4 items-center">
                <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 shadow-inner">
                  <span className="font-mono font-bold text-emerald-700 text-lg">03</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-800 text-sm mb-0.5">SAMAKAN PASSWORD</h3>
                  <p className="text-[11px] text-slate-600 leading-snug">Masukkan password yang <strong className="text-slate-700 underline decoration-emerald-400 decoration-2">SAMA PERSIS</strong> dengan password WiFi utama di rumah.</p>
                </div>
              </div>
            </div>

            {/* Success Highlight */}
            <div className="mt-6 pt-2">
              <div className="bg-gradient-to-r from-blue-600 to-sky-500 rounded-xl p-1 shadow-lg shadow-blue-500/20">
                <div className="bg-slate-900 rounded-lg p-3 flex items-center gap-3 relative overflow-hidden">
                  <div className="absolute -right-4 top-1/2 -translate-y-1/2 opacity-10">
                    <Wifi className="w-24 h-24 text-white" />
                  </div>
                  <div className="bg-emerald-500/20 text-emerald-400 p-2 rounded-md shrink-0 border border-emerald-500/30">
                    <Check className="w-5 h-5" strokeWidth={3} />
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-1">Status: Terhubung!</h3>
                    <p className="text-[11px] text-slate-300 leading-tight">Dalam hitungan detik, WiFi langsung stabil mem-<em>bypass</em> zona mati.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Help Box */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center shadow-sm -mt-2">
              <p className="text-sm font-bold text-slate-900 mb-1.5 flex justify-center items-center gap-2">
                <span className="text-xl">📦</span>
                Masih Ragu Cara Pasangnya?
              </p>
              <p className="text-[11px] text-slate-700 mb-3 px-2">
                Tenang ga perlu pusing! Di dalam box sudah disertakan <strong className="text-emerald-800 font-extrabold bg-emerald-100/80 px-1 py-0.5 rounded shadow-sm">Buku Petunjuk Bahasa Indonesia</strong> yang detail.
              </p>
              <div className="inline-flex items-center gap-1 text-[9px] uppercase font-black text-emerald-600 tracking-wider bg-white px-2.5 py-1.5 rounded-full border border-emerald-200 shadow-[0_2px_4px_rgba(16,185,129,0.1)]">
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
                Pasti Bisa Konek 100%
              </div>
            </div>

          </div>
        </section>

        {/* --- How It Works Diagram --- */}
        <section className="py-8 bg-blue-50/50 relative overflow-hidden my-4 px-2">
          {/* Background Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-100 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-100 rounded-full blur-3xl opacity-50 translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>

          <div className="text-center mb-10 relative z-10">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center justify-center gap-2 flex-wrap drop-shadow-sm">
              SIMAK <span className="bg-gradient-to-r from-blue-600 to-sky-500 text-white px-3 py-1 rounded-lg shadow-sm transform -skew-x-6">PROSES KERJANYA!</span>
            </h2>
          </div>

          <div className="relative max-w-[340px] mx-auto z-10">

            {/* Connecting Lines (Desktop/Tablet) hidden on very small mobile, visible on sm+ */}
            <div className="hidden sm:block absolute top-[40px] left-[60px] right-[60px] h-1 bg-gradient-to-r from-slate-200 via-blue-400 to-emerald-400 z-0 rounded-full"></div>

            {/* Connecting Lines (Mobile Vertical) */}
            <div className="sm:hidden absolute left-1/2 top-[40px] bottom-[40px] w-1 -translate-x-1/2 bg-gradient-to-b from-slate-200 via-blue-400 to-emerald-400 z-0 rounded-full"></div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-8 sm:gap-4 relative z-10">

              {/* Item 1: Router */}
              <div className="flex flex-col items-center">
                <div className="w-[80px] h-[80px] rounded-full bg-white border-4 border-slate-200 shadow-md flex items-center justify-center mb-3 transition-transform hover:scale-105">
                  <Wifi className="w-8 h-8 text-slate-700" strokeWidth={2.5} />
                </div>
                <div className="bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200 shadow-sm">
                  <p className="text-xs font-bold text-slate-800 text-center leading-tight">Router WiFi<br />Utama</p>
                </div>
              </div>

              {/* Item 2: SinyalMax (AeroLink) */}
              <div className="flex flex-col items-center">
                <div className="w-[90px] h-[90px] rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 border-4 border-white shadow-[0_8px_16px_rgba(59,130,246,0.4)] flex items-center justify-center mb-3 relative animate-pulse-slow">
                  <div className="absolute inset-0 rounded-full border border-white/20"></div>
                  <Zap className="w-10 h-10 text-white fill-white drop-shadow-md" />
                </div>
                <div className="bg-white px-3 py-1.5 rounded-lg border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]">
                  <p className="text-[13px] font-black text-slate-900 tracking-wide">AeroLink</p>
                </div>
              </div>

              {/* Item 3: Device (HP/TV) */}
              <div className="flex flex-col items-center">
                <div className="w-[80px] h-[80px] rounded-full bg-white border-4 border-emerald-400 shadow-[0_4px_12px_rgba(52,211,153,0.3)] flex items-center justify-center mb-3 transition-transform hover:scale-105">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>
                </div>
                <div className="bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full border border-emerald-200 shadow-sm">
                  <p className="text-xs font-bold text-slate-800 text-center leading-tight">Sinyal HP/TV<br />Kencang</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* --- Hasil & Keunggulan --- */}
        <section className="py-8 px-3">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">Kekuatan AeroLink</h2>
            <p className="text-xs text-slate-600 mt-1 font-medium">Hasil nyata setelah pemasangan</p>
          </div>

          <div className="max-w-[340px] mx-auto space-y-4">
            {/* Benefit 1 */}
            <div className="group bg-white border border-slate-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm hover:shadow-md transition-all hover:border-orange-200">
              <div className="w-12 h-12 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm mb-1">Tembus Halangan Semen! 🧱</h3>
                <p className="text-[11px] text-slate-700 leading-snug">
                  Mengandalkan antena berdaya tembus tinggi, sinyal dijamin tetap stabil walau terhalang dinding tebal ataupun perabotan besar.
                </p>
              </div>
            </div>

            {/* Benefit 2 */}
            <div className="group bg-white border border-slate-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm hover:shadow-md transition-all hover:border-blue-200">
              <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                <Zap className="w-6 h-6 text-blue-500 fill-blue-500/20" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm mb-1">Jangkauan Lebar 50 Meter 📏</h3>
                <p className="text-[11px] text-slate-700 leading-snug">
                  Satu alat menduplikasi pancaran sinyal WiFi berkali lipat. Koneksi stabil sampai ke garasi, teras luar, atau dapur paling belakang.
                </p>
              </div>
            </div>

            {/* Benefit 3 */}
            <div className="group bg-white border border-slate-200 rounded-2xl p-4 flex gap-4 items-start shadow-sm hover:shadow-md transition-all hover:border-emerald-200">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                <Wifi className="w-6 h-6 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-sm mb-1">Solusi Ampuh Rumah Bertingkat 🏢</h3>
                <p className="text-[11px] text-slate-700 leading-snug">
                  Router utama di lantai 1? Enggak masalah. Cukup pasang AeroLink di lantai atas, sinyal di kamar seketika langsung FULL BAR!
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* --- Advanced Features --- */}
        <section className="py-8 bg-slate-50 border-y border-slate-100 px-3">
          <div className="mb-6">
            <div className="inline-block bg-slate-800 text-white px-3 py-1 text-[10px] font-black tracking-widest uppercase mb-2 shadow-[2px_2px_0px_#94a3b8]">
              Keunggulan AeroLink
            </div>
            <h2 className="text-2xl font-black text-slate-900 uppercase leading-none tracking-tight">
              KONEKTIVITAS TINGKAT TINGGI
            </h2>
          </div>

          <div className="max-w-[340px] mx-auto space-y-3">

            {/* Feature 1 */}
            <div className="bg-white border hover:border-blue-300 transition-colors border-slate-200 rounded-xl p-4 shadow-sm flex gap-4 items-start relative overflow-hidden">
              <div className="w-1.5 absolute top-4 bottom-4 left-0 bg-blue-500 rounded-r-md"></div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 ml-1">
                <Activity strokeWidth={2.5} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm uppercase mb-1 tracking-tight">TRAFIK JERNIH 300 MBPS</h3>
                <p className="text-[11px] text-slate-700 leading-snug">Transfer sekencang kilat. Aktivitas download kelas berat dan Zoom meeting bebas putus-putus.</p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-white border hover:border-orange-300 transition-colors border-slate-200 rounded-xl p-4 shadow-sm flex gap-4 items-start relative overflow-hidden">
              <div className="w-1.5 absolute top-4 bottom-4 left-0 bg-orange-500 rounded-r-md"></div>
              <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 ml-1">
                <Wifi strokeWidth={2.5} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm uppercase mb-1 tracking-tight">BERANTAS BLANK SPOT</h3>
                <p className="text-[11px] text-slate-700 leading-snug">Antena khusus penembus penghalang. Dapatkan sinyal hijau sempurna di ruangan paling ujung sekalipun.</p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-white border hover:border-emerald-300 transition-colors border-slate-200 rounded-xl p-4 shadow-sm flex gap-4 items-start relative overflow-hidden">
              <div className="w-1.5 absolute top-4 bottom-4 left-0 bg-emerald-500 rounded-r-md"></div>
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 ml-1">
                <Zap strokeWidth={2.5} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm uppercase mb-1 tracking-tight">INSTALASI HITUNGAN DETIK</h3>
                <p className="text-[11px] text-slate-700 leading-snug">Gak butuh teknisi kabel. Cukup colok ke stopkontak, otomatis memancar ke seluruh arah!</p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="bg-white border hover:border-indigo-300 transition-colors border-slate-200 rounded-xl p-4 shadow-sm flex gap-4 items-start relative overflow-hidden">
              <div className="w-1.5 absolute top-4 bottom-4 left-0 bg-indigo-500 rounded-r-md"></div>
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 ml-1">
                <ShieldCheck strokeWidth={2.5} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm uppercase mb-1 tracking-tight">AMAN SEMUA PROVIDER</h3>
                <p className="text-[11px] text-slate-700 leading-snug">Cocok dan langsung pasangkan dengan router dari IndiHome, MyRepublic, Iconnet, ataupun modem orbit nirkabel.</p>
              </div>
            </div>

          </div>
        </section>

        {/* --- Spesifikasi Detail --- */}
        <section className="py-8 px-3">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900 uppercase leading-none tracking-tight">
              SPESIFIKASI DETAIL
            </h2>
          </div>

          <div className="max-w-[340px] mx-auto">
            <div className="bg-white border-2 border-slate-900 rounded-xl overflow-hidden shadow-[4px_4px_0px_#0f172a]">

              {/* Spec Row 1 */}
              <div className="flex justify-between items-center p-3 border-b-2 border-slate-900 bg-slate-50/50">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Tipe Jaringan</span>
                <span className="text-sm font-black text-slate-900">Wireless 2.4GHz</span>
              </div>

              {/* Spec Row 2 */}
              <div className="flex justify-between items-center p-3 border-b-2 border-slate-900">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Kecepatan Maks</span>
                <span className="text-sm font-black text-slate-900">300 Mbps</span>
              </div>

              {/* Spec Row 3 */}
              <div className="flex justify-between items-center p-3 border-b-2 border-slate-900 bg-slate-50/50">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Antena</span>
                <span className="text-sm font-black text-slate-900">Internal Built-in</span>
              </div>

              {/* Spec Row 4 */}
              <div className="flex justify-between items-center p-3 border-b-2 border-slate-900">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Listrik</span>
                <span className="text-sm font-black text-slate-900">110 - 220V</span>
              </div>

              {/* Spec Row 5 */}
              <div className="flex justify-between items-center p-3 border-b-2 border-slate-900 bg-slate-50/50">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Berat</span>
                <span className="text-sm font-black text-slate-900">168 Gram</span>
              </div>

              {/* Spec Row 6 */}
              <div className="flex justify-between items-center p-3">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Indikator</span>
                <span className="text-sm font-black text-slate-900">Smart Signal LED</span>
              </div>

            </div>
          </div>
        </section>

        {/* --- Testimonials --- */}
        <section className="py-8">
          <h2 className="text-xl font-bold mb-5 text-center text-slate-900">Ulasan Pengguna</h2>
          <div className="flex overflow-x-auto gap-3 pb-4 px-1 snap-x scrollbar-hide">

            {/* Testimonial 1: Gamer */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative min-w-[280px] snap-center">
              <div className="absolute top-3 right-3 text-emerald-500 bg-emerald-50 p-1 rounded-full"><Check className="w-3 h-3" /></div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold border border-blue-200 text-xs">R</div>
                <div>
                  <p className="font-bold text-xs text-slate-900">Reza A.</p>
                  <p className="text-[11px] text-blue-700 font-medium">Gamer Verified ⚡</p>
                </div>
              </div>
              <p className="text-slate-700 text-xs italic">"Dulu ping ML di kamar belakang merah parah, rage quit mulu. Sejak pasang AeroLink langsung ijo stabil, push rank Mythic lancar tanpa delay!"</p>
            </div>

            {/* Testimonial 2: Streaming */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative min-w-[280px] snap-center">
              <div className="absolute top-3 right-3 text-emerald-500 bg-emerald-50 p-1 rounded-full"><Check className="w-3 h-3" /></div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold border border-indigo-200 text-xs">N</div>
                <div>
                  <p className="font-bold text-xs text-slate-900">Naya K.</p>
                  <p className="text-[11px] text-blue-700 font-medium">Streaming Verified 🎬</p>
                </div>
              </div>
              <p className="text-slate-700 text-xs italic">"Netflix di kamar atas dulu buffering mulu, Zoom meeting WFH sering freeze. Sekarang semuanya lancar jaya, streaming 4K pun anti macet!"</p>
            </div>

            {/* Testimonial 3: Smart Home */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative min-w-[280px] snap-center">
              <div className="absolute top-3 right-3 text-emerald-500 bg-emerald-50 p-1 rounded-full"><Check className="w-3 h-3" /></div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold border border-emerald-200 text-xs">F</div>
                <div>
                  <p className="font-bold text-xs text-slate-900">Fikri D.</p>
                  <p className="text-[11px] text-blue-700 font-medium">Smart Home Verified 🏠</p>
                </div>
              </div>
              <p className="text-slate-700 text-xs italic">"CCTV garasi sama smart door lock sering offline gara-gara sinyal ga nyampe. Pasang AeroLink auto konek semua, rumah jadi full connected!"</p>
            </div>

          </div>
        </section>

        {/* --- FAQ / Tanya Jawab --- */}
        <section className="py-8 px-3 pb-32">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900 uppercase leading-none tracking-tight">
              TANYA JAWAB
            </h2>
          </div>

          <div className="max-w-[340px] mx-auto space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className={`bg-white border-2 rounded-xl overflow-hidden transition-all ${openFaq === i ? 'border-blue-500 shadow-md' : 'border-slate-900 shadow-[3px_3px_0px_#0f172a]'
                }`}>
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex justify-between items-center p-4 text-left gap-3"
                >
                  <span className="font-bold text-sm text-slate-900">{faq.q}</span>
                  <svg
                    className={`w-5 h-5 shrink-0 text-slate-700 transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className={`overflow-hidden transition-all duration-300 ${openFaq === i ? 'max-h-40 px-4 pb-4' : 'max-h-0'}`}>
                  <div className="border-t border-slate-200 pt-3">
                    <p className="text-xs text-slate-700 leading-relaxed">{faq.a}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* --- Sticky CTA Footer --- */}
      <div id="order" className="fixed bottom-0 left-0 right-0 mx-auto max-w-[480px] w-full bg-white/95 backdrop-blur-xl border-t border-slate-200 p-3.5 z-50 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
        <div>
          <div className="flex justify-between items-center mb-2.5">
            <div>
              <p className="text-[11px] text-slate-600 line-through leading-none">Rp 229.000</p>
              <p className="text-xl font-black text-emerald-600 drop-shadow-sm leading-none mt-0.5">Rp 169.000</p>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-red-700 font-mono font-bold animate-pulse w-full max-w-[130px] overflow-hidden whitespace-nowrap bg-red-50 px-2 py-0.5 rounded border border-red-100">
                <marquee scrollamount="2.5">STOK SISA 3 UNIT!</marquee>
              </div>
            </div>
          </div>

          <button onClick={() => {
            setShowOrder(true);
            // Facebook Pixel: InitiateCheckout
            if (typeof fbq !== 'undefined') {
              fbq('track', 'InitiateCheckout', {
                content_name: 'AeroLink WiFi Extender 300Mbps',
                content_ids: ['aerolink-300mbps'],
                value: 169000,
                currency: 'IDR',
                num_items: 1
              }, { eventID: genEventId() });
            }
          }} className="w-full bg-gradient-to-r from-blue-700 to-sky-500 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 text-base hover:shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all active:scale-[0.98]">
            PESAN SEKARANG <ChevronRight className="w-5 h-5" />
          </button>

          <div className="flex justify-center gap-3 mt-2 text-[10px] font-bold">
            <span className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full border border-emerald-200"><Check className="w-3 h-3 text-emerald-500" /> Gratis Ongkir Jawa</span>
            <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-full border border-blue-200"><Check className="w-3 h-3 text-blue-500" /> Bisa COD</span>
          </div>
        </div>
      </div>

      {/* --- Order Form Modal --- */}
      {showOrder && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowOrder(false)}></div>
          <div className="relative bg-white w-full max-w-[480px] max-h-[100dvh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex justify-between items-center z-10">
              <h2 className="font-black text-slate-900 text-base">Form Pemesanan</h2>
              <button onClick={() => setShowOrder(false)} className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center hover:bg-red-50 hover:text-red-500 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-5 space-y-6">
              {/* Product Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex gap-3 items-center">
                <div className="w-16 h-16 bg-white rounded-lg border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden p-1">
                  <img src="/aerolink-detailed-user-final.webp" alt="AeroLink WiFi Extender 300Mbps" loading="lazy" width="64" height="64" className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-white bg-blue-600 px-1.5 py-0.5 rounded inline-block mb-1 uppercase">Promo Hari Ini</div>
                  <h3 className="font-bold text-sm text-slate-900">AeroLink WiFi Extender 300Mbps</h3>
                  <p className="font-black text-slate-900 text-base">Rp 169.000</p>
                </div>
              </div>

              {/* Form Fields */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-1.5 block">Nama Penerima</label>
                <input type="text" value={formData.nama} onChange={e => setFormData({ ...formData, nama: e.target.value })} placeholder="Nama lengkap penerima" className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors" />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-1.5 block">No. WhatsApp Aktif</label>
                <input type="tel" value={formData.wa} onChange={e => setFormData({ ...formData, wa: e.target.value })} placeholder="08123456789" className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors" />
              </div>

              <div>
                <label className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-1.5 block">Provinsi</label>
                <select value={formData.provinsi} onChange={e => setFormData({ ...formData, provinsi: e.target.value })} className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors bg-white appearance-none">
                  <option value="">— Pilih Provinsi (Area Pulau Jawa) —</option>
                  {jawaProvinces.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-1.5 block">Alamat Lengkap</label>
                <textarea
                  value={formData.alamat}
                  onChange={e => setFormData({ ...formData, alamat: e.target.value })}
                  placeholder="Nama Jalan, RT/RW, Kec, Kode Pos, Patokan..."
                  rows={3}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-blue-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-2 block">Metode Pembayaran</label>
                <div className="grid grid-cols-2 gap-2">
                  {[{ id: 'transfer', label: 'Transfer Bank' }, { id: 'cod', label: 'COD', sub: 'Bayar di Tempat' }].map(m => (
                    <button key={m.id} onClick={() => {
                      setPayMethod(m.id);
                      // Facebook Pixel: AddPaymentInfo
                      if (typeof fbq !== 'undefined') {
                        fbq('track', 'AddPaymentInfo', {
                          content_name: 'AeroLink WiFi Extender 300Mbps',
                          content_category: m.id === 'cod' ? 'COD' : 'Transfer',
                          value: m.id === 'cod' ? 174000 : 169000,
                          currency: 'IDR'
                        }, { eventID: genEventId() });
                      }
                    }} className={`py-2.5 px-2 rounded-xl text-xs font-bold border-2 transition-all ${payMethod === m.id ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}>
                      {m.label}
                      {m.sub && <span className="block text-[10px] font-medium text-slate-600 mt-0.5">{m.sub}</span>}
                    </button>
                  ))}
                </div>
              </div>



              {/* Bank Transfer Details */}
              {payMethod === 'transfer' && (
                <div className="bg-slate-50 border-2 border-slate-900 rounded-xl p-4 shadow-[3px_3px_0px_#0f172a]">
                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 mb-3">Tujuan Transfer</h3>
                  <div className="space-y-2.5">
                    {banks.map(b => (
                      <div key={b.id} className="bg-white border border-slate-200 rounded-lg p-3 flex justify-between items-center">
                        <div>
                          <p className="text-[11px] font-bold text-slate-700 uppercase">{b.name}</p>
                          <p className="text-sm font-mono font-black text-slate-900">{b.no}</p>
                        </div>
                        <button onClick={() => copyToClip(b.no, b.id)} className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${copied === b.id ? 'bg-emerald-50 border-emerald-300 text-emerald-600' : 'bg-white border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600'
                          }`}>
                          {copied === b.id ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Salin</>}
                        </button>
                      </div>
                    ))}
                  </div>
                  <p className="text-center text-xs font-bold text-slate-700 mt-3">A/N JEMMY PRANAJAYA WINTERBERG</p>
                </div>
              )}

              {/* Order Summary */}
              <div className="bg-white border-2 border-slate-200 rounded-xl p-4">
                <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-3">Ringkasan</h3>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-slate-700">AeroLink (1x)</span>
                  <span className="font-bold text-slate-900">Rp 169.000</span>
                </div>
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-slate-700">Ongkos Kirim</span>
                  <span className="font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs">GRATIS</span>
                </div>
                {payMethod === 'cod' && (
                  <div className="flex justify-between items-center text-sm mb-2">
                    <span className="text-slate-700">Biaya Admin COD</span>
                    <span className="font-bold text-slate-900">Rp 5.000</span>
                  </div>
                )}
                <div className="border-t-2 border-slate-200 pt-3 flex justify-between items-center">
                  <span className="font-black text-sm text-slate-900 uppercase">Total Bayar</span>
                  <span className="font-black text-xl text-slate-900">{payMethod === 'cod' ? 'Rp 174.000' : 'Rp 169.000'}</span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                id="btn-submit-order"
                type="button"
                onClick={handleOrder}
                disabled={isSubmitting}
                className={`w-full text-white font-black py-4 rounded-xl text-base transition-all ${isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-blue-700 to-sky-500 hover:shadow-[0_8px_20px_rgba(37,99,235,0.3)] active:scale-[0.98]'}`}
              >
                {isSubmitting ? '⏳ MEMPROSES...' : 'SELESAIKAN PESANAN'}
              </button>

              <div className="h-4"></div>
            </div>
          </div>
        </div>
      )}

      {/* === COD Confirmation Modal === */}
      {showCodConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCodConfirm(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-[400px] w-full p-6 text-center">

            {/* Icon */}
            <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-sky-500 rounded-full flex items-center justify-center mx-auto mb-5 shadow-lg border-4 border-blue-200">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            </div>

            <h3 className="text-2xl font-black text-slate-900 mb-4">KONFIRMASI COD</h3>

            {/* Message Box */}
            <div className="bg-blue-50 border-2 border-dashed border-blue-300 rounded-xl p-5 mb-5">
              <p className="text-sm text-slate-700 leading-relaxed">
                Data Anda belum masuk. Paket akan dikirim setelah Anda klik tombol konfirmasi di bawah. Siapkan uang
                <span className="inline-block bg-blue-200 text-blue-900 font-black text-lg px-2 py-0.5 rounded mx-1">Rp 174.000</span>
                untuk kurir.
              </p>
            </div>

            {/* Confirm Button */}
            <button
              onClick={() => {
                setShowCodConfirm(false);
                setCodPromise(true);
                setTimeout(() => {
                  document.getElementById('btn-submit-order')?.click();
                }, 100);
              }}
              className="w-full bg-gradient-to-r from-blue-700 to-sky-500 text-white font-black py-4 rounded-xl text-base hover:shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all active:scale-[0.98] border-2 border-blue-800 mb-3"
            >
              <span className="block text-base">SAYA JANJI AKAN TANGGUNG JAWAB</span>
              <span className="block text-[11px] font-medium text-blue-200 mt-0.5">KLIK DI SINI UNTUK PROSES PESANAN</span>
            </button>

            <p className="text-[11px] text-red-600 font-black animate-pulse">WAJIB KLIK TOMBOL DI ATAS AGAR PAKET DIKIRIM!</p>
          </div>
        </div>
      )}

      {/* === Transfer Confirmation Modal === */}
      {showTransferConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowTransferConfirm(false)}></div>
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-[400px] w-full p-6 text-center max-h-[90dvh] overflow-y-auto">

            {/* Icon */}
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-sky-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-4xl">✅</span>
            </div>

            <h3 className="text-xl font-black text-slate-900 mb-1">MENUNGGU TRANSFER</h3>
            <p className="text-sm text-slate-700 mb-4">Transfer tepat sejumlah di bawah ini agar pesanan diproses cepat.</p>

            {/* Total */}
            <div className="border-2 border-dashed border-blue-300 bg-blue-50 rounded-xl p-4 mb-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-blue-700 mb-1">TOTAL TRANSFER</p>
              <p className="text-3xl font-black text-slate-900">Rp 169.000</p>
            </div>

            {/* Bank List */}
            <div className="border-2 border-slate-200 rounded-xl p-4 mb-4">
              <p className="text-[11px] font-black uppercase tracking-widest text-slate-700 mb-3">PILIHAN REKENING</p>
              <div className="space-y-2.5">
                {banks.map(b => (
                  <div key={b.id} className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex justify-between items-center">
                    <div className="text-left">
                      <p className="text-[11px] font-bold text-slate-600 uppercase">{b.name}</p>
                      <p className="text-sm font-mono font-black text-slate-900">{b.no}</p>
                    </div>
                    <button onClick={() => copyToClip(b.no, b.id)} className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${copied === b.id ? 'bg-emerald-50 border-emerald-300 text-emerald-600' : 'bg-white border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600'}`}>
                      {copied === b.id ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Salin</>}
                    </button>
                  </div>
                ))}
              </div>
              <p className="text-center text-xs font-bold text-slate-700 mt-3">A/N JEMMY PRANAJAYA WINTERBERG</p>
            </div>

            <button
              onClick={() => {
                setShowTransferConfirm(false);
                setTransferConfirmed(true);
                setTimeout(() => {
                  document.getElementById('btn-submit-order')?.click();
                }, 100);
              }}
              className="w-full bg-gradient-to-r from-blue-600 to-sky-500 text-white font-black py-3.5 rounded-xl text-sm hover:shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 mb-2"
            >
              <Check className="w-5 h-5" /> KONFIRMASI TRANSFER
            </button>

            <button
              onClick={() => setShowTransferConfirm(false)}
              className="w-full text-slate-500 font-bold text-xs py-2 hover:text-slate-700 transition-all"
            >
              Batal
            </button>

            <p className="text-[11px] text-blue-600 font-bold mt-2 animate-pulse">WAJIB KLIK TOMBOL DI ATAS AGAR PESANAN DIPROSES!</p>
          </div>
        </div>
      )}

      {/* === Thank You Page === */}
      {showThankYou && (
        <div className="fixed inset-0 z-[300] bg-white flex items-center justify-center p-6">
          <div className="max-w-[400px] w-full text-center">

            {/* Success Icon */}
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border-4 border-emerald-200">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            </div>

            <h2 className="text-2xl font-black text-slate-900 mb-2">TERIMA KASIH!</h2>
            <p className="text-base font-bold text-emerald-600 mb-4">Pesanan Anda Berhasil Dikirim</p>

            <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-5 mb-6 text-left">
              <p className="text-sm text-slate-600 leading-relaxed mb-3">
                Pesanan Anda sedang kami proses. Admin kami akan segera menghubungi Anda melalui <strong>WhatsApp</strong> untuk konfirmasi pengiriman.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-xs font-bold text-blue-700">Pastikan WhatsApp Anda aktif agar kami dapat menghubungi Anda.</p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowThankYou(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full bg-gradient-to-r from-blue-700 to-sky-500 text-white font-black py-4 rounded-xl text-base hover:shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition-all active:scale-[0.98] mb-3"
            >
              KEMBALI KE HALAMAN UTAMA
            </button>

            <p className="text-xs text-slate-600">AeroLink - WiFi Extender 300Mbps</p>
          </div>
        </div>
      )}

    </div >
  );
}

export default App;
