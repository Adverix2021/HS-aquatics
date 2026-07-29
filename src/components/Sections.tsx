import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plane, Calendar, ShieldCheck, HelpCircle, Package, Truck, Compass, Heart, Award, Sparkles, Star, Check, Phone, AlertTriangle, RefreshCw, FileText, XCircle, Info, Droplet, Clock, AlertCircle, Plus } from 'lucide-react';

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

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 xs:gap-4 sm:gap-6">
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
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-300 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-lg sm:text-xl font-serif text-slate-900 font-bold">₹{plant.price}</span>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">INR</span>
                </div>
                <button
                  onClick={() => onAddToCart && onAddToCart({ ...plant, inStock: true }, 1)}
                  className="w-full xs:w-auto px-4 py-3 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-display tracking-widest font-semibold uppercase rounded-xl hover:shadow-[0_4px_12px_rgba(0,85,255,0.25)] transition-all duration-300 cursor-pointer h-11 xs:h-auto flex items-center justify-center gap-1 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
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

        <div className="grid grid-cols-2 gap-2.5 xs:gap-4 sm:gap-6">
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
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-300 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-lg sm:text-xl font-serif text-slate-900 font-bold">₹{item.price}</span>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">INR</span>
                </div>
                <button
                  onClick={() => onAddToCart && onAddToCart({ ...item, inStock: true }, 1)}
                  className="w-full xs:w-auto px-4 py-3 sm:py-2.5 bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-600 text-[11px] sm:text-xs font-display tracking-widest font-semibold uppercase rounded-xl transition-all duration-300 shadow-sm cursor-pointer h-11 xs:h-auto flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Order Now</span>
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

        <div className="grid grid-cols-2 gap-2.5 xs:gap-4 sm:gap-6">
          {merch.map((item) => (
            <div key={item.id} id={item.id} className="bg-slate-100 rounded-2xl p-3 sm:p-6 border border-slate-300 hover:border-blue-500 hover:shadow-[0_8px_30px_rgba(0,85,255,0.08)] transition-all duration-300 flex flex-col justify-between">
              <div>
                <h3 className="font-serif text-sm sm:text-lg text-slate-800 font-semibold line-clamp-1">{item.name}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 sm:mt-3 line-clamp-3">{item.info}</p>
              </div>
              <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-slate-300 flex flex-col xs:flex-row xs:items-center justify-between gap-2.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-lg sm:text-xl font-serif text-slate-900 font-bold">₹{item.price}</span>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest">INR</span>
                </div>
                <button
                  onClick={() => onAddToCart && onAddToCart({ ...item, inStock: true }, 1)}
                  className="w-full xs:w-auto px-4 py-3 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] sm:text-xs font-display tracking-widest font-semibold uppercase rounded-xl hover:shadow-[0_4px_12px_rgba(0,85,255,0.25)] transition-all duration-300 shadow-sm cursor-pointer h-11 xs:h-auto flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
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
    const [selectedRegion, setSelectedRegion] = useState('Delhi / NCR');

    const stateShippingInfo: Record<string, { days: string; cost: number; method: string }> = {
      'Delhi / NCR': { days: 'Same-day or 1 Day', cost: 250, method: 'Direct Air-Conditioned Courier' },
      'Mumbai & West': { days: '1 - 2 Days', cost: 250, method: 'Next-Flight Cargo Express' },
      'Bengaluru & South': { days: '1 - 2 Days', cost: 250, method: 'Next-Flight Cargo Express' },
      'Chennai & South': { days: '1 - 2 Days', cost: 250, method: 'Next-Flight Cargo Express' },
      'Kolkata & East': { days: '1 - 2 Days', cost: 250, method: 'Next-Flight Cargo Express' },
      'Rest of India': { days: '2 Days Max', cost: 250, method: 'Premium Insulated Air Freight' }
    };

    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-4 space-y-12">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Shipping & Logistics</span>
            <span className="h-[2px] w-8 bg-gradient-to-l from-blue-600 to-transparent"></span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-slate-900 font-semibold leading-tight">
            Safe & Reliable Shipping Across India
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Our premium packing and transport protocols ensure your aquatic life arrives safe, active, and healthy.
          </p>
        </div>

        {/* Shipping & Packing Policy Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Shipping Policy */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                <Truck className="w-5 h-5 text-blue-600" />
                <h3 className="font-serif text-base text-slate-800 font-semibold">Shipping Policy</h3>
              </div>
              <ul className="space-y-3 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                <li>Orders are shipped using safe, oxygen-packed bags and insulated packaging.</li>
                <li>Shipping dates are scheduled based on weather conditions and courier availability.</li>
                <li>Customers must provide an accurate shipping address and contact number.</li>
                <li>HS Aquatics is not responsible for delays caused by courier services, natural disasters, or unforeseen circumstances.</li>
              </ul>
            </div>
          </div>

          {/* Cancellation Policy */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
                <XCircle className="w-5 h-5 text-red-600" />
                <h3 className="font-serif text-base text-slate-800 font-semibold">Cancellation Policy</h3>
              </div>
              <p className="text-xs text-slate-500 font-medium italic">
                As all live fish are reserved and packed specifically for each order:
              </p>
              <ul className="space-y-3 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                <li>Orders cannot be cancelled once payment has been received.</li>
                <li>No refunds will be provided after the order is confirmed or packed.</li>
                <li>Please verify your order carefully before completing payment.</li>
                <li>HS Aquatics reserves the right to cancel any order due to stock availability or unforeseen circumstances. In such cases, a full refund or store credit will be issued.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Pan-India Flat ₹250 Shipping Rates Schedule */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                <h3 className="font-serif text-lg text-slate-900 font-semibold">Flat Pan-India Air Express Shipping</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Standardized ₹250 insulated air freight rate applied across all states in India.
              </p>
            </div>
            <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-right shrink-0">
              <span className="text-[10px] text-blue-600 uppercase tracking-widest font-bold block">Standard Flat Rate</span>
              <span className="font-mono text-xl font-bold text-blue-700">₹250</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(stateShippingInfo).map(([region, info]) => (
              <div 
                key={region}
                className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:border-blue-300 transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-xs text-slate-800">{region}</h4>
                  <span className="font-mono text-xs font-bold text-blue-600">₹{info.cost}</span>
                </div>
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <p className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>Est. Transit: <strong>{info.days}</strong></span>
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">{info.method}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Fish Disclaimer */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h3 className="font-serif text-lg text-slate-800 font-semibold">Live Fish Disclaimer</h3>
          </div>
          <div className="space-y-4">
            <p className="text-slate-600 text-sm leading-relaxed">
              Live fish are delicate animals. While we ensure every fish leaves our facility healthy and active, we cannot guarantee their health after delivery due to factors beyond our control, including:
            </p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { title: 'Water quality', desc: 'pH, ammonia, or nitrite levels.' },
                { title: 'Improper acclimation', desc: 'Sudden temperature/parameter shock.' },
                { title: 'Tank mates', desc: 'Aggressive or incompatible species.' },
                { title: 'Temperature fluctuations', desc: 'Unstable aquarium water heater/chiller.' },
                { title: 'Existing diseases', desc: 'Pre-existing pathogens in customer\'s tank.' },
                { title: 'Poor maintenance', desc: 'Inadequate filtration or water changes.' }
              ].map((item, index) => (
                <div key={index} className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-1">
                  <h4 className="font-display font-bold text-slate-800 text-[11px] leading-tight">{item.title}</h4>
                  <p className="text-slate-500 text-[10px] leading-snug">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="bg-slate-50 border border-slate-200/60 rounded-xl p-4 text-xs text-slate-600 leading-relaxed italic text-center">
              "The customer is responsible for providing suitable aquarium conditions before purchasing."
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- POLICY VIEW ---
  if (section === 'Policy') {
    const [activeTab, setActiveTab] = useState('doa');

    const tabs = [
      { id: 'doa', label: 'DOA & Refunds', icon: ShieldCheck },
      { id: 'acclimation', label: 'Acclimation Guide', icon: Droplet },
      { id: 'shipping', label: 'Shipping & Cancel', icon: Truck },
      { id: 'terms', label: 'Disclaimers & Terms', icon: FileText }
    ];

    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-4 space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">Store Policies</span>
            <span className="h-[2px] w-8 bg-gradient-to-l from-blue-600 to-transparent"></span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-slate-900 font-semibold leading-tight">
            Our Commitment to Quality & Transparency
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Please read our official guidelines carefully to ensure the health of your livestock and a seamless shopping experience.
          </p>
        </div>

        {/* Dynamic Tab Switcher */}
        <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-slate-100 rounded-2xl max-w-2xl mx-auto border border-slate-200/50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-display font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-white text-blue-600 shadow-sm border border-slate-200/50'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content Display */}
        <div className="mt-8">
          {activeTab === 'doa' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Introduction Card */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100 mb-4">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Dead on Arrival (DOA) Policy</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  At HS Aquatics, every fish is carefully inspected, packed with oxygen, and securely packaged to ensure it reaches you in the best possible condition.
                </p>
              </div>

              {/* DOA Guarantee & Claim Guide */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[10px] font-display font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded">DOA Guarantee</span>
                  <h4 className="font-serif text-base text-slate-800 font-semibold mt-2">
                    In the rare event that a fish arrives dead, we offer a Dead on Arrival (DOA) Guarantee, subject to the following conditions:
                  </h4>
                </div>

                <div className="space-y-4">
                  <h5 className="font-display text-xs font-bold uppercase tracking-wider text-slate-700">To make a valid claim:</h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                      <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-bold text-xs text-blue-600">1</div>
                      <p className="text-xs text-slate-700 font-medium">
                        Contact us on WhatsApp <span className="font-bold whitespace-nowrap">7738494633</span> within <span className="font-bold underline text-blue-600">1 hour</span> of receiving the shipment.
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                      <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-bold text-xs text-blue-600">2</div>
                      <p className="text-xs text-slate-700 font-medium">
                        Record a <span className="font-bold">continuous unboxing video</span> from the moment the sealed package is opened until all fish are visible.
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2">
                      <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-bold text-xs text-blue-600">3</div>
                      <p className="text-xs text-slate-700 font-medium">
                        Provide <span className="font-bold">clear video & photos</span> of the affected fish inside their unopened bags.
                      </p>
                    </div>
                  </div>
                </div>

                {/* WhatsApp Button */}
                <div className="pt-2">
                  <a
                    href="https://wa.me/917738494633"
                    target="_blank"
                    referrerPolicy="no-referrer"
                    className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-display font-bold uppercase tracking-widest px-5 py-3 rounded-xl shadow-md shadow-emerald-600/15 transition-all duration-200 cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Submit Claim via WhatsApp
                  </a>
                </div>
              </div>

              {/* Compensation Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <h4 className="font-serif text-sm font-semibold text-slate-800">Compensation</h4>
                  </div>
                  <p className="text-xs text-slate-500">Approved claims will receive:</p>
                  <ul className="space-y-2 text-xs text-slate-600 pl-4 list-disc">
                    <li><strong className="text-slate-800">Store credit of 40%</strong> to the value of the affected fish will be provided.</li>
                    <li>Shipping & Packaging charges are non-refundable.</li>
                  </ul>
                </div>

                <div className="bg-red-50/50 border border-red-100 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-red-100/60">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <h4 className="font-serif text-sm font-semibold text-red-800">DOA Claims Not Accepted If:</h4>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-600 pl-4 list-disc">
                    <li>No unboxing video is provided.</li>
                    <li>The claim is made after 1 hours of delivery.</li>
                    <li>The fish has been removed from the bag before documentation.</li>
                    <li>Delivery is delayed due to incorrect address or customer unavailability.</li>
                    <li>Extreme weather or courier delays beyond our control affect the shipment.</li>
                  </ul>
                </div>
              </div>

              {/* Returns & Refund Policy */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100 mb-4">
                  <RefreshCw className="w-5 h-5 text-blue-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Returns & Refund Policy</h3>
                </div>
                <div className="space-y-3">
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Due to the nature of live aquarium livestock:</p>
                  <ul className="space-y-2.5 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                    <li>We do not accept returns or exchanges on live fish, shrimp, snails, aquatic plants, or live foods.</li>
                    <li>Refunds are only applicable for approved DOA claims.</li>
                    <li>We are not responsible for losses occurring after successful delivery and acclimation.</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'acclimation' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Acclimation Policy Card */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Acclimation Policy</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Proper acclimation is vital to ensure your new pets adjust safely to your tank's chemistry and temperature. To reduce stress and improve survival rates, follow this standard procedure precisely:
                </p>

                {/* Step-by-Step UI */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 pt-4">
                  {[
                    { step: '1', title: 'Float the Bag', desc: 'Float the unopened bag in your aquarium for 20–30 minutes to match temperatures.' },
                    { step: '2', title: 'Gradual Mixing', desc: 'Gradually mix aquarium water into the transport bag over the next 20–30 minutes.' },
                    { step: '3', title: 'Net the Fish', desc: 'Carefully net the fish from the shipping bag into the aquarium.' },
                    { step: '4', title: 'Discard Water', desc: 'Do not add shipping transport water into your clean aquarium.' },
                    { step: '5', title: 'Lights Off', desc: 'Keep aquarium lights off for a few hours after introducing new fish to lower stress.' }
                  ].map((stepItem, index) => (
                    <div key={index} className="bg-slate-50/70 border border-slate-100 p-4 rounded-xl space-y-2 text-center transition-all hover:bg-white hover:border-slate-200 hover:shadow-sm duration-300">
                      <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-display font-bold text-xs text-blue-600 mx-auto">
                        {stepItem.step}
                      </div>
                      <h4 className="font-display font-bold text-slate-800 text-xs">{stepItem.title}</h4>
                      <p className="text-[11px] text-slate-500 leading-normal">{stepItem.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3 text-amber-800 text-xs leading-relaxed mt-4">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    <span className="font-bold">Important Notice:</span> Failure to acclimate fish properly may result in stress or mortality and will not be covered under our DOA policy.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'shipping' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Shipping Policy */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Shipping Policy</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <p className="text-slate-600 text-sm leading-relaxed">
                      All live fish orders are dispatched using specialized transport guidelines. Our packing standards ensure clean, robust transit over long distances.
                    </p>
                    <ul className="space-y-2.5 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                      <li>Orders are shipped using safe, oxygen-packed bags and insulated packaging.</li>
                      <li>Shipping dates are scheduled based on weather conditions and courier availability.</li>
                      <li>Customers must provide an accurate shipping address and contact number.</li>
                      <li>HS Aquatics is not responsible for delays caused by courier services, natural disasters, or unforeseen circumstances.</li>
                    </ul>
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3.5 flex flex-col justify-center">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-blue-600" />
                      <span className="font-display font-bold text-slate-800 text-xs uppercase tracking-wider">Premium Live Packing</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      We ship our fish inside thick cardboard and thermostatic boxes with precise water treatments to minimize transportation anxiety and maximize safe arrival rates across all major transit lines.
                    </p>
                  </div>
                </div>
              </div>

              {/* Cancellation Policy */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Cancellation Policy</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  As all live fish are reserved and packed specifically for each order:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed space-y-2">
                    <p className="font-semibold text-slate-800 uppercase text-[10px] tracking-wider text-red-600">No Customer Cancellations</p>
                    <p>Orders cannot be cancelled once payment has been received. No refunds will be provided after the order is confirmed or packed. Please verify your order carefully before completing payment.</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed space-y-2">
                    <p className="font-semibold text-slate-800 uppercase text-[10px] tracking-wider text-blue-600">Cancellation by HS Aquatics</p>
                    <p>HS Aquatics reserves the right to cancel any order due to stock availability or unforeseen circumstances. In such cases, a full refund or store credit will be issued immediately.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'terms' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Live Fish Disclaimer */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Live Fish Disclaimer</h3>
                </div>
                <div className="space-y-3.5">
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Live fish are delicate animals. While we ensure every fish leaves our facility healthy and active, we cannot guarantee their health after delivery due to factors beyond our control, including:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      'Water quality',
                      'Improper acclimation',
                      'Tank mates',
                      'Temperature fluctuations',
                      'Existing diseases in the customer\'s aquarium',
                      'Poor aquarium maintenance'
                    ].map((factor, index) => (
                      <div key={index} className="bg-slate-50 border border-slate-100 px-3.5 py-2.5 rounded-xl text-center text-xs font-semibold text-slate-700">
                        {factor}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 font-medium italic pt-2">
                    The customer is responsible for providing suitable aquarium conditions before purchasing.
                  </p>
                </div>
              </div>

              {/* Warranty Disclaimer */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <Award className="w-5 h-5 text-slate-700" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Warranty Disclaimer</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Live aquarium animals are not covered under any warranty after successful delivery. HS Aquatics cannot be held responsible for losses resulting from:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 pl-4 list-disc">
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>Improper acclimation</li>
                    <li>Poor water parameters</li>
                    <li>Aggressive tank mates</li>
                    <li>Overfeeding</li>
                  </ul>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>Disease outbreaks</li>
                    <li>Equipment failure</li>
                    <li>Customer negligence</li>
                  </ul>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h3 className="font-serif text-lg text-slate-800 font-semibold">Terms & Conditions</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed">
                  By placing an order with HS Aquatics, you agree to the following terms:
                </p>
                <ul className="space-y-2.5 text-xs text-slate-600 pl-4 list-disc leading-relaxed">
                  <li>You are at least 18 years old or have permission from a parent or guardian.</li>
                  <li>You understand that live fish require proper care and suitable aquarium conditions.</li>
                  <li>All livestock images are for reference only. Natural variations in colour, size, and patterns may occur.</li>
                  <li>Product sizes are approximate.</li>
                  <li>Prices and availability are subject to change without prior notice.</li>
                  <li>HS Aquatics reserves the right to refuse or cancel any order when necessary.</li>
                </ul>
                <p className="text-[11px] text-slate-400 font-medium italic pt-2">
                  These policies are designed to ensure transparent terms and condition.
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // --- ABOUT US VIEW ---
  if (section === 'About Us') {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-4 space-y-12">
        {/* Header Section */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <span className="h-[2px] w-8 bg-gradient-to-r from-blue-600 to-transparent"></span>
            <span className="text-xs font-display tracking-[0.3em] text-blue-600 uppercase font-bold">About Us</span>
            <span className="h-[2px] w-8 bg-gradient-to-l from-blue-600 to-transparent"></span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl text-slate-900 font-semibold leading-tight">
            Welcome to HS Aquatics where passion for aquariums meets quality and trust.
          </h2>
          <div className="w-16 h-1 bg-blue-600 mx-auto rounded-full mt-4"></div>
        </div>

        {/* Introduction Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between transition-all hover:shadow-md duration-300">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4 border border-blue-100/60">
                <Compass className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-serif text-lg text-slate-800 font-semibold mb-2">Dedicated Sourcing & Care</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                At HS Aquatics, we are dedicated to bringing aquarium hobbyists the finest selection of healthy freshwater ornamental fish, shrimp, aquatic plants, and premium aquarium equipment. Whether you're setting up your very first aquarium or creating an award-worthy aquascape, we're here to help every step of the way.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between transition-all hover:shadow-md duration-300">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4 border border-blue-100/60">
                <Heart className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-serif text-lg text-slate-800 font-semibold mb-2">Thriving Ecosystems</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                We believe every aquarium should be a thriving underwater ecosystem. That's why we carefully source our livestock, maintain high standards of care, and ensure every fish is healthy, active, and ready for its new home.
              </p>
            </div>
          </div>
        </div>

        {/* What We Offer Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h3 className="font-serif text-xl text-slate-800 font-semibold">What We Offer</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Healthy Freshwater Ornamental Fish', desc: 'Expertly acclimated and selected specimens for your tank.', icon: Award },
              { title: 'Premium Shrimps & Rare Species', desc: 'Beautiful dwarf shrimp varieties and delicate high-grade lines.', icon: Compass },
              { title: 'Aquatic Plants', desc: 'Tissue culture, potted, and rare stem plants for any aquascape.', icon: Heart },
              { title: 'L-Series Plecos & Rare Catfish', desc: 'Stunning and sought-after exotic catfish varieties.', icon: Star },
              { title: 'Aquarium Equipment & Accessories', desc: 'High-performance filtration, lighting, and layout accessories.', icon: Package },
              { title: 'Driftwood, Rocks & Aquascaping Materials', desc: 'Premium natural hardscapes for world-class underwater layouts.', icon: ShieldCheck }
            ].map((offer, index) => {
              const IconComp = offer.icon;
              return (
                <div key={index} className="bg-slate-50/50 border border-slate-100 p-5 rounded-2xl flex gap-4 transition-all hover:bg-white hover:border-slate-200 hover:shadow-sm duration-300">
                  <div className="shrink-0 w-8 h-8 rounded-lg bg-blue-50/80 flex items-center justify-center border border-blue-100/40">
                    <IconComp className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-semibold text-slate-800 text-xs sm:text-sm leading-tight">{offer.title}</h4>
                    <p className="text-slate-500 text-[11px] leading-relaxed">{offer.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Why Choose HS Aquatics? Section */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h3 className="font-serif text-xl text-slate-800 font-semibold">Why Choose HS Aquatics?</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { title: 'Healthy & Quarantined Livestock', desc: 'All specimens undergo meticulous quarantine protocols.' },
              { title: 'Carefully Selected Premium Stock', desc: 'Only active, healthy, and visually stunning fish are shipped.' },
              { title: 'Expert Advice & Customer Support', desc: 'Dedicated guidance from seasoned hobbyists at every step.' },
              { title: 'Safe & Secure Packing', desc: 'Thermostatic insulation and oxygenation for safe transit.' },
              { title: 'Local Delivery & Pan-India Shipping', desc: 'Reliable distribution via bus and train connections.' },
              { title: 'Affordable Prices with Premium Quality', desc: 'Value meets professional excellence in every order.' }
            ].map((item, index) => (
              <div key={index} className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm space-y-2.5 transition-all hover:shadow-md duration-300">
                <div className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center border border-emerald-100">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <h4 className="font-display font-bold text-slate-800 text-xs sm:text-sm leading-tight">{item.title}</h4>
                <p className="text-slate-500 text-[11px] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Closing Call to Action Card */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-850 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden border border-slate-800">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          <div className="relative z-10 space-y-6 text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center justify-center p-1.5 rounded-full bg-blue-500/20 border border-blue-500/30 text-xs text-blue-400 px-3 font-display font-medium uppercase tracking-wider mb-2">
              Our Simple Promise
            </div>
            
            <p className="text-slate-200 text-sm sm:text-base leading-relaxed italic font-serif">
              "Our goal is simple. To make the aquarium hobby enjoyable and accessible while providing exceptional quality and service. Every order is packed with care so your aquatic pets arrive safely."
            </p>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-display">
              Whether you're a beginner or a seasoned aquarist, HS Aquatics is your trusted destination for everything freshwater.
            </p>

            <div className="pt-4 border-t border-slate-800">
              <h3 className="font-serif text-lg sm:text-xl text-blue-400 font-semibold tracking-wide">
                Build your dream aquarium with HS Aquatics
              </h3>
              <p className="text-slate-400 text-xs uppercase tracking-widest mt-1 font-display font-bold">
                where every tank begins with quality
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
