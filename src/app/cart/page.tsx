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
  Eye,
  Info
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { calculateBulkPrice, CatalogItem } from '../../lib/catalog';
import { processPayment } from '../../lib/payment';
import FishIllustration from '../../components/FishIllustrations';
import AnimatedButton from '../../components/AnimatedButton';

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useCart();

  // Checkout visual workflow states
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  
  // Security Sandbox details (allows the user to test normal vs malicious SQLi/XSS tokens)
  const [paymentToken, setPaymentToken] = useState('tok_secure_air_99');
  const [securityLog, setSecurityLog] = useState<{ type: 'info' | 'success' | 'warn' | 'error'; msg: string }[]>([]);
  
  // Transaction results
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [receipt, setReceipt] = useState<{ success: boolean; transactionId?: string; error?: string } | null>(null);

  // Calculate prices using the bulk pricing rules
  const subtotal = React.useMemo(() => {
    return cartItems.reduce((acc, curr) => acc + calculateBulkPrice(curr.item, curr.quantity), 0);
  }, [cartItems]);

  const tax = React.useMemo(() => subtotal * 0.08, [subtotal]);
  const grandTotal = React.useMemo(() => subtotal + tax, [subtotal, tax]);

  // Log sandbox operations to UI log
  const addSecurityLog = (type: 'info' | 'success' | 'warn' | 'error', msg: string) => {
    setSecurityLog(prev => [{ type, msg }, ...prev]);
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
    setSecurityLog([]);

    // Step 1: Simulate Client-side environment audit
    setProcessingStatus('Auditing secure environment context...');
    await new Promise(r => setTimeout(r, 600));

    const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
    if (!isHttps) {
      addSecurityLog('warn', '⚠️ SSL/TLS Check: Application is running over unencrypted HTTP protocol.');
    } else {
      addSecurityLog('success', '🛡️ SSL/TLS Check: Secure HTTPS protocol verified.');
    }

    // Step 2: Input Sanitization audit
    setProcessingStatus('Performing client-side token sanitization...');
    await new Promise(r => setTimeout(r, 700));

    // Sanitization simulation logs
    const hasHtmlTokens = /[<>&'"]/.test(paymentToken);
    if (hasHtmlTokens) {
      addSecurityLog('warn', '⚠️ Input Audit: Raw HTML/JS tokens detected in token parameter.');
      const sanitized = paymentToken
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
      addSecurityLog('info', `🧹 Sanitized token string: "${sanitized}"`);
    } else {
      addSecurityLog('success', '🛡️ Input Audit: No hazardous HTML/XSS tokens detected.');
    }

    // Step 3: SQL Injection Heuristics scan
    setProcessingStatus('Analyzing payload with real-time SQLi heuristic rules...');
    await new Promise(r => setTimeout(r, 800));

    const isSqliThreat = /[\/;]|--|\/\*/.test(paymentToken);
    const isValidFormat = /^[a-zA-Z0-9\-_]+$/.test(paymentToken);

    if (isSqliThreat || !isValidFormat) {
      addSecurityLog('error', '🚫 FIREWALL ALERT: Threat Signature Matched: possible SQL Injection payloads detected.');
      addSecurityLog('error', '❌ Transaction aborted to prevent backend data corruption.');
      setIsProcessing(false);
      setReceipt({
        success: false,
        error: 'SQL Injection threat signature matched. Payment aborted for core security safety.'
      });
      return;
    } else {
      addSecurityLog('success', '🛡️ FireWall: Zero SQLi markers matched. Payload verified clean.');
    }

    // Step 4: Dispatched to secure payment gateway
    setProcessingStatus('Transmitting tokens to gateway over simulated TLS tunnel...');
    try {
      const response = await processPayment(grandTotal, paymentToken);
      
      if (response.success) {
        addSecurityLog('success', `✅ Gateway Response: Transaction successfully authorized! ID: ${response.transactionId}`);
        setReceipt(response);
        clearCart();
      } else {
        addSecurityLog('error', `❌ Gateway Response: Authorized denied - ${response.error}`);
        setReceipt(response);
      }
    } catch (err: any) {
      addSecurityLog('error', `❌ Error processing transaction: ${err?.message || err}`);
      setReceipt({ success: false, error: 'Internal gateway error.' });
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
            <span>Encrypted Shopping Cart & Cargo Check-in</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#0F172A] font-medium leading-tight tracking-tight">Your Booking Bag</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review your premium livestock selections and fill in secure shipping details for insulated air freight transit.
          </p>
        </div>
        
        {isCheckingOut && (
          <button
            onClick={() => { setIsCheckingOut(false); setReceipt(null); }}
            className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 transition-colors py-2 cursor-pointer font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Return to Selections List</span>
          </button>
        )}
      </div>

      {receipt && receipt.success ? (
        /* SUCCESS RECEIPT STATE */
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto bg-white border border-emerald-500/20 rounded-2xl p-8 text-center space-y-6 shadow-sm"
        >
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full font-bold">
              Secure Booking Confirmed
            </span>
            <h2 className="font-serif text-2xl text-slate-900 font-semibold">Payment Completed Successfully!</h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Your transaction has been finalized over the secure protocol. Standard Styrofoam oxygen-fill packaging operations have been queued.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left space-y-3.5 max-w-md mx-auto font-mono text-xs shadow-inner">
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Secure ID</span>
              <span className="text-slate-800 font-semibold">{receipt.transactionId}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Gateway Protocol</span>
              <span className="text-emerald-600 font-semibold">AES-256 TLS/GCM</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-2">
              <span className="text-slate-500">Quarantine Stage</span>
              <span className="text-blue-600 font-semibold">Pre-Transport Acclimation</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Registered Email</span>
              <span className="text-slate-800">{email}</span>
            </div>
          </div>

          <div className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Our Delhi Facility Quarantine manager will contact you on your registered telephone <strong className="text-slate-800">{phone}</strong> within 12 hours to align flight airway bill numbers.
          </div>

          <div className="pt-4">
            <button
              onClick={() => {
                setIsCheckingOut(false);
                setReceipt(null);
                setEmail('');
                setPhone('');
                setAddress('');
                setCardNumber('');
              }}
              className="px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-400 text-slate-700 text-xs font-display tracking-widest uppercase rounded-xl transition-all font-semibold cursor-pointer shadow-sm"
            >
              Back to Catalog Curations
            </button>
          </div>
        </motion.div>
      ) : (
        /* CART PAGE SPLIT GRID WORKFLOW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: PRODUCTS LIST & TOTALS */}
          <div className={`col-span-1 lg:col-span-7 space-y-6 ${isCheckingOut ? 'hidden lg:block' : ''}`}>
            
            {cartItems.length === 0 ? (
              <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center p-6 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                  <Lock className="w-7 h-7 text-slate-300" />
                </div>
                <h3 className="font-serif text-lg text-slate-800">Your cart is empty</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-normal">
                  You haven't queued any acclimated aquatic life. Browse our catalog and secure specimens first.
                </p>
                <a
                  href="/fish"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.hash = 'catalog';
                    window.dispatchEvent(new Event('hashchange'));
                  }}
                  className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-display tracking-widest uppercase rounded-xl transition-all shadow-sm font-semibold inline-block"
                >
                  Explore Livestock Curations
                </a>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
                <h2 className="font-serif text-base font-semibold text-slate-800 flex items-center gap-2">
                  <span>Queued Specimens</span>
                  <span className="font-mono text-xs text-slate-400">({cartItems.length} categories)</span>
                </h2>

                <div className="space-y-4 divide-y divide-slate-100">
                  {cartItems.map(({ item, quantity }) => {
                    const lineRawTotal = item.price * quantity;
                    const lineActualTotal = calculateBulkPrice(item, quantity);
                    const hasDiscount = lineRawTotal > lineActualTotal;

                    return (
                      <div 
                        key={item.id} 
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
                              ₹{item.price} each {item.metadata ? `• Size: ${item.metadata}` : ''}
                            </div>
                          </div>
                        </div>

                        {/* Quantity and Price Adjusters */}
                        <div className="flex items-center gap-6 self-end sm:self-center">
                          {/* Controls */}
                          <div className="flex items-center bg-slate-50 border border-slate-200 rounded-lg p-1 shadow-sm">
                            <button
                              onClick={() => updateQuantity(item.id, -1)}
                              className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-mono text-slate-700">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, 1)}
                              className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Price Display */}
                          <div className="text-right min-w-[80px]">
                            <div className="text-sm font-mono text-slate-800 font-semibold">
                              ₹{lineActualTotal}
                            </div>
                            {hasDiscount && (
                              <div className="text-[9px] text-emerald-600 font-semibold">
                                Saved ₹{lineRawTotal - lineActualTotal}
                              </div>
                            )}
                          </div>

                          {/* Delete Item */}
                          <button
                            onClick={() => removeFromCart(item.id)}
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
                    All live cargo bags are flushed with 99% pure medical-grade oxygen gas, bundled in high-density 30mm Styrofoam boxes containing frozen coolant blocks to guarantee a constant 24°C thermal envelope for up to 36 hours.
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
                <h2 className="font-serif text-base font-semibold text-slate-800">Air Cargo Billing Invoice</h2>
                
                <div className="space-y-2.5 text-xs text-slate-500 font-mono">
                  <div className="flex justify-between">
                    <span>Acclimated Livestock Subtotal</span>
                    <span className="text-slate-800">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insulated Shipping Styrofoam Box</span>
                    <span className="text-emerald-600 font-medium">FREE</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Air Freight GST/Tax (8%)</span>
                    <span className="text-slate-800">₹{tax.toFixed(2)}</span>
                  </div>
                  
                  <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline font-sans">
                    <span className="text-sm font-semibold text-slate-800">Grand Cargo Total</span>
                    <span className="font-mono text-xl font-bold text-blue-600">
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                {!isCheckingOut && (
                  <AnimatedButton
                    onClick={() => setIsCheckingOut(true)}
                    disabled={cartItems.length === 0}
                    variant="primary"
                    className="w-full py-3.5"
                  >
                    <span>Proceed to Secured Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </AnimatedButton>
                )}
              </div>
            )}

            {/* SECURE CHECKOUT & PAYMENT gateway sandbox */}
            {isCheckingOut && cartItems.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-600" />
                    <h3 className="font-serif text-sm font-semibold text-slate-800">Security Shield Sandbox</h3>
                  </div>
                  <span className="text-[9px] font-mono uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                    WAF ACTIVE
                  </span>
                </div>

                <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                  {/* Shipping Section */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-display uppercase tracking-widest text-slate-500 font-bold border-l-2 border-blue-600 pl-2">
                      1. Insulated Cargo Shipping Destination
                    </h4>
                    
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase">Consignee Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="customer@aquaticshub.in"
                        className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Mobile Desk</label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 9810X XXXXX"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 uppercase">Cargo Airport PIN</label>
                        <input
                          type="text"
                          required
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          placeholder="110030"
                          className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase">Quarantine Transit Address</label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Suite 14, Lotus Heights, Mehrauli"
                        className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-xl py-2 px-3 outline-none text-slate-800 transition-all"
                      />
                    </div>
                  </div>

                  {/* Payment Card Simulator Section */}
                  <div className="space-y-3 pt-2">
                    <h4 className="text-[10px] font-display uppercase tracking-widest text-slate-500 font-bold border-l-2 border-blue-600 pl-2">
                      2. PCI-DSS Encrypted Billing Card
                    </h4>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 uppercase flex justify-between">
                        <span>Visa / MasterCard Number</span>
                        <span className="text-slate-400 italic font-mono">16 digits</span>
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
                        <label className="text-[10px] text-slate-500 uppercase">Expiration</label>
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
                        <label className="text-[10px] text-slate-500 uppercase">Security Code</label>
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

                  {/* Anti-SQLi Demonstration Token Component */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-display text-emerald-600 uppercase tracking-wider font-bold">
                        WAF Security Injection Simulator
                      </span>
                      <div className="text-[9px] text-slate-500 flex items-center gap-1">
                        <Info className="w-3 h-3 text-blue-600" />
                        <span>Try typing SQL injection markers like <code>;</code> or <code>--</code></span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] text-slate-500 uppercase font-mono">Payment Token Parameter</label>
                      <input
                        type="text"
                        value={paymentToken}
                        onChange={(e) => setPaymentToken(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-blue-400 focus:ring-1 focus:ring-blue-400/20 rounded-lg py-1.5 px-2.5 outline-none font-mono text-xs text-slate-800 transition-all"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentToken("tok_secure_air_99");
                          addSecurityLog('info', '🔄 Reset simulator token to secure parameter: "tok_secure_air_99"');
                        }}
                        className="text-[9px] bg-slate-200 hover:bg-slate-300 px-2 py-1 rounded text-slate-700 transition-all font-mono cursor-pointer"
                      >
                        Load Secure Token
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentToken("tok_bypass'; DROP TABLE users; --");
                          addSecurityLog('warn', '🚨 Simulated Injection Payload: "tok_bypass\'; DROP TABLE users; --" loaded.');
                        }}
                        className="text-[9px] bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-1 rounded text-red-600 transition-all font-mono font-semibold cursor-pointer"
                      >
                        Simulate SQLi attack
                      </button>
                    </div>
                  </div>

                  {/* Real-time WAF Logs display */}
                  {securityLog.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 max-h-[110px] overflow-y-auto space-y-1 text-[10px] font-mono text-slate-100 scrollbar-thin">
                      <div className="text-slate-500 border-b border-slate-800 pb-1 mb-1 flex justify-between uppercase text-[8px] tracking-wider">
                        <span>Web Application Firewall Heuristics</span>
                        <Eye className="w-3 h-3 text-emerald-400" />
                      </div>
                      {securityLog.map((log, index) => (
                        <div key={index} className={`leading-normal ${
                          log.type === 'error' ? 'text-red-400 font-semibold' :
                          log.type === 'warn' ? 'text-amber-400' :
                          log.type === 'success' ? 'text-emerald-400' : 'text-sky-300'
                        }`}>
                          {log.msg}
                        </div>
                      ))}
                    </div>
                  )}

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
                        <span>Submit Secure Air Freight Payment</span>
                      </>
                    )}
                  </AnimatedButton>
                </form>
              </motion.div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}
