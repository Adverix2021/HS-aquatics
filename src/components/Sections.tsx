import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plane, Calendar, ShieldCheck, HelpCircle, Package, Truck, Compass, Heart, Award } from 'lucide-react';

interface SectionsProps {
  section: string;
  onAddToCart?: (item: any, qty: number) => void;
}

export default function Sections({ section, onAddToCart }: SectionsProps) {
  // --- PLANTS VIEW ---
  if (section === 'Plants') {
    const plants = [
      { id: 'plant-bucephalandra', name: 'Bucephalandra "Kedagang"', price: 450, category: 'Rare', metadata: 'Clump', inStock: true, info: 'Stunning premium metallic blue-purple leaves.' },
      { id: 'plant-anubias-nana', name: 'Anubias Nana Petite', price: 180, category: 'Anubias', metadata: 'Potted', inStock: true, info: 'Perfect miniature foreground plant.' },
      { id: 'plant-monte-carlo', name: 'Micranthemum "Monte Carlo"', price: 150, category: 'Carpeting', metadata: 'Tissue Culture', inStock: true, info: 'Bright green carpet, high success rate.' },
      { id: 'plant-java-fern', name: 'Java Fern "Windelov"', price: 200, category: 'Ferns', metadata: 'Rhizome', inStock: true, info: 'Unique lace-like split leaf tips.' },
      { id: 'plant-ludwigia-pantanal', name: 'Ludwigia Pantanal', price: 350, category: 'Rare Stem', metadata: '3 Stems', inStock: true, info: 'Intense crimson red with feather-like leaves.' },
      { id: 'plant-flame', name: 'Fissidens Fontanus (Phoenix Moss)', price: 250, category: 'Moss', metadata: 'Mesh Pad', inStock: true, info: 'Elegantly arching deep green moss branches.' }
    ];

    return (
      <div className="w-full">
        <div className="mb-10 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Lush Aqua Flora</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-slate-900 font-semibold">Premium Aquatic Plants</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">
            In-vitro tissue culture and potted specimens free from algae, snails, and pesticides.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {plants.map((plant) => (
            <div key={plant.id} id={plant.id} className="bg-slate-100 rounded-2xl p-3 sm:p-6 border border-slate-300 hover:border-blue-500 hover:shadow-[0_8px_30px_rgba(0,85,255,0.08)] transition-all duration-300 flex flex-col justify-between">
              <div>
                <span className="text-[8px] sm:text-[10px] font-display uppercase tracking-widest bg-blue-100 text-blue-800 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md border border-blue-200">
                  {plant.category}
                </span>
                <h3 className="font-serif text-sm sm:text-lg text-slate-800 font-semibold mt-2 sm:mt-4 line-clamp-1">{plant.name}</h3>
                <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Form: {plant.metadata}</p>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 sm:mt-3 italic line-clamp-2">"{plant.info}"</p>
              </div>
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-300 flex items-center justify-between gap-1">
                <span className="text-lg sm:text-xl font-serif text-slate-900 font-bold">₹{plant.price}</span>
                <button
                  onClick={() => onAddToCart && onAddToCart({ ...plant, inStock: true }, 1)}
                  className="px-2 sm:px-4 py-1.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white text-[9px] sm:text-xs font-display tracking-widest font-semibold uppercase rounded-lg sm:rounded-xl hover:shadow-[0_4px_12px_rgba(0,85,255,0.25)] transition-all duration-300 cursor-pointer"
                >
                  Add<span className="hidden xs:inline"> to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- EQUIPMENT VIEW ---
  if (section === 'Equipment') {
    const gear = [
      { id: 'eq-tank', name: 'Premium Ultra-Clear Rimless Tank (ADA Style)', price: 4200, category: 'Enclosures', metadata: '45x30x30cm (40L)', info: 'High-transparency low-iron glass with polished mitered edges.' },
      { id: 'eq-light', name: 'Spectra RGB+W Smart LED Controller', price: 6800, category: 'Lighting', metadata: '60cm / APP Control', info: 'Full spectrum lighting with programmed sunrise/sunset cycles.' },
      { id: 'eq-filter', name: 'Crystal Canister Filter Pro', price: 3900, category: 'Filtration', metadata: '800 L/H', info: 'Ultra-quiet multi-stage external filtration for crystal waters.' },
      { id: 'eq-co2', name: 'Professional Dual-Gauge CO2 Regulator', price: 5200, category: 'Co2', metadata: 'Solenoid 12v', info: 'Precision bubble adjustment with integrated quiet electronic valve.' }
    ];

    return (
      <div className="w-full">
        <div className="mb-10 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Premium Scaping Tech</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-slate-900 font-semibold">Pro Aquarium Equipment</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">
            Selected professional machinery to create, maintain, and sustain your high-end biotope or aquascape.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 gap-3 sm:gap-6">
          {gear.map((item) => (
            <div key={item.id} id={item.id} className="bg-slate-100 rounded-2xl p-3 sm:p-6 border border-slate-300 hover:border-blue-500 hover:shadow-[0_8px_30px_rgba(0,85,255,0.08)] transition-all duration-300 flex flex-col justify-between">
              <div>
                <span className="text-[8px] sm:text-[10px] font-display uppercase tracking-widest bg-slate-200 border border-slate-300 text-slate-700 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md">
                  {item.category}
                </span>
                <h3 className="font-serif text-sm sm:text-lg text-slate-800 font-semibold mt-2 sm:mt-4 line-clamp-1">{item.name}</h3>
                <p className="text-[10px] sm:text-xs text-slate-500 mt-1">Specs: {item.metadata}</p>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 sm:mt-3 line-clamp-2">{item.info}</p>
              </div>
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-300 flex items-center justify-between gap-1">
                <span className="text-lg sm:text-xl font-serif text-slate-900 font-bold">₹{item.price}</span>
                <button
                  onClick={() => onAddToCart && onAddToCart({ ...item, inStock: true }, 1)}
                  className="px-2 sm:px-4 py-1.5 sm:py-2.5 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-600 text-[10px] sm:text-xs font-display tracking-widest font-semibold uppercase rounded-lg sm:rounded-xl transition-all duration-300 shadow-sm cursor-pointer"
                >
                  Order
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- MERCHANDISE VIEW ---
  if (section === 'Merchandise') {
    const merch = [
      { id: 'merch-tools', name: 'Scaper Tool Set (Black Carbon)', price: 1499, info: 'Aesthetic matte black carbon steel curved tweezers, sand flattener, and spring scissors in a leather roll pouch.' },
      { id: 'merch-origin', name: 'Origin Premium Heavyweight Tee', price: 899, info: 'Ultra-soft 240GSM cotton screen-printed with the iconic geometric angelfish emblem.' }
    ];

    return (
      <div className="w-full">
        <div className="mb-10 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Brand Artifacts</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-slate-900 font-semibold">Exquisite Merchandise</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-xl">
            Sleek tools and heavy-knit apparel customized for the refined aquarium scaping culture.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 sm:gap-6">
          {merch.map((item) => (
            <div key={item.id} id={item.id} className="bg-slate-100 rounded-2xl p-3 sm:p-6 border border-slate-300 hover:border-blue-500 hover:shadow-[0_8px_30px_rgba(0,85,255,0.08)] transition-all duration-300 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-sm sm:text-lg text-slate-800 font-semibold line-clamp-1">{item.name}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 sm:mt-3 line-clamp-3">{item.info}</p>
              </div>
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-300 flex items-center justify-between gap-1">
                <span className="text-lg sm:text-xl font-serif text-slate-900 font-bold">₹{item.price}</span>
                <button
                  onClick={() => onAddToCart && onAddToCart({ ...item, inStock: true }, 1)}
                  className="px-2 sm:px-4 py-1.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white text-[9px] sm:text-xs font-display tracking-widest font-semibold uppercase rounded-lg sm:rounded-xl hover:shadow-[0_4px_12px_rgba(0,85,255,0.25)] transition-all duration-300 shadow-sm cursor-pointer"
                >
                  Add<span className="hidden xs:inline"> to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- SHIPPING VIEW ---
  if (section === 'Shipping') {
    const [selectedState, setSelectedState] = useState('Delhi');

    const stateShippingInfo: Record<string, { days: string; cost: number; method: string }> = {
      'Delhi': { days: 'Same-day or 1 Day', cost: 150, method: 'Direct Air-Conditioned Courier' },
      'Mumbai': { days: '1 - 2 Days', cost: 350, method: 'Next-Flight Cargo Express' },
      'Bengaluru': { days: '1 - 2 Days', cost: 380, method: 'Next-Flight Cargo Express' },
      'Chennai': { days: '1 - 2 Days', cost: 380, method: 'Next-Flight Cargo Express' },
      'Kolkata': { days: '1 - 2 Days', cost: 350, method: 'Next-Flight Cargo Express' },
      'Other': { days: '2 Days Max', cost: 450, method: 'Premium Insulated Air Freight' }
    };

    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Climate Controlled Logistics</span>
            <span className="h-[2px] w-8 bg-gradient-to-l from-blue-600 to-transparent"></span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-slate-900 font-semibold">Shipping Standards</h2>
          <p className="mt-2 text-sm text-slate-600">
            How we safely deliver delicate living aquatic ecosystems right to your doorstep.
          </p>
        </div>

        {/* Packing details bento-grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 border border-blue-100/60">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-serif text-lg text-slate-800 font-semibold">Insulated Styrofoam</h3>
            <p className="text-xs text-slate-500 mt-1">Double wall protection</p>
            <p className="text-sm text-slate-600 mt-3">
              All livestock orders are enclosed inside durable 30mm thick medical-grade Styrofoam coolers. This regulates the ambient temperature against external fluctuations.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-4 border border-red-100">
              <Truck className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-serif text-lg text-slate-800 font-semibold">Pure Oxygen & Water</h3>
            <p className="text-xs text-slate-500 mt-1">Acclimation defense</p>
            <p className="text-sm text-slate-600 mt-3">
              Fish are packed in high-density leak-proof bags filled with pure oxygen gas. We inject therapeutic electrolytes and stress-guard buffers into the pure water.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4 border border-blue-100/60">
              <Plane className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-serif text-lg text-slate-800 font-semibold">Climate Heat/Ice Packs</h3>
            <p className="text-xs text-slate-500 mt-1">Seasonal adjustments</p>
            <p className="text-sm text-slate-600 mt-3">
              Depending on the seasonal weather of your location, we automatically include either continuous-release heat packs (winter) or cooling gel packs (summer) at zero charge.
            </p>
          </div>
        </div>

        {/* Interactive Zone Calculator */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="font-serif text-xl text-slate-900 font-semibold mb-6 flex items-center gap-2">
            <Compass className="w-5 h-5 text-blue-600" /> Shipping Cost & Time Estimator
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <label className="block text-xs font-display tracking-wider text-slate-500 uppercase mb-3">Select Delivery Hub</label>
              <div className="space-y-2">
                {['Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata', 'Other'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setSelectedState(st)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-display uppercase tracking-widest font-semibold border transition-all cursor-pointer ${
                      selectedState === st
                        ? 'bg-blue-600 text-white shadow-[0_4px_12px_rgba(0,85,255,0.25)] border-transparent'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {st === 'Other' ? 'All Other States in India' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
              <h4 className="text-xs font-display tracking-widest text-blue-600 uppercase font-bold mb-4">Logistics Routing</h4>
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-display text-slate-500 uppercase tracking-widest block">Transit Time</span>
                  <span className="text-lg font-serif text-slate-900 font-semibold">{stateShippingInfo[selectedState].days}</span>
                </div>
                <div>
                  <span className="text-[10px] font-display text-slate-500 uppercase tracking-widest block">Transit Cost</span>
                  <span className="text-xl font-mono font-bold text-slate-900">₹{stateShippingInfo[selectedState].cost}</span>
                </div>
                <div>
                  <span className="text-[10px] font-display text-slate-500 uppercase tracking-widest block">Packaging Protocol</span>
                  <span className="text-sm text-slate-600 font-medium">{stateShippingInfo[selectedState].method}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- POLICY VIEW ---
  if (section === 'Policy') {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[2px] w-8 bg-gradient-to-r from-red-500 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-red-600 uppercase font-bold">Safe Arrival Policy</span>
            <span className="h-[2px] w-8 bg-gradient-to-l from-red-500 to-transparent"></span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-slate-900 font-semibold">100% Live Arrival Guarantee</h2>
          <p className="mt-2 text-sm text-slate-600">
            Learn about our ironclad Dead-On-Arrival (DOA) credit and claim policy.
          </p>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
            <h3 className="font-serif text-lg text-slate-800 font-semibold flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600" /> How to Claim a DOA Credit
            </h3>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              In the extremely rare event that any of your specimens arrive dead, we provide a full refund/credit for the deceased livestock. To file a successful DOA claim, please execute the following:
            </p>
            <ol className="mt-4 space-y-3.5 text-sm text-slate-600 pl-5 list-decimal leading-relaxed">
              <li>
                <strong className="text-slate-800 font-display uppercase text-xs tracking-wider">Do Not Open the Bag:</strong> Take a clear photo and a 5-second video of the specimen inside the unopened, original sealed plastic packing bag within 2 hours of delivery receipt.
              </li>
              <li>
                <strong className="text-slate-800 font-display uppercase text-xs tracking-wider">Contact our team:</strong> Email or WhatsApp us your order details and the media evidence.
              </li>
              <li>
                <strong className="text-slate-800 font-display uppercase text-xs tracking-wider">Direct Credit Issued:</strong> We will issue an immediate direct store credit or coupon equivalent to the cost of the deceased item, or ship out a replacement immediately.
              </li>
            </ol>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-sm">
            <h3 className="font-serif text-lg text-slate-800 font-semibold flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-blue-600" /> Frequently Asked Policies
            </h3>
            <div className="mt-6 space-y-6">
              <div>
                <h4 className="text-sm font-display text-slate-800 font-semibold uppercase tracking-wider">Can I modify or cancel my live order?</h4>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Once livestock packaging has begun (typically 12 hours prior to scheduled flight dispatch), we are unable to accept cancellations. This maintains the health of acclimated specimens.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-display text-slate-800 font-semibold uppercase tracking-wider">Do you ship during severe weather?</h4>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  If major heatwaves or extreme storms hit the shipping corridors, we will proactively contact you to postpone dispatch. The safety of the livestock is always our first priority.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- ABOUT US VIEW ---
  if (section === 'About Us') {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Behind HS Aquatics</span>
            <span className="h-[2px] w-8 bg-gradient-to-l from-blue-600 to-transparent"></span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl text-slate-900 font-semibold">Our Obsession with Perfection</h2>
          <p className="mt-2 text-sm text-slate-600">
            How we grew from a private collection to India's premier high-end aquarium catalog.
          </p>
        </div>

        {/* Narrative */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 mb-10 shadow-sm leading-relaxed">
          <p className="text-slate-600 text-sm">
            HS Aquatics was established with a singular mission: to provide aquascapers and tropical fish enthusiasts with healthy, ethically sourced, and exceptionally bred aquatic specimens. We do not operate a standard mass-market warehouse. Every single tank in our facility is handled as a separate biological system, fully automated and monitored.
          </p>
          <p className="text-slate-600 text-sm mt-4">
            Our quarantine protocols are considered the gold standard in the industry. Upon arrival at our facility, all imports undergo a strict 14-day quarantine regimen consisting of prophylactic anti-parasitic treatment, internal gut cleansing, and general observation in low-stress environments.
          </p>
        </div>

        {/* Values bento */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4 border border-blue-100/60">
              <Award className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-serif text-slate-800 font-semibold text-lg">Strict Quarantine</h3>
            <p className="text-xs text-slate-500 mt-1">14-Day medical observation</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4 border border-blue-100/60">
              <Heart className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-serif text-slate-800 font-semibold text-lg">Ethical Sourcing</h3>
            <p className="text-xs text-slate-500 mt-1">Sustainably collected wild species</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4 border border-blue-100/60">
              <Compass className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-serif text-slate-800 font-semibold text-lg">Scape Community</h3>
            <p className="text-xs text-slate-500 mt-1">Partnering with India's best scapers</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
