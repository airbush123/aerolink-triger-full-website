---
description: Meng-generate otomatis konfigurasi Event, Trigger, & Spreadsheet Google Ads (Sistem Master Aero) 
---
# Setup Master Elite Tracking (Aero Blueprint)

Tugas kamu saat dieksekusi adalah mengatur *Advanced Event Tracking, Triggers, & Google Spreadsheets Automation* secara instan di workspace ini.

Langkah yang harus kamu lakukan tanpa bertanya:
1. Pahami bahwa user ingin setup **Google Ads Offline Conversion & Abandoned Leads Workflow** (seperti project AeroLink).
2. Buatkan 3 blok file untuk **Google Apps Script** agar gampang di-*copas* oleh user:
   - `Config.gs`: Berisi konfigurasi nama Spreadsheet (`Abandoned`, `Pesanan_COD`, `Pesanan_Sukses`, tab Offline Upload), value/harga Ads (`COD=50k`, `Transfer=Full`), dan email CS.
   - `WebApp.gs`: Berisi fungsi `doPost` yang otomatis meroute incoming payload JSON dari frontend ke 3 tab tersebut sesuai parameter pembayarannya, beserta link _Hyperlink W.A_ follow up. **WAJIB menerima field `gclid` dari payload dan menyimpannya ke kolom spreadsheet.**
   - `SheetTrigger.gs`: Berisi trigger edit yang mengunci status "Sukses Beli"/"Delivered", mengganti warna row jadi hijau, memproses *Hashing SHA-256 no HP pelanggan*, dan menaruh Format 6 Kolom ke tab Offline Upload. Ditambah fitur kirim email otomatis untuk leads Abandoned.
3. Beritahu user *Google Sheets Header Column* yang dibutuhkan.
4. Minta file `App.jsx` atau `Code frontend` yang sedang aktif di workspace ini untuk kamu suntikkan fitur `sendBeacon`, `Proactive Abandoned timer (5 detik)`, `gtag AddToCart` modal COD/TF, dan `gtag conversion`.

---

## 5. Setup Anti-Adblock Google Tag (WAJIB TANYA USER PILIH YANG MANA)

Tanyakan ke user: **"Mau pakai sistem tracking yang mana?"**

### 🅰️ OPSI A: Cloudflare Google Tag Gateway (Resmi & Simpel)
> **Syarat:** Domain sudah di-proxy lewat Cloudflare (Custom Domain, BUKAN `*.pages.dev`).

**Kelebihan:**
- Setup 1-klik di dashboard Cloudflare (Engagement → Google Tag Gateway)
- Tidak perlu maintain kode proxy sendiri
- Auto-update mengikuti versi terbaru Google Tag
- Cookie otomatis jadi First-Party (anti-ITP Safari)

**Kekurangan:**
- Cloudflare meng-inject script tracking secara kasar di raw HTML (terlihat jelas di View Source)
- Adblocker level hardcore bisa mengenali pola `google_tags_first_party` di source
- Hanya support 1 Tag ID per konfigurasi (tapi sebenarnya Google Ads ID sudah cukup)

**Setup di Frontend (`index.vue`):**
```js
const script = document.createElement('script')
script.src = '/metrics/gtag/js?id=AW-XXXXXXXXXX'
script.async = true
document.head.appendChild(script)

script.onload = () => {
  window.dataLayer = window.dataLayer || []
  function gtag(){ dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', 'AW-XXXXXXXXXX')
}
```

**Setup di Dashboard Cloudflare:**
1. Buka dashboard domain → **Engagement** → **Google Tag Gateway**
2. Masukkan Tag ID: `AW-XXXXXXXXXX`
3. Measurement path: `/metrics`
4. Toggle **Set up tag**: OFF (kita inject manual lewat kode Nuxt supaya bisa lazy-load)
5. Klik Save → toggle hijau aktif

---

### 🅱️ OPSI B: Custom Proxy Stealth Mode (Buatan Sendiri, Full Invisible)
> **Support:** Semua environment (`*.pages.dev` DAN Custom Domain).

**Kelebihan:**
- 100% invisible di View Source (script di-inject via JavaScript, bukan raw HTML)
- Adblocker tidak bisa mendeteksi — nama path `/px/` tidak ada di blocklist manapun
- Support unlimited Tag ID (bisa banyak produk 1 domain)
- Full kontrol atas caching & rewrite logic

**Kekurangan:**
- Harus maintain file `functions/px/[[path]].js` sendiri
- Kalau Google update endpoint, perlu update manual

**Setup di Frontend (`index.vue`):**
```js
const script = document.createElement('script')
script.src = '/px/gtm/gtag/js?id=AW-XXXXXXXXXX'
script.async = true
document.head.appendChild(script)

script.onload = () => {
  window.dataLayer = window.dataLayer || []
  function gtag(){ dataLayer.push(arguments) }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', 'AW-XXXXXXXXXX', {
    transport_url: 'https://DOMAIN.COM/px/ga'
  })
}
```

**Setup File Proxy** — Buatkan file `functions/px/[[path]].js`:
```js
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname.replace(/^\/px\//, '');
  let targetUrl = '';

  if (path.startsWith('gtm/')) {
    targetUrl = 'https://www.googletagmanager.com/' + path.replace('gtm/', '') + url.search;
  } else if (path.startsWith('ga/')) {
    targetUrl = 'https://www.google-analytics.com/' + path.replace('ga/', '') + url.search;
  } else if (path.startsWith('g/')) {
    targetUrl = 'https://analytics.google.com/' + path.replace('g/', 'g/') + url.search;
  } else if (path.startsWith('ads/')) {
    targetUrl = 'https://www.google.com/' + path.replace('ads/', '') + url.search;
  } else {
    return new Response('Not found', { status: 404 });
  }

  const proxyRequest = new Request(targetUrl, {
    method: context.request.method,
    headers: context.request.headers,
    body: context.request.body
  });
  proxyRequest.headers.delete('origin');
  proxyRequest.headers.delete('referer');

  const response = await fetch(proxyRequest);

  if (path.startsWith('gtm/gtag/js')) {
    let bodyText = await response.text();
    bodyText = bodyText.replace(/www\.googletagmanager\.com/g, url.host + '/px/gtm');
    bodyText = bodyText.replace(/www\.google-analytics\.com/g, url.host + '/px/ga');
    bodyText = bodyText.replace(/analytics\.google\.com/g, url.host + '/px/g');
    return new Response(bodyText, {
      status: response.status,
      headers: {
        'content-type': 'application/javascript; charset=utf-8',
        'cache-control': 'public, max-age=604800, stale-while-revalidate=86400',
        'Access-Control-Allow-Origin': '*'
      }
    });
  }

  const finalResponse = new Response(response.body, response);
  finalResponse.headers.set('Access-Control-Allow-Origin', '*');
  return finalResponse;
}
```

---

## 6. GCLID Capture (WAJIB di Semua Project)

Tambahkan fungsi ini di `useOrderForm.ts` (atau composable frontend sejenis) untuk menangkap GCLID dari URL iklan dan menyimpannya agar tidak hilang saat navigasi:

```ts
function getCapturedGclid(): string {
  if (typeof window === 'undefined') return ''
  const urlParams = new URLSearchParams(window.location.search)
  const fromUrl = urlParams.get('gclid') || ''
  if (fromUrl) {
    sessionStorage.setItem('aid_gclid', fromUrl)
    return fromUrl
  }
  return sessionStorage.getItem('aid_gclid') || ''
}
```

**WAJIB inject `gclid: getCapturedGclid()` ke SEMUA payload:**
- Payload Abandoned
- Payload Ghost Transfer (Lihat Rekening)
- Payload Purchase Final (COD & Transfer)

---

## 7. Consistent Transaction ID (WAJIB di Semua Project)

Gunakan 1 TRX ID per sesi user agar Google Ads dan Spreadsheet bisa melacak perjalanan lead dari abandoned → purchase dengan ID yang sama:

```ts
function getOrCreateTrxId(): string {
  if (typeof sessionStorage === 'undefined') return 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
  let tid = sessionStorage.getItem('aid_trx_id')
  if (!tid) {
    tid = 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
    sessionStorage.setItem('aid_trx_id', tid)
  }
  return tid
}
```

**Hapus `sessionStorage.removeItem('aid_trx_id')` HANYA setelah purchase final berhasil** — agar transaksi berikutnya dapat ID baru.

---

## 8. Catatan Penting
- File `functions/api/webhook.js` HANYA digunakan untuk routing payload JSON ke Google Apps Script. **JANGAN campur dengan logika proxy tracking.**
- Pastikan output kamu terstruktur rapi dan siap *copy-paste*.
- Jangan hilangkan sistem *hashing SHA-256* dan manipulasi *Value-based Bidding* COD vs Transfer.
- Lazy-load semua script tracking (trigger on scroll/touch/mousemove + fallback 8.5 detik) agar Lighthouse score tetap 90+.
