const Restaurant = require('../models/Restaurant');
const fs = require('fs');
const path = require('path');

// @desc    Get all menus
// @route   GET /api/menus
// @access  Private
const getMenus = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant.menus);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload menu
// @route   POST /api/menus
// @access  Private
const uploadMenu = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const fileType = req.file.mimetype === 'application/pdf' ? 'pdf' : 'image';
    const title = req.body.title || `Menu ${restaurant.menus.length + 1}`;

    const newMenu = {
      title,
      type: fileType,
      filePath: req.file.path.replace(/\\/g, '/')
    };

    restaurant.menus.push(newMenu);
    await restaurant.save();

    res.status(201).json(restaurant.menus[restaurant.menus.length - 1]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete menu
// @route   DELETE /api/menus/:id
// @access  Private
const deleteMenu = async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const menu = restaurant.menus.id(req.params.id);
    if (!menu) {
      return res.status(404).json({ message: 'Menu not found' });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', menu.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove from array
    restaurant.menus.pull(req.params.id);
    await restaurant.save();

    res.json({ message: 'Menu deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update menu title
// @route   PUT /api/menus/:id
// @access  Private
const updateMenu = async (req, res) => {
  try {
    const { title } = req.body;

    const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const menu = restaurant.menus.id(req.params.id);
    if (!menu) {
      return res.status(404).json({ message: 'Menu not found' });
    }

    if (title) menu.title = title;
    await restaurant.save();

    res.json(menu);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getMenus, uploadMenu, deleteMenu, updateMenu };
