const multer = require('multer');
const path = require('path');

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../public/uploads')); // Save to public/uploads
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const safeName = file.originalname.replace(/\s+/g, '-').toLowerCase();
        cb(null, `${uniqueSuffix}-${safeName}`); // Safe, unique file name
    }
});

// File filter for images and videos
const fileFilter = (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|mp4|webm/;
    const ext = path.extname(file.originalname).toLowerCase().slice(1);
    allowed.test(ext) ? cb(null, true) : cb(new Error('Unsupported file type'), false);
};

// Final upload middleware
const upload = multer({ storage, fileFilter });

module.exports = upload;
