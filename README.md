# ASD Workshop 2: Minimal Backend Project with Razorpay Integration

A minimal, robust Node.js and Express.js backend project demonstrating end-to-end **Razorpay Payment Integration** and **HMAC SHA-256 Callback Signature Verification**, architected according to the ASD course syllabus.

---

## 📌 Project Overview

This project satisfies the ASD Workshop 2 assignment requirements:
1. **Order Creation (`POST /api/payment/create-order`)**: Accepts payment amount and creates an authorized order using Razorpay SDK.
2. **Checkout Integration**: Provides a frontend checkout modal (`checkout.js`) served via `express.static()`.
3. **Callback Signature Verification (`POST /api/payment/verify-payment`)**: Securely validates payment authenticity on the server using Node's cryptographic hashing (`crypto.createHmac` + `crypto.timingSafeEqual`) to prevent payment tampering.

---

## 🎓 Syllabus Topics Implemented

| Module | Topic Covered | Implementation in Code |
| :--- | :--- | :--- |
| **Module 1 & 2** | Node.js Runtime & Async Programming | Async/await handlers, non-blocking I/O |
| **Module 3** | Node.js Built-in Modules | `crypto` (HMAC SHA-256), `path` (file paths) |
| **Module 5 & 6** | HTTP Protocol & Serialization | RESTful status codes (200, 201, 400, 500), JSON serialization |
| **Module 7 & 8** | Express.js & Middleware | `express.json()`, `cors()`, custom global error handling middleware |
| **Module 9** | Express Router & Static Files | `express.Router()` for modular routing, `express.static()` for frontend UI |
| **Module 10** | MVC Architecture | Clean separation: `controllers/`, `routes/`, `config/`, `middlewares/` |
| **Module 14** | Cryptography & Security | HMAC-SHA256 hash generation, timing-safe equality checks |

---

## 📂 Project Structure (MVC)

```text
asd-razorpay-backend/
├── public/
│   └── index.html               # Clean test UI with Razorpay Checkout modal
├── src/
│   ├── config/
│   │   └── razorpay.js          # Razorpay client instance initialization
│   ├── controllers/
│   │   └── paymentController.js # Business logic for order creation & signature verification
│   ├── middlewares/
│   │   └── errorHandler.js      # Centralized error-handling middleware
│   └── routes/
│       └── paymentRoutes.js     # Express Router defining REST endpoints
├── test/
│   ├── unit_test.js             # Cryptographic HMAC verification unit tests
│   └── test_api.js              # Integration tests for API routes & verification
├── .env.example                 # Template for environment variables
├── .gitignore                   # Ignores node_modules and .env
├── package.json                 # Project dependencies & npm scripts
├── server.js                    # Express application entry point
└── README.md                    # Project documentation
```

---

## 🔄 How the Payment & Signature Verification Flow Works

```
[ Client / Browser ]                [ Backend Server ]                [ Razorpay Gateway ]
         │                                   │                                 │
         │─── 1. POST /create-order ────────>│                                 │
         │    { amount: 500 }                │─── 2. razorpay.orders.create ──>│
         │                                   │<── 3. returns order_id ─────────│
         │<── 4. { success, order_id } ──────│                                 │
         │                                                                     │
         │─── 5. Open Checkout Modal (pay with card / UPI / netbanking) ──────>│
         │<── 6. Returns razorpay_payment_id & razorpay_signature ─────────────│
         │                                                                     │
         │─── 7. POST /verify-payment ──────>│                                 │
         │    { order_id, payment_id,        │                                 │
         │      signature }                  │─── 8. Compute expected HMAC:    │
         │                                   │       sha256(order_id|pay_id)   │
         │                                   │       Compare with signature    │
         │<── 9. { verified: true } ─────────│                                 │
```

### Signature Verification Formula
Razorpay generates the signature as:
$$\text{Signature} = \text{HMAC-SHA256}(\text{order\_id} + "|" + \text{payment\_id}, \text{key\_secret})$$

Our server reproduces this hash using Node's `crypto` module:
```javascript
const signPayload = `${razorpay_order_id}|${razorpay_payment_id}`;
const expectedSignature = crypto
  .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
  .update(signPayload)
  .digest('hex');

const isAuthentic = crypto.timingSafeEqual(
  Buffer.from(expectedSignature, 'utf-8'),
  Buffer.from(razorpay_signature, 'utf-8')
);
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v16 or higher)
- **npm** (v7 or higher)

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone <your-repo-link>
cd asd_bucket
npm install
```

### 3. Environment Setup
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```
*(Optional: For live testing with real test payments, add your test `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` from the [Razorpay Dashboard](https://dashboard.razorpay.com/app/keys). Default mock test keys are included for offline validation).*

### 4. Run the Server
```bash
# Start server
npm start

# Or start in watch/development mode
npm run dev
```

The server starts on **`http://localhost:4000`**.

---

## 🧪 Testing

### 1. Interactive UI Testing
Open your browser and navigate to:
```
http://localhost:4000
```
- Enter an amount (e.g., ₹500) and click **"Pay Now with Razorpay"**.
- The checkout modal opens, completes payment, sends the callback payload to the backend, and displays the verification status in real time.

### 2. Automated Unit Tests (Offline)
Run the cryptographic HMAC verification test suite:
```bash
npm test
```

### 3. API Integration Tests
While the server is running, execute:
```bash
npm run test:api
```

---

## 📡 REST API Reference

### 1. Health Check
- **Endpoint:** `GET /api/health`
- **Response:**
  ```json
  {
    "status": "healthy",
    "message": "ASD Workshop 2 - Razorpay Integration Backend is running"
  }
  ```

### 2. Get Public Key
- **Endpoint:** `GET /api/payment/get-key`
- **Response:**
  ```json
  {
    "success": true,
    "key": "rzp_test_YourKeyId"
  }
  ```

### 3. Create Order
- **Endpoint:** `POST /api/payment/create-order`
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "amount": 500,
    "currency": "INR",
    "receipt": "rcpt_123"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "success": true,
    "message": "Order created successfully",
    "order": {
      "id": "order_XXXXXX",
      "amount": 50000,
      "currency": "INR",
      "status": "created"
    }
  }
  ```

### 4. Verify Payment Callback Signature
- **Endpoint:** `POST /api/payment/verify-payment`
- **Headers:** `Content-Type: application/json`
- **Body:**
  ```json
  {
    "razorpay_order_id": "order_XXXXXX",
    "razorpay_payment_id": "pay_YYYYYY",
    "razorpay_signature": "abcdef123456..."
  }
  ```
- **Response (200 OK - Verified):**
  ```json
  {
    "success": true,
    "message": "Payment verified successfully! Callback signature is authentic.",
    "data": {
      "orderId": "order_XXXXXX",
      "paymentId": "pay_YYYYYY",
      "verified": true
    }
  }
  ```
- **Response (400 Bad Request - Tampered):**
  ```json
  {
    "success": false,
    "message": "Payment verification failed: Invalid signature detected. Possible tampering or invalid secret.",
    "data": {
      "verified": false
    }
  }
  ```

---

## 📤 Submitting to GitHub

To submit your assignment link before Thursday, November 26th (EOD):
```bash
git init
git add .
git commit -m "feat: complete minimal backend project with Razorpay payment and signature verification"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```
Paste your GitHub repository link in the designated Slack thread.
