import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Truck, Bus, Train, Package, ShieldCheck, Info } from 'lucide-react';

interface ShippingInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShippingInfoModal: React.FC<ShippingInfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
          onClick={onClose}
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center shadow-xs">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900 tracking-tight">
                  Shipping Information
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pan-India live aquatic specimen transit & rates guide
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-xs sm:text-sm">
            
            {/* Overview Section */}
            <div className="bg-blue-50/80 border border-blue-200/80 rounded-xl p-4.5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-blue-950">
                <Truck className="w-4.5 h-4.5 text-blue-600 shrink-0" />
                <span>Post-Order Shipping Fee Notice</span>
              </div>
              <p className="text-blue-900 leading-relaxed font-normal text-xs sm:text-sm">
                You will be contacted via <strong>WhatsApp or phone call</strong> for exact shipping charges after placing your order. Shipping charges start from <strong className="font-semibold text-slate-900">₹250</strong> (includes insulated styrofoam box packaging). Final shipping rates are calculated based on your delivery pincode, parcel weight, and box dimensions.
              </p>
            </div>

            {/* Process Note / Highlight Card */}
            <div className="bg-teal-50/70 border border-teal-200/80 rounded-xl p-4.5 flex items-start gap-3 text-teal-900">
              <Info className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-teal-950">Safe Dispatch Guarantee & Team Consultation</p>
                <p className="text-teal-900/90 text-xs leading-relaxed">
                  We carefully pack and dispatch all fish using the safest and fastest available option to help them arrive healthy and minimise the risk of loss during transit. Before dispatch, our team will call you to discuss the most suitable shipping method and confirm the final cost.
                </p>
              </div>
            </div>

            {/* Estimated Shipping Charges 3-Column Layout */}
            <div className="space-y-3 pt-2">
              <h4 className="font-serif font-bold text-slate-900 text-sm flex items-center gap-2">
                <Package className="w-4 h-4 text-teal-600" />
                <span>Estimated Shipping Rates & Transit Modes</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Courier Card */}
                <div className="bg-white border border-slate-200 hover:border-teal-300 rounded-xl p-4.5 space-y-2.5 shadow-xs transition-all flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Truck className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                        ₹250–₹500
                      </span>
                    </div>
                    <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider pt-1">Courier / Express</h5>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Depending on parcel weight. Takes 48 to 72 hours in some regions.
                    </p>
                    <p className="text-[10px] font-semibold text-rose-600 leading-normal pt-1">
                      * We don't provide DOA on shipping by courier services.
                    </p>
                  </div>
                </div>

                {/* Bus Card */}
                <div className="bg-white border border-slate-200 hover:border-teal-300 rounded-xl p-4.5 space-y-2.5 shadow-xs transition-all flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Bus className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                        ₹450–₹550
                      </span>
                    </div>
                    <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider pt-1">Bus</h5>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Depending on the size of the box and destination.
                    </p>
                  </div>
                </div>

                {/* Train Card */}
                <div className="bg-white border border-slate-200 hover:border-teal-300 rounded-xl p-4.5 space-y-2.5 shadow-xs transition-all flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Train className="w-4 h-4" />
                      </div>
                      <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
                        ₹600–₹800
                      </span>
                    </div>
                    <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider pt-1">Train</h5>
                    <p className="text-[11px] text-slate-500 leading-normal">
                      Depending on the box size and nearest available railway junction.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Badge Footer */}
            <div className="bg-slate-900 text-slate-100 rounded-xl p-3.5 flex items-center justify-center gap-2 text-xs font-medium text-center">
              <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
              <span>All estimated prices include the thermal styrofoam box.</span>
            </div>

          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Got It, Close Guide
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ShippingInfoModal;
