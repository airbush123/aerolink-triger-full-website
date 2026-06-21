# Master Google Apps Script - Pure AeroLink (Original)

Berikut adalah *source code* murni dari sistem AeroLink yang sudah teruji. Jadikan ini sebagai acuan (*base code*) untuk project apapun ke depannya. Ingat untuk **mengganti nama variabel, email, atau nama sheet** sesuai kebutuhan spesifik setiap klien/project.

### 1. `Config.gs`
```javascript
// ==========================================
// CONFIG.GS - PURE AEROLINK (ORIGINAL)
// ==========================================

var CONFIG = {
  // Nama Sheet utama (Pastikan sama persis dengan di Spreadsheets)
  Sheets: {
    ABANDONED: "Abandoned",
    PESANAN_COD: "Pesanan_COD",
    PESANAN_SUKSES: "Pesanan_Sukses",
    OFFLINE_UPLOAD: "Purchase_CS_FollowUp",
    RTS_UPLOAD: "Upload_RTS_NoPurchase"
  },
  
  // Konversi Ads COD vs Transfer (Bidding Hack)
  Values: {
    COD: 50000,
    TRANSFER: 169000
  },
  
  // Data Produk Master
  Product: {
    DEFAULT_NAME: "AeroLink 300Mbps"
  },
  
  // Email CS Utama (Bisa disesuaikan kalau beda)
  EmailCS: "grdstorecssatu@gmail.com" 
};

// ==========================================
// UTILITY: Algoritma Hash No HP (Standard SHA-256 Ads)
// ==========================================
function computeSha256Hash(input) {
  var rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input);
  var txtHash = '';
  for (var i = 0; i < rawHash.length; i++) {
    var hashVal = rawHash[i];
    if (hashVal < 0) hashVal += 256; 
    if (hashVal.toString(16).length == 1) txtHash += '0';
    txtHash += hashVal.toString(16);
  }
  return txtHash;
}
```

---

### 2. `WebApp.gs`
```javascript
// ==========================================
// WEBAPP.GS - AEROLINK MASTER (+ EMAIL NOTIF PESANAN BARU)
// ==========================================

function doPost(e) {
  // Parsing JSON Payload (Bisa baca format URLSearchParams (no-cors) atau Raw JSON)
  if (!e || (!e.parameter && !e.postData)) return ContentService.createTextOutput("Webhook AeroLink Aktif 🚀");

  var params = {};
  if (e.parameter && e.parameter.payload) {
    params = typeof e.parameter.payload === 'string' ? JSON.parse(e.parameter.payload) : e.parameter.payload;
  } else if (e.postData && e.postData.contents) {
    params = typeof e.postData.contents === 'string' ? JSON.parse(e.postData.contents) : e.postData.contents;
  }

  var sh = SpreadsheetApp.getActiveSpreadsheet();
  var timestamp = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
  
  var isAbandoned = params.isAbandoned === true;
  var isCOD = params.pembayaran === 'COD';
  
  // EKSTRAKSI ORIGINAL
  var nama = params.nama || "";
  var wa = params.wa || "";
  var prov = params.provinsi || "";
  var alamat = params.alamat || "";
  var varian = params.varian || CONFIG.Product.DEFAULT_NAME;
  var total = params.total || "";
  var fbclid = params.fbclid || "";
  var gclid = params.gclid || "";
  var trxData = params.transaction_id || "";
  var deviceData = params.device || "Unknown"; // Menangkap device (HP / Desktop)
  
  // ========================================
  // ROUTING KE 3 TAB UTAMA AEROLINK
  // ========================================

  if (isAbandoned) {
    var sheet = sh.getSheetByName(CONFIG.Sheets.ABANDONED);
    if(sheet) {
      var textWa = "Halo Kak " + nama + ", saya lihat tadi mau pesan " + varian + " ya? Mau dibantu proses orderannya kak supaya bisa langsung dikirim hari ini?";
      var linkWA = "https://wa.me/" + wa.toString().replace(/^0/, "62") + "?text=" + encodeURIComponent(textWa);
      var formulaWA = '=HYPERLINK("' + linkWA + '"; "📲 Follow Up WA")';

      sheet.appendRow([
        timestamp, // A: Waktu
        nama, // B: Nama
        "'" + wa, // C: WhatsApp
        varian, // D: Nama Produk
        prov, // E: Provinsi
        alamat, // F: Alamat
        params.pembayaran || "Belum Bayar", // G: Pembayaran
        total, // H: Total Harga
        gclid, // I: GClid
        formulaWA, // J: Follow Up WA
        "Proses", // K: Status
        deviceData, // L: Device
        "Belum", // M: Kirim Email CS
        trxData // N: Transaction ID
      ]);
    }
    return ContentService.createTextOutput("Abandoned AeroLink Recorded");
  } 
  
  else if (isCOD) {
    var sheet = sh.getSheetByName(CONFIG.Sheets.PESANAN_COD);
    if(sheet) {
      sheet.appendRow([
        timestamp, // A: Waktu
        nama, // B: Nama
        "'" + wa, // C: WhatsApp
        varian, // D: Nama Produk
        prov, // E: Provinsi
        alamat, // F: Alamat
        "COD", // G: Pembayaran
        total, // H: Total Harga
        gclid, // I: Gclid
        trxData, // J: Transaction ID
        "Proses", // K: Status Paket
        deviceData // L: Device
      ]);
      
      // KIRIM EMAIL NOTIF PESANAN COD KE CS
      try {
        MailApp.sendEmail({
          to: CONFIG.EmailCS, 
          subject: "🚚 ORDER COD: " + nama.toUpperCase(),
          htmlBody: generateEmailTemplate(nama, wa, prov, alamat, varian, total, true, deviceData, trxData)
        });
      } catch(err) {
        // Tulis error langsung ke Excel kolom 13 supaya ketahuan
        sheet.getRange(sheet.getLastRow(), 13).setValue("Error Email: " + err.toString());
      }
    }
    return ContentService.createTextOutput("Pesanan_COD AeroLink Recorded");
  } 
  
  else {
    var sheet = sh.getSheetByName(CONFIG.Sheets.PESANAN_SUKSES);
    if(sheet) {
      sheet.appendRow([
        timestamp, // A: Waktu
        nama, // B: Nama
        "'" + wa, // C: WhatsApp
        varian, // D: Nama Produk
        prov, // E: Provinsi
        alamat, // F: Alamat
        "Transfer", // G: Pembayaran
        total, // H: Total Harga
        gclid, // I: Gclid
        trxData, // J: Transaction ID
        "Proses", // K: Status Paket
        deviceData // L: Device
      ]);
      
      // KIRIM EMAIL NOTIF PESANAN TRANSFER KE CS
      try {
        MailApp.sendEmail({
          to: CONFIG.EmailCS, 
          subject: "💸 ORDER TRANSFER: " + nama.toUpperCase(),
          htmlBody: generateEmailTemplate(nama, wa, prov, alamat, varian, total, false, deviceData, trxData)
        });
      } catch(err) {
        // Tulis error langsung ke Excel kolom 13 supaya ketahuan
        sheet.getRange(sheet.getLastRow(), 13).setValue("Error Email: " + err.toString());
      }
    }
    return ContentService.createTextOutput("Pesanan_Sukses AeroLink Recorded");
  }
}

// ==========================================
// RENDERER TEMA HTML EMAIL
// ==========================================
function generateEmailTemplate(nama, wa, prov, alamat, varian, total, isCOD, device, trxId) {
  var payDtl = isCOD ? "COD 🚚" : "Transfer 💸";
  
  var waClean = wa.toString().replace(/^0/, "62");
  var waLink = "https://wa.me/" + waClean + "?text=Halo%20Kak%20" + encodeURIComponent(nama) + ",%20pesanan%20" + encodeURIComponent(varian) + "%20nya%20tadi%20sudah%20masuk%20di%20sistem.%20Mohon%20dibantu%20konfirmasi%20alamatnya%20ya%20kak?";
  var devIcon = device.indexOf("iPhone") > -1 ? "🍏" : (device.indexOf("Android") > -1 ? "📱" : "💻");

  // Format Rp (Ribuan)
  var hargaFormat = total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  var html = "<div style='font-family: \"Segoe UI\", Helvetica, Arial, sans-serif; max-width: 550px; margin: 10px; border: 1px solid #eaeaea; border-radius: 8px; padding: 30px; background-color: #ffffff;'>" +
    "<table style='width: 100%; border-collapse: collapse; font-size: 14px; color: #444;'>" +
      "<tr><td style='padding: 12px 0; width: 130px; font-weight: bold; color: #222;'>Produk:</td><td style='padding: 12px 0;'>" + varian + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Nama:</td><td style='padding: 12px 0;'>" + nama + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>WhatsApp:</td><td style='padding: 12px 0; color: #dc2626; font-weight: bold;'>" + wa + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Harga:</td><td style='padding: 12px 0;'>Rp " + hargaFormat + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Pembayaran:</td><td style='padding: 12px 0; font-weight: bold; color: #111;'>" + payDtl + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222; vertical-align: top;'>Alamat:</td><td style='padding: 12px 0; line-height: 1.5;'>" + alamat + "<br>" + prov + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Device:</td><td style='padding: 12px 0;'>" + device + " " + devIcon + "</td></tr>" +
      "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Transaction ID:</td><td style='padding: 12px 0; color: #666; font-family: monospace;'>" + trxId + "</td></tr>" +
    "</table>" +
    "<div style='margin-top: 30px;'>" +
      "<a href='" + waLink + "' style='background-color: #2e7d32; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 4px; font-weight: bold; display: inline-block; font-size: 13px;'>👉 HUBUNGI CUSTOMER</a>" +
    "</div>" +
  "</div>";
  
  return html;
}
```

---

### 3. `SheetTrigger.gs`
```javascript
// ==========================================
// SHEETTRIGGER.GS - PURE AEROLINK (ORIGINAL)
// ==========================================

function triggerSakelar(e) {
  if (!e || !e.range) return;
  
  var sheet = e.source.getActiveSheet();
  var sheetName = sheet.getName();
  var row = e.range.getRow();
  var col = e.range.getColumn();
  var statusValue = e.value;
  
  // Abaikan baris ke-1 (Header)
  if (row <= 1) return;

  var targetSheet = e.source.getSheetByName(CONFIG.Sheets.OFFLINE_UPLOAD);
  
  // =============================================================
  // FITUR A: UPLOAD OFFLINE (Bypass Konversi)
  // =============================================================
  var isOfflineTriggered = false;
  var conversionName = "Offline_Conversion";
  var convValue = 0;
  
  // Cek Status (Kolom K=11)
  if (sheetName === CONFIG.Sheets.PESANAN_COD && col === 11 && statusValue === "Delivered") {
    isOfflineTriggered = true; convValue = CONFIG.Values.COD;
  } 
  else if (sheetName === CONFIG.Sheets.PESANAN_SUKSES && col === 11 && statusValue === "Sukses") {
    isOfflineTriggered = true; convValue = CONFIG.Values.TRANSFER;
  } 
  else if (sheetName === CONFIG.Sheets.ABANDONED && col === 11 && statusValue === "Sukses Beli") {
    isOfflineTriggered = true; convValue = CONFIG.Values.TRANSFER;
  }

  // Jika kondisi Offline terpenuhi
  if (isOfflineTriggered) {
    var noHP = sheet.getRange(row, 3).getValue().toString(); 
    var waktu = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    
    // Ambil Transaction ID (Abandoned di N/14, COD/Transfer di J/10)
    var trxCol = (sheetName === CONFIG.Sheets.ABANDONED) ? 14 : 10;
    var trxId = sheet.getRange(row, trxCol).getValue();
    
    // Hash +62
    noHP = noHP.replace(/\D/g, ''); 
    if (noHP.startsWith('0')) noHP = '62' + noHP.substring(1);
    if (!noHP.startsWith('+')) noHP = '+' + noHP;
    var hashedPhone = computeSha256Hash(noHP);
    
    if(targetSheet) {
      targetSheet.appendRow([
        hashedPhone, conversionName, waktu, convValue, "IDR", trxId
      ]);
    }
    
    // Warnai Hijau
    sheet.getRange(row, 1, 1, sheet.getLastColumn()).setBackground('#e0ecd8');
  }

  // =============================================================
  // FITUR A-2: UPLOAD OFFLINE - RTS & TIDAK BELI (Retraction)
  // =============================================================
  var targetRTS = e.source.getSheetByName(CONFIG.Sheets.RTS_UPLOAD);
  if ((sheetName === CONFIG.Sheets.PESANAN_COD || sheetName === CONFIG.Sheets.PESANAN_SUKSES) && col === 11 && (statusValue === "RTS" || statusValue === "Tidak Beli")) {
    var waktuRts = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    var trxIdRts = sheet.getRange(row, 10).getValue(); // Transaction ID ada di kolom 10 (J) untuk COD & Transfer
    
    // Sesuaikan Nama Konversi berdasarkan sheet asalnya
    var rtsConvName = (sheetName === CONFIG.Sheets.PESANAN_COD) ? "AeroLink - COD (Lead)" : "AeroLink - Transfer (Purchase)";
    
    // Format khusus Adjustment/Retraction Google Ads (A: Order ID, B: Conversion Name, C: Time, D: Type)
    if(targetRTS) {
      targetRTS.appendRow([
        trxIdRts,                    // A: Order ID
        rtsConvName,                 // B: Conversion Name
        waktuRts,                    // C: Adjustment Time
        "RETRACT"                    // D: Adjustment Type
      ]);
    }
    
    // Warnai Merah Pudar
    sheet.getRange(row, 1, 1, sheet.getLastColumn()).setBackground('#f8d7da');
  }

  // =============================================================
  // FITUR B: EMAIL ALARM ABANDONED CS AEROLINK
  // Memicu saat Kolom M (13) di tab Abandoned diubah
  // =============================================================
  if (sheetName === CONFIG.Sheets.ABANDONED && col === 13 && statusValue === "Kirim") {
    var namaCS = sheet.getRange(row, 2).getValue();
    var waCS = sheet.getRange(row, 3).getValue();
    var varCS = sheet.getRange(row, 4).getValue(); // Nama Produk di kolom 4
    
    var provCS = sheet.getRange(row, 5).getValue();
    var alamatCS = sheet.getRange(row, 6).getValue();
    var payCS = sheet.getRange(row, 7).getValue();
    var totalCS = sheet.getRange(row, 8).getValue();
    var deviceCS = sheet.getRange(row, 12).getValue();
    
    var waRaw = waCS.toString().replace(/'/g, "");
    var waClean = waRaw.replace(/^0/, "62");
    
    var textWa = "Halo Kak " + namaCS + ", saya lihat tadi mau pesan " + varCS + " ya? Mau dibantu proses orderannya kak supaya bisa langsung dikirim hari ini?";
    var waLink = "https://wa.me/" + waClean + "?text=" + encodeURIComponent(textWa);
    
    var devIcon = deviceCS.toString().indexOf("iPhone") > -1 ? "🍏" : (deviceCS.toString().indexOf("Android") > -1 ? "📱" : "💻");
    var hargaFormat = totalCS.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    
    var emailHTML = "<div style='font-family: \"Segoe UI\", Helvetica, Arial, sans-serif; max-width: 550px; margin: 10px; border: 1px solid #eaeaea; border-radius: 8px; padding: 30px; background-color: #ffffff;'>" +
      "<h3 style='color: #ea580c; margin-top: 0; font-size: 18px;'>🛒 Follow Up Abandoned Cart</h3>" +
      "<table style='width: 100%; border-collapse: collapse; font-size: 14px; color: #444; margin-top: 20px;'>" +
        "<tr><td style='padding: 12px 0; width: 130px; font-weight: bold; color: #222;'>Produk:</td><td style='padding: 12px 0;'>" + varCS + "</td></tr>" +
        "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Nama:</td><td style='padding: 12px 0;'>" + namaCS + "</td></tr>" +
        "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>WhatsApp:</td><td style='padding: 12px 0; color: #dc2626; font-weight: bold;'>" + waRaw + "</td></tr>" +
        "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Harga:</td><td style='padding: 12px 0;'>Rp " + hargaFormat + "</td></tr>" +
        "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Pembayaran:</td><td style='padding: 12px 0;'>" + payCS + "</td></tr>" +
        "<tr><td style='padding: 12px 0; font-weight: bold; color: #222; vertical-align: top;'>Alamat:</td><td style='padding: 12px 0; line-height: 1.5;'>" + alamatCS + "<br>" + provCS + "</td></tr>" +
        "<tr><td style='padding: 12px 0; font-weight: bold; color: #222;'>Device:</td><td style='padding: 12px 0;'>" + deviceCS + " " + devIcon + "</td></tr>" +
      "</table>" +
      "<div style='margin-top: 30px;'>" +
        "<a href='" + waLink + "' style='background-color: #ea580c; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 4px; font-weight: bold; display: inline-block; font-size: 13px;'>📲 FOLLOW UP SEKARANG</a>" +
      "</div>" +
    "</div>";
                    
    MailApp.sendEmail({
      to: CONFIG.EmailCS, 
      subject: "📧 FOLLOW UP ABANDONED: " + namaCS.toUpperCase(),
      htmlBody: emailHTML
    });
    
    sheet.getRange(row, 13).setValue("Terkirim ✅");
  }
}
```
