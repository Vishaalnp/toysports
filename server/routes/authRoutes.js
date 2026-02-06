const express = require('express');
const router = express.Router();
const { loginUser, registerUser, getProfile, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.route('/profile').get(protect, getProfile).put(protect, updateProfile);

module.exports = router;