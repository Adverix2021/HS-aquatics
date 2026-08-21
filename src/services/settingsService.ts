import { db } from '../lib/firebase';
import {
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  collection,
  getDocs,
  writeBatch
} from 'firebase/firestore';

export interface StoreConfig {
  globalShippingPolicy?: string;
  globalBulkDiscountsEnabled?: boolean;
  updatedAt?: string;
}

const STORE_CONFIG_PATH = 'settings/storeConfig';

/**
 * Default fallback policy if none is set in Firestore yet
 */
export const DEFAULT_SHIPPING_POLICY = `🚚 HS-Aquatics Pan-India Shipping Policy & Live Arrival Guarantee:

1. Climate-Controlled Packing: All live aquatic specimens are professionally packed in double-sealed, oxygenated heavy-duty bags insulated inside custom molded Styrofoam boxes. Heat packs or gel cold packs are added according to seasonal weather forecasts.

2. Transit Time & Express Dispatch: Live orders are dispatched via express priority courier / transport to ensure delivery within 24–72 hours (48 to 72 hours depending on region) nationwide across India.

3. Live Arrival Guarantee (D.O.A. Claim):
   - In the rare event of Dead On Arrival (D.O.A.), we offer a 100% refund or store credit for the affected specimen.
   - Requirement: An unedited 30-second unboxing video of the sealed bag MUST be sent to our WhatsApp or support email within 2 hours of package delivery receipt.

4. Acclimatization Notice: Please follow our step-by-step drip acclimatization guide included in the package before introducing specimens to your main display aquarium.`;

/**
 * Fetch master store configuration from settings/storeConfig
 */
export async function fetchStoreConfig(): Promise<StoreConfig> {
  try {
    const docRef = doc(db, 'settings', 'storeConfig');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        ...data,
        globalShippingPolicy: data.globalShippingPolicy || DEFAULT_SHIPPING_POLICY,
        globalBulkDiscountsEnabled: data.globalBulkDiscountsEnabled !== undefined ? Boolean(data.globalBulkDiscountsEnabled) : true,
      } as StoreConfig;
    } else {
      return { globalShippingPolicy: DEFAULT_SHIPPING_POLICY, globalBulkDiscountsEnabled: true };
    }
  } catch (err) {
    console.error('Error fetching storeConfig from Firestore:', err);
    return { globalShippingPolicy: DEFAULT_SHIPPING_POLICY, globalBulkDiscountsEnabled: true };
  }
}

/**
 * Real-time subscription to settings/storeConfig
 */
export function subscribeStoreConfig(
  onData: (config: StoreConfig) => void,
  onError?: (err: any) => void
) {
  try {
    const docRef = doc(db, 'settings', 'storeConfig');
    return onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          onData({
            ...data,
            globalShippingPolicy: data.globalShippingPolicy || DEFAULT_SHIPPING_POLICY,
            globalBulkDiscountsEnabled: data.globalBulkDiscountsEnabled !== undefined ? Boolean(data.globalBulkDiscountsEnabled) : true,
          } as StoreConfig);
        } else {
          onData({ globalShippingPolicy: DEFAULT_SHIPPING_POLICY, globalBulkDiscountsEnabled: true });
        }
      },
      (err) => {
        if (err?.message?.includes('resource-exhausted') || err?.code === 'resource-exhausted') {
          console.warn('[SettingsService] Firestore quota exceeded in subscribeStoreConfig. Falling back to default config.');
          onData({ globalShippingPolicy: DEFAULT_SHIPPING_POLICY, globalBulkDiscountsEnabled: true });
        } else {
          console.error('Error in storeConfig subscription:', err);
        }
        if (onError) onError(err);
      }
    );
  } catch (err: any) {
    onData({ globalShippingPolicy: DEFAULT_SHIPPING_POLICY, globalBulkDiscountsEnabled: true });
    return () => {};
  }
}

/**
 * Save or update global shipping policy in settings/storeConfig
 */
export async function saveGlobalShippingPolicy(policyText: string): Promise<void> {
  const docRef = doc(db, 'settings', 'storeConfig');
  await setDoc(
    docRef,
    {
      globalShippingPolicy: policyText,
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );
}

/**
 * Save or update global bulk discounts master switch in settings/storeConfig
 */
export async function saveGlobalBulkDiscountsEnabled(enabled: boolean): Promise<void> {
  const docRef = doc(db, 'settings', 'storeConfig');
  await setDoc(
    docRef,
    {
      globalBulkDiscountsEnabled: Boolean(enabled),
      updatedAt: new Date().toISOString()
    },
    { merge: true }
  );
}

/**
 * Admin Utility: Apply global shipping policy to all existing products in Firestore via writeBatch()
 */
export async function applyGlobalShippingPolicyToAllProducts(
  policyText: string
): Promise<{ updatedCount: number }> {
  const productsRef = collection(db, 'products');
  const snapshot = await getDocs(productsRef);

  if (snapshot.empty) {
    return { updatedCount: 0 };
  }

  const docs = snapshot.docs;
  const chunkSize = 400; // Batch limit is 500; 400 is safe
  let updatedCount = 0;

  for (let i = 0; i < docs.length; i += chunkSize) {
    const chunk = docs.slice(i, i + chunkSize);
    const batch = writeBatch(db);

    chunk.forEach((docSnap) => {
      batch.update(docSnap.ref, { shippingPolicy: policyText });
    });

    await batch.commit();
    updatedCount += chunk.length;
  }

  return { updatedCount };
}

/**
 * Admin Utility: Enable flat-amount mass discounts for all existing products in Firestore via writeBatch()
 */
export async function enableBulkDiscountForAllProducts(
  discountAmount: number = 500,
  bulkQuantity: number = 12
): Promise<{ updatedCount: number }> {
  const productsRef = collection(db, 'products');
  const snapshot = await getDocs(productsRef);

  if (snapshot.empty) {
    return { updatedCount: 0 };
  }

  const docs = snapshot.docs;
  const chunkSize = 400;
  let updatedCount = 0;

  for (let i = 0; i < docs.length; i += chunkSize) {
    const chunk = docs.slice(i, i + chunkSize);
    const batch = writeBatch(db);

    chunk.forEach((docSnap) => {
      batch.update(docSnap.ref, {
        hasBulkDiscount: true,
        bulkQuantity: Number(bulkQuantity) || 12,
        discountAmount: Number(discountAmount) || 500,
        bulkDiscountAmount: Number(discountAmount) || 500,
      });
    });

    await batch.commit();
    updatedCount += chunk.length;
  }

  return { updatedCount };
}
export async function syncAllCatalogToFirestore(): Promise<{ updatedCount: number, errorCount: number }> {
  const { PROCESSED_CATALOG } = await import('../lib/catalog');
  const productsRef = collection(db, 'products');
  const chunkSize = 400; // Batch limit is 500; 400 is safe
  let updatedCount = 0;
  let errorCount = 0;

  for (let i = 0; i < PROCESSED_CATALOG.length; i += chunkSize) {
    const chunk = PROCESSED_CATALOG.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    
    chunk.forEach((item, idx) => {
      const globalIndex = i + idx;
      const staticId = item.id || `prod_static_${globalIndex}`;
      const docRef = doc(productsRef, staticId);
      
      const payload = {
        _id: staticId,
        title: item.name,
        description: item.metadata ? `Premium ${item.name} specimen (${item.metadata}).` : `A premium-grade ${item.name} specimen from HS Aquatics.`,
        careGuide: item.careGuide || '',
        shippingPolicy: item.shippingPolicy || '',
        price: item.price,
        offerPrice: item.offerPrice || null,
        category: item.category,
        categories: [item.category],
        size: item.metadata || '',
        sizes: item.sizes || (item.category === 'Merchandise' ? ['S', 'M', 'L', 'XL'] : []),
        stockQuantity: ((item.name.length * item.price) % 60) + 15,
        imageUrl: item.image || '',
        images: (item as any).images && (item as any).images.length > 0 ? (item as any).images : (item.image ? [item.image] : []),
        liveArrivalGuarantee: item.category !== 'Equipment',
        hasBulkDiscount: Boolean(item.hasBulkDiscount),
        bulkQuantity: item.bulkQuantity || 12,
        discountAmount: item.discountAmount || item.bulkDiscountAmount || null,
        bulkDiscountAmount: item.bulkDiscountAmount || item.discountAmount || null,
        bulkDiscountPercentage: item.bulkDiscountPercentage || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isStatic: true
      };
      
      batch.set(docRef, payload, { merge: true });
    });
    
    try {
      await batch.commit();
      updatedCount += chunk.length;
    } catch (err) {
      console.error('Batch commit failed', err);
      errorCount += chunk.length;
    }
  }
  
  return { updatedCount, errorCount };
}

