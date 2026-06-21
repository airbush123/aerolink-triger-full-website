const Jimp = require('jimp');

Jimp.read('./public/aerolink-form-product.png')
    .then(image => {
        console.log(`Dimensions: ${image.bitmap.width}x${image.bitmap.height}`);
    })
    .catch(err => {
        console.error(err);
    });
