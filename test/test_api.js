const crypto = require('crypto');

async function runTests() {
  const BASE_URL = 'http://localhost:4000';
  console.log('--- Starting Razorpay Backend Verification Tests ---');

  // Test 1: Health check
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();
    console.log('[Test 1] Health Check:', res.status === 200 && data.status === 'healthy' ? 'PASSED' : 'FAILED');
  } catch (e) {
    console.error('[Test 1] Health Check FAILED:', e.message);
  }

  // Test 2: Get Public Key
  try {
    const res = await fetch(`${BASE_URL}/api/payment/get-key`);
    const data = await res.json();
    console.log('[Test 2] Get Key:', res.status === 200 && data.key ? 'PASSED' : 'FAILED', `(Key: ${data.key})`);
  } catch (e) {
    console.error('[Test 2] Get Key FAILED:', e.message);
  }

  // Test 3: Signature Verification with VALID HMAC SHA256
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET || 'abcdef1234567890abcdef12';
    const testOrderId = 'order_test_123456';
    const testPaymentId = 'pay_test_789012';

    // Compute legitimate HMAC SHA256 signature
    const validSignature = crypto
      .createHmac('sha256', secret)
      .update(`${testOrderId}|${testPaymentId}`)
      .digest('hex');

    const res = await fetch(`${BASE_URL}/api/payment/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: testOrderId,
        razorpay_payment_id: testPaymentId,
        razorpay_signature: validSignature,
      }),
    });
    const data = await res.json();
    console.log('[Test 3] Valid Signature Verification:', res.status === 200 && data.success === true ? 'PASSED' : 'FAILED', data.message);
  } catch (e) {
    console.error('[Test 3] Valid Signature Verification FAILED:', e.message);
  }

  // Test 4: Signature Verification with INVALID / Tampered Signature
  try {
    const testOrderId = 'order_test_123456';
    const testPaymentId = 'pay_test_789012';
    const invalidSignature = 'tampered_fake_signature_abc123';

    const res = await fetch(`${BASE_URL}/api/payment/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: testOrderId,
        razorpay_payment_id: testPaymentId,
        razorpay_signature: invalidSignature,
      }),
    });
    const data = await res.json();
    console.log('[Test 4] Tampered Signature Rejection:', res.status === 400 && data.success === false ? 'PASSED' : 'FAILED', data.message);
  } catch (e) {
    console.error('[Test 4] Tampered Signature Rejection FAILED:', e.message);
  }

  // Test 5: Missing Required Fields
  try {
    const res = await fetch(`${BASE_URL}/api/payment/verify-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        razorpay_order_id: 'order_test_123456',
        // missing payment_id and signature
      }),
    });
    const data = await res.json();
    console.log('[Test 5] Missing Fields Validation:', res.status === 400 && data.success === false ? 'PASSED' : 'FAILED', data.message);
  } catch (e) {
    console.error('[Test 5] Missing Fields Validation FAILED:', e.message);
  }

  console.log('--- Verification Tests Completed ---');
}

runTests();
