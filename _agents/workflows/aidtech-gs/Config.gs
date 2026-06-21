// ==========================================
// CONFIG.GS - AIDTECH MASTER 
// ==========================================

var CONFIG = {
  // Nama Sheet utama (Pastikan tab di spreadsheet sama namanya)
  Sheets: {
    ABANDONED:      "1_FollowUp_Abandoned",
    PESANAN_COD:    "2_Order_COD",
    PESANAN_SUKSES: "3_Order_Transfer",
    UPLOAD_GCLID:   "Ads_Upload_GCLID",      // Untuk Click Conversions
    UPLOAD_PHONE:   "Ads_Upload_Phone",      // Untuk Enhanced Conversions Lead
    UPLOAD_RETRACT: "Ads_Upload_Retract"     // Untuk Adjustments RTS
  },
  
  // Konversi Ads COD vs Transfer (Bidding Hack - disamakan dgn form Nuxt)
  Values: {
    COD: 100000,
    TRANSFER: 249000
  },
  
  // Data Produk Master
  Product: {
    DEFAULT_NAME: "AidTech Hearing Aid"
  },
  
  // Email CS Utama 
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
