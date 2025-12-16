const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');
const { generateQRCode, generateQRCodeDataURL } = require('../utils/qrGenerator');
const { protect } = require('../middleware/auth');
const fs = require('fs');

// @desc    Get QR code
// @route   GET /api/qr
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Generate QR code as data URL
    const menuUrl = `${process.env.CLIENT_URL}/menu/${restaurant.slug}`;
    const qrDataUrl = await generateQRCodeDataURL(menuUrl);

    res.json({
      qrCode: restaurant.qrCode,
      qrDataUrl,
      menuUrl
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Regenerate QR code
// @route   POST /api/qr/regenerate
// @access  Private
router.post('/regenerate', protect, async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Delete old QR code file
    if (restaurant.qrCode && fs.existsSync(restaurant.qrCode)) {
      fs.unlinkSync(restaurant.qrCode);
    }

    // Generate new QR code
    const menuUrl = `${process.env.CLIENT_URL}/menu/${restaurant.slug}`;
    const qrCodePath = await generateQRCode(menuUrl);

    restaurant.qrCode = qrCodePath;
    await restaurant.save();

    const qrDataUrl = await generateQRCodeDataURL(menuUrl);

    res.json({
      qrCode: restaurant.qrCode,
      qrDataUrl,
      menuUrl
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
