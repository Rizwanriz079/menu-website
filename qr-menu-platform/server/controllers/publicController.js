const Restaurant = require('../models/Restaurant');
const Analytics = require('../models/Analytics');
const crypto = require('crypto');

// @desc    Get restaurant public data (for menu view)
// @route   GET /api/public/:slug
// @access  Public
const getPublicRestaurant = async (req, res) => {
  try {
    // Handle demo slug with sample data
    if (req.params.slug === 'demo') {
      const demoRestaurant = {
        _id: 'demo',
        name: 'Demo Restaurant',
        description: 'This is a demo restaurant showcasing the QR Menu Platform features.',
        slug: 'demo',
        socialLinks: {
          whatsapp: '1234567890',
          instagram: 'demo_restaurant',
          facebook: 'demorestaurant',
          youtube: '',
          tiktok: '',
          website: 'https://example.com'
        },
        menus: [
          {
            _id: 'demo-menu-1',
            title: 'Main Menu',
            type: 'image',
            filePath: 'uploads/demo/demo-menu.svg',
            uploadedAt: new Date()
          }
        ]
      };
      return res.json(demoRestaurant);
    }

    const restaurant = await Restaurant.findOne({
      slug: req.params.slug,
      isActive: true
    }).select('name description logo slug socialLinks menus');

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Record QR scan
// @route   POST /api/public/:slug/scan
// @access  Public
const recordScan = async (req, res) => {
  try {
    // Skip recording for demo
    if (req.params.slug === 'demo') {
      return res.json({ success: true });
    }

    const restaurant = await Restaurant.findOne({ slug: req.params.slug });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Hash IP for privacy
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex').substring(0, 16);

    // Create analytics record
    await Analytics.create({
      restaurantId: restaurant._id,
      userAgent: req.headers['user-agent'] || '',
      ipHash
    });

    // Increment scan count
    restaurant.qrScans += 1;
    await restaurant.save();

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getPublicRestaurant, recordScan };
