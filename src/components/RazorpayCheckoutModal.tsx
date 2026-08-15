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
  LogIn,
  Mail,
  UserCheck,
  Truck
} from 'lucide-react';
import { createRazorpayOrder, verifyRazorpayPayment } from '../lib/razorpayFunctions';
import { auth, googleProvider } from '../lib/firebase';
import { recordOrderSalesBatch } from '../lib/analyticsTracker';
import { onAuthStateChanged, signInWithPopup, User } from 'firebase/auth';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface CartItem {
  item: {
    id: string;
    title: string;
    price: number;
    imageUrl?: string;
  };
  quantity: number;
}

interface RazorpayCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  totalAmount: number;
  onSuccess: (orderId: string) => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  totalAmount,
  onSuccess
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [isGuest, setIsGuest] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  const [shippingAddress, setShippingAddress] = useState({
    fullName: auth.currentUser?.displayName || '',
    email: auth.currentUser?.email || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    phone: ''
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<string | null>(null);

  // Monitor auth state changes reactively
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setShippingAddress((prev) => ({
          ...prev,
          fullName: prev.fullName || user.displayName || '',
          email: prev.email || user.email || ''
        }));
        setError(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Helper to dynamically load the Razorpay checkout.js script
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingAddress({
      ...shippingAddress,
      [e.target.name]: e.target.value
    });
  };

  // Google Authentication trigger inside modal
  const handleGoogleLogin = async () => {
    try {
      setAuthLoading(true);
      setError(null);
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        setCurrentUser(result.user);
        setShippingAddress((prev) => ({
          ...prev,
          fullName: prev.fullName || result.user.displayName || '',
          email: prev.email || result.user.email || ''
        }));
      }
    } catch (err: any) {
      console.error('Sign-in error:', err);
      const isDomainError =
        err.code === 'auth/unauthorized-domain' ||
        (err.message && err.message.toLowerCase().includes('unauthorized-domain')) ||
        (err.message && err.message.toLowerCase().includes('unauthorized domain'));

      if (isDomainError) {
        const currentHost = window.location.host;
        setError(
          `Firebase Authorization Required: Domain "${currentHost}" is not listed in your Firebase Auth settings. To enable Google Sign-In, go to Firebase Console > Authentication > Settings > Authorized domains and add "${currentHost}". In the meantime, guest checkout has been enabled for you below!`
        );
        setIsGuest(true);
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (
      !shippingAddress.fullName ||
      !shippingAddress.email ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.postalCode ||
      !shippingAddress.phone
    ) {
      setError('Please fill in all required shipping address fields.');
      return;
    }

    if (!currentUser && !isGuest) {
      setError('You must be signed in to complete checkout.');
      return;
    }

    try {
      setLoading(true);

      // Step 1: Ensure Razorpay SDK is loaded
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Razorpay SDK failed to load. Please check your internet connection.');
      }

      // Step 2: Trigger createOrder Cloud Function
      const orderPayload = {
        items: cartItems.map((c) => ({
          productId: c.item.id,
          quantity: c.quantity,
          size: c.selectedSize || c.size || c.item.selectedSize || c.item.size || undefined
        })),
        shippingAddress,
        totalAmount
      };

      const orderData = await createRazorpayOrder(orderPayload);

      if (!orderData.success || !orderData.razorpayOrderId) {
        throw new Error('Failed to create order on server.');
      }

      // Step 3: Open Razorpay Payment Modal
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'HS Aquatics',
        description: `Order #${orderData.orderId.slice(0, 8)} - Live Aquatic Freight`,
        image: 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=150&q=80',
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: shippingAddress.fullName,
          email: shippingAddress.email || currentUser?.email || '',
          contact: shippingAddress.phone
        },
        theme: {
          color: '#0d9488' // Teal accent
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setLoading(true);
            // Step 4: Verify Payment via Cloud Function
            const verificationResult = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: orderData.orderId
            });

            if (verificationResult.success) {
              recordOrderSalesBatch(
                cartItems.map((c) => ({
                  id: c.item.id,
                  productId: c.item.id,
                  quantity: c.quantity || 1
                }))
              );
              setSuccessOrder(orderData.orderId);
              onSuccess(orderData.orderId);
            } else {
              setError('Payment verification failed. Please contact support.');
            }
          } catch (verifyErr: any) {
            console.error('Payment verification error:', verifyErr);
            setError(verifyErr.message || 'Payment verification failed.');
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failedResponse: any) => {
        setLoading(false);
        setError(failedResponse.error.description || 'Payment failed.');
      });

      rzp.open();
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(err.message || 'An error occurred during checkout.');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900">Razorpay Express Checkout</h3>
                <p className="text-[11px] text-slate-500 font-sans">
                  Secure encrypted gateway • Firestore powered
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close checkout modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-6">
            {/* SUCCESS STATE */}
            {successOrder ? (
              <OrderSuccess
                orderId={successOrder}
                customerName={shippingAddress.fullName}
                customerPhone={shippingAddress.phone}
                customerEmail={shippingAddress.email}
                shippingAddress={`${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.postalCode}`}
                items={cartItems.map((c) => ({
                  id: c.item.id,
                  title: c.item.title || c.item.name,
                  price: c.item.price,
                  quantity: c.quantity,
                  imageUrl: c.item.imageUrl
                }))}
                totalAmount={totalAmount}
                paymentMethod="Razorpay Online"
                shippingStatus="Pending Quote"
                onClose={onClose}
              />
            ) : !currentUser && !isGuest ? (
              /* AUTHENTICATION GATE SCREEN */
              <div className="text-center py-4 space-y-5">
                <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mx-auto border border-teal-100">
                  <LogIn className="w-7 h-7" />
                </div>
                <div>
                  <h4 className="font-serif text-xl font-bold text-slate-900">Account Verification Required</h4>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-sm mx-auto">
                    Please log in or create an account to secure your order and track live aquatic shipments.
                  </p>
                </div>

                <div className="space-y-3 pt-2 max-w-sm mx-auto">
                  {/* Google Login Button */}
                  <button
                    onClick={handleGoogleLogin}
                    disabled={authLoading}
                    className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {authLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Signing In...</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Log In / Sign In with Google</span>
                      </>
                    )}
                  </button>

                  {/* Guest Checkout Button */}
                  <button
                    onClick={() => setIsGuest(true)}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Continue as Guest</span>
                  </button>
                </div>

                <p className="text-[10px] text-slate-400">
                  By continuing, your order telemetry will be recorded safely in region <span className="font-mono text-teal-700">asia-southeast1</span>.
                </p>
              </div>
            ) : (
              /* MAIN SHIPPING FORM */
              <form onSubmit={handlePayment} className="space-y-4">
                {/* Red Error Banner with Clickable Log In Link */}
                {error && (
                  <div className="bg-red-50 border border-red-100 text-red-700 p-3.5 rounded-xl text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>{error}</span>
                    </div>
                    {(!currentUser || error.includes('signed in') || error.includes('logged in')) && (
                      <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={authLoading}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-[11px] shrink-0 transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                      >
                        {authLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <LogIn className="w-3 h-3" />}
                        <span>Log In Here</span>
                      </button>
                    )}
                  </div>
                )}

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

                {/* Shipping Details */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-display flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-teal-600" />
                      Shipping Destination
                    </h4>
                    {currentUser && (
                      <span className="text-[10px] bg-teal-50 border border-teal-100 text-teal-700 font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        <span>Signed in as {currentUser.email}</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name</label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          name="fullName"
                          required
                          value={shippingAddress.fullName}
                          onChange={handleInputChange}
                          placeholder="John Doe"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          name="email"
                          required
                          value={shippingAddress.email}
                          onChange={handleInputChange}
                          placeholder="john@example.com"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Street Address</label>
                    <div className="relative">
                      <Home className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        name="street"
                        required
                        value={shippingAddress.street}
                        onChange={handleInputChange}
                        placeholder="123 Aquatic Way, Suite A"
                        className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">City</label>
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
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">State / Province</label>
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
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Postal Code</label>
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
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone Number</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={shippingAddress.phone}
                          onChange={handleInputChange}
                          placeholder="+91 9876543210"
                          className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between mt-4">
                  <div>
                    <p className="text-[11px] text-slate-500">Grand Total ({cartItems.length} items)</p>
                    <p className="font-mono text-xl font-bold text-slate-900">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-teal-700 font-semibold bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-100">
                    <ShieldCheck className="w-4 h-4" />
                    <span>256-Bit Razorpay SSL</span>
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-teal-600 text-white rounded-xl text-xs font-semibold hover:bg-teal-700 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Order...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Proceed to Razorpay Payment</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default RazorpayCheckoutModal;
