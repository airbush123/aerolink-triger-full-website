// ==========================================
// WEBAPP.GS - RECEIVER DARI NUXT WEB
// ==========================================

function doPost(e) {
  // Parsing JSON Payload
  if (!e || (!e.parameter && !e.postData)) return ContentService.createTextOutput("Webhook AidTech Aktif 🚀");

  var params = {};
  if (e.parameter && e.parameter.payload) {
    params = typeof e.parameter.payload === 'string' ? JSON.parse(e.parameter.payload) : e.parameter.payload;
  } else if (e.postData && e.postData.contents) {
    params = typeof e.postData.contents === 'string' ? JSON.parse(e.postData.contents) : e.postData.contents;
  }

  var sh = SpreadsheetApp.getActiveSpreadsheet();
  var timestamp = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
  
  var isAbandoned = params.isAbandoned === true;
  var wa = params.wa || "";
  var waClean = wa.toString().replace(/\D/g, ""); // Bersihkan nomor untuk pencarian dedup
  
  var nama = params.nama || "";
  var prov = params.provinsi || "";
  var alamat = params.alamat || "";
  var varian = params.varian || CONFIG.Product.DEFAULT_NAME;
  var total = params.realTotal || params.total || ""; 
  var gclid = params.gclid || "";
  var trxData = params.transaction_id || "";
  var deviceData = params.device || "Unknown";

  // ========================================
  // 1. SISTEM DEDUPLIKASI & CLEANUP (ANTI-DOUBLE)
  // Menghapus data lama dengan nomor WA yang sama di tab Abandoned
  // ========================================
  var abSheet = sh.getSheetByName(CONFIG.Sheets.ABANDONED);
  if (abSheet) {
    var abData = abSheet.getDataRange().getValues();
    for (var i = abData.length - 1; i >= 1; i--) {
      // Bandingkan nomor WA tanpa karakter aneh
      if (abData[i][2].toString().replace(/\D/g, "") === waClean) {
        abSheet.deleteRow(i + 1);
      }
    }
  }
  
  // ========================================
  // 2. ROUTING DATA KE TAB YANG TEPAT
  // ========================================

  if (isAbandoned) {
    // Lead Abandoned (Baru atau Update dari yang lama)
    if(abSheet) {
      var textWa = "Halo Kak " + nama + ", saya lihat tadi mau pesan " + varian + " ya? Mau dibantu proses orderannya kak supaya bisa langsung dikirim hari ini?";
      var linkWA = "https://wa.me/" + waClean + "?text=" + encodeURIComponent(textWa);
      var formulaWA = '=HYPERLINK("' + linkWA + '"; "📲 Follow Up WA")';

      abSheet.appendRow([
        timestamp, nama, "'" + wa, varian, prov, alamat, 
        params.pembayaran || "Belum Bayar", total, gclid, 
        formulaWA, params.status || "Proses", deviceData, "Belum", trxData
      ]);
    }
    return ContentService.createTextOutput("Abandoned Handled (Deduplicated)");
  } 
  
  else {
    // Pesanan Final (COD atau TRANSFER)
    var isCOD = params.pembayaran === 'COD';
    var sheet = sh.getSheetByName(isCOD ? CONFIG.Sheets.PESANAN_COD : CONFIG.Sheets.PESANAN_SUKSES);
    
    if(sheet) {
      sheet.appendRow([
        timestamp, nama, "'" + wa, varian, prov, alamat, 
        isCOD ? "COD" : "Transfer", total, gclid, trxData, "Proses", deviceData
      ]);
      
      // Kirim Notifikasi Email ke CS
      try {
        MailApp.sendEmail({
          to: CONFIG.EmailCS, 
          subject: (isCOD ? "🚚 ORDER COD: " : "💸 ORDER TRANSFER: ") + nama.toUpperCase(),
          htmlBody: generateEmailTemplate(nama, wa, prov, alamat, varian, total, isCOD, deviceData, trxData)
        });
      } catch(err) {
        sheet.getRange(sheet.getLastRow(), 13).setValue("Error Email: " + err.toString());
      }
    }
    return ContentService.createTextOutput("Order Recorded & Abandoned Cleaned");
  }
}

function generateEmailTemplate(nama, wa, prov, alamat, varian, total, isCOD, device, trxId) {
  var payDtl = isCOD ? "COD 🚚" : "Transfer 💸";
  var waClean = wa.toString().replace(/^0/, "62");
  var waLink = "https://wa.me/" + waClean + "?text=Halo%20Kak%20" + encodeURIComponent(nama) + ",%20pesanan%20" + encodeURIComponent(varian) + "%20nya%20tadi%20sudah%20masuk%20di%20sistem.%20Mohon%20dibantu%20konfirmasi%20alamatnya%20ya%20kak?";
  var devIcon = device.indexOf("iPhone") > -1 ? "🍏" : (device.indexOf("Android") > -1 ? "📱" : "💻");
  var hargaFormat = total.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return "<div style='font-family: \"Segoe UI\", Helvetica, Arial, sans-serif; max-width: 550px; margin: 10px; border: 1px solid #eaeaea; border-radius: 8px; padding: 30px; background-color: #ffffff;'>" +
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
}
