import React, { useState } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Truck, 
  AlertTriangle, 
  ArrowLeft, 
  Droplets, 
  Clock, 
  MessageCircle, 
  CheckCircle2, 
  XCircle,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PolicyPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'doa' | 'shipping' | 'acclimation' | 'terms'>('all');

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 font-sans flex flex-col selection:bg-blue-600 selection:text-white">
      {/* Header Banner */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 py-4 px-4 sm:px-8 shadow-2xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-slate-700 hover:text-blue-600 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Storefront</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs font-mono font-bold text-slate-800 tracking-tight">HS Aquatics Policy Hub</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-8 py-10 space-y-8 w-full">
        {/* Hero Section */}
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs font-bold uppercase tracking-wider border border-blue-200/80 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Official Store Policies & Guarantees</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight">
            Livestock Guarantees & Terms
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            Transparent, professional guidelines designed to ensure healthy livestock delivery, safe pan-India shipping, and complete customer confidence.
          </p>
        </div>

        {/* Quick Filter Navigation Tabs */}
        <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-slate-100/90 rounded-2xl max-w-2xl mx-auto border border-slate-200/60">
          {[
            { id: 'all', label: 'All Policies' },
            { id: 'doa', label: 'DOA & Returns' },
            { id: 'shipping', label: 'Shipping & Delivery' },
            { id: 'acclimation', label: 'Acclimation Guide' },
            { id: 'terms', label: 'Terms & Disclaimers' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-display font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-xs border border-slate-200/60 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Policy Sections */}
        <div className="space-y-6">
          {/* Section 1: DOA & Live Arrival Guarantee */}
          {(activeTab === 'all' || activeTab === 'doa') && (
            <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                    Live Arrival Guarantee (LAG) & DOA Policy
                  </h2>
                  <p className="text-xs text-slate-500">How Dead on Arrival claims are verified and processed</p>
                </div>
              </div>

              <p className="text-slate-600 text-sm leading-relaxed">
                At HS Aquatics, every specimen is professionally quarantined, feed-rested, and packed with pure medical-grade oxygen in insulated thermocol packaging. In the rare event a specimen arrives dead, we offer a <strong className="text-slate-900">Dead on Arrival Guarantee</strong>.
              </p>

              <div className="space-y-3">
                <h3 className="text-xs font-display font-bold uppercase tracking-wider text-slate-800">
                  3-Step DOA Claim Verification Protocol:
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  <div className="bg-slate-50/80 border border-slate-200/60 p-4 rounded-2xl space-y-2">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-xs">
                      1
                    </div>
                    <h4 className="font-semibold text-xs text-slate-900">Record Unopened Bag Video</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Capture a clear, uncut video and photograph of the specimen inside the <strong>unopened, sealed transport bag</strong>.
                    </p>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-200/60 p-4 rounded-2xl space-y-2">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-xs">
                      2
                    </div>
                    <h4 className="font-semibold text-xs text-slate-900">Notify Within 1-2 Hours</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Send the verification media via WhatsApp to <span className="font-mono font-bold text-blue-600">+91 7738494633</span> within 1-2 hours of delivery receipt.
                    </p>
                  </div>

                  <div className="bg-slate-50/80 border border-slate-200/60 p-4 rounded-2xl space-y-2">
                    <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-xs">
                      3
                    </div>
                    <h4 className="font-semibold text-xs text-slate-900">Store Credit or Replacement</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Upon validation, store credit or replacement specimens will be arranged. Shipping fees are non-refundable.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 text-xs text-amber-900 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Important Void Conditions</span>
                </div>
                <p className="leading-relaxed">
                  DOA coverage is void if the bag is opened before photos/videos are captured, if delivery is delayed due to an incorrect address/unreachable phone provided by the customer, or if the claim is submitted after the 2-hour window.
                </p>
              </div>
            </section>
          )}

          {/* Section 2: Shipping, Logistics & Cancellation */}
          {(activeTab === 'all' || activeTab === 'shipping') && (
            <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                    Pan-India Shipping & Packaging Policy
                  </h2>
                  <p className="text-xs text-slate-500">Packaging methodology, delivery schedules, and cancellation policies</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3 bg-slate-50/60 p-5 rounded-2xl border border-slate-200/60">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Safe Packaging Standards</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                    <li>Multi-layer heavy gauge leak-proof aquatic bags.</li>
                    <li>Pure medical-grade dissolved oxygen injection.</li>
                    <li>High-density insulated Styrofoam / Thermocol outer casing.</li>
                    <li>Seasonal climate regulation (heat packs or ice packs when needed).</li>
                  </ul>
                </div>

                <div className="space-y-3 bg-slate-50/60 p-5 rounded-2xl border border-slate-200/60">
                  <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>Dispatch Timelines</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                    <li>Live orders are typically dispatched Monday through Wednesday to avoid weekend courier holding.</li>
                    <li>Tracking details are shared via WhatsApp / SMS upon courier handoff.</li>
                    <li>Express door-to-door courier services utilized pan-India.</li>
                  </ul>
                </div>
              </div>

              {/* Cancellation Policy */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                  <XCircle className="w-4 h-4 text-rose-500" />
                  <span>Order Cancellation Terms</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Because live aquatic specimens are reserved and conditioned specifically for each customer once an order is placed, orders cannot be cancelled once packed or payment is confirmed. If HS Aquatics cancels an order due to stock or weather, a 100% full refund is credited immediately.
                </p>
              </div>
            </section>
          )}

          {/* Section 3: Acclimation Guide */}
          {(activeTab === 'all' || activeTab === 'acclimation') && (
            <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="p-2.5 rounded-2xl bg-sky-50 text-sky-600 border border-sky-100">
                  <Droplets className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                    Safe Specimen Acclimation Protocol
                  </h2>
                  <p className="text-xs text-slate-500">Crucial steps to safely introduce new specimens to your home tank</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Step 01 • 15-20 Mins</span>
                  <h3 className="font-bold text-slate-900">Temperature Equalization</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Float the sealed bag in your aquarium for 15-20 minutes to equalize water temperature gradually without opening.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Step 02 • 30-45 Mins</span>
                  <h3 className="font-bold text-slate-900">Drip / Water Mixing</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Open the bag into a clean container and slowly drip or add small amounts of aquarium water every 5 minutes to balance pH & TDS.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-600 block">Step 03 • Release</span>
                  <h3 className="font-bold text-slate-900">Net & Release</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Gently net the fish out and release them into your tank. Discard the transport water — do not pour shipping water into your aquarium.
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Section 4: Live Fish Disclaimer & Terms */}
          {(activeTab === 'all' || activeTab === 'terms') && (
            <section className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="p-2.5 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                    Live Fish Disclaimer & Store Terms
                  </h2>
                  <p className="text-xs text-slate-500">Important biological caveats and legal disclosures</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                  <h3 className="font-bold text-slate-900">Biological Variations</h3>
                  <p>
                    All product images represent mature, high-grade examples of the species. Live fish naturally show individual variations in coloration, finnage length, and patterns based on age, mood, lighting, and water parameters.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                  <h3 className="font-bold text-slate-900">Post-Introduction Responsibility</h3>
                  <p>
                    Aquarium life requires established nitrogen cycles, adequate filtration, and compatible tank mates. Once specimens are placed into the customer's tank, ongoing health is dependent on water parameters and care routines beyond our control.
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/60 space-y-2">
                  <h3 className="font-bold text-slate-900">Weather & Seasonal Dispatches</h3>
                  <p>
                    HS Aquatics reserves the right to postpone dispatches during severe weather anomalies (such as heatwaves, heavy monsoons, or regional courier strikes) to safeguard livestock health.
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Support Help Card */}
        <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="font-serif text-xl sm:text-2xl font-bold">Have questions regarding your order or policies?</h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Our support team is active on WhatsApp to assist with acclimation queries, packaging updates, and claim verifications.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a
              href="https://wa.me/917738494633?text=Hi%20HS%20Aquatics,%20I%20have%20a%20question%20about%20your%20store%20policies"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Support</span>
            </a>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all border border-white/20"
            >
              <span>Back to Store</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-6 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <span>© 2026 HS Aquatics. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-blue-600 transition-colors">Catalog</Link>
            <Link to="/shipping" className="hover:text-blue-600 transition-colors">Shipping</Link>
            <Link to="/policy" className="text-blue-600 font-bold">Policies</Link>
            <Link to="/cart" className="hover:text-blue-600 transition-colors">Cart</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
