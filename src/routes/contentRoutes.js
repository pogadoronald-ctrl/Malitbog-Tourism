const express = require('express');
const router = express.Router();
const contentControllers = require('../controllers/contentControllers');  

router.post('/', contentControllers.createContent);  
router.put('/:id', contentControllers.updateContent);  

module.exports = router;
