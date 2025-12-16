const express = require('express');
const router = express.Router();
const { getPublicRestaurant, recordScan } = require('../controllers/publicController');

router.get('/:slug', getPublicRestaurant);
router.post('/:slug/scan', recordScan);

module.exports = router;
