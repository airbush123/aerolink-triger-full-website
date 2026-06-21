# 🏛️ Master Blueprint: Ads & Lead Automation "Elite" Version

This blueprint is your **Master SOP (Standard Operating Procedure)**. You can copy and paste the "Master Prompt" below to any AI (like ChatGPT, Claude, or me in another folder) to perfectly replicate the successful AeroLink infrastructure.

---

## 🎯 The "Magic" Master Prompt
*Copy and paste the text below to start a new project with this exact logic:*

> **"I want you to build a High-Performance Google Ads + Lead Management system. Please replicate the 'AeroLink Architecture' with the following 7 pillars:**
>
> 1. **Front-End Anti-Adblock Tracking:** Build a website with lazy-loaded gtag (trigger on scroll/touch/mousemove + fallback 8.5s) via either Cloudflare Google Tag Gateway (`/metrics/`) or Custom Stealth Proxy (`/px/`). Hash the phone number client-side using **SHA-256** and inject to `gtag('set', 'user_data')` as soon as user types 8+ digits.
> 2. **Dual-Gate Google Apps Script:** Create a `doPost` function that sorts leads into three tabs: `Abandoned`, `Pesanan_COD`, and `Pesanan_Sukses`. For `Abandoned`, automatically generate a WhatsApp Follow-Up hyperlink. **WAJIB menerima field `gclid` dari payload.**
> 3. **Value-Based Bidding Hack:** If the payment is **COD**, report low value. If it is **Transfer**, report full value. This forces the AI to prioritize Transfer customers.
> 4. **6-Column Offline Upload (iPhone Bypass):** Create an automated `onEdit` trigger that writes hashed phone + conversion data to an upload tab when status changes to 'Delivered'/'Sukses'.
> 5. **Consistent Transaction ID:** Generate 1 TRX ID per visitor at first page load (stored in `localStorage`), reuse across ALL events (page_view → view_item → add_to_cart → begin_checkout → abandoned → purchase). Only reset after successful purchase.
> 6. **GCLID Capture:** Capture GCLID from URL on landing, persist in `localStorage`, and inject into ALL webhook payloads sent to Google Sheets.
> 7. **3-Type Conversion Lifecycle:** Support online conversions (from website), offline conversions (CS follow-up abandoned leads), and conversion adjustments (retraction for RTS/cancel)."

---

## 🛠️ Technical Specifications (The "Secrets")

### 1. The Hashing Logic (Client-Side)
- **Input**: Raw phone number (`0812...`)
- **Sanitization**: Remove all non-numeric characters.
- **Formatting**: Ensure it starts with `+62`.
- **Hashing**: Use `SHA-256` (Hex) via `crypto.subtle.digest`.
- **Timing**: Inject hash ke `gtag('set', 'user_data')` **terus-menerus (update dinamis)** setiap jari mengetik digit baru setelah mencapai **8 digit**.
- **Penting**: JANGAN dikunci/di-*lock* (misal pakai flag `userDataSent = true`) saat baru mencapai 8 digit. Google harus menerima hash bernomor **LENGKAP** (11-13 digit) di detik terakhir, bukan 8 digit yang terpotong.
- **Goal**: Google can match the hashed phone number even if the `GCLID` is missing (Essential for iPhone/Safari ITP).

### 2. The Value-Bidding Strategy
| Payment Method | Real Price | Reported Value to Ads | Result |
| :--- | :--- | :--- | :--- |
| **Transfer** | Full Price | **Full Price** | Google loves this! AI will hunt more of these. |
| **COD** | Full Price + COD Fee | **Low Value (30-50%)** | Google thinks this is low-value. AI will deprioritize. |

### 3. Consistent Transaction ID (localStorage)
```js
// Generate di index.vue saat pertama kali page load
if (!localStorage.getItem('aid_trx_id')) {
  localStorage.setItem('aid_trx_id', 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000))
}

// Fungsi helper di useOrderForm.ts
function getOrCreateTrxId() {
  if (typeof localStorage === 'undefined') return 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
  let tid = localStorage.getItem('aid_trx_id')
  if (!tid) {
    tid = 'TRX-' + Date.now() + '-' + Math.floor(Math.random() * 1000)
    localStorage.setItem('aid_trx_id', tid)
  }
  return tid
}

// Hapus HANYA setelah purchase berhasil di confirmOrder()
localStorage.removeItem('aid_trx_id')
```

**Alur TRX ID:**
```
Page Load → TRX-999 dibuat & disimpan di localStorage
page_view  → transaction_id: TRX-999
view_item  → transaction_id: TRX-999
add_to_cart → transaction_id: TRX-999
begin_checkout → transaction_id: TRX-999
abandoned / ghost_transfer → transaction_id: TRX-999
purchase (conversion) → transaction_id: TRX-999
→ localStorage.removeItem('aid_trx_id') ← Reset setelah beli
```

Pengunjung yang sama (browser sama) = TRX ID tetap sama sampai purchase selesai.

### 4. GCLID Capture (localStorage)
```js
// Tangkap di index.vue saat landing
const urlGclid = new URLSearchParams(window.location.search).get('gclid')
if (urlGclid) localStorage.setItem('aid_gclid', urlGclid)

// Helper di useOrderForm.ts
function getCapturedGclid(): string {
  if (typeof window === 'undefined') return ''
  const urlParams = new URLSearchParams(window.location.search)
  const fromUrl = urlParams.get('gclid') || ''
  if (fromUrl) {
    localStorage.setItem('aid_gclid', fromUrl)
    return fromUrl
  }
  return localStorage.getItem('aid_gclid') || ''
}

// WAJIB inject ke semua payload: abandoned, ghost transfer, purchase
payload.gclid = getCapturedGclid()
```

### 5. The "6-Column" Golden Template
For the offline upload tab, use exactly these headers in Baris 2 (Baris 1 is `Parameters:TimeZone=Asia/Jakarta`):
1. `Hashed Phone Number`
2. `Conversion Name`
3. `Conversion Time`
4. `Conversion Value`
5. `Conversion Currency`
6. `Order ID`

### 6. WhatsApp Follow-Up Formulas
Use this formula pattern in Google Sheets (Indonesian Region):
```excel
=HYPERLINK("https://wa.me/62812345678?text=Halo%20Kak..."; "📲 Follow Up WA")
```

---

## 📊 Conversion Lifecycle (3 Tipe Upload — WAJIB PISAH TABEL!)

> [!CAUTION]
> **GCLID dan Hashed Phone TIDAK BISA dicampur dalam 1 tabel upload!**
> Google Ads punya menu upload yang BERBEDA untuk masing-masing. Kalau dicampur = ERROR.

### Tipe 1: Online Conversion (Otomatis dari Website)
Nembak langsung dari halaman Thanks via `gtag('event', 'conversion', {...})`.
- Transfer → Conversion ID khusus Transfer + value penuh
- COD → Conversion ID khusus COD + value rendah
- Sudah membawa: hashed phone (user_data), transaction_id, GCLID (jika ada)
- **Tidak perlu upload manual — ini 100% otomatis.**

---

### Tipe 2a: Offline Import VIA GCLID (Customer yang punya GCLID)
Ketika CS follow up lead abandoned yang PUNYA GCLID dan deal terjadi di luar website.

**Menu Google Ads:** `Tools → Conversions → Uploads → Upload Click Conversions`

**Tab Spreadsheet:** `Offline_GCLID`

| Google Click ID | Conversion Action | Conversion Time | Conversion Value | Conversion Currency | Order ID |
|:---|:---|:---|:---|:---|:---|
| Cj0KCQjw8e... | AidTech_Transfer | 2026-04-10 14:00:00 | 249000 | IDR | TRX-999 |
| EAIaIQobCh... | AidTech_COD | 2026-04-10 15:00:00 | 100000 | IDR | TRX-888 |

> ⚠️ Kolom `Google Click ID` **WAJIB terisi** di setiap baris. Baris kosong = error.

---

### Tipe 2b: Offline Import VIA Hashed Phone (Customer TANPA GCLID — iPhone/Adblock)
Ketika CS follow up lead abandoned yang TIDAK punya GCLID dan deal terjadi di luar website.

**Menu Google Ads:** `Tools → Conversions → Uploads → Upload Enhanced Conversions for Leads`

**Tab Spreadsheet:** `Offline_Phone`

Baris 1: `Parameters:TimeZone=Asia/Jakarta`

| Hashed Phone Number | Conversion Action | Conversion Time | Conversion Value | Conversion Currency | Order ID |
|:---|:---|:---|:---|:---|:---|
| a1b2c3d4e5f6... | AidTech_Transfer | 2026-04-10 14:00:00 | 249000 | IDR | TRX-777 |
| z9y8x7w6v5u4... | AidTech_COD | 2026-04-10 16:00:00 | 100000 | IDR | TRX-666 |

> ⚠️ Kolom `Hashed Phone Number` **WAJIB terisi**. Tidak perlu GCLID. Google matching via database akun Google.

---

### Tipe 3: Conversion Adjustments — Retraction (Pembatalan RTS/Cancel)
Untuk menghapus konversi yang SUDAH tercatat (baik online maupun offline).

**Menu Google Ads:** `Tools → Conversions → Uploads → Upload Conversion Adjustments`

**Tab Spreadsheet:** `Upload_Retraction`

| Order ID | Conversion Action | Adjustment Type | Adjustment Time |
|:---|:---|:---|:---|
| TRX-555 | AidTech_Transfer | RETRACTION | 2026-04-11 01:00:00 |
| TRX-444 | AidTech_COD | RETRACTION | 2026-04-11 01:00:00 |

> ⚠️ **Syarat:** Konversi asli HARUS sudah punya `transaction_id` (Order ID). Konversi lama tanpa Order ID tidak bisa di-retract.

**Tipe Adjustment Lainnya (Opsional):**
| Adjustment Type | Fungsi | Kapan Dipakai |
|:---|:---|:---|
| **RETRACTION** | Menghapus konversi | RTS, batal, penipuan |
| **RESTATEMENT** | Mengubah nilai konversi | Diskon/perubahan harga setelah deal |

**Schedule:** Upload retraction otomatis setiap jam 1 malam via Google Sheets Scheduled Upload.

---

### Ringkasan: 3 Spreadsheet URL Berbeda (Karena Limitasi Google Ads)

> [!IMPORTANT]
> **Limitasi Google Ads:** Scheduled Upload Google Ads HANYA BISA membaca tab *paling kiri* dari sebuah link Spreadsheet. Oleh karena itu, Anda **WAJIB membuat 3 file Google Spreadsheet terpisah** khusus untuk di-link ke Google Ads. Script di spreadsheet utama yang akan melakukan PUSH ke 3 spreadsheet tersebut.

| File Spreadsheet Terpisah | Menu Upload di Google Ads | Identifier Utama |
|:---|:---|:---|
| `URL Spreadsheet 1` | Upload Click Conversions | Google Click ID (GCLID) |
| `URL Spreadsheet 2` | Upload Enhanced Conversions for Leads | Hashed Phone Number |
| `URL Spreadsheet 3` | Upload Conversion Adjustments | Order ID (TRX ID) |

---

## 🔄 Event Tracking Timeline (Full Funnel)

```
📱 User klik iklan Google (?gclid=xxx)
│
├─ 1. PAGE LOAD
│  ├─ Generate TRX ID → localStorage
│  ├─ Capture GCLID → localStorage
│  └─ Lazy-load gtag (on scroll/touch/8.5s fallback)
│
├─ 2. page_view → Google Ads (+ TRX ID)
├─ 3. view_item → Google Ads (+ TRX ID, value: Rp295k)
│
├─ 4. KLIK "BELI" (Popup Form Muncul)
│  └─ add_to_cart → Google Ads (+ TRX ID)
│
├─ 5. KETIK 2 DIGIT NO WA
│  └─ begin_checkout → Google Ads (+ TRX ID)
│
├─ 6. KETIK 8+ DIGIT NO WA (UPDATE TERUS SELURUH KETIKAN BERIKUTNYA)
│  └─ gtag('set', 'user_data', { sha256_phone_number: [hash] })
│  └─ Hash di-update di background realtime (digit ke-9, 10, 11 mereload hash).
│  └─ Dari sini, SEMUA event selanjutnya otomatis membawa hash utuh.
│
├─ 7a. DIAM 5 DETIK (Abandoned)
│  └─ sendBeacon → Webhook → Spreadsheet (+ TRX ID, GCLID)
│
├─ 7b. KLIK SUBMIT (Transfer → Lihat Rekening)
│  └─ Ghost Transfer capture → Spreadsheet (+ TRX ID, GCLID)
│
├─ 8. KLIK KONFIRMASI
│  ├─ Webhook → Spreadsheet (+ TRX ID, GCLID)
│  ├─ sessionStorage: simpan conversion data untuk Thanks page
│  └─ localStorage.removeItem('aid_trx_id') ← Reset TRX ID
│
└─ 9. HALAMAN THANKS
   ├─ gtag('set', 'user_data', { sha256_phone_number }) ← Re-inject
   ├─ gtag('event', 'conversion', { send_to, value, transaction_id })
   └─ Auto-open WhatsApp (mobile: protocol, desktop: new tab)
```

---

## 🚦 Implementation Checklist
- [ ] Create Google Ads Conversion Actions (Transfer & COD — nama yang SAMA untuk online & offline).
- [ ] Enable **Enhanced Conversions for Leads** in Google Ads.
- [ ] Setup Anti-Adblock Tracking: **Opsi A** (CF Gateway `/metrics/`) atau **Opsi B** (Custom Proxy `/px/`). Lihat `setup-elite-tracking.md`.
- [ ] Create Google Sheets with tabs: `Abandoned`, `Pesanan_COD`, `Pesanan_Sukses`, `Offline_Upload`, `Upload_Retraction`.
- [ ] Deploy Google Apps Script (`doPost` & `onEdit`).
- [ ] Setup Scheduled Upload: Offline conversions (abandoned → deal) & Adjustments (retraction RTS).
- [ ] Connect the Spreadsheet to Google Ads (Scheduled Uploads).
- [ ] Verify: GCLID masuk ke kolom spreadsheet, TRX ID konsisten, hash HP ter-inject saat 8+ digit.

> [!TIP]
> **Why this works?** 
> Most advertisers lose 30% of their data to iPhone/AdBlock and get stuck with 100% COD orders that fail at delivery. This system **captures 100% of data** via first-party proxy + hashed phone fallback, **manipulates the AI** via value-based bidding to bring Transfer customers, and **recovers abandoned leads** via CS follow-up that feeds back into the same conversion goal for maximum algorithm intelligence.

---
© 2026 AeroLink Technology Blueprint - Developed by Antigravity.
