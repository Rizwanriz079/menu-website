const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Analytics = require('../models/Analytics');
const CustomField = require('../models/CustomField');

// @desc    Get platform statistics
// @route   GET /api/admin/stats
// @access  Admin
const getStats = async (req, res) => {
  try {
    const totalRestaurants = await Restaurant.countDocuments();
    const activeRestaurants = await Restaurant.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments({ role: 'owner' });

    // QR Scans
    const totalScans = await Analytics.countDocuments();

    // Today's scans
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayScans = await Analytics.countDocuments({
      scannedAt: { $gte: today }
    });

    // This week's scans
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekScans = await Analytics.countDocuments({
      scannedAt: { $gte: weekAgo }
    });

    // This month's scans
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const monthScans = await Analytics.countDocuments({
      scannedAt: { $gte: monthAgo }
    });

    // Recent registrations (last 7 days)
    const recentRegistrations = await Restaurant.countDocuments({
      createdAt: { $gte: weekAgo }
    });

    res.json({
      totalRestaurants,
      activeRestaurants,
      totalUsers,
      totalScans,
      todayScans,
      weekScans,
      monthScans,
      recentRegistrations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all restaurants
// @route   GET /api/admin/restaurants
// @access  Admin
const getRestaurants = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;

    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } }
      ];
    }

    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    const total = await Restaurant.countDocuments(query);
    const restaurants = await Restaurant.find(query)
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      restaurants,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single restaurant details
// @route   GET /api/admin/restaurants/:id
// @access  Admin
const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .populate('ownerId', 'name email');

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Get scan count for this restaurant
    const scanCount = await Analytics.countDocuments({ restaurantId: restaurant._id });

    res.json({ ...restaurant.toObject(), scanCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update restaurant status
// @route   PUT /api/admin/restaurants/:id/status
// @access  Admin
const updateRestaurantStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    restaurant.isActive = isActive;
    await restaurant.save();

    res.json(restaurant);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete restaurant
// @route   DELETE /api/admin/restaurants/:id
// @access  Admin
const deleteRestaurant = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Also delete the owner user
    await User.findByIdAndDelete(restaurant.ownerId);

    // Delete analytics
    await Analytics.deleteMany({ restaurantId: restaurant._id });

    // Delete restaurant
    await Restaurant.findByIdAndDelete(req.params.id);

    res.json({ message: 'Restaurant and associated data deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ================ Custom Fields Management ================

// @desc    Get all custom fields
// @route   GET /api/admin/custom-fields
// @access  Admin
const getCustomFields = async (req, res) => {
  try {
    const fields = await CustomField.find().sort({ displayOrder: 1 });
    res.json(fields);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create custom field
// @route   POST /api/admin/custom-fields
// @access  Admin
const createCustomField = async (req, res) => {
  try {
    const { fieldName, label, description, fieldType, options, isRequired, validationRules } = req.body;

    // Get max display order
    const maxOrder = await CustomField.findOne().sort({ displayOrder: -1 });
    const displayOrder = maxOrder ? maxOrder.displayOrder + 1 : 0;

    const field = await CustomField.create({
      fieldName,
      label,
      description,
      fieldType,
      options: options || [],
      isRequired: isRequired || false,
      displayOrder,
      validationRules: validationRules || {}
    });

    res.status(201).json(field);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Field name already exists' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update custom field
// @route   PUT /api/admin/custom-fields/:id
// @access  Admin
const updateCustomField = async (req, res) => {
  try {
    const { label, description, fieldType, options, isRequired, isActive, validationRules } = req.body;

    const field = await CustomField.findById(req.params.id);
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }

    if (label) field.label = label;
    if (description !== undefined) field.description = description;
    if (fieldType) field.fieldType = fieldType;
    if (options) field.options = options;
    if (isRequired !== undefined) field.isRequired = isRequired;
    if (isActive !== undefined) field.isActive = isActive;
    if (validationRules) field.validationRules = validationRules;

    await field.save();
    res.json(field);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete custom field
// @route   DELETE /api/admin/custom-fields/:id
// @access  Admin
const deleteCustomField = async (req, res) => {
  try {
    const field = await CustomField.findById(req.params.id);
    if (!field) {
      return res.status(404).json({ message: 'Field not found' });
    }

    await CustomField.findByIdAndDelete(req.params.id);
    res.json({ message: 'Field deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Reorder custom fields
// @route   PUT /api/admin/custom-fields/reorder
// @access  Admin
const reorderCustomFields = async (req, res) => {
  try {
    const { orderedIds } = req.body;

    for (let i = 0; i < orderedIds.length; i++) {
      await CustomField.findByIdAndUpdate(orderedIds[i], { displayOrder: i });
    }

    const fields = await CustomField.find().sort({ displayOrder: 1 });
    res.json(fields);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getStats,
  getRestaurants,
  getRestaurantById,
  updateRestaurantStatus,
  deleteRestaurant,
  getCustomFields,
  createCustomField,
  updateCustomField,
  deleteCustomField,
  reorderCustomFields
};
