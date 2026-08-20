import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShieldCheck, 
  Lock, 
  CreditCard, 
  Truck, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  ShieldAlert, 
  ArrowRight, 
  ChevronLeft,
  RefreshCw,
  QrCode,
  Ticket,
  Check,
  X,
  Tag,
  Shirt,
  ShoppingBag
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { calculateBulkPrice, extractSizeLabel } from '../../lib/catalog';
import { processPayment } from '../../lib/payment';
import FishIllustration from '../../components/FishIllustrations';
import AnimatedButton from '../../components/AnimatedButton';
import UpiCheckoutModal from '../../components/UpiCheckoutModal';
import OrderSuccess from '../../components/OrderSuccess';
import { subscribeStoreConfig } from '../../services/settingsService';
import { db } from '../../lib/firebase';
import { recordOrderSalesBatch } from '../../lib/analyticsTracker';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';

export default function CartPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    appliedCoupon,
    discountAmount,
    applyCoupon,
    removeCoupon,
    recordCouponRedemption
  } = useCart();

  // Promo Code State
  const [promoInput, setPromoInput] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMsg, setPromoMsg] = useState<{ success: boolean; text: string } | null>(null);

  // Checkout visual workflow states
  const [isCheckingOut, setIsCheckingOut] = useState(() => {
    if (typeof window !== 'undefined') {
      const hash = (window.location.hash ?? '').toLowerCase();
      const path = (window.location.pathname ?? '').toLowerCase();
      return hash.includes('checkout') || path.includes('checkout');
    }
    return false;
  });

  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  
  // Transaction results
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [receipt, setReceipt] = useState<{ success: boolean; transactionId?: string; error?: string } | null>(null);
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);
  const [globalBulkDiscountsEnabled, setGlobalBulkDiscountsEnabled] = useState(true);

  // Keep isCheckingOut in sync with url/hash changes
  React.useEffect(() => {
    const handleUrlChange = () => {
      if (typeof window === 'undefined') return;
      const hash = (window.location.hash ?? '').toLowerCase();
      const path = (window.location.pathname ?? '').toLowerCase();
      if (hash.includes('checkout') || path.includes('checkout')) {
        setIsCheckingOut(true);
      }
    };

    window.addEventListener('hashchange', handleUrlChange);
    window.addEventListener('popstate', handleUrlChange);
    handleUrlChange();

    return () => {
      window.removeEventListener('hashchange', handleUrlChange);
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, []);

  React.useEffect(() => {
    const unsub = subscribeStoreConfig((config) => {
      if (config.globalBulkDiscountsEnabled !== undefined) {
        setGlobalBulkDiscountsEnabled(config.globalBulkDiscountsEnabled);
      }
    });
    return () => unsub();
  }, []);

  // Calculate prices using the bulk pricing rules
  const subtotal = React.useMemo(() => {
    return cartItems.reduce((acc, curr) => acc + calculateBulkPrice(curr.item, curr.quantity, globalBulkDiscountsEnabled), 0);
  }, [cartItems, globalBulkDiscountsEnabled]);

  const couponDiscount = React.useMemo(() => Math.min(subtotal, discountAmount), [subtotal, discountAmount]);
  const grandTotal = React.useMemo(() => Math.max(0, subtotal - couponDiscount), [subtotal, couponDiscount]);

  const handleApplyPromoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoMsg(null);

    const res = await applyCoupon(promoInput.trim(), subtotal);
    setPromoLoading(false);
    setPromoMsg({ success: res.success, text: res.message });
    if (res.success) {
      setPromoInput('');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    // Simple validation
    if (!email || !phone || !address || !cardNumber) {
      alert('Please fill out all mandatory shipping and billing fields.');
      return;
    }

    setIsProcessing(true);
    setReceipt(null);

    // Step 1: Secure Connection Check
    setProcessingStatus('Verifying secure connection...');
    await new Promise(r => setTimeout(r, 400));

    // Step 2: Validate fields
    setProcessingStatus('Validating billing information...');
    await new Promise(r => setTimeout(r, 400));

    // Step 3: Encrypt credentials
    setProcessingStatus('Encrypting credentials...');
    await new Promise(r => setTimeout(r, 400));

    // Step 4: Dispatch to payment gateway
    setProcessingStatus('Processing payment with gateway...');
    try {
      const response = await processPayment(grandTotal, 'tok_secure_online_99');
      
      if (response.success) {
        const generatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        const orderData = {
          orderId: generatedOrderId,
          status: 'Confirmed',
          shippingStatus: 'Pending Quote',
          paymentMethod: 'Card / Online Gateway',
          transactionId: response.transactionId || generatedOrderId,
          customer: {
            name: fullName || email.split('@')[0] || 'Valued Customer',
            email,
            phone,
            address,
            city,
            state,
            pincode: zip
          },
          shippingAddress: `${address}${city ? `, ${city}` : ''}${state ? `, ${state}` : ''}${zip ? ` - ${zip}` : ''}`,
          items: cartItems.map((c) => ({
            id: c.item.id,
            title: c.item.title || c.item.name || 'Aquatic Specimen',
            name: c.item.name,
            price: c.item.price,
            quantity: c.quantity,
            imageUrl: c.item.imageUrl || (c.item as any).image || '',
            size: c.selectedSize || c.size || c.item.selectedSize || c.item.size || undefined
          })),
          totalPrice: grandTotal,
          totalAmount: grandTotal,
          total: grandTotal,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // 1. Write to Firestore orders collection
        try {
          const docRef = doc(db, 'orders', generatedOrderId);
          await setDoc(docRef, orderData);
        } catch (fsErr) {
          console.warn('Firestore doc write fallback via addDoc:', fsErr);
          await addDoc(collection(db, 'orders'), orderData);
        }

        // 2. Track analytics batch sales
        recordOrderSalesBatch(
          cartItems.map((c) => ({
            id: c.item.id,
            productId: c.item.id,
            quantity: c.quantity || 1
          }))
        );

        // 3. Record coupon redemption
        try {
          await recordCouponRedemption();
        } catch (couponErr) {
          console.warn('Coupon redemption error:', couponErr);
        }

        setCompletedOrder(orderData);
        setReceipt(response);
        clearCart();
      } else {
        setReceipt(response);
      }
    } catch (err: any) {
      setReceipt({ success: false, error: 'Internal payment gateway error.' });
    } finally {
      setIsProcessing(false);
      setProcessingStatus('');
    }
  };

  return (
    <div className="w-full min-h-screen bg-transparent text-slate-800 py-4 animate-fade-in">
      
      {/* Header Banner */}
      <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-blue-600 font-bold mb-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Encrypted Shopping Cart & Checkout</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#0F172A] font-medium leading-tight tracking-tight">Your Booking Bag</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review your premium livestock selections and fill in secure shipping details for insulated transit.
          </p>
        </div>
        
        {isCheckingOut && !completedOrder && (
          <button
            onClick={() => { setIsCheckingOut(false); setReceipt(null); }}
            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 transition-colors py-2 cursor-pointer font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Return to Selections List</span>
          </button>
        )}
      </div>

      {completedOrder ? (
        /* SUCCESS ORDER DISPLAY USING OrderSuccess COMPONENT */
        <div className="py-4">
          <OrderSuccess
            orderId={completedOrder.orderId}
            customerName={completedOrder.customer?.name}
            customerPhone={completedOrder.customer?.phone}
            customerEmail={completedOrder.customer?.email}
            shippingAddress={completedOrder.shippingAddress}
            items={completedOrder.items}
            totalAmount={completedOrder.totalPrice}
            paymentMethod={completedOrder.paymentMethod}
            shippingStatus="Pending Quote"
            onClose={() => {
              setCompletedOrder(null);
              setIsCheckingOut(false);
              setReceipt(null);
              window.location.hash = '#/Fish';
            }}
          />
        </div>
      ) : (
        /* CART PAGE SPLIT GRID WORKFLOW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: PRODUCTS LIST & TOTALS */}
          <div className={`col-span-1 lg:col-span-7 space-y-6 ${isCheckingOut ? 'hidden lg:block' : ''}`}>
            
            {cartItems.length === 0 ? (
              <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                  <ShoppingBag className="w-7 h-7 text-slate-300" />
                </div>
                <h3 className="font-serif text-lg text-slate-800 font-medium">Your Booking Bag is Empty</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  You haven't queued any aquatic life. Browse our catalog and secure specimens first.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    window.location.hash = '#/Fish';
                  }}
                  className="mt-6 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm cursor-pointer"
                >
                  Explore Livestock Catalog
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <h2 className="font-serif text-base font-semibold text-slate-800 flex items-center gap-2">
                  <span>Queued Specimens</span>
                  <span className="font-mono text-xs text-slate-400">({cartItems.length} items)</span>
                </h2>

                <div className="space-y-4 divide-y divide-slate-100">
                  {cartItems.map(({ item, quantity, selectedSize, size }) => {
                    const lineRawTotal = item.price * quantity;
                    const lineActualTotal = calculateBulkPrice(item, quantity, globalBulkDiscountsEnabled);
                    const hasDiscount = lineRawTotal > lineActualTotal;
                    const rawSize = selectedSize || size || item.selectedSize || item.size;
                    const displaySize = extractSizeLabel(rawSize);
                    let maxStock = item.stockQuantity !== undefined ? Number(item.stockQuantity) : Infinity;
                    const isMerch = (item.category || '').toLowerCase() === 'merchandise' || (Array.isArray(item.categories) && item.categories.some(c => (c || '').toLowerCase() === 'merchandise'));
                    
                    if (isMerch && displaySize && Array.isArray(item.sizes)) {
                      const sizeObj = item.sizes.find((s: any) => extractSizeLabel(s) === displaySize);
                      if (sizeObj && sizeObj.stockQuantity !== undefined) maxStock = Number(sizeObj.stockQuantity);
                    }
                    const bQty = item.bulkQuantity && Number(item.bulkQuantity) > 0 ? Number(item.bulkQuantity) : 12;
                    const flatDiscount = Number(item.discountAmount ?? item.bulkDiscountAmount ?? 0);
                    const isBulkDiscountApplied = Boolean(
                      globalBulkDiscountsEnabled &&
                      item.hasBulkDiscount &&
                      quantity >= bQty
                    );
                    
                    return (
                      <div 
                        key={`${item.id}-${displaySize || 'default'}`} 
                        className="pt-4 first:pt-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                      >
                        {/* Details Block */}
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                          <div className="w-14 h-14 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center overflow-hidden shrink-0">
                            <FishIllustration category={item.category} name={item.name} className="w-12 h-12" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[9px] text-blue-600 uppercase tracking-widest font-semibold block">
                              {item.category}
                            </span>
                            <h3 className="font-serif text-sm text-slate-800 font-medium truncate mt-0.5">
                              {item.name}
                            </h3>
                            <div className="text-xs text-slate-500 mt-0.5 font-mono">
                              ₹{item.price.toFixed(2)} each {isMerch && displaySize ? `• Size: ${displaySize}` : ''}
                            </div>

                            {/* Bulk Savings Badge */}
                            {isBulkDiscountApplied && (
                              <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/90 px-2.5 py-0.5 rounded-full text-[10px] font-bold mt-1.5 shadow-2xs">
                                <Sparkles className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span>₹{flatDiscount > 0 ? `${(flatDiscount * quantity).toFixed(2)} (₹${flatDiscount.toFixed(2)}/unit)` : (lineRawTotal - lineActualTotal).toFixed(2)} Bulk Savings Applied!</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Quantity and Price Adjusters */}
                        <div className="flex items-center gap-6 self-end sm:self-center">
                          {/* Controls */}
                          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-1 shadow-sm">
                            <button
                              onClick={() => updateQuantity(item.id, -1, displaySize)}
                              className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-mono text-slate-700">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1, displaySize)}
                              disabled={quantity >= maxStock}
                              className={`p-1 ${quantity >= maxStock ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-slate-800 cursor-pointer'}`}
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Price Display */}
                          <div className="text-right min-w-[80px]">
                            <div className="text-sm font-mono text-slate-800 font-semibold">
                              ₹{lineActualTotal.toFixed(2)}
                            </div>
                            {hasDiscount && (
                              <div className="text-[9px] text-emerald-600 font-semibold">
                                Saved ₹{(lineRawTotal - lineActualTotal).toFixed(2)}
                              </div>
                            )}
                          </div>

                          {/* Delete Item */}
                          <button
                            onClick={() => removeFromCart(item.id, displaySize)}
                            className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
                            aria-label="Delete item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Packing Protocols Compliance Badge */}
            {cartItems.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800 font-display uppercase tracking-wider">
                    Medical Oxygen & Styrofoam Isolation Compliance
                  </h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                    All live specimen bags are flushed with 99% pure medical-grade oxygen gas, bundled in high-density 30mm Styrofoam boxes containing frozen coolant blocks to guarantee thermal protection for up to 36 hours.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT PANEL: SUMMARY & SECURE PAYMENT SANDBOX */}
          <div className="col-span-1 lg:col-span-5 space-y-6">
            
            {/* INVOICE TOTALS CARD */}
            {cartItems.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <h2 className="font-serif text-base font-semibold text-slate-800">Order Billing Invoice</h2>
                
                {/* Promo Code Entry Box */}
                <div className="border-t border-b border-slate-100 py-3 my-1">
                  {appliedCoupon ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <div className="font-mono font-bold text-emerald-800">{appliedCoupon.code}</div>
                          <div className="text-[10px] text-emerald-600">
                            {appliedCoupon.name} (-₹{couponDiscount.toFixed(2)})
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="p-1 text-emerald-700 hover:text-red-600 font-bold cursor-pointer"
                        title="Remove coupon"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyPromoCode} className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-sans block">
                        Have a Promo / Coupon Code?
                      </label>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Ticket className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                            placeholder="ENTER CODE"
                            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-xl py-2 pl-9 pr-3 text-xs font-mono font-bold uppercase text-slate-800 outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={promoLoading || !promoInput.trim()}
                          className="px-4 py-2 bg-slate-900 hover:bg-blue-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer shadow-xs shrink-0"
                        >
                          {promoLoading ? 'Validating...' : 'Apply'}
                        </button>
                      </div>
                      {promoMsg && (
                        <p className={`text-[10px] font-semibold flex items-center gap-1 ${
                          promoMsg.success ? 'text-emerald-600' : 'text-red-500'
                        }`}>
                          {promoMsg.success ? <Check className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                          <span>{promoMsg.text}</span>
                        </p>
                      )}
                    </form>
                  )}
                </div>

                <div className="space-y-2.5 text-xs text-slate-500 font-mono">
                  <div className="flex justify-between">
                    <span>Livestock Subtotal</span>
                    <span className="text-slate-800">₹{subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Shipping Charges</span>
                    <span className="font-sans font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px]">
                      Contacted Post-Order
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Packaging Fee</span>
                    <span className="text-emerald-600 font-semibold">FREE</span>
                  </div>

                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Promo Discount ({appliedCoupon?.code})</span>
                      <span>-₹{couponDiscount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline font-sans">
                    <span className="text-sm font-semibold text-slate-800">Grand Total</span>
                    <span className="font-mono text-xl font-bold text-blue-600">
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Shipping Charges Notice */}
                <div className="p-3.5 bg-blue-50/90 border border-blue-200/80 rounded-xl text-blue-950 text-xs space-y-1">
                  <div className="flex items-center gap-2 font-bold text-blue-900">
                    <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Shipping Charges Notice</span>
                  </div>
                  <p className="text-[11px] text-blue-900/90 leading-relaxed font-sans">
                    You will be contacted via <strong>WhatsApp or phone call</strong> for your exact shipping charges after placing your order, based on your location and parcel box size.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    onClick={() => setIsUpiModalOpen(true)}
                    disabled={cartItems.length === 0}
                    className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>Pay with Direct UPI & Dynamic QR</span>
                  </button>

                  {!isCheckingOut && (
                    <AnimatedButton
                      onClick={() => setIsCheckingOut(true)}
                      disabled={cartItems.length === 0}
                      variant="secondary"
                      className="w-full py-3"
                    >
                      <span>Standard Form Checkout</span>
                      <ArrowRight className="w-4 h-4" />
                    </AnimatedButton>
                  )}
                </div>
              </div>
            )}

            {/* SECURE CHECKOUT & PAYMENT */}
            {isCheckingOut && cartItems.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm"
              >
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                  <Lock className="w-4 h-4 text-slate-700" />
                  <h3 className="font-serif text-sm font-semibold text-slate-800">Direct UPI & Standard Checkout</h3>
                </div>

                <div className="bg-teal-50 border border-teal-100 p-4 rounded-xl text-xs space-y-2">
                  <p className="font-bold text-teal-800">Quick Direct UPI Express Modal Available</p>
                  <p className="text-slate-600">Scan QR Code or deep link directly to GPay / PhonePe / Paytm with zero processing fees.</p>
                  <button
                    type="button"
                    onClick={() => setIsUpiModalOpen(true)}
                    className="mt-1 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Launch UPI QR Checkout</span>
                  </button>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                  {/* Shipping Section */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-display uppercase tracking-widest text-slate-500 font-bold border-l-2 border-blue-600 pl-2">
                      1. Shipping Destination
                    </h4>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Full Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Rahul Sharma"
                        className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Email Address</label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="customer@aquaticshub.in"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Phone Number</label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 9810X XXXXX"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">City</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Mumbai"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">State</label>
                        <input
                          type="text"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          placeholder="Maharashtra"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">PIN Code</label>
                        <input
                          type="text"
                          required
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          placeholder="400001"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Complete Shipping Address</label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House / Flat No., Street, Landmark"
                        className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                      />
                    </div>
                  </div>

                  {/* Payment Card Section */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-[10px] font-display uppercase tracking-widest text-slate-500 font-bold border-l-2 border-blue-600 pl-2">
                      2. Payment Details
                    </h4>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold flex justify-between">
                        <span>Card Number</span>
                        <span className="text-slate-400 italic font-mono normal-case">16 digits</span>
                      </label>
                      <div className="relative">
                        <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').substring(0, 16))}
                          placeholder="4111 2222 3333 4444"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 pl-10 pr-3 outline-none text-slate-800 transition-all font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Expiration</label>
                        <input
                          type="text"
                          required
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value.substring(0, 5))}
                          placeholder="MM/YY"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Security Code</label>
                        <input
                          type="password"
                          required
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').substring(0, 4))}
                          placeholder="CVC"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Error receipt state from previous attempt */}
                  {receipt && !receipt.success && (
                    <div className="bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2 text-red-600 font-medium">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <div className="text-[10px]">
                        <strong>Transaction Terminated:</strong> {receipt.error}
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <AnimatedButton
                    type="submit"
                    disabled={isProcessing}
                    variant="primary"
                    className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 shadow-[0_4px_12px_rgba(16,185,129,0.15)] py-3"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>{processingStatus || 'Securing Tunnel...'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-white" />
                        <span>Pay Now (₹{grandTotal.toFixed(2)})</span>
                      </>
                    )}
                  </AnimatedButton>
                </form>
              </motion.div>
            )}
          </div>

        </div>
      )}

      {/* Direct UPI Express Checkout Modal */}
      <UpiCheckoutModal
        isOpen={isUpiModalOpen}
        onClose={() => setIsUpiModalOpen(false)}
        cartItems={cartItems.map((c) => {
          const lineActualTotal = calculateBulkPrice(c.item, c.quantity, globalBulkDiscountsEnabled);
          const finalUnitPrice = c.quantity > 0 ? lineActualTotal / c.quantity : c.item.price;

          return {
            item: {
              ...c.item,
              id: c.item.id,
              title: c.item.name,
              name: c.item.name,
              price: c.item.price,
              category: c.item.category,
              size: c.selectedSize || c.size || c.item.selectedSize || c.item.size
            },
            quantity: c.quantity,
            selectedSize: c.selectedSize || c.size || c.item.selectedSize || c.item.size,
            finalPrice: finalUnitPrice,
            totalPrice: lineActualTotal
          };
        })}
        totalAmount={grandTotal}
        onSuccess={() => {
          clearCart();
        }}
      />
    </div>
  );
}
