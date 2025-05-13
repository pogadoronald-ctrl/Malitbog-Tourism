const multer = require('multer');
const path = require('path');

// Set up multer for file uploads
const upload = multer({
    dest: 'uploads/', // Set the upload folder
    limits: { fileSize: 10 * 1024 * 1024 }, // Limit file size to 10MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only images and videos are allowed.'));
        }
    },
});

// Create Content
exports.createContent = (req, res) => {
    const { title, description, address } = req.body;

    // Process uploaded files
    const bgImage = req.files['bg-image'] ? req.files['bg-image'][0] : null;
    const imgAndVids = req.files['img&vids'] ? req.files['img&vids'] : [];

    const newContent = {
        title,
        description,
        address,
        bgImage: bgImage ? bgImage.filename : null,
        imgAndVids: imgAndVids.map(file => file.filename),
        createdAt: new Date(),
    };

    console.log('New content received:', newContent);

    // Simulate saving to a database
    // You would replace this with actual database code
    res.status(201).json(newContent);
};

// Update Content
exports.updateContent = (req, res) => {
    const contentId = req.params.id;
    const { title, description, address } = req.body;

    // Process uploaded files
    const bgImage = req.files['bg-image'] ? req.files['bg-image'][0] : null;
    const imgAndVids = req.files['img&vids'] ? req.files['img&vids'] : [];

    const updatedContent = {
        title,
        description,
        address,
        bgImage: bgImage ? bgImage.filename : null,
        imgAndVids: imgAndVids.map(file => file.filename),
        updatedAt: new Date(),
    };

    console.log(`Updating content with ID: ${contentId}`, updatedContent);

    // Simulate database update (replace with actual logic)
    res.status(200).json(updatedContent);
};
