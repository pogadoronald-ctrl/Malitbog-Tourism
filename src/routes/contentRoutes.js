const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const upload = require('../multer');

// For multiple file uploads in different fields:
const cpUpload = upload.fields([
    { name: 'bg-image', maxCount: 1 },
    { name: 'img-vids', maxCount: 10 }
]);

router.post('/', cpUpload, contentController.createContent);
router.get('/', contentController.getAllContents);
router.put('/:id', cpUpload, contentController.updateContent);
router.delete('/:id', contentController.deleteContent);

module.exports = router;
