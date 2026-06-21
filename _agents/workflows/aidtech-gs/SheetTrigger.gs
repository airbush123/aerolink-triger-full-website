// ==========================================
// SHEETTRIGGER.GS - GOOGLE ADS OFFLINE EXPORT
// ==========================================

function triggerSakelar(e) {
  if (!e || !e.range) return;
  
  var sheet = e.source.getActiveSheet();
  var sheetName = sheet.getName();
  var row = e.range.getRow();
  var col = e.range.getColumn();
  var statusValue = e.value;
  
  if (row <= 1) return;

  var targetGclidSheet = e.source.getSheetByName(CONFIG.Sheets.UPLOAD_GCLID);
  var targetPhoneSheet = e.source.getSheetByName(CONFIG.Sheets.UPLOAD_PHONE);
  
  // =============================================================
  // FITUR A: UPLOAD OFFLINE (Bypass Konversi)
  // Nama Konversi: "Purchase - ABD" (Transfer) & "ABD - COD (Lead)"
  // =============================================================
  var isOfflineTriggered = false;
  var conversionName = "";
  var convValue = 0;
  
  // Cek Status (Kolom K=11)
  if (sheetName === CONFIG.Sheets.PESANAN_COD && col === 11 && statusValue === "Delivered") {
    isOfflineTriggered = true; 
    convValue = CONFIG.Values.COD; 
    conversionName = "ABD - COD (Lead)";
  } 
  else if (sheetName === CONFIG.Sheets.PESANAN_SUKSES && col === 11 && statusValue === "Sukses") {
    isOfflineTriggered = true; 
    convValue = CONFIG.Values.TRANSFER; 
    conversionName = "Purchase - ABD";
  } 
  else if (sheetName === CONFIG.Sheets.ABANDONED && col === 11 && statusValue === "Sukses Beli") {
    isOfflineTriggered = true; 
    convValue = CONFIG.Values.TRANSFER; 
    conversionName = "Purchase - ABD";
  }

  // Jika kondisi Offline terpenuhi
  if (isOfflineTriggered) {
    var waktu = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    
    // Ambil identifier
    var trxCol = (sheetName === CONFIG.Sheets.ABANDONED) ? 14 : 10;
    var trxId = sheet.getRange(row, trxCol).getValue();
    var gclid = sheet.getRange(row, 9).getValue().toString().trim(); // GCLID selalu di kolom I (9)
    
    if (gclid !== "") {
       // Punya GCLID -> Masuk ke Tab UPLOAD_GCLID (Click Conversions)
       if (targetGclidSheet) {
          // Headers: Google Click ID | Conversion Name | Conversion Time | Value | Currency | Order ID
          targetGclidSheet.appendRow([
            gclid, conversionName, waktu, convValue, "IDR", trxId
          ]);
       }
    } else {
       // Gak Punya GCLID -> Hash HP, masuk ke Tab UPLOAD_PHONE (Enhanced Conv Leads)
       var noHP = sheet.getRange(row, 3).getValue().toString(); 
       noHP = noHP.replace(/\D/g, ''); 
       if (noHP.startsWith('0')) noHP = '62' + noHP.substring(1);
       if (noHP.startsWith('8')) noHP = '62' + noHP; 
       if (!noHP.startsWith('+')) noHP = '+' + noHP;
       var hashedPhone = computeSha256Hash(noHP);

       if (targetPhoneSheet) {
          // Headers: Hashed Phone Number | Conversion Name | Conversion Time | Value | Currency | Order ID
          targetPhoneSheet.appendRow([
            hashedPhone, conversionName, waktu, convValue, "IDR", trxId
          ]);
       }
    }
    
    // Warnai Hijau
    sheet.getRange(row, 1, 1, sheet.getLastColumn()).setBackground('#e0ecd8');
  }

  // =============================================================
  // FITUR A-2: UPLOAD OFFLINE - RTS & TIDAK BELI (Retraction)
  // =============================================================
  var targetRTS = e.source.getSheetByName(CONFIG.Sheets.UPLOAD_RETRACT);
  if ((sheetName === CONFIG.Sheets.PESANAN_COD || sheetName === CONFIG.Sheets.PESANAN_SUKSES) && col === 11 && (statusValue === "RTS" || statusValue === "Tidak Beli")) {
    var waktuRts = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
    var trxIdRts = sheet.getRange(row, 10).getValue(); 
    
    var rtsConvName = (sheetName === CONFIG.Sheets.PESANAN_COD) ? "ABD - COD (Lead)" : "Purchase - ABD";
    
    if(targetRTS) {
      targetRTS.appendRow([
        trxIdRts,                    // A: Order ID
        rtsConvName,                 // B: Conversion Name
        waktuRts,                    // C: Adjustment Time
        "RETRACT"                    // D: Adjustment Type
      ]);
    }
    sheet.getRange(row, 1, 1, sheet.getLastColumn()).setBackground('#f8d7da');
  }

  // =============================================================
  // FITUR B: EMAIL ALARM ABANDONED CS
  // Memicu saat Kolom M (13) di tab Abandoned diubah = "Kirim"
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
    
    var textWa = "Halo Kak " + namaCS + ", saya lihat tadi mau pesan " + varCS + " ya? Mau dibantu proses orderannya kak supaya bisa memprioritaskan alamat pengiriman...";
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
