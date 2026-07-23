import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Razorpay from 'razorpay';
import * as crypto from 'crypto';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();

/**
 * Helper to lazily initialize Razorpay client using environment variables.
 */
const getRazorpayInstance = () => {
  const keyId = process.env.RAZORPAY_KEY_ID || functions.config().razorpay?.key_id;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || functions.config().razorpay?.key_secret;

  if (!keyId || !keySecret) {
    throw new functions.https.HttpsError(
      'failed-precondition',
      'Razorpay credentials (RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET) are missing.'
    );
  }

  return {
    razorpay: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret
  };
};

/**
 * Cloud Function: createOrder
 * Generates a Razorpay Order and initializes a pending Order record in Firestore.
 */
export const createOrder = functions.https.onCall(async (data, context) => {
  // Enforce user authentication
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be logged in to initiate checkout.'
    );
  }

  const { items, shippingAddress, totalAmount } = data;

  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Order must include at least one item.'
    );
  }

  if (!shippingAddress) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Shipping address is required.'
    );
  }

  // Calculate or validate total amount in INR
  let calculatedTotal = 0;
  const validatedItems = [];

  for (const item of items) {
    const productRef = db.collection('products').doc(item.productId);
    const productSnap = await productRef.get();

    if (!productSnap.exists) {
      throw new functions.https.HttpsError(
        'not-found',
        `Product ${item.productId} not found.`
      );
    }

    const productData = productSnap.data()!;
    if ((productData.stockQuantity ?? 0) < item.quantity) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        `Insufficient stock for "${productData.title}". Only ${productData.stockQuantity} remaining.`
      );
    }

    const itemPrice = Number(productData.price);
    calculatedTotal += itemPrice * item.quantity;
    validatedItems.push({
      productId: item.productId,
      title: productData.title,
      price: itemPrice,
      quantity: item.quantity
    });
  }

  const finalAmount = totalAmount || calculatedTotal;

  // Initialize Razorpay instance
  const { razorpay, keyId } = getRazorpayInstance();

  try {
    // Amount in paise (1 INR = 100 Paise)
    const options = {
      amount: Math.round(finalAmount * 100),
      currency: 'INR',
      receipt: `rcpt_${Date.now()}_${context.auth.uid.slice(0, 5)}`
    };

    const rzpOrder = await razorpay.orders.create(options);

    // Save preliminary pending order to Firestore
    const orderRef = await db.collection('orders').add({
      userId: context.auth.uid,
      userEmail: context.auth.token.email || '',
      items: validatedItems,
      totalPrice: finalAmount,
      status: 'Pending',
      paymentStatus: 'Pending',
      razorpayOrderId: rzpOrder.id,
      shippingAddress,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    return {
      success: true,
      orderId: orderRef.id,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId
    };
  } catch (error: any) {
    console.error('Error creating Razorpay Order:', error);
    throw new functions.https.HttpsError(
      'internal',
      `Razorpay Order creation failed: ${error.message}`
    );
  }
});

/**
 * Cloud Function: verifyPayment
 * Verifies Razorpay HMAC signature and updates Order + Product stock in Firestore.
 */
export const verifyPayment = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated.'
    );
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    orderId
  } = data;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Missing required payment verification parameters.'
    );
  }

  const orderRef = db.collection('orders').doc(orderId);
  const orderSnap = await orderRef.get();

  if (!orderSnap.exists) {
    throw new functions.https.HttpsError('not-found', 'Order not found in Firestore.');
  }

  const { keySecret } = getRazorpayInstance();

  // Verify HMAC signature
  const generatedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const generatedBuffer = Buffer.from(generatedSignature, 'utf-8');
  const receivedBuffer = Buffer.from(razorpay_signature, 'utf-8');

  const isValid =
    generatedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(generatedBuffer, receivedBuffer);

  if (!isValid) {
    // Mark order as failed in Firestore
    await orderRef.update({
      paymentStatus: 'Failed',
      status: 'Cancelled',
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    throw new functions.https.HttpsError(
      'permission-denied',
      'Payment verification failed: Invalid Razorpay signature.'
    );
  }

  // Signature is valid — update order and decrement stock in a Firestore transaction
  await db.runTransaction(async (transaction) => {
    const orderDoc = await transaction.get(orderRef);
    if (!orderDoc.exists) return;

    const orderData = orderDoc.data()!;

    // 1. Update Order status
    transaction.update(orderRef, {
      paymentStatus: 'Paid',
      status: 'Processing',
      razorpayPaymentId: razorpay_payment_id,
      paidAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 2. Decrement stock for ordered items
    for (const item of orderData.items || []) {
      if (item.productId) {
        const pRef = db.collection('products').doc(item.productId);
        const pSnap = await transaction.get(pRef);
        if (pSnap.exists) {
          const currentStock = pSnap.data()?.stockQuantity || 0;
          const newStock = Math.max(0, currentStock - item.quantity);
          transaction.update(pRef, { stockQuantity: newStock });
        }
      }
    }
  });

  return {
    success: true,
    message: 'Payment verified and transaction recorded in Firestore.',
    orderId
  };
});
