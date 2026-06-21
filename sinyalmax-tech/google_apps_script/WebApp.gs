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

// Helper untuk Generate HTML Email persis seperti Screenshot Tema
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
