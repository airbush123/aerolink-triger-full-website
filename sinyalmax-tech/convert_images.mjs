import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(__dirname, 'public');

async function convert() {
  // Convert hero PNG to WebP
  const pngInput = path.join(publicDir, 'aerolink-product.png');
  const webpOutput = path.join(publicDir, 'aerolink-product.webp');
  
  const info1 = await sharp(pngInput)
    .webp({ quality: 80 })
    .toFile(webpOutput);
  console.log('aerolink-product.webp:', info1.size, 'bytes');

  // Convert JPG to WebP
  const jpgInput = path.join(publicDir, 'aerolink-detailed-user-final.jpg');
  const jpgWebpOutput = path.join(publicDir, 'aerolink-detailed-user-final.webp');
  
  const info2 = await sharp(jpgInput)
    .webp({ quality: 80 })
    .toFile(jpgWebpOutput);
  console.log('aerolink-detailed-user-final.webp:', info2.size, 'bytes');
}

convert().catch(console.error);
