const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const files = [
  'app/assets/images/hero-hah.webp',
  'app/assets/images/product-form.png',
  'app/assets/images/product-main.webp',
  'public/favicon.png',
  'public/images/product-main.webp',
  'public/images/hero-hah.webp'
];

async function compress() {
  for (const file of files) {
    const fullPath = path.resolve(__dirname, file);
    if (!fs.existsSync(fullPath)) continue;
    
    console.log('Compressing:', file);
    const tempPath = fullPath + '.tmp';
    
    try {
      await sharp(fullPath)
        .resize({ width: 600, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(tempPath);
        
      fs.renameSync(tempPath, fullPath);
      console.log('Success:', file);
    } catch(e) {
      console.error('Failed:', file, e);
    }
  }
}

compress();
