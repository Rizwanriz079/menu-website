const express = require('express');
const router = express.Router();
const { getMenus, uploadMenu, deleteMenu, updateMenu } = require('../controllers/menuController');
const { protect } = require('../middleware/auth');
const { uploadMenu: uploadMenuMiddleware } = require('../middleware/upload');

router.get('/', protect, getMenus);
router.post('/', protect, uploadMenuMiddleware.single('menu'), uploadMenu);
router.put('/:id', protect, updateMenu);
router.delete('/:id', protect, deleteMenu);

module.exports = router;
