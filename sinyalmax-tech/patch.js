import { Jimp, loadFont } from 'jimp';

async function processImage() {
    try {
        const image = await Jimp.read('./public/aerolink-detailed-features.jpg');
        console.log(`Loaded image: ${image.bitmap.width}x${image.bitmap.height}`);

        // Create a transparent image for the text
        // We need to write 'AeroLink'
        // Let's use a standard font
        // Jimp path: Jimp.FONT_SANS_32_BLACK doesn't exist in the modern import maybe.
        // Let's try downloading a Jimp font or use a built-in one?
        // Wait, jimp v1 exports might not have the old font constants.
    } catch (err) {
        console.error(err);
    }
}

processImage();
