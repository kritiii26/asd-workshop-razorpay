const crypto = require('crypto');
const razorpay = require('../config/razorpay');

/**
 * Controller: Get Razorpay Public Key ID
 * Exposes the public key so the client checkout script can initialize
 */
exports.getKey = (req, res) => {
  return res.status(200).json({
    success: true,
    key: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890ABCD',
  });
};

/**
 * Controller: Create Razorpay Order
 * Expects { amount, currency, receipt } in req.body
 * Note: Razorpay accepts amount in the smallest currency sub-unit (e.g. paise for INR).
 */
exports.createOrder = async (req, res, next) => {
  try {
    const { amount, currency = 'INR', receipt = `rcpt_${Date.now()}` } = req.body;

    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or missing amount. Please provide a positive amount in INR.',
      });
    }

    // Razorpay amount in paise (1 INR = 100 paise)
    const options = {
      amount: Math.round(Number(amount) * 100),
      currency: currency.toUpperCase(),
      receipt: String(receipt),
      payment_capture: 1, // Auto-capture payment
    };

    const order = await razorpay.orders.create(options);

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
        status: order.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller: Verify Razorpay Payment Signature
 * Expects { razorpay_order_id, razorpay_payment_id, razorpay_signature } in req.body
 *
 * Verification Formula:
 * generated_signature = hmac_sha256(order_id + "|" + payment_id, secret)
 */
exports.verifyPayment = (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // Validate required parameters
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing required parameters: razorpay_order_id, razorpay_payment_id, and razorpay_signature are all required.',
      });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || 'abcdef1234567890abcdef12';

    // Construct data string: "order_id|payment_id"
    const signPayload = `${razorpay_order_id}|${razorpay_payment_id}`;

    // Generate expected HMAC SHA-256 signature using key_secret
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(signPayload)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');
    const signatureBuffer = Buffer.from(razorpay_signature, 'utf-8');

    // Secure comparison of generated signature vs received callback signature
    // timingSafeEqual requires buffers of identical length
    const isAuthentic =
      expectedBuffer.length === signatureBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, signatureBuffer);

    if (isAuthentic) {
      return res.status(200).json({
        success: true,
        message: 'Payment verified successfully! Callback signature is authentic.',
        data: {
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          verified: true,
        },
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Invalid signature detected. Possible tampering or invalid secret.',
        data: {
          verified: false,
        },
      });
    }
  } catch (error) {
    next(error);
  }
};
