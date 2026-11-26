const crypto = require('crypto');
const assert = require('assert');

console.log('--- Running HMAC SHA-256 Signature Verification Unit Tests ---');

const secret = 'test_secret_key_12345';
const orderId = 'order_DA2910kd91823';
const paymentId = 'pay_998124810238';

// Formula: hmac_sha256(order_id + "|" + payment_id, secret)
const payload = `${orderId}|${paymentId}`;
const validSignature = crypto
  .createHmac('sha256', secret)
  .update(payload)
  .digest('hex');

// Test A: Authentic Signature
const recomputedA = crypto
  .createHmac('sha256', secret)
  .update(payload)
  .digest('hex');

assert.strictEqual(
  crypto.timingSafeEqual(Buffer.from(validSignature), Buffer.from(recomputedA)),
  true,
  'Authentic signature must match'
);
console.log('✓ Test A Passed: Authentic signature matches');

// Test B: Tampered Signature
const tamperedSignature = validSignature.slice(0, -4) + '0000';
assert.strictEqual(
  crypto.timingSafeEqual(Buffer.from(validSignature), Buffer.from(tamperedSignature)),
  false,
  'Tampered signature must not match'
);
console.log('✓ Test B Passed: Tampered signature safely rejected');

// Test C: Tampered Order ID
const tamperedPayload = `order_TAMPERED|${paymentId}`;
const tamperedOrderSignature = crypto
  .createHmac('sha256', secret)
  .update(tamperedPayload)
  .digest('hex');

assert.strictEqual(
  validSignature === tamperedOrderSignature,
  false,
  'Signature on altered order must not match'
);
console.log('✓ Test C Passed: Altered payload detected');

console.log('All Unit Tests Passed Successfully!');
