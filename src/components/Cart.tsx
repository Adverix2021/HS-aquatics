import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Trash2, CheckCircle2, Sparkles, Ticket, Check, AlertCircle, Truck } from 'lucide-react';
import { CatalogItem, calculateBulkPrice, extractSizeLabel } from '../lib/catalog';
import AnimatedButton from './AnimatedButton';
import { useCart, CartItem } from '../context/CartContext';
import ShippingInfoModal from './ShippingInfoModal';
import { subscribeStoreConfig } from '../services/settingsService';
import { Shirt } from 'lucide-react';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number, selectedSize?: string) => void;
  onRemoveItem: (itemId: string, selectedSize?: string) => void;
  onClearCart: () => void;
  onCheckoutClick?: () => void;
}

export default function Cart({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckoutClick
}: CartProps) {
  const { appliedCoupon, discountAmount, applyCoupon, removeCoupon } = useCart();
  const [promoInput, setPromoInput] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMsg, setPromoMsg] = useState<{ success: boolean; text: string } | null>(null);
  const [isShippingModalOpen, setIsShippingModalOpen] = useState(false);
  const [globalBulkDiscountsEnabled, setGlobalBulkDiscountsEnabled] = useState(true);

  useEffect(() => {
    const unsub = subscribeStoreConfig((config) => {
      if (config.globalBulkDiscountsEnabled !== undefined) {
        setGlobalBulkDiscountsEnabled(config.globalBulkDiscountsEnabled);
      }
    });
    return () => unsub();
  }, []);

  // Zero shipping fee at checkout
  const SHIPPING_FEE = 0;

  // Calculate the raw price (sum of item.price * quantity) and actual price (taking into account bulk pricing)
  const stats = React.useMemo(() => {
    let rawTotal = 0;
    let actualTotal = 0;

    cartItems.forEach(({ item, quantity }) => {
      rawTotal += item.price * quantity;
      actualTotal += calculateBulkPrice(item, quantity, globalBulkDiscountsEnabled);
    });

    const savings = rawTotal - actualTotal;
    const shippingFee = 0;
    const finalCouponDiscount = Math.min(actualTotal, discountAmount);
    const grandTotal = Math.max(0, actualTotal - finalCouponDiscount);

    return {
      rawTotal,
      actualTotal,
      savings,
      shippingFee,
      couponDiscount: finalCouponDiscount,
      grandTotal
    };
  }, [cartItems, discountAmount, globalBulkDiscountsEnabled]);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoMsg(null);

    const res = await applyCoupon(promoInput.trim(), stats.actualTotal);
    setPromoLoading(false);
    setPromoMsg({ success: res.success, text: res.message });
    if (res.success) {
      setPromoInput('');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Cart Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white border-l border-slate-200 shadow-[0_10px_50px_rgba(0,0,0,0.15)] flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-blue-600" />
                <h2 className="font-serif text-xl text-slate-900 font-semibold">Your Booking</h2>
                <span className="font-mono text-xs text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md">
                  {cartItems.reduce((acc, curr) => acc + curr.quantity, 0)} items
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-all cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-slate-300" />
                  </div>
                  <h3 className="font-serif text-lg text-slate-800">Booking bag is empty</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Browse our premium livestock catalog and select active specimens for safe climate-controlled transit.
                  </p>
                  <AnimatedButton
                    onClick={onClose}
                    variant="secondary"
                    className="mt-6 px-5 py-2.5"
                  >
                    Start Exploring
                  </AnimatedButton>
                </div>
              ) : (
                cartItems.map(({ item, quantity, selectedSize, size }) => {
                  const itemRawTotal = item.price * quantity;
                  const itemActualTotal = calculateBulkPrice(item, quantity, globalBulkDiscountsEnabled);
                  const hasDiscount = itemRawTotal > itemActualTotal;
                  const rawSize = selectedSize || size || item.selectedSize || item.size;
                  const displaySize = extractSizeLabel(rawSize);
                  let maxStock = item.stockQuantity !== undefined ? Number(item.stockQuantity) : Infinity;
                  const isMerch = (item.category || '').toLowerCase() === 'merchandise' || (Array.isArray(item.categories) && item.categories.some(c => (c || '').toLowerCase() === 'merchandise'));
                  if (isMerch && displaySize && Array.isArray(item.sizes)) {
                    const sizeObj = item.sizes.find((s: any) => extractSizeLabel(s) === displaySize);
                    if (sizeObj && sizeObj.stockQuantity !== undefined) maxStock = Number(sizeObj.stockQuantity);
                  }
                  const bQty = item.bulkQuantity && Number(item.bulkQuantity) > 0 ? Number(item.bulkQuantity) : 12;
                  const bPct = item.bulkDiscountPercentage && Number(item.bulkDiscountPercentage) > 0 ? Number(item.bulkDiscountPercentage) : 10;
                  const isBulkDiscountApplied = Boolean(
                    globalBulkDiscountsEnabled &&
                    item.hasBulkDiscount &&
                    quantity >= bQty
                  );
                  
                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-slate-200/80 rounded-xl p-4 flex items-center justify-between gap-4 group hover:border-blue-400 shadow-sm hover:shadow-[0_4px_12px_rgba(0,85,255,0.03)] transition-all duration-300"
                    >
                      {/* Item Details */}
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-display text-blue-600 uppercase tracking-widest font-bold">
                          {item.category}
                        </span>
                        <h4 className="font-serif text-sm text-slate-800 font-medium truncate mt-0.5">
                          {item.name}
                        </h4>
                        {isMerch && displaySize && (
                          <span className="text-[11px] text-slate-500 font-mono block mt-0.5">
                            Size: {displaySize}
                          </span>
                        )}
                        
                        {/* Cost & Saved Breakdown */}
                        <div className="mt-1 flex items-baseline gap-2 flex-wrap">
                          <span className="text-sm font-mono text-slate-800 font-semibold">
                            ₹{itemActualTotal.toFixed(2)}
                          </span>
                          {hasDiscount && (
                            <>
                              <span className="text-xs font-mono text-slate-400 line-through">
                                ₹{itemRawTotal.toFixed(2)}
                              </span>
                              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                <Sparkles className="w-2.5 h-2.5" />
                                {isBulkDiscountApplied
                                  ? `${bPct}% Bulk Savings Applied!`
                                  : 'Bulk discount applied'}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Controls and Actions */}
                      <div className="flex flex-col items-end gap-3">
                        <button
                          onClick={() => onRemoveItem(item.id, displaySize)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded hover:bg-slate-100 transition-all cursor-pointer"
                          aria-label="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-1 scale-90 shadow-sm">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1, displaySize)}
                            className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-mono text-slate-700 font-medium">
                            {quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1, displaySize)}
                            disabled={quantity >= maxStock}
                            className={`p-1 ${quantity >= maxStock ? 'text-slate-200 cursor-not-allowed' : 'text-slate-500 hover:text-slate-800 cursor-pointer'}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary (Sticky at bottom) */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-slate-200 bg-slate-50/80 space-y-4">
                {/* Promo Code Input Section */}
                <div className="pt-1">
                  {appliedCoupon ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="font-mono font-bold text-emerald-800">{appliedCoupon.code}</span>
                          <span className="text-[10px] text-emerald-600 block">
                            {appliedCoupon.name} (-₹{stats.couponDiscount.toFixed(2)})
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-emerald-700 hover:text-red-600 font-bold text-xs p-1 cursor-pointer"
                        title="Remove coupon"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyPromo} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Ticket className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                            placeholder="PROMO CODE"
                            className="w-full bg-white border border-slate-200 focus:border-blue-400 rounded-xl py-2 pl-8 pr-2 text-xs font-mono font-bold uppercase text-slate-800 outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={promoLoading || !promoInput.trim()}
                          className="px-3 py-2 bg-slate-900 hover:bg-blue-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          {promoLoading ? 'Checking...' : 'Apply'}
                        </button>
                      </div>
                      {promoMsg && (
                        <p className={`text-[10px] font-semibold flex items-center gap-1 mt-1 ${
                          promoMsg.success ? 'text-emerald-600' : 'text-red-500'
                        }`}>
                          {promoMsg.success ? <Check className="w-3 h-3 shrink-0" /> : <AlertCircle className="w-3 h-3 shrink-0" />}
                          <span>{promoMsg.text}</span>
                        </p>
                      )}
                    </form>
                  )}
                </div>

                {/* Subtotals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Standard Subtotal</span>
                    <span className="font-mono">₹{stats.rawTotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Shipping Charges</span>
                    <span className="font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px]">
                      Contacted Post-Order
                    </span>
                  </div>

                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Packaging Fee</span>
                    <span className="font-mono text-emerald-600 font-semibold">FREE</span>
                  </div>

                  {stats.couponDiscount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                      <span>Coupon Discount ({appliedCoupon?.code})</span>
                      <span className="font-mono">-₹{stats.couponDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200/80 flex justify-between items-baseline">
                    <span className="font-serif text-base text-slate-900 font-medium">Grand Total</span>
                    <span className="font-mono text-xl font-bold text-blue-600">
                      ₹{stats.grandTotal.toFixed(2)}
                    </span>
                  </div>

                  {/* Shipping Info Trigger Link */}
                  <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-200/60">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Truck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Owner contacts for shipping charges</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsShippingModalOpen(true)}
                      className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 transition-colors cursor-pointer"
                    >
                      View Shipping Rates & Info
                    </button>
                  </div>
                </div>

                {/* Checkout Button */}
                <AnimatedButton
                  onClick={() => {
                    if (onCheckoutClick) {
                      onCheckoutClick();
                    } else {
                      alert(`✨ Booking Order Processed!\n\nGrand Total: ₹${stats.grandTotal.toFixed(2)}\nPacking Protocol: Triple Poly bags filled with pure oxygen gas inside 30mm Styrofoam coolers.\n\nOur team will contact you on your registered WhatsApp/phone to calculate and confirm exact shipping charges.`);
                      onClearCart();
                      onClose();
                    }
                  }}
                  variant="primary"
                  className="w-full py-3.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Secure Checkout
                </AnimatedButton>
              </div>
            )}
          </motion.div>
        </>
      )}

      {/* Shipping Information Modal */}
      <ShippingInfoModal
        isOpen={isShippingModalOpen}
        onClose={() => setIsShippingModalOpen(false)}
      />
    </AnimatePresence>
  );
}
