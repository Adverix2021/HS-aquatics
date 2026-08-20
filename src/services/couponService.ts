import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  increment
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Coupon {
  id?: string;
  name: string;
  code: string; // uppercase, unique
  discountType: 'percentage' | 'fixed_amount';
  discountValue: number;
  uses: number;
  usageLimit: number | null;
  expiryDate: string | null; // ISO string YYYY-MM-DD format or full timestamp
  status: 'Active' | 'Expired' | 'Disabled';
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
}

export const COUPONS_COLLECTION = 'coupons';

/**
 * Fetch all coupons from Firestore
 */
export async function fetchCoupons(): Promise<Coupon[]> {
  try {
    const colRef = collection(db, COUPONS_COLLECTION);
    const snap = await getDocs(colRef);
    const coupons: Coupon[] = [];
    snap.forEach((d) => {
      coupons.push({ id: d.id, ...d.data() } as Coupon);
    });
    return coupons;
  } catch (err) {
    console.error('Error fetching coupons from Firestore:', err);
    return [];
  }
}

/**
 * Real-time listener for coupons collection
 */
export function subscribeCoupons(
  onData: (coupons: Coupon[]) => void,
  onError?: (err: any) => void
) {
  try {
    const colRef = collection(db, COUPONS_COLLECTION);
    return onSnapshot(
      colRef,
      (snap) => {
        const coupons: Coupon[] = [];
        snap.forEach((d) => {
          coupons.push({ id: d.id, ...d.data() } as Coupon);
        });
        onData(coupons);
      },
      (err) => {
        if (err?.message?.includes('resource-exhausted') || err?.code === 'resource-exhausted') {
          console.warn('[CouponService] Firestore quota exceeded in subscribeCoupons. Falling back to empty coupons.');
          onData([]);
        } else {
          console.warn('Coupons subscription error:', err);
        }
        if (onError) onError(err);
      }
    );
  } catch (err: any) {
    onData([]);
    return () => {};
  }
}

/**
 * Create a new coupon document
 */
export async function createCoupon(data: Omit<Coupon, 'id' | 'uses'> & { uses?: number }): Promise<Coupon> {
  const formattedCode = data.code.trim().toUpperCase();
  if (!formattedCode) {
    throw new Error('Coupon promo code is required.');
  }

  // Check if coupon code already exists
  const existingQuery = query(
    collection(db, COUPONS_COLLECTION),
    where('code', '==', formattedCode)
  );
  const existingSnap = await getDocs(existingQuery);
  if (!existingSnap.empty) {
    throw new Error(`Coupon with promo code "${formattedCode}" already exists.`);
  }

  const now = new Date().toISOString();
  const payload: Omit<Coupon, 'id'> = {
    name: data.name.trim(),
    code: formattedCode,
    discountType: data.discountType,
    discountValue: Number(data.discountValue) || 0,
    uses: data.uses || 0,
    usageLimit: data.usageLimit !== undefined && data.usageLimit !== null && (data.usageLimit as any) !== '' ? Number(data.usageLimit) : null,
    expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
    status: data.status || 'Active',
    tags: Array.isArray(data.tags) ? data.tags : [],
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await addDoc(collection(db, COUPONS_COLLECTION), payload);
  return { id: docRef.id, ...payload };
}

/**
 * Update existing coupon document
 */
export async function updateCoupon(id: string, data: Partial<Coupon>): Promise<void> {
  const docRef = doc(db, COUPONS_COLLECTION, id);
  const payload: Record<string, any> = {
    ...data,
    updatedAt: new Date().toISOString()
  };
  if (data.code) {
    payload.code = data.code.trim().toUpperCase();
  }
  if (data.discountValue !== undefined) {
    payload.discountValue = Number(data.discountValue);
  }
  if (data.usageLimit !== undefined) {
    payload.usageLimit = data.usageLimit !== null && (data.usageLimit as any) !== '' ? Number(data.usageLimit) : null;
  }
  if (data.expiryDate !== undefined) {
    payload.expiryDate = data.expiryDate ? new Date(data.expiryDate).toISOString() : null;
  }

  // Remove undefined fields
  Object.keys(payload).forEach(key => {
    if (payload[key] === undefined) {
      delete payload[key];
    }
  });

  await setDoc(docRef, payload, { merge: true });
}

/**
 * Delete a coupon document
 */
export async function deleteCoupon(id: string): Promise<void> {
  const docRef = doc(db, COUPONS_COLLECTION, id);
  await deleteDoc(docRef);
}

/**
 * Validate and apply coupon for customer checkout
 */
export interface CouponValidationResult {
  success: boolean;
  message: string;
  coupon?: Coupon;
  discountAmount?: number;
}

export async function validateAndApplyCoupon(
  inputCode: string,
  cartTotal: number
): Promise<CouponValidationResult> {
  const codeFormatted = inputCode.trim().toUpperCase();
  if (!codeFormatted) {
    return { success: false, message: 'Please enter a promo code.' };
  }

  try {
    const q = query(
      collection(db, COUPONS_COLLECTION),
      where('code', '==', codeFormatted)
    );
    const snap = await getDocs(q);

    if (snap.empty) {
      return { success: false, message: 'Invalid or expired coupon code.' };
    }

    const docSnap = snap.docs[0];
    const coupon = { id: docSnap.id, ...docSnap.data() } as Coupon;

    // Check status
    if (coupon.status !== 'Active') {
      return { success: false, message: 'This coupon is no longer active.' };
    }

    // Check Expiration Date
    if (coupon.expiryDate) {
      const expTime = new Date(coupon.expiryDate).getTime();
      if (!isNaN(expTime) && expTime < Date.now()) {
        // Mark as expired in DB
        updateCoupon(docSnap.id, { status: 'Expired' }).catch(() => {});
        return { success: false, message: 'This coupon code has expired.' };
      }
    }

    // Check Usage Limit
    if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.uses >= coupon.usageLimit) {
      updateCoupon(docSnap.id, { status: 'Expired' }).catch(() => {});
      return { success: false, message: 'This coupon code has reached its maximum usage limit.' };
    }

    // Calculate Discount Amount
    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = (cartTotal * coupon.discountValue) / 100;
    } else {
      discount = coupon.discountValue;
    }

    // Discount cannot exceed cart total
    discount = Math.min(cartTotal, Math.max(0, discount));

    return {
      success: true,
      message: `Coupon "${coupon.code}" applied! Saved ₹${discount.toFixed(2)}.`,
      coupon,
      discountAmount: discount
    };
  } catch (err: any) {
    console.error('Error validating coupon:', err);
    return { success: false, message: 'Error checking coupon code. Please try again.' };
  }
}

/**
 * Increment usage counter on successful checkout
 */
export async function incrementCouponUsage(couponId: string): Promise<void> {
  if (!couponId) return;
  try {
    const docRef = doc(db, COUPONS_COLLECTION, couponId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return;

    const coupon = docSnap.data() as Coupon;
    const nextUses = (coupon.uses || 0) + 1;

    const updates: Record<string, any> = {
      uses: increment(1),
      updatedAt: new Date().toISOString()
    };

    if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && nextUses >= coupon.usageLimit) {
      updates.status = 'Expired';
    }

    await setDoc(docRef, updates, { merge: true });
  } catch (err) {
    console.error('Error incrementing coupon usage:', err);
  }
}
