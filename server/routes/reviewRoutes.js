const express = require('express');
const router = express.Router();
const {
    getProductReviews,
    createReview,
    updateReview,
    deleteReview
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

// Product reviews
router.route('/products/:productId/reviews')
    .get(getProductReviews)
    .post(protect, createReview);

// Individual review operations
router.route('/reviews/:id')
    .put(protect, updateReview)
    .delete(protect, deleteReview);

module.exports = router;
