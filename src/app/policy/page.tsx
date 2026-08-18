import React from 'react';
import { ShieldCheck, FileText, Truck, AlertTriangle, ArrowLeft, Award, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 font-sans flex flex-col">
      {/* Header Banner */}
      <header className="bg-white border-b border-slate-200/80 py-6 px-4 sm:px-8 shadow-2xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-slate-600 hover:text-blue-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Storefront</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="text-xs font-mono font-bold text-slate-700">HS Aquatics Official Policy</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-8 py-10 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold uppercase tracking-wider border border-blue-200/80">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Store Policies & Guarantees</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Livestock Guarantees & Operating Terms
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Transparent, professional guidelines designed to ensure healthy livestock delivery, fair shipping expectations, and complete customer confidence.
          </p>
        </div>

        {/* Policy Sections */}
        <div className="space-y-6">
          {/* Live Arrival Guarantee */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <Truck className="w-5 h-5 text-blue-600" />
              <h2 className="font-serif text-xl font-semibold text-slate-800">Live Arrival Guarantee (LAG)</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              We guarantee that all livestock will arrive alive and in healthy condition. In the rare event of a DOA (Dead on Arrival), customers must adhere to the following protocol:
            </p>
            <ul className="space-y-2 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
              <li>Clear photographic or video evidence of the deceased livestock inside the <strong>unopened original transport bag</strong> within 2 hours of delivery.</li>
              <li>Notify our support team via WhatsApp or email immediately.</li>
              <li>Once verified, store credit or replacement specimens will be issued promptly. Shipping fees are non-refundable.</li>
            </ul>
          </div>

          {/* Live Fish Disclaimer */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="font-serif text-xl font-semibold text-slate-800">Live Fish Disclaimer</h2>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Live fish are delicate aquatic animals. While every specimen is quarantined and inspected prior to dispatch, we cannot guarantee health post-delivery due to external factors:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 font-medium">
                • Water parameter mismatches or uncycled aquariums.
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 font-medium">
                • Inappropriate acclimation procedures or aggressive tank mates.
              </div>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <FileText className="w-5 h-5 text-blue-600" />
              <h2 className="font-serif text-xl font-semibold text-slate-800">Terms & Conditions</h2>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
              <li>All livestock photos are representative. Natural variations in color, finnage, and pattern occur in living organisms.</li>
              <li>Prices, shipping rates, and stock availability are subject to change without prior notice.</li>
              <li>HS Aquatics reserves the right to postpone dispatches during extreme weather conditions to guarantee animal safety.</li>
            </ul>
          </div>
        </div>

        {/* Footer Navigation CTA */}
        <div className="pt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md"
          >
            <span>Return to Store Catalog</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
