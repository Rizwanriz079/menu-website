const express = require('express');
const router = express.Router();
const {
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  updateSocialLinks,
  uploadLogo,
  updateCustomFieldValues
} = require('../controllers/restaurantController');
const { protect } = require('../middleware/auth');
const { uploadLogo: uploadLogoMiddleware, uploadCertificate } = require('../middleware/upload');

router.get('/', protect, getRestaurant);
router.post('/', protect, createRestaurant);
router.put('/', protect, updateRestaurant);
router.put('/links', protect, updateSocialLinks);
router.post('/logo', protect, uploadLogoMiddleware.single('logo'), uploadLogo);
router.put('/custom-values', protect, updateCustomFieldValues);

// Upload certificate/custom field file
router.post('/custom-file', protect, uploadCertificate.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  res.json({ filePath: req.file.path.replace(/\\/g, '/') });
});

module.exports = router;
