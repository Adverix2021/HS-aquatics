import { doc, setDoc, writeBatch, increment } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

/**
 * Increments the `views` count for a specific product document in Firestore by 1.
 * Uses setDoc with merge: true & increment(1) so it creates or updates the field safely.
 */
export async function trackProductView(productId: string): Promise<void> {
  if (!productId) return;
  try {
    const productRef = doc(db, 'products', productId);
    await setDoc(productRef, { views: increment(1) }, { merge: true });
    console.log(`[Analytics] Successfully incremented view for product: ${productId}`);
  } catch (error) {
    console.warn(`[Analytics] View increment warning for product ${productId}:`, error);
  }
}

/**
 * Helper to get or generate a persistent visitor ID for the device/browser.
 */
export function getOrInitVisitorId(): string {
  if (typeof window === 'undefined') return 'visitor_server';
  let visitorId = localStorage.getItem('hs_visitor_id');
  if (!visitorId) {
    visitorId = 'vis_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
    localStorage.setItem('hs_visitor_id', visitorId);
  }
  return visitorId;
}

/**
 * Helper to get or generate a session ID for the current browser session.
 */
export function getOrInitSessionId(): string {
  if (typeof window === 'undefined') return 'sess_server';
  let sessionId = sessionStorage.getItem('hs_session_id');
  if (!sessionId) {
    sessionId = 'sess_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now().toString(36);
    sessionStorage.setItem('hs_session_id', sessionId);
  }
  return sessionId;
}

/**
 * Batch updates product `sales` counts in Firestore when an order is completed.
 * Uses Firestore writeBatch and increment(quantity) for each cart item.
 */
export async function recordOrderSalesBatch(
  items: Array<{ id?: string; productId?: string; quantity: number }>
): Promise<void> {
  if (!items || items.length === 0) return;

  try {
    const batch = writeBatch(db);
    let validItemsCount = 0;

    for (const item of items) {
      const pId = item.id || item.productId;
      const qty = Math.max(1, item.quantity || 1);

      if (pId) {
        const productRef = doc(db, 'products', pId);
        batch.set(
          productRef,
          {
            sales: increment(qty),
          },
          { merge: true }
        );
        validItemsCount++;
      }
    }

    if (validItemsCount > 0) {
      await batch.commit();
      console.log(`[Analytics] Batch updated sales count for ${validItemsCount} item(s)`);
    }
  } catch (error) {
    console.error('[Analytics] Failed to commit sales batch write:', error);
  }
}

/**
 * Tracks a visitor session in Firestore `sessions` collection.
 * Records visitorId, sessionId, current page, and lastActive timestamp.
 */
export async function trackVisitorSession(pagePath?: string): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const visitorId = getOrInitVisitorId();
    const sessionId = getOrInitSessionId();
    const sessionRef = doc(db, 'sessions', sessionId);
    const nowIso = new Date().toISOString();

    await setDoc(
      sessionRef,
      {
        sessionId,
        visitorId,
        page: pagePath || window.location.pathname || '/',
        userAgent: navigator.userAgent || 'unknown',
        lastActive: nowIso,
        updatedAt: nowIso,
        createdAt: nowIso,
      },
      { merge: true }
    );
  } catch (error) {
    console.warn('[Analytics] Session tracking warning:', error);
  }
}
