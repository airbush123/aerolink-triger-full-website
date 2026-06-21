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
