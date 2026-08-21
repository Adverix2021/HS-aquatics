import React from 'react';
import { CheckCircle2, MessageSquare, PhoneCall, Truck, ShieldCheck, ShoppingBag, ArrowRight } from 'lucide-react';
import { calculateBulkPrice } from '../lib/catalog';

export interface OrderSuccessItem {
  id: string;
  title?: string;
  name?: string;
  price: number;
  finalPrice?: number;
  totalPrice?: number;
  discount?: number;
  quantity: number;
  imageUrl?: string;
  [key: string]: any;
}

export interface OrderSuccessProps {
  orderId: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  shippingAddress?: string;
  items?: OrderSuccessItem[];
  totalAmount?: number;
  paymentMethod?: string;
  utrNumber?: string;
  shippingStatus?: string;
  onClose?: () => void;
}

export const OrderSuccess: React.FC<OrderSuccessProps> = ({
  orderId,
  customerName = 'Valued Customer',
  customerPhone = '',
  customerEmail = '',
  shippingAddress = '',
  items = [],
  totalAmount = 0,
  paymentMethod = 'Direct UPI / Online',
  utrNumber = '',
  shippingStatus = 'Pending Quote',
  onClose
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 animate-fade-in">
      
      {/* Success Icon & Confirmation Message */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto border border-emerald-100 shadow-sm animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-200/80">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Order Confirmation</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Order Placed Successfully!
        </h2>

        {/* User Required Explicit Confirmation Text */}
        <div className="p-4 bg-blue-50/80 border border-blue-200/80 rounded-2xl text-left space-y-2 max-w-xl mx-auto">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-blue-950 font-medium leading-relaxed">
              Order Placed Successfully! Because live aquatic shipping rates vary by location and box size, our team will contact you shortly via WhatsApp or phone call to confirm your exact shipping charges and finalize your order.
            </p>
          </div>
        </div>
      </div>

      {/* Order Status & Receipt Card */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4 font-sans text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Order Identifier</span>
            <span className="font-mono font-bold text-sm text-slate-900">#{orderId.slice(0, 12)}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Shipping Quote Status</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 uppercase tracking-wide">
              <Truck className="w-3 h-3 text-amber-600" />
              <span>{shippingStatus}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-200 pb-3 text-slate-700">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Customer Name</span>
            <span className="font-semibold text-slate-900">{customerName}</span>
            {customerPhone && <span className="block font-mono text-[11px] text-slate-500">{customerPhone}</span>}
            {customerEmail && <span className="block text-[11px] text-slate-500">{customerEmail}</span>}
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Delivery Destination</span>
            <span className="text-slate-700 leading-snug block">{shippingAddress || 'Address on file'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-200 pb-3">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Payment Method</span>
            <span className="font-semibold text-slate-800">{paymentMethod}</span>
            {utrNumber && <span className="block font-mono text-[11px] text-teal-700 font-bold">UTR: {utrNumber}</span>}
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Initial Cart Total (No Shipping)</span>
            <span className="font-mono font-bold text-base text-blue-600">₹{Number(totalAmount).toFixed(2)}</span>
          </div>
        </div>

        {/* Itemized List */}
        {items.length > 0 && (
          <div className="space-y-2 pt-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Ordered Specimen(s)</span>
            <div className="divide-y divide-slate-200/60 bg-white rounded-xl border border-slate-200/80 p-3">
              {items.map((item, idx) => {
                const unitPrice = item.finalPrice !== undefined 
                  ? Number(item.finalPrice) 
                  : (item.offerPrice !== undefined && Number(item.offerPrice) > 0
                      ? Number(item.offerPrice)
                      : Number(item.price || 0));

                const lineTotal = item.totalPrice !== undefined
                  ? Number(item.totalPrice)
                  : unitPrice * (item.quantity || 1);

                return (
                  <div key={idx} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.title || item.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-100 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-slate-800">{item.title || item.name}</p>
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
                    <span className="font-mono font-bold text-slate-900">
                      ₹{Number(lineTotal).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* WhatsApp & Call Contact Notice */}
      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-900">HS Aquatics Logistics Support</p>
            <p className="text-[11px] text-emerald-700">Expect a message or call from <strong className="font-mono">+91 7738494633</strong> with custom box dimensions and flight shipping options.</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center pt-2">
        <button
          onClick={onClose}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Continue Shopping</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};

export default OrderSuccess;
