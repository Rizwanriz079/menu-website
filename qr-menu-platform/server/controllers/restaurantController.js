const Restaurant = require('../models/Restaurant');
const slugify = require('slugify');
const { v4: uuidv4 } = require('uuid');
const { generateQRCode } = require('../utils/qrGenerator');
const fs = require('fs');
const path = require('path');

// @desc    Get owner's restaurant
// @route   GET /api/restaurant
// @access  Private
const getRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create restaurant
// @route   POST /api/restaurant
// @access  Private
const createRestaurant = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Check if user already has a restaurant
    const existingRestaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (existingRestaurant) {
      return res.status(400).json({ message: 'You already have a restaurant' });
    }

    // Generate unique slug
    let baseSlug = slugify(name, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;

    while (await Restaurant.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // Create restaurant
    const restaurant = await Restaurant.create({
      ownerId: req.user._id,
      name,
      description: description || '',
      slug
    });

    // Generate QR code
    const menuUrl = `${process.env.CLIENT_URL}/menu/${slug}`;
    const qrCodePath = await generateQRCode(menuUrl);
    restaurant.qrCode = qrCodePath;
    await restaurant.save();

    res.status(201).json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update restaurant
// @route   PUT /api/restaurant
// @access  Private
const updateRestaurant = async (req, res) => {
  try {
    const { name, description } = req.body;

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    if (name) restaurant.name = name;
    if (description !== undefined) restaurant.description = description;

    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update social links
// @route   PUT /api/restaurant/links
// @access  Private
const updateSocialLinks = async (req, res) => {
  try {
    const { whatsapp, instagram, facebook, tiktok, youtube, website } = req.body;

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    restaurant.socialLinks = {
      whatsapp: whatsapp || '',
      instagram: instagram || '',
      facebook: facebook || '',
      tiktok: tiktok || '',
      youtube: youtube || '',
      website: website || ''
    };

    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload restaurant logo
// @route   POST /api/restaurant/logo
// @access  Private
const uploadLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Delete old logo if exists
    if (restaurant.logo) {
      const oldPath = path.join(__dirname, '..', restaurant.logo);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    restaurant.logo = req.file.path.replace(/\\/g, '/');
    await restaurant.save();

    res.json({ logo: restaurant.logo });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update custom field values
// @route   PUT /api/restaurant/custom-values
// @access  Private
const updateCustomFieldValues = async (req, res) => {
  try {
    const { values } = req.body;

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Merge new values with existing
    if (values && typeof values === 'object') {
      for (const [key, value] of Object.entries(values)) {
        restaurant.customFieldValues.set(key, value);
      }
    }

    await restaurant.save();
    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  updateSocialLinks,
  uploadLogo,
  updateCustomFieldValues
};
