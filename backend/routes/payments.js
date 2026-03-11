const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, cancelSubscription } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

/**
 * Payment Routes — /api/payments
 */

router.post('/order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.post('/cancel', protect, cancelSubscription);

module.exports = router;
