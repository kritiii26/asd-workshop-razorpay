const Razorpay = require('razorpay');
require('dotenv').config();

// Initialize Razorpay instance with credentials from environment variables
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890ABCD',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'abcdef1234567890abcdef12',
});

module.exports = razorpayInstance;
