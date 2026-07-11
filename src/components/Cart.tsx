import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingBag, Plus, Minus, Trash2, ShieldAlert, CheckCircle2, Sparkles } from 'lucide-react';
import { CatalogItem, calculateBulkPrice } from '../lib/catalog';
import AnimatedButton from './AnimatedButton';

interface CartItem {
  item: CatalogItem;
  quantity: number;
}

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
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

  // Calculate the raw price (sum of item.price * quantity) and actual price (taking into account bulk pricing)
  const stats = React.useMemo(() => {
    let rawTotal = 0;
    let actualTotal = 0;

    cartItems.forEach(({ item, quantity }) => {
      rawTotal += item.price * quantity;
      actualTotal += calculateBulkPrice(item, quantity);
    });

    const savings = rawTotal - actualTotal;

    return {
      rawTotal,
      actualTotal,
      savings
    };
  }, [cartItems]);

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
            className="fixed inset-0 z-50 bg-[#0B0B0C]/80 backdrop-blur-sm"
          />

          {/* Cart Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[#080C16] border-l border-[#001C44] shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-[#001C44] flex items-center justify-between bg-black/30">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#0055FF]" />
                <h2 className="font-serif text-xl text-white font-semibold">Your Booking</h2>
                <span className="font-mono text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded-md">
                  {cartItems.reduce((acc, curr) => acc + curr.quantity, 0)} items
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-white/20" />
                  </div>
                  <h3 className="font-serif text-lg text-white">Booking bag is empty</h3>
                  <p className="text-xs text-white/40 mt-1 max-w-xs">
                    Browse our premium livestock catalog and select active specimens for safe climate-controlled air transport.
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
                cartItems.map(({ item, quantity }) => {
                  const itemRawTotal = item.price * quantity;
                  const itemActualTotal = calculateBulkPrice(item, quantity);
                  const hasDiscount = itemRawTotal > itemActualTotal;

                  return (
                    <div
                      key={item.id}
                      className="bg-black/40 border border-[#001C44] rounded-xl p-4 flex items-center justify-between gap-4 group hover:border-[#0055FF]/20 transition-all duration-300"
                    >
                      {/* Item Details */}
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-display text-[#0055FF] uppercase tracking-widest font-bold">
                          {item.category}
                        </span>
                        <h4 className="font-serif text-sm text-white font-medium truncate mt-0.5">
                          {item.name}
                        </h4>
                        
                        {/* Cost & Saved Breakdown */}
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-sm font-mono text-white/95">
                            ₹{itemActualTotal}
                          </span>
                          {hasDiscount && (
                            <>
                              <span className="text-xs font-mono text-white/30 line-through">
                                ₹{itemRawTotal}
                              </span>
                              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5">
                                <Sparkles className="w-2.5 h-2.5" /> Bulk discount applied
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Controls and Actions */}
                      <div className="flex flex-col items-end gap-3">
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-white/20 hover:text-[#D00000] p-1 rounded hover:bg-white/5 transition-all"
                          aria-label="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="flex items-center bg-[#080C16] border border-[#001C44] rounded-lg p-1 scale-90">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 text-white/40 hover:text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-mono text-white">
                            {quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 text-white/40 hover:text-white"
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
              <div className="p-6 border-t border-[#001C44] bg-black/40 space-y-4">
                {/* Packing Warning */}
                <div className="bg-[#0055FF]/10 border border-[#001C44] rounded-xl p-3 flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-[#0055FF] shrink-0 mt-0.5" />
                  <p className="text-[10px] text-white/60 leading-normal">
                    This order includes live acclimated fauna. They will be packed in <strong>99% pure medical oxygen cylinders</strong> inside thermal Styrofoam box cooling blocks.
                  </p>
                </div>

                {/* Subtotals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-white/50">
                    <span>Standard Subtotal</span>
                    <span className="font-mono">₹{stats.rawTotal}</span>
                  </div>

                  {stats.savings > 0 && (
                    <div className="flex justify-between text-xs text-emerald-400">
                      <span>Refined Bulk Savings</span>
                      <span className="font-mono">-₹{stats.savings}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-xs text-white/50">
                    <span>Insulated Styrofoam Box Packing</span>
                    <span className="font-mono text-emerald-400">FREE</span>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex justify-between items-baseline">
                    <span className="font-serif text-base text-white font-semibold">Grand Total</span>
                    <span className="font-mono text-xl font-bold text-[#0055FF] drop-shadow-[0_0_10px_rgba(0,85,255,0.2)]">
                      ₹{stats.actualTotal}
                    </span>
                  </div>
                </div>

                {/* Checkout Button */}
                <AnimatedButton
                  onClick={() => {
                    if (onCheckoutClick) {
                      onCheckoutClick();
                    } else {
                      alert(`✨ Booking Order Processed!\n\nGrand Total: ₹${stats.actualTotal}\nPacking Protocol: Triple Poly bags filled with pure oxygen gas inside 30mm Styrofoam coolers.\n\nOur facility team will contact you on your registered email to schedule the air transport flight schedule.`);
                      onClearCart();
                      onClose();
                    }
                  }}
                  variant="primary"
                  className="w-full py-3.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Secure Air Cargo Checkout
                </AnimatedButton>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
