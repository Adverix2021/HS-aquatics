import React, { useState } from 'react';
import {
  User,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Truck,
  CreditCard,
  CheckCircle2,
  Clock,
  PackageCheck,
  XCircle,
  AlertCircle,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { updateOrderStatus } from '../services/api';

export interface AdminOrderItem {
  id: string;
  title?: string;
  name?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface AdminCustomerDetails {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface AdminOrder {
  id: string;
  orderId?: string;
  userId?: string;
  email?: string;
  customer?: AdminCustomerDetails;
  items?: AdminOrderItem[];
  totalPrice?: number;
  totalAmount?: number;
  total?: number;
  status?: string;
  shippingStatus?: string;
  paymentId?: string;
  razorpayPaymentId?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  utrNumber?: string;
  upiId?: string;
  createdAt?: string;
  shippingAddress?: string | Record<string, any>;
}

export const getCustomerName = (order: AdminOrder): string => {
  if (typeof order.customer?.name === 'string' && order.customer.name.trim()) return order.customer.name;
  if (order.shippingAddress && typeof order.shippingAddress === 'object' && typeof (order.shippingAddress as any).name === 'string') return (order.shippingAddress as any).name;
  return 'Customer';
};

export const getCustomerPhone = (order: AdminOrder): string => {
  if (typeof order.customer?.phone === 'string' && order.customer.phone.trim()) return order.customer.phone;
  if (order.shippingAddress && typeof order.shippingAddress === 'object' && typeof (order.shippingAddress as any).phone === 'string') return (order.shippingAddress as any).phone;
  return '';
};

export const getCustomerEmail = (order: AdminOrder): string => {
  if (typeof order.customer?.email === 'string' && order.customer.email.trim()) return order.customer.email;
  if (typeof order.email === 'string' && order.email.trim()) return order.email;
  if (order.shippingAddress && typeof order.shippingAddress === 'object' && typeof (order.shippingAddress as any).email === 'string') return (order.shippingAddress as any).email;
  return 'N/A';
};

export const getCityPincode = (order: AdminOrder): string => {
  if (order.customer?.city || order.customer?.pincode) {
    const city = order.customer.city || '';
    const pin = order.customer.pincode || '';
    return [city, pin].filter(Boolean).join(' - ') || 'your location';
  }
  if (order.shippingAddress && typeof order.shippingAddress === 'object') {
    const sa = order.shippingAddress as any;
    const city = sa.city || '';
    const pin = sa.pincode || sa.postalCode || '';
    if (city || pin) return [city, pin].filter(Boolean).join(' - ');
  }
  if (typeof order.shippingAddress === 'string' && order.shippingAddress.trim()) {
    return order.shippingAddress.trim();
  }
  return 'your location';
};

export const generateWhatsAppLink = (order: AdminOrder): string => {
  const customerName = getCustomerName(order);
  const orderId = order.orderId || order.id || '';
  const phone = getCustomerPhone(order);
  const location = getCityPincode(order);

  const messageText = `Hi ${customerName}, thank you for your order #${orderId.slice(0, 8)} with HS Aquatics! We are preparing your shipment to ${location}. Based on your location, the safest shipping method will cost ₹____. Let us know how you would like to proceed!`;

  let cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.length === 10) {
    cleanPhone = `91${cleanPhone}`;
  }

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
};

export const SHIPPING_STATUSES = [
  'Pending Quote',
  'Quote Sent',
  'Shipping Paid / Confirmed',
  'Shipped'
];

export const ORDER_STATUSES = [
  'Pending Verification',
  'Payment Verified / Processing',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

interface AdminOrderDetailsProps {
  order: AdminOrder;
  onOrderUpdated?: (updatedOrder: AdminOrder) => void;
}

export const AdminOrderDetails: React.FC<AdminOrderDetailsProps> = ({ order, onOrderUpdated }) => {
  const [currentOrder, setCurrentOrder] = useState<AdminOrder>(order);
  const [updating, setUpdating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const customerName = getCustomerName(currentOrder);
  const customerPhone = getCustomerPhone(currentOrder);
  const customerEmail = getCustomerEmail(currentOrder);
  const locationSummary = getCityPincode(currentOrder);
  const whatsappUrl = generateWhatsAppLink(currentOrder);
  const totalAmount = currentOrder.totalPrice || currentOrder.totalAmount || currentOrder.total || 0;

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setUpdating(true);
    try {
      // 1. Direct Firestore Update (Primary & Resilient)
      const ref = doc(db, 'orders', currentOrder.id);
      await updateDoc(ref, { 
        status: newStatus, 
        updatedAt: new Date().toISOString() 
      });

      // 2. Local State Update
      const updated = { ...currentOrder, status: newStatus };
      setCurrentOrder(updated);
      if (onOrderUpdated) onOrderUpdated(updated);
      showToastMsg(`Order stage updated to "${newStatus}"`);

      // 3. Backend API Sync (Secondary / Non-blocking if 405/404)
      try {
        await updateOrderStatus(currentOrder.id, newStatus);
      } catch (apiErr: any) {
        console.warn('Backend status sync notice:', apiErr.message);
        // We don't throw here because Firestore update succeeded
      }
    } catch (err: any) {
      console.error('Status Update Error:', err);
      alert(`Failed to update status: ${err.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleShippingStatusUpdate = async (newShippingStatus: string) => {
    setUpdating(true);
    try {
      const ref = doc(db, 'orders', currentOrder.id);
      await updateDoc(ref, { shippingStatus: newShippingStatus, updatedAt: new Date().toISOString() });
      const updated = { ...currentOrder, shippingStatus: newShippingStatus };
      setCurrentOrder(updated);
      if (onOrderUpdated) onOrderUpdated(updated);
      showToastMsg(`Shipping status updated to "${newShippingStatus}"`);
    } catch (err: any) {
      console.warn('Shipping status update error:', err);
      // local update fallback
      const updated = { ...currentOrder, shippingStatus: newShippingStatus };
      setCurrentOrder(updated);
      if (onOrderUpdated) onOrderUpdated(updated);
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order? This action will set the status to "Cancelled".')) return;
    
    setUpdating(true);
    try {
      const newStatus = 'Cancelled';
      
      // 1. Update in Firestore
      const orderRef = doc(db, 'orders', currentOrder.id);
      await updateDoc(orderRef, { 
        status: newStatus, 
        updatedAt: new Date().toISOString() 
      });

      // 2. Call backend API for synchronization
      try {
        await updateOrderStatus(currentOrder.id, newStatus);
      } catch (apiErr) {
        console.warn('API status sync failed during cancellation:', apiErr);
      }

      // 3. Update local state
      const updated = { ...currentOrder, status: newStatus };
      setCurrentOrder(updated);
      if (onOrderUpdated) onOrderUpdated(updated);
      
      showToastMsg('Order successfully cancelled.');
    } catch (err: any) {
      console.error('Cancellation Error:', err);
      alert(`Failed to cancel order: ${err.message || 'Unknown error'}`);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden space-y-0">
      
      {/* Toast Notification */}
      {toast && (
        <div className="bg-teal-900 text-white px-4 py-2 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-teal-300" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-50 p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-sm text-slate-900">Order #{currentOrder.id.slice(0, 12)}</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80 uppercase tracking-wide">
              <Truck className="w-3 h-3 text-amber-600" />
              <span>{currentOrder.shippingStatus || 'Pending Quote'}</span>
            </span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium mt-1">
            Created on: {currentOrder.createdAt ? new Date(currentOrder.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Recently'}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Items Subtotal</span>
            <span className="font-mono font-bold text-base text-slate-900">₹{Number(totalAmount).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Prominent WhatsApp / Contact Section */}
      <div className="p-5 bg-emerald-50/60 border-b border-emerald-100/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-950 uppercase tracking-wider">Contact Customer Section</span>
              <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Direct WhatsApp Workflow</span>
            </div>
            <p className="text-xs text-slate-700 mt-0.5">
              Customer Phone: <strong className="font-mono text-slate-900">{customerPhone || 'Not provided'}</strong> • Location: <strong className="text-slate-800">{locationSummary}</strong>
            </p>
          </div>
        </div>

        {/* PROMINENT MESSAGE ON WHATSAPP BUTTON */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all hover:scale-[1.02] cursor-pointer shrink-0"
        >
          <MessageSquare className="w-4 h-4 fill-current" />
          <span>Message on WhatsApp</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Order Controls & Status Management Grid */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Customer Profile Column */}
        <div className="space-y-3 md:border-r md:border-slate-100 md:pr-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <User className="w-3.5 h-3.5 text-blue-600" />
            <span>Customer Profile</span>
          </div>
          <div className="text-xs space-y-1 text-slate-600">
            <p className="font-bold text-slate-900">{customerName}</p>
            <p className="flex items-center gap-1.5 text-slate-500">
              <Mail className="w-3 h-3 text-slate-400" />
              <span>{customerEmail}</span>
            </p>
            <p className="flex items-center gap-1.5 font-mono text-slate-600">
              <Phone className="w-3 h-3 text-emerald-600" />
              <span>{customerPhone || 'N/A'}</span>
            </p>
          </div>
        </div>

        {/* Shipping Address & Quote Status */}
        <div className="space-y-3 md:border-r md:border-slate-100 md:pr-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span>Shipping & Quote Stage</span>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Shipping Quote Status:
              </label>
              <select
                value={currentOrder.shippingStatus || 'Pending Quote'}
                onChange={(e) => handleShippingStatusUpdate(e.target.value)}
                disabled={updating}
                className="w-full pl-3 pr-8 py-2 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 cursor-pointer disabled:opacity-50 appearance-none"
              >
                {SHIPPING_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-amber-700 absolute right-2.5 bottom-2.5 pointer-events-none" />
            </div>

            <p className="text-xs text-slate-600 leading-snug">
              {typeof currentOrder.shippingAddress === 'string'
                ? currentOrder.shippingAddress
                : locationSummary}
            </p>
          </div>
        </div>

        {/* Order Stage Controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
            <CreditCard className="w-3.5 h-3.5 text-blue-600" />
            <span>Order Processing Stage</span>
          </div>

          <div className="space-y-2">
            <div className="relative">
              <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Order Fulfillment Stage:
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    value={currentOrder.status || 'Pending Verification'}
                    onChange={(e) => handleStatusUpdate(e.target.value)}
                    disabled={updating}
                    className="w-full pl-3 pr-8 py-2 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer disabled:opacity-50 appearance-none"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 bottom-2.5 pointer-events-none" />
                </div>
                
                {currentOrder.status !== 'Cancelled' && (
                  <button
                    onClick={handleCancelOrder}
                    disabled={updating}
                    className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50 group"
                    title="Cancel Order"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {currentOrder.utrNumber && (
              <div className="p-2 bg-teal-50 border border-teal-200 rounded-lg text-[11px]">
                <span className="text-teal-800 font-bold block">UPI UTR Ref: {currentOrder.utrNumber}</span>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Item List */}
      {currentOrder.items && currentOrder.items.length > 0 && (
        <div className="p-5 bg-slate-50/50 border-t border-slate-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Specimens in Order ({currentOrder.items.length})
          </span>
          <div className="divide-y divide-slate-200/60">
            {currentOrder.items.map((item, idx) => {
              const unitPrice = (item as any).finalPrice !== undefined 
                ? Number((item as any).finalPrice) 
                : ((item as any).offerPrice !== undefined && Number((item as any).offerPrice) > 0
                    ? Number((item as any).offerPrice)
                    : Number(item.price || 0));
              
              const lineTotal = (item as any).totalPrice !== undefined
                ? Number((item as any).totalPrice)
                : unitPrice * (item.quantity || 1);

              return (
                <div key={idx} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title || item.name}
                        className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-slate-800">{item.title || item.name || 'Aquatic Specimen'}</p>
                      <p className="text-[10px] text-slate-400">
                        ₹{unitPrice.toFixed(2)} x {item.quantity}
                        {(() => {
                          const s = (item as any).size || (item as any).selectedSize;
                          const sStr = typeof s === 'object' && s !== null ? (s.size || s.name || s.label || '') : (s ? String(s) : '');
                          return sStr ? ` • Size: ${sStr}` : '';
                        })()}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-slate-800">
                    ₹{Number(lineTotal).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminOrderDetails;
