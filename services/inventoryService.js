import Product from '../models/Product.js';
import mongoose from 'mongoose';

/**
 * Decrement stock for a specific ordered item.
 * If product has variants, deducts from matching variant; otherwise deducts from base stock.
 *
 * @param {Object} item - { productId, variant, quantity }
 * @returns {Promise<Object>} { productId, isLowStock }
 */
export async function decrementStock(item) {
  let session = null;
  try {
    session = await mongoose.startSession();
    session.startTransaction();
  } catch (err) {
    // Transaction session fallback for standalone MongoDB
    session = null;
  }

  try {
    const prodId = item.productId || item.product || item.id;
    if (!prodId) return { productId: null, isLowStock: false };

    const product = session 
      ? await Product.findById(prodId).session(session)
      : await Product.findById(prodId);

    if (!product) {
      if (session) await session.abortTransaction();
      return { productId: prodId, isLowStock: false };
    }

    const qty = Number(item.quantity) || 1;

    if (product.variants && product.variants.length > 0) {
      const variantIdx = product.variants.findIndex((v) => {
        if (!v.attributes) return false;
        const vAttrs = v.attributes instanceof Map ? Object.fromEntries(v.attributes) : v.attributes;
        const itemAttrs = item.variant instanceof Map ? Object.fromEntries(item.variant) : (item.variant || {});
        return JSON.stringify(vAttrs) === JSON.stringify(itemAttrs);
      });

      if (variantIdx !== -1) {
        const currentStock = product.variants[variantIdx].stockQuantity || 0;
        product.variants[variantIdx].stockQuantity = Math.max(0, currentStock - qty);
      } else {
        const currentStock = product.stockQuantity || 0;
        product.stockQuantity = Math.max(0, currentStock - qty);
      }
    } else {
      const currentStock = product.stockQuantity || 0;
      product.stockQuantity = Math.max(0, currentStock - qty);
    }

    const lowThreshold = product.lowStockThreshold ?? 5;
    const isLowStock = product.stockQuantity <= lowThreshold;

    if (session) {
      await product.save({ session });
      await session.commitTransaction();
      session.endSession();
    } else {
      await product.save();
    }

    return { productId: product._id, isLowStock };
  } catch (err) {
    if (session) {
      try {
        await session.abortTransaction();
        session.endSession();
      } catch (e) {}
    }
    console.error('Inventory decrement error:', err.message);
    return { productId: item.productId || item.product, isLowStock: false };
  }
}

/**
 * Iterates through items of a paid order and decrements inventory.
 *
 * @param {Object} orderDoc - Mongoose Order instance or plain object with items array
 * @returns {Promise<Array>} Array of products that reached low stock
 */
export async function processOrderPayment(orderDoc) {
  const lowStockAlerts = [];
  if (orderDoc && Array.isArray(orderDoc.items)) {
    for (const item of orderDoc.items) {
      const result = await decrementStock(item);
      if (result.isLowStock) lowStockAlerts.push(result);
    }
  }
  return lowStockAlerts;
}
