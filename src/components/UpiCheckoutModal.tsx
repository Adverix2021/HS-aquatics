import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import OrderSuccess from './OrderSuccess';
import {
  X,
  CreditCard,
  ShieldCheck,
  MapPin,
  Phone,
  User as UserIcon,
  Home,
  AlertCircle,
  CheckCircle,
  Loader2,
  Mail,
  Smartphone,
  Copy,
  Check,
  ChevronRight,
  ChevronLeft,
  QrCode,
  FileText,
  Lock,
  Sparkles,
  ExternalLink,
  Truck
} from 'lucide-react';
import { UpiQrCode } from './UpiQrCode';
import { db } from '../lib/firebase';
import { recordOrderSalesBatch } from '../lib/analyticsTracker';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { useCart } from '../context/CartContext';
import { calculateBulkPrice } from '../lib/catalog';

function isValidUtrPattern(utr: string): boolean {
  const clean = String(utr || '').trim();
  if (!/^\d{12}$/.test(clean)) return false;
  if (/^(\d)\1{11}$/.test(clean)) return false;
  let isStrictAscending = true;
  let isStrictDescending = true;
  for (let i = 0; i < 11; i++) {
    const curr = parseInt(clean[i], 10);
    const next = parseInt(clean[i+1], 10);
    if (next !== curr + 1) isStrictAscending = false;
    if (next !== curr - 1) isStrictDescending = false;
  }
  if (isStrictAscending || isStrictDescending) return false;
  const fakePatterns = ['123456789012', '012345678901', '987654321098', '123456123456', '999999999999', '000000000000'];
  if (fakePatterns.includes(clean)) return false;
  return true;
}

export interface CartItem {
  item: {
    id: string;
    title?: string;
    name?: string;
    price: number;
    offerPrice?: number | null;
    imageUrl?: string;
    category?: string;
    hasBulkDiscount?: boolean;
    bulkQuantity?: number;
    discountAmount?: number;
    bulkDiscountAmount?: number;
    bulkDiscountPercentage?: number;
    bulkPricing?: { quantity: number; price: number };
    [key: string]: any;
  };
  quantity: number;
  selectedSize?: string;
  size?: string;
  finalPrice?: number;
  totalPrice?: number;
  discount?: number;
}

interface UpiCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalAmount: number;
  onSuccess?: (orderId: string, utrNumber: string) => void;
}

const MERCHANT_UPI_ID = 'sahilsitap28@okaxis';
const MERCHANT_PHONE = '7738494633';
const MERCHANT_NAME = 'Sahil Sitap';

export const UpiCheckoutModal: React.FC<UpiCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  totalAmount,
  onSuccess
}) => {
  const { recordCouponRedemption } = useCart();
  // Wizard Step State: 1 = Payment/Address & QR, 2 = UTR Verification Input, 3 = Submit Confirmation, 4 = Success Receipt
  const [step, setStep] = useState<number>(1);

  // Generate a client order ref id
  const [tempOrderId] = useState<string>(() => `ORD-${Math.floor(100000 + Math.random() * 900000)}`);

  // Customer & Shipping state
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    phone: ''
  });

  // UTR / Reference number state
  const [utrNumber, setUtrNumber] = useState('');
  const [utrError, setUtrError] = useState<string | null>(null);

  // Operation states
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  // Copy state helpers
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Reset modal state when opened/closed
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setUtrError(null);
      setGeneralError(null);
      setConfirmedOrderId(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Construct standard UPI payment URL payload
  const upiUrl = `upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${Number(totalAmount).toFixed(2)}&tr=${tempOrderId}&tn=${encodeURIComponent(`Order ${tempOrderId}`)}&cu=INR`;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value
    });
  };

  const copyToClipboard = (text: string, type: 'upi' | 'phone') => {
    navigator.clipboard.writeText(text);
    if (type === 'upi') {
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } else {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
  };

  // Validate Shipping fields before proceeding from Step 1 -> Step 2
  const handleProceedToUtrStep = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    if (
      !shippingAddress.fullName.trim() ||
      !shippingAddress.email.trim() ||
      !shippingAddress.street.trim() ||
      !shippingAddress.city.trim() ||
      !shippingAddress.postalCode.trim() ||
      !shippingAddress.phone.trim()
    ) {
      setGeneralError('Please fill in all mandatory shipping address fields to generate your order.');
      return;
    }

    setStep(2);
  };

  // Validate 12-digit UTR input before Step 2 -> Step 3
  const handleUtrInputChange = (val: string) => {
    // Only allow digits
    const cleaned = val.replace(/\D/g, '').slice(0, 12);
    setUtrNumber(cleaned);

    if (cleaned.length === 0) {
      setUtrError('Please enter a valid 12-digit numeric UTR from your bank receipt');
    } else if (cleaned.length < 12) {
      setUtrError(`UTR must be exactly 12 digits. (Entered ${cleaned.length}/12 digits)`);
    } else if (!isValidUtrPattern(cleaned)) {
      setUtrError('Please enter a valid 12-digit numeric UTR from your bank receipt');
    } else {
      setUtrError(null);
    }
  };

  const handleProceedToSubmitStep = () => {
    if (!isValidUtrPattern(utrNumber)) {
      setUtrError('Please enter a valid 12-digit numeric UTR from your bank receipt');
      return;
    }
    setUtrError(null);
    setStep(3);
  };

  // Final Order Submission Handler
  const handleFinalOrderSubmit = async () => {
    if (!isValidUtrPattern(utrNumber)) {
      setUtrError('Please enter a valid 12-digit numeric UTR from your bank receipt');
      setStep(2);
      return;
    }

    try {
      setLoading(true);
      setGeneralError(null);

      const orderData = {
        orderId: tempOrderId,
        status: 'Pending Verification',
        shippingStatus: 'Pending Quote',
        paymentMethod: 'Direct UPI',
        utrNumber,
        upiId: MERCHANT_UPI_ID,
        customer: {
          name: shippingAddress.fullName,
          email: shippingAddress.email,
          phone: shippingAddress.phone,
          address: shippingAddress.street,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.postalCode
        },
        shippingAddress: `${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.postalCode}`,
        items: cartItems.map((c) => {
          const lineTotal = c.totalPrice !== undefined
            ? c.totalPrice
            : (c.finalPrice !== undefined
                ? c.finalPrice * c.quantity
                : (c.discount !== undefined
                    ? Math.max(0, (c.item.price || 0) - c.discount) * c.quantity
                    : calculateBulkPrice(c.item as any, c.quantity)));
          const finalUnitPrice = c.quantity > 0 ? lineTotal / c.quantity : (c.item.price || 0);

          return {
            id: c.item.id,
            title: c.item.title || c.item.name || 'Aquatic Specimen',
            price: c.item.price,
            finalPrice: finalUnitPrice,
            totalPrice: lineTotal,
            quantity: c.quantity,
            imageUrl: c.item.imageUrl || '',
            size: c.selectedSize || c.size || (c.item as any).selectedSize || (c.item as any).size || undefined
          };
        }),
        totalPrice: totalAmount,
        total: totalAmount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // 1. Post to Express Backend Endpoint (/api/checkout/upi)
      try {
        const response = await fetch('/api/checkout/upi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData)
        });
        const resData = await response.json();
        console.log('Backend UPI checkout response:', resData);
      } catch (backendErr) {
        console.warn('Backend API submission warning, persisting to Firestore directly...', backendErr);
      }

      // 2. Persist directly into Firestore DB collection 'orders'
      try {
        const docRef = doc(db, 'orders', tempOrderId);
        await setDoc(docRef, orderData);
      } catch (fsErr) {
        console.warn('Firestore doc write fallback via auto collection...', fsErr);
        await addDoc(collection(db, 'orders'), orderData);
      }

      // 3. Increment sales counts for cart items in Firestore
      recordOrderSalesBatch(
        cartItems.map((c) => ({
          id: c.item.id,
          productId: c.item.id,
          quantity: c.quantity || 1
        }))
      );

      // 4. Record coupon redemption if coupon was applied
      try {
        await recordCouponRedemption();
      } catch (couponErr) {
        console.warn('Coupon redemption increment warning:', couponErr);
      }

      setConfirmedOrderId(tempOrderId);
      setStep(4); // Advance to Order Success Screen

      if (onSuccess) {
        onSuccess(tempOrderId, utrNumber);
      }
    } catch (err: any) {
      console.error('UPI Order Submission Error:', err);
      setGeneralError(err.message || 'Failed to submit order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        {/* Darkened Blur Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={step === 4 ? onClose : undefined}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-md"
        />

        {/* Modal Window Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 my-auto"
        >
          {/* Header Bar */}
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shadow-xs">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900 leading-snug">
                  Direct UPI Express Checkout
                </h3>
                <p className="text-[11px] text-slate-500 font-sans">
                  Zero gateway fees • Instant merchant confirmation
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Wizard Progress Bar (if not step 4 success) */}
          {step < 4 && (
            <div className="bg-slate-100/60 px-6 py-2.5 border-b border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500">
              <div className={`flex items-center gap-1.5 ${step === 1 ? 'text-teal-700 font-bold' : step > 1 ? 'text-emerald-600' : ''}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 1 ? 'bg-teal-600 text-white' : step > 1 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {step > 1 ? <Check className="w-3 h-3" /> : '1'}
                </span>
                <span>Payment & QR</span>
              </div>

              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />

              <div className={`flex items-center gap-1.5 ${step === 2 ? 'text-teal-700 font-bold' : step > 2 ? 'text-emerald-600' : ''}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 2 ? 'bg-teal-600 text-white' : step > 2 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {step > 2 ? <Check className="w-3 h-3" /> : '2'}
                </span>
                <span>12-Digit UTR</span>
              </div>

              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />

              <div className={`flex items-center gap-1.5 ${step === 3 ? 'text-teal-700 font-bold' : ''}`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${step === 3 ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  3
                </span>
                <span>Submit Order</span>
              </div>
            </div>
          )}

          {/* Modal Main Content Body */}
          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {generalError && (
              <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2.5 font-medium">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{generalError}</span>
              </div>
            )}

            {/* STEP 1: PAYMENT & QR CODE & SHIPPING DETAILS */}
            {step === 1 && (
              <form onSubmit={handleProceedToUtrStep} className="space-y-6">
                
                {/* Grand Total Highlight */}
                <div className="bg-gradient-to-r from-slate-900 to-teal-950 text-white p-4 rounded-2xl flex items-center justify-between shadow-md">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-teal-300 block">
                      Amount Payable
                    </span>
                    <span className="font-mono text-2xl font-bold text-white">
                      ₹{Number(totalAmount).toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-300 block">Order Ref</span>
                    <span className="font-mono text-xs font-bold text-teal-200">{tempOrderId}</span>
                  </div>
                </div>

                {/* QR Code & Deep Link Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  
                  {/* Desktop QR Display */}
                  <div className="hidden sm:block">
                    <UpiQrCode upiUrl={upiUrl} amount={totalAmount} upiId={MERCHANT_UPI_ID} size={160} />
                  </div>

                  {/* Mobile Deep Link & Quick VPA/Phone copy info */}
                  <div className="space-y-3">
                    <div className="bg-teal-50/70 border border-teal-100 rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold text-teal-800">
                        <Smartphone className="w-4 h-4 text-teal-600" />
                        <span>Direct App Deep Link</span>
                      </div>
                      
                      {/* Mobile Deep Link Trigger */}
                      <a
                        href={upiUrl}
                        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold tracking-wide transition-all shadow-md flex items-center justify-center gap-2 text-center"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Pay via GPay / PhonePe / Any UPI App</span>
                      </a>

                      <p className="text-[10px] text-slate-500 leading-tight">
                        Tapping this button will automatically open Google Pay, PhonePe, or Paytm with exact payment amount pre-filled.
                      </p>
                    </div>

                    {/* Quick Merchant Contact Details */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-slate-400 block font-sans uppercase font-bold">UPI ID (VPA)</span>
                          <span className="font-bold text-slate-800 text-[11px]">{MERCHANT_UPI_ID}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(MERCHANT_UPI_ID, 'upi')}
                          className="p-1.5 text-slate-500 hover:text-teal-700 bg-white border border-slate-200 rounded-lg hover:bg-teal-50 transition-colors cursor-pointer"
                          title="Copy UPI ID"
                        >
                          {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                        <div>
                          <span className="text-[9px] text-slate-400 block font-sans uppercase font-bold">GPay / PhonePe Number</span>
                          <span className="font-bold text-slate-800 text-[11px]">{MERCHANT_PHONE}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(MERCHANT_PHONE, 'phone')}
                          className="p-1.5 text-slate-500 hover:text-teal-700 bg-white border border-slate-200 rounded-lg hover:bg-teal-50 transition-colors cursor-pointer"
                          title="Copy Phone Number"
                        >
                          {copiedPhone ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Post-Order Shipping Notice Callout */}
                <div className="bg-blue-50/90 border border-blue-200/80 rounded-2xl p-3.5 flex items-start gap-3 text-blue-950">
                  <Truck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-xs text-blue-950">Shipping Charges Notice</p>
                    <p className="text-[11px] text-blue-900 leading-snug">
                      You will be contacted via <strong>WhatsApp or phone call</strong> for your exact shipping charges after placing your order, based on your delivery location and parcel box size.
                    </p>
                  </div>
                </div>

                {/* Shipping Destination Form */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 font-display flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    Delivery Destination Info
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name *</label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          name="fullName"
                          required
                          value={shippingAddress.fullName}
                          onChange={handleInputChange}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Address *</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          name="email"
                          required
                          value={shippingAddress.email}
                          onChange={handleInputChange}
                          placeholder="rahul@example.com"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Street Address *</label>
                    <div className="relative">
                      <Home className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        name="street"
                        required
                        value={shippingAddress.street}
                        onChange={handleInputChange}
                        placeholder="House / Flat No., Road, Landmark"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">City *</label>
                      <input
                        type="text"
                        name="city"
                        required
                        value={shippingAddress.city}
                        onChange={handleInputChange}
                        placeholder="Mumbai"
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">State *</label>
                      <input
                        type="text"
                        name="state"
                        required
                        value={shippingAddress.state}
                        onChange={handleInputChange}
                        placeholder="Maharashtra"
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Pincode *</label>
                      <input
                        type="text"
                        name="postalCode"
                        required
                        value={shippingAddress.postalCode}
                        onChange={handleInputChange}
                        placeholder="400001"
                        className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone Number *</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={shippingAddress.phone}
                        onChange={handleInputChange}
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 1 Action Button */}
                <button
                  type="submit"
                  className="w-full py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>I Have Scanned & Completed Payment → Enter UTR</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* STEP 2: UTR NUMBER ENTRY & VALIDATION */}
            {step === 2 && (
              <div className="space-y-6">
                
                <div className="bg-teal-50 border border-teal-100 p-4 rounded-2xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-sm font-bold text-slate-900">Step 2: Enter 12-Digit UTR / UPI Reference</h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Open your GPay, PhonePe, or Paytm receipt screen and locate the 12-digit UTR or Ref No.
                    </p>
                  </div>
                </div>

                {/* Amount Paid Confirmation Header */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-500">Total Paid Amount:</span>
                  <span className="font-bold text-slate-900 text-sm">₹{Number(totalAmount).toFixed(2)}</span>
                </div>

                {/* UTR Input Block */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    12-Digit UTR / UPI Transaction Reference Number *
                  </label>

                  <div className="relative">
                    <input
                      type="text"
                      maxLength={12}
                      value={utrNumber}
                      onChange={(e) => handleUtrInputChange(e.target.value)}
                      placeholder="e.g. 420918273910"
                      className={`w-full px-4 py-3 text-base font-mono font-bold tracking-widest text-slate-900 border rounded-2xl outline-none transition-all ${
                        utrError
                          ? 'border-red-300 focus:ring-2 focus:ring-red-500/20 bg-red-50/30'
                          : utrNumber.length === 12
                          ? 'border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 bg-emerald-50/20'
                          : 'border-slate-300 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 bg-white'
                      }`}
                    />
                    <span className="absolute right-4 top-3.5 text-xs font-mono font-semibold text-slate-400">
                      {utrNumber.length}/12
                    </span>
                  </div>

                  {utrError && (
                    <p className="text-xs text-red-600 font-semibold flex items-center gap-1.5 mt-1">
                      <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>{utrError}</span>
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                    * The UTR (Unique Transaction Reference) is a 12-digit numeric code generated by your bank upon successful UPI transfer. Example: <span className="font-mono text-slate-600">328910482910</span>.
                  </p>
                </div>

                {/* Step 2 Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    disabled={utrNumber.length !== 12 || Boolean(utrError) || !isValidUtrPattern(utrNumber)}
                    onClick={handleProceedToSubmitStep}
                    className="flex-1 py-3.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>Proceed to Final Confirmation</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            )}

            {/* STEP 3: SUBMIT & FINAL ORDER CONFIRMATION */}
            {step === 3 && (
              <div className="space-y-6">
                
                <div className="text-center space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-teal-600 font-display">
                    Final Step
                  </span>
                  <h4 className="font-serif text-xl font-bold text-slate-900">Review & Confirm Payment Submission</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Verify your order summary and transaction details before submitting to our fulfillment queue.
                  </p>
                </div>

                {/* Order Summary Cards */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 font-medium">Order Reference</span>
                    <span className="font-mono font-bold text-slate-900">{tempOrderId}</span>
                  </div>

                  <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 font-medium">Total Paid</span>
                    <span className="font-mono font-bold text-teal-700 text-sm">
                      ₹{Number(totalAmount).toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 font-medium">Payment Method</span>
                    <span className="font-bold text-slate-800">Direct UPI</span>
                  </div>

                  <div className="flex justify-between items-center border-b border-slate-200 pb-2.5">
                    <span className="text-slate-500 font-medium">12-Digit UTR No.</span>
                    <span className="font-mono font-bold text-slate-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {utrNumber}
                    </span>
                  </div>

                  <div className="pt-1">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                      Deliver To
                    </span>
                    <p className="font-semibold text-slate-800">{shippingAddress.fullName}</p>
                    <p className="text-slate-500 text-[11px]">
                      {shippingAddress.street}, {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.postalCode}
                    </p>
                    <p className="text-slate-500 text-[11px] font-mono mt-0.5">Phone: {shippingAddress.phone}</p>
                  </div>
                </div>

                {/* Items Summary list */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 max-h-40 overflow-y-auto space-y-2 text-xs">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold block">
                    Ordered Specimens ({cartItems.length})
                  </span>
                  {cartItems.map((item, idx) => {
                    const lineTotal = item.totalPrice !== undefined
                      ? item.totalPrice
                      : (item.finalPrice !== undefined
                          ? item.finalPrice * item.quantity
                          : (item.discount !== undefined
                              ? Math.max(0, (item.item.price || 0) - item.discount) * item.quantity
                              : calculateBulkPrice(item.item as any, item.quantity)));

                    return (
                      <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                        <span className="font-medium text-slate-800 truncate mr-2">
                          {item.item.title || item.item.name} × {item.quantity}
                        </span>
                        <span className="font-mono font-bold text-slate-700 shrink-0">
                          ₹{Number(lineTotal).toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Step 3 Action Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={loading}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFinalOrderSubmit}
                    disabled={loading}
                    className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Order...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Submit Payment & Confirm Order</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}

            {/* STEP 4: ORDER SUCCESS RECEIPT SCREEN */}
            {step === 4 && confirmedOrderId && (
              <OrderSuccess
                orderId={confirmedOrderId}
                customerName={shippingAddress.fullName}
                customerPhone={shippingAddress.phone}
                customerEmail={shippingAddress.email}
                shippingAddress={`${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.postalCode}`}
                items={cartItems.map((c) => {
                  const lineTotal = c.totalPrice !== undefined
                    ? c.totalPrice
                    : (c.finalPrice !== undefined
                        ? c.finalPrice * c.quantity
                        : (c.discount !== undefined
                            ? Math.max(0, (c.item.price || 0) - c.discount) * c.quantity
                            : calculateBulkPrice(c.item as any, c.quantity)));
                  const finalUnitPrice = c.quantity > 0 ? lineTotal / c.quantity : (c.item.price || 0);

                  return {
                    id: c.item.id,
                    title: c.item.title || c.item.name,
                    price: c.item.price,
                    finalPrice: finalUnitPrice,
                    totalPrice: lineTotal,
                    quantity: c.quantity,
                    imageUrl: c.item.imageUrl
                  };
                })}
                totalAmount={totalAmount}
                paymentMethod="Direct UPI"
                utrNumber={utrNumber}
                shippingStatus="Pending Quote"
                onClose={onClose}
              />
            )}

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default UpiCheckoutModal;
