const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/adminOnly');

// All routes require admin authentication
router.use(protect);
router.use(adminOnly);

// Stats
router.get('/stats', getStats);

// Restaurants
router.get('/restaurants', getRestaurants);
router.get('/restaurants/:id', getRestaurantById);
router.put('/restaurants/:id/status', updateRestaurantStatus);
router.delete('/restaurants/:id', deleteRestaurant);

// Custom Fields
router.get('/custom-fields', getCustomFields);
router.post('/custom-fields', createCustomField);
router.put('/custom-fields/reorder', reorderCustomFields);
router.put('/custom-fields/:id', updateCustomField);
router.delete('/custom-fields/:id', deleteCustomField);

module.exports = router;
