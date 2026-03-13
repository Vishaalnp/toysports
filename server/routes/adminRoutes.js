const express = require('express');
const router = express.Router();
const { getAdminStats, getAllUsers, fixDuplicateCategories } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/stats', protect, admin, getAdminStats);
router.get('/users', protect, admin, getAllUsers);
router.post('/fix-categories', protect, admin, fixDuplicateCategories);

module.exports = router;
