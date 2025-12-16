const express = require('express');
const router = express.Router();
const CustomField = require('../models/CustomField');
const { protect } = require('../middleware/auth');

// @desc    Get active custom fields (for restaurant owners)
// @route   GET /api/custom-fields
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const fields = await CustomField.find({ isActive: true }).sort({ displayOrder: 1 });
    res.json(fields);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
