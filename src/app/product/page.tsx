import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ArrowLeft, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Droplets, 
  Thermometer, 
  Heart, 
  ShieldCheck, 
  Truck, 
  Check, 
  Tag, 
  Sparkles,
  Info,
  Calendar,
  Layers
} from 'lucide-react';
import { CatalogItem } from '../../lib/catalog';
import FishIllustration from '../../components/FishIllustrations';
import AnimatedButton from '../../components/AnimatedButton';

interface ProductPageProps {
  item: CatalogItem;
  onBack: () => void;
  onAddToCart: (item: CatalogItem, qty: number) => void;
}

export default function ProductPage({ item, onBack, onAddToCart }: ProductPageProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'care' | 'shipping'>('description');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const handleQtyChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, prev + delta));
  };

  const handleAddToCartClick = () => {
    if (item.inStock) {
      onAddToCart(item, quantity);
    }
  };

  const handleBuyNowClick = () => {
    if (item.inStock) {
      onAddToCart(item, quantity);
      // Trigger checkout indirectly by navigating to cart after small delay
      setTimeout(() => {
        // We will trigger navigation via standard custom event or state in the parent
        const event = new CustomEvent('hs-navigation', { detail: 'Cart' });
        window.dispatchEvent(event);
      }, 300);
    }
  };

  // Dynamically tailor descriptions & care parameters to make the PDP feel exceptionally detailed and pro-grade
  const categoryLower = item.category.toLowerCase();
  
  const getDynamicDescription = () => {
    if (categoryLower.includes('shrimp')) {
      return `The premium ${item.name} is a meticulously selected ornamental dwarf shrimp species. Renowned for its intense color saturation and highly active foraging nature, this shrimp makes an excellent addition to specialized nano tanks or peaceful, heavily planted community aquariums. Individually graded, acclimated for 14 days, and completely pathogen-free.`;
    }
    if (categoryLower.includes('snail')) {
      return `The rare ${item.name} serves as a pristine, functional, and gorgeous utility specimen in any high-end aquascape. This species acts as an organic vacuum, systematically grazing on diatom films, spot algae, and organic detritus while completely sparing delicate plants. Fully quarantined and prepared for immediate introduction.`;
    }
    if (categoryLower.includes('pleco') || categoryLower.includes('cory')) {
      return `The exquisite bottom-dwelling ${item.name} is a prime specimen of benthic luxury. Sourced from optimal lineage and quarantined with our signature 14-day observation protocol, this specimen excels at community compatibility and adds fascinating architectural interest to sandy or wood-accented biotopes.`;
    }
    if (categoryLower.includes('betta')) {
      return `Our flagship selection, the show-grade ${item.name} Betta, is a masterwork of aquatic genetics. Characterized by spectacular, immaculate finnage, pristine posture, and robust vitality, each individual is housed in a state-of-the-art single-system drip module during quarantine. Uniquely beautiful and full of personality.`;
    }
    return `The elite ${item.name} is a majestic representative of our premium ${item.category} catalog. Exhibiting rich pigmentation, vibrant schooling behaviors, and spectacular vitality, this specimen has been thoroughly conditioned on pro-grade micro-foods and stabilized across multiple water parameter configurations.`;
  };

  const getCareParams = () => {
    if (categoryLower.includes('shrimp')) {
      return {
        pH: '6.5 - 7.5',
        temp: '21°C - 25°C',
        diet: 'Algae wafers, high-mineral pellets, blanched spinach.',
        temperament: 'Extremely peaceful, social dwarf shrimp.',
        hardness: '4 - 8 dGH, 1 - 3 dKH'
      };
    }
    if (categoryLower.includes('snail')) {
      return {
        pH: '7.2 - 8.2',
        temp: '22°C - 28°C',
        diet: 'Calcium-rich detritus pellets, decaying plant matter, algae.',
        temperament: 'Peaceful, completely harmless to tankmates.',
        hardness: '6 - 12 dGH, 3 - 6 dKH'
      };
    }
    if (categoryLower.includes('pleco')) {
      return {
        pH: '6.0 - 7.2',
        temp: '24°C - 29°C',
        diet: 'Wood fiber cellulose, specialized pleco wafers, fresh zucchini.',
        temperament: 'Peaceful but territorial towards similar bottom-dwellers.',
        hardness: '2 - 8 dGH'
      };
    }
    if (categoryLower.includes('betta')) {
      return {
        pH: '6.0 - 7.0',
        temp: '25°C - 28°C',
        diet: 'High-protein insect larvae, premium betta pellets, frozen bloodworms.',
        temperament: 'Solitary, aggressive to other males.',
        hardness: '2 - 6 dGH'
      };
    }
    return {
      pH: '6.5 - 7.2',
      temp: '24°C - 27°C',
      diet: 'High-protein micro pellets, live/frozen brine shrimp, premium flakes.',
      temperament: 'Active, peaceful schooling community fish.',
      hardness: '3 - 8 dGH'
    };
  };

  const params = getCareParams();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.5 }}
      className="w-full min-h-screen bg-[#000000] text-white py-4"
      id={`pdp-${item.id}`}
    >
      {/* 1. Breadcrumbs & Return CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-white/5 pb-4">
        <nav aria-label="Breadcrumbs" className="flex items-center gap-2 text-xs font-mono text-white/40">
          <button onClick={onBack} className="hover:text-white transition-colors">Home</button>
          <ChevronRight className="w-3 h-3 text-white/20" />
          <button onClick={onBack} className="hover:text-white transition-colors">Shop</button>
          <ChevronRight className="w-3 h-3 text-white/20" />
          <span className="text-white/60">{item.category}</span>
          <ChevronRight className="w-3 h-3 text-white/20" />
          <span className="text-[#0055FF] font-medium">{item.name}</span>
        </nav>

        <button 
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-display uppercase tracking-widest text-white/60 hover:text-[#0055FF] transition-all cursor-pointer group self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Return to Catalog</span>
        </button>
      </div>

      {/* 2. Main Dual-Column Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12">
        
        {/* Left Column: Premium Interactive Media Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl bg-[#080C16]/40 border border-[#001C44] flex items-center justify-center overflow-hidden shadow-2xl">
            {/* Subtle light streak */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0055FF]/10 via-transparent to-transparent pointer-events-none" />
            
            {/* Main Specimen Artwork */}
            <motion.div
              key={selectedImageIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="w-4/5 h-4/5 flex items-center justify-center"
            >
              <FishIllustration category={item.category} className="w-full h-full transform hover:scale-105 transition-transform duration-700" />
            </motion.div>

            {/* Float badges on main image */}
            <span className="absolute top-4 left-4 bg-[#080C16]/80 border border-[#001C44] text-[#0055FF] text-[10px] font-display uppercase tracking-widest px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-[#0055FF] animate-pulse" />
              Elite Specimen
            </span>

            {/* Custom stock indicators */}
            <span className={`absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-display uppercase tracking-widest font-semibold border shadow-lg ${
              item.inStock 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-[#D00000]/10 border-[#D00000]/20 text-[#D00000]'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${item.inStock ? 'bg-emerald-400' : 'bg-[#D00000]'} animate-pulse`} />
              {item.inStock ? 'Quarantine Cleared' : 'In Observation'}
            </span>
          </div>

          {/* Dynamic Interactive Gallery Slots */}
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((idx) => {
              const isSelected = selectedImageIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative aspect-[4/3] rounded-xl overflow-hidden bg-[#080C16] border transition-all duration-300 ${
                    isSelected 
                      ? 'border-[#0055FF] shadow-[0_0_10px_rgba(0,85,255,0.3)] bg-[#0055FF]/5' 
                      : 'border-[#001C44] hover:border-white/20'
                  }`}
                  aria-label={`View specimen photo version ${idx + 1}`}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-2 opacity-65 hover:opacity-100 transition-opacity">
                    <FishIllustration category={item.category} className="w-12 h-12 transform scale-95" />
                  </div>
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#0055FF]/10 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0055FF]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Premium Buy Box */}
        <div className="lg:col-span-5 flex flex-col justify-between h-full bg-[#080C16]/30 border border-[#001C44]/50 rounded-2xl p-6 sm:p-8">
          <div>
            {/* Category / Collection Tag */}
            <span className="text-[10px] font-display uppercase tracking-[0.2em] text-[#0055FF] font-semibold bg-[#0055FF]/5 border border-[#0055FF]/20 px-3 py-1 rounded-md self-start inline-block mb-4">
              {item.category} Curated Selection
            </span>

            {/* Title */}
            <h1 className="font-serif text-3xl sm:text-4xl text-white font-bold leading-tight tracking-tight mb-3">
              {item.name}
            </h1>

            {/* Size Metadata Badge */}
            {item.metadata ? (
              <span className="inline-flex items-center gap-1.5 bg-[#0B0B0C] border border-white/10 text-white/70 text-xs px-3 py-1.5 rounded-full font-mono mb-6">
                <Layers className="w-3.5 h-3.5 text-[#0055FF]" />
                Size Spec: {item.metadata}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-[#0B0B0C] border border-white/10 text-white/40 text-xs px-3 py-1.5 rounded-full font-mono mb-6">
                Standard Scaping Size
              </span>
            )}

            {/* Pricing Section */}
            <div className="border-t border-b border-white/5 py-5 mb-6 flex flex-col gap-2 bg-gradient-to-r from-[#080C16] to-transparent p-4 rounded-xl">
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-display text-white/30 uppercase tracking-widest">Single Unit:</span>
                <span className="text-3xl font-serif font-bold text-white">₹{item.price}</span>
                <span className="text-xs text-white/40 font-mono">INR</span>
              </div>
              
              {/* Bulk Pricing Display */}
              {item.bulkPricing && (
                <div className="mt-2 text-xs text-[#0055FF] font-semibold flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#0055FF]" />
                  <span>
                    Bulk Offer: Get {item.bulkPricing.quantity} pcs for just ₹{item.bulkPricing.price} (Save ₹{(item.price * item.bulkPricing.quantity) - item.bulkPricing.price}!)
                  </span>
                </div>
              )}
            </div>

            {/* Key Quality Assurances */}
            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-2.5 text-xs text-white/70">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Passed strict 14-day anti-pathogen quarantine regimen.</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-white/70">
                <Truck className="w-4 h-4 text-[#0055FF]" />
                <span>Insulated climate-packing with continuous gel/heat pads.</span>
              </div>
            </div>
          </div>

          {/* Quantity and CTA Container */}
          <div>
            {item.inStock ? (
              <div className="space-y-5">
                {/* Quantity Controls */}
                <div className="flex items-center justify-between bg-[#000000] border border-[#001C44] rounded-xl p-4">
                  <span className="text-xs font-display uppercase tracking-wider text-white/50">Select Quantity</span>
                  <div className="flex items-center gap-4 bg-[#0B0B0C] border border-white/10 rounded-lg px-3 py-1.5">
                    <button 
                      onClick={() => handleQtyChange(-1)} 
                      className="text-white/40 hover:text-white transition-all cursor-pointer p-0.5"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-mono font-semibold text-white">
                      {quantity}
                    </span>
                    <button 
                      onClick={() => handleQtyChange(1)} 
                      className="text-white/40 hover:text-white transition-all cursor-pointer p-0.5"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* CTAs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AnimatedButton
                    onClick={handleAddToCartClick}
                    variant="primary"
                    className="w-full py-4 text-xs tracking-widest uppercase font-bold bg-[#0055FF] border-[#0055FF] hover:bg-[#0055FF]/90 flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </AnimatedButton>

                  <AnimatedButton
                    onClick={handleBuyNowClick}
                    variant="secondary"
                    className="w-full py-4 text-xs tracking-widest uppercase font-bold border-[#0055FF] text-white hover:bg-[#0055FF]/10 flex items-center justify-center gap-2"
                  >
                    Buy Now
                  </AnimatedButton>
                </div>
              </div>
            ) : (
              <div className="bg-[#D00000]/5 border border-[#D00000]/20 rounded-xl p-5 text-center">
                <p className="text-[#D00000] text-xs font-display tracking-widest font-bold uppercase mb-2">
                  Observational Quarantine Active
                </p>
                <p className="text-xs text-white/50 leading-relaxed mb-4">
                  This specific batch is currently undergoing our rigorous acclimatization cycle and is not ready for delivery.
                </p>
                <AnimatedButton
                  onClick={() => alert(`✉️ Waiting List Joined!\n\nWe will notify you immediately at your registered contact details once this ${item.name} batch is cleared.`)}
                  variant="danger"
                  className="w-full py-3"
                >
                  Join Waiting List Notification
                </AnimatedButton>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* 3. Aquatic Info Tabs (Bottom Section) */}
      <div className="border-t border-[#001C44]/40 pt-10 mt-12">
        {/* Toggle tabs head */}
        <div className="flex border-b border-white/5 mb-8 overflow-x-auto scrollbar-none">
          {[
            { id: 'description', label: 'Description' },
            { id: 'care', label: 'Care Guide' },
            { id: 'shipping', label: 'Shipping Policy' }
          ].map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative px-6 py-4 text-xs font-display uppercase tracking-widest font-semibold transition-all duration-300 border-b-2 cursor-pointer whitespace-nowrap ${
                  isSelected 
                    ? 'text-white border-[#0055FF]' 
                    : 'text-white/40 hover:text-white border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content panel */}
        <div className="min-h-48 bg-[#080C16]/20 border border-[#001C44]/40 rounded-2xl p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'description' && (
              <motion.div
                key="description-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <h3 className="font-serif text-lg text-white font-medium mb-2 flex items-center gap-2">
                  <Info className="w-5 h-5 text-[#0055FF]" /> Specimen Overview
                </h3>
                <p className="text-sm text-white/70 leading-relaxed max-w-4xl">
                  {getDynamicDescription()}
                </p>
                <p className="text-sm text-white/70 leading-relaxed max-w-4xl mt-3">
                  Our Delhi cultivation and dispatch hub manages individual biological quarantine loops for each shipment batch. This ensures that every water body receives unique, targeted attention, rendering the final acclimated stock highly resilient, stress-resistant, and immediately compatible with home layouts.
                </p>
              </motion.div>
            )}

            {activeTab === 'care' && (
              <motion.div
                key="care-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="font-serif text-lg text-white font-medium mb-6 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-[#0055FF]" /> Recommended Care & Water Parameters
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div className="bg-[#000000] border border-[#001C44] rounded-xl p-4">
                    <span className="text-[10px] font-display text-white/30 uppercase tracking-widest block mb-1">pH Threshold</span>
                    <span className="text-base font-mono font-semibold text-white">{params.pH}</span>
                  </div>
                  <div className="bg-[#000000] border border-[#001C44] rounded-xl p-4">
                    <span className="text-[10px] font-display text-white/30 uppercase tracking-widest block mb-1">Temperature Range</span>
                    <span className="text-base font-mono font-semibold text-white">{params.temp}</span>
                  </div>
                  <div className="bg-[#000000] border border-[#001C44] rounded-xl p-4">
                    <span className="text-[10px] font-display text-white/30 uppercase tracking-widest block mb-1">Water Hardness</span>
                    <span className="text-base font-mono font-semibold text-white">{params.hardness || 'Soft - Medium'}</span>
                  </div>
                  <div className="bg-[#000000] border border-[#001C44] rounded-xl p-4">
                    <span className="text-[10px] font-display text-white/30 uppercase tracking-widest block mb-1">Temperament</span>
                    <span className="text-base font-medium text-[#0055FF]">{params.temperament}</span>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div>
                    <h4 className="text-xs font-display text-white uppercase tracking-wider mb-1.5">Dietary Protocol</h4>
                    <p className="text-sm text-white/60 leading-relaxed">{params.diet}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-display text-white uppercase tracking-wider mb-1.5">Acclimation Guidelines</h4>
                    <p className="text-sm text-white/60 leading-relaxed">
                      We highly recommend using the drip acclimation method over 45–60 minutes prior to tank introduction. This systematically equalizes osmotic pressure and temperature, shielding your new specimen from transition shock.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'shipping' && (
              <motion.div
                key="shipping-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <h3 className="font-serif text-lg text-white font-medium mb-2 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#0055FF]" /> Safe Packing & Doorstep Delivery Policy
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">
                  All living specimens are hand-picked and prepped for shipping 12 hours before dispatch. They are packed in professional, high-density, double-layered plastic bags filled with pristine conditioned water and 100% pure compressed oxygen.
                </p>
                <p className="text-sm text-white/70 leading-relaxed">
                  Our custom-molded Styrofoam transport coolers maintain constant ambient heat or cooling, adapted directly to regional weather forecasts using state-of-the-art seasonal gel packs.
                </p>
                <div className="bg-[#000000] border border-[#001C44] rounded-xl p-4 mt-4 inline-flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-xs text-white/80">
                    Backed by our <strong>100% Live Arrival Guarantee</strong>. In case of DOA, simply notify us with a photo of the unopened bag within 2 hours.
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
