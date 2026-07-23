import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from './firebase';

const functions = getFunctions(app, 'asia-southeast1');

export interface CreateOrderParams {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  shippingAddress: {
    fullName: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
    phone: string;
  };
  totalAmount?: number;
}

export interface CreateOrderResponse {
  success: boolean;
  orderId: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  orderId: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  orderId: string;
}

/**
 * Invokes the `createOrder` Firebase Cloud Function.
 */
export async function createRazorpayOrder(params: CreateOrderParams): Promise<CreateOrderResponse> {
  const createOrderCallable = httpsCallable<CreateOrderParams, CreateOrderResponse>(
    functions,
    'createOrder'
  );
  const result = await createOrderCallable(params);
  return result.data;
}

/**
 * Invokes the `verifyPayment` Firebase Cloud Function.
 */
export async function verifyRazorpayPayment(params: VerifyPaymentParams): Promise<VerifyPaymentResponse> {
  const verifyPaymentCallable = httpsCallable<VerifyPaymentParams, VerifyPaymentResponse>(
    functions,
    'verifyPayment'
  );
  const result = await verifyPaymentCallable(params);
  return result.data;
}
