const cloudinary = require("cloudinary").v2;

cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET,
});

function uploadListingImage(file) {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({
            folder: "nestaway_DEV",
            resource_type: "image",
        }, (error, result) => {
            if (error) return reject(error);
            resolve({ url: result.secure_url, filename: result.public_id });
        });
        stream.end(file.buffer);
    });
}

module.exports = { cloudinary, uploadListingImage };
