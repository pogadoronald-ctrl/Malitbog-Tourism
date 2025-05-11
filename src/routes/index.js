const express = require('express');
const router = express.Router();
const placeController = require('../controllers/placeControllers');

router.post('/add-place', placeController.addPlace);
router.get('/places', placeController.getPlaces);

module.exports = router;
