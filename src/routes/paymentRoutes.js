const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Route to get public key ID for frontend integration
router.get('/get-key', paymentController.getKey);

// Route to create a new Razorpay order
router.post('/create-order', paymentController.createOrder);

// Route to verify Razorpay payment callback signature
router.post('/verify-payment', paymentController.verifyPayment);

module.exports = router;
