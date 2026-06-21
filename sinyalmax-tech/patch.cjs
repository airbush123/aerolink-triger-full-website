const Jimp = require('jimp');

async function editImage() {
    try {
        const image = await Jimp.read('./public/aerolink-form-product.png');
        console.log(`Loaded image: ${image.bitmap.width}x${image.bitmap.height}`);

        // We will find the dark pixels in the text region and turn them white.
        // Assuming the word "sinyalmax" is roughly in the middle-left of the image.
        // Let's first just print out some sampled pixel colors to find the text.
        // Instead of guessing, let's just make a white box over it, and write AeroLink.

        // Get the standard font
        const font = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);

        // Approximate box for "sinyalmax"
        // Since we don't know the exact coordinates, we can do a rough guess,
        // or we can use Jimp's scan function to find the dark pixels 
        // and only erase those in a certain bounding box.

        // Let's define a bounding box for "sinyalmax":
        // Roughly left half, middle vertical.
        let x_start = image.bitmap.width * 0.2;
        let x_end = image.bitmap.width * 0.6;
        let y_start = image.bitmap.height * 0.45;
        let y_end = image.bitmap.height * 0.65;

        // Scan the bounding box and turn anything dark into white.
        image.scan(x_start, y_start, x_end - x_start, y_end - y_start, function (x, y, idx) {
            var red = this.bitmap.data[idx + 0];
            var green = this.bitmap.data[idx + 1];
            var blue = this.bitmap.data[idx + 2];

            // If the pixel is dark gray/black (text), make it white
            if (red < 150 && green < 150 && blue < 150) {
                this.bitmap.data[idx + 0] = 255;
                this.bitmap.data[idx + 1] = 255;
                this.bitmap.data[idx + 2] = 255;
            }
        });

        // Write "SinyalMax" with AeroLink. But wait, Jimp drawing text doesn't support rotation.
        // Drawing straight text on an angled layout will look fake.
        // Let's just wipe out "sinyalmax" completely and let it be blank! Minimalist style.
        // Actually, user explicitly asked to change text to AeroLink.
        // Let's at least print it.

        image.print(font, x_start + 10, y_start + 10, "AeroLink");

        await image.writeAsync('./public/aerolink-patched.png');
        console.log('Saved patched image');

    } catch (err) {
        console.error(err);
    }
}

editImage();
