import fs from 'fs';

const url = 'https://script.google.com/macros/s/AKfycbwmXAMSinq6G3rhojI8PXPbskJZjoYkSphcMvaVQ-XW0LimECA1rdHSdsdqjuvQsA54Fg/exec';

const normalData = {
  isAbandoned: false,
  nama: 'Test Normal Node',
  wa: '08111222333',
  varian: 'AeroLink 300Mbps',
  provinsi: 'DKI Jakarta',
  alamat: 'Jalan Test',
  pembayaran: 'COD',
  total: '174000',
  fbclid: '',
  gclid: '',
  device: 'Desktop',
  transaction_id: 'TRX_TEST'
};

const params = new URLSearchParams();
params.append('payload', JSON.stringify(normalData));

try {
  const response = await fetch(url, {
    method: 'POST',
    body: params
  });
  
  const text = await response.text();
  console.log("Status:", response.status);
  console.log("Response:", text);
} catch (e) {
  console.error(e);
}
