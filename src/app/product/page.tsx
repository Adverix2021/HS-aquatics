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
  const [imageError, setImageError] = useState(false);
  const imageUrl = !imageError && (item.image || (item as any).imageUrl);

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
      className="w-full min-h-screen bg-transparent text-slate-800 py-4 animate-fade-in"
      id={`pdp-${item.id}`}
    >
      {/* 1. Breadcrumbs & Return CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-4">
        <nav aria-label="Breadcrumbs" className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <button onClick={onBack} className="hover:text-slate-800 transition-colors">Home</button>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <button onClick={onBack} className="hover:text-slate-800 transition-colors">Shop</button>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <span className="text-slate-500">{item.category}</span>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <span className="text-[#0A5F73] font-medium">{item.name}</span>
        </nav>

        <button 
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-display uppercase tracking-widest text-slate-500 hover:text-[#0A5F73] transition-all cursor-pointer group self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Return to Catalog</span>
        </button>
      </div>

      {/* 2. Main Dual-Column Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12">
        
        {/* Left Column: Premium Interactive Media Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl bg-slate-100 border border-slate-300 flex items-center justify-center overflow-hidden shadow-sm">
            {/* Subtle light streak */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0A5F73]/5 via-transparent to-transparent pointer-events-none" />
            
            {/* Main Specimen Artwork */}
            <motion.div
              key={selectedImageIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="w-full h-full flex items-center justify-center p-4"
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={item.name}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <FishIllustration category={item.category} name={item.name} className="w-full h-full transform hover:scale-105 transition-transform duration-700" />
              )}
            </motion.div>

            {/* Float badges on main image */}
            <span className="absolute top-4 left-4 bg-slate-200/95 border border-slate-300 text-[#0A5F73] text-[10px] font-display uppercase tracking-widest px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-[#0A5F73] animate-pulse" />
              Elite Specimen
            </span>

            {/* Custom stock indicators */}
            <span className={`absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-display uppercase tracking-widest font-semibold border shadow-sm ${
              item.inStock 
                ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600' 
                : 'bg-[#991B1B]/5 border-[#991B1B]/15 text-[#991B1B]'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${item.inStock ? 'bg-emerald-500' : 'bg-[#991B1B]'} animate-pulse`} />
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
                  className={`relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border transition-all duration-300 ${
                    isSelected 
                      ? 'border-[#0A5F73] shadow-sm bg-[#0A5F73]/10' 
                      : 'border-slate-300 hover:border-slate-400'
                  }`}
                  aria-label={`View specimen photo version ${idx + 1}`}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-2 opacity-65 hover:opacity-100 transition-opacity">
                    <FishIllustration category={item.category} name={item.name} className="w-12 h-12 transform scale-95" />
                  </div>
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#0A5F73]/5 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0A5F73]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Premium Buy Box */}
        <div className="lg:col-span-5 flex flex-col justify-between h-full bg-slate-100 border border-slate-300 shadow-sm rounded-2xl p-6 sm:p-8 animate-fade-in">
          <div>
            {/* Category / Collection Tag */}
            <span className="text-[10px] font-display uppercase tracking-[0.2em] text-[#0A5F73] font-semibold bg-[#0A5F73]/10 border border-[#0A5F73]/20 px-3 py-1 rounded-md self-start inline-block mb-4">
              {item.category} Curated Selection
            </span>

            {/* Title */}
            <h1 className="font-serif text-3xl sm:text-4xl text-[#0F172A] font-medium leading-tight tracking-tight mb-3">
              {item.name}
            </h1>

            {/* Size Metadata Badge */}
            {item.metadata ? (
              <span className="inline-flex items-center gap-1.5 bg-slate-200 border border-slate-300 text-slate-700 text-xs px-3 py-1.5 rounded-full font-mono mb-6">
                <Layers className="w-3.5 h-3.5 text-[#0A5F73]" />
                Size Spec: {item.metadata}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-400 text-xs px-3 py-1.5 rounded-full font-mono mb-6">
                Standard Scaping Size
              </span>
            )}

            {/* Pricing Section */}
            <div className="border-t border-b border-slate-100 py-5 mb-6 flex flex-col gap-2 bg-slate-50/30 p-4 rounded-xl">
              <div className="flex items-baseline gap-2">
                <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest">Single Unit:</span>
                <span className="text-3xl font-serif font-bold text-[#0F172A]">₹{item.price}</span>
                <span className="text-xs text-slate-500 font-mono">INR</span>
              </div>
              
              {/* Bulk Pricing Display */}
              {item.bulkPricing && (
                <div className="mt-2 text-xs text-[#0A5F73] font-semibold flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#0A5F73]" />
                  <span>
                    Bulk Offer: Get {item.bulkPricing.quantity} pcs for just ₹{item.bulkPricing.price} (Save ₹{(item.price * item.bulkPricing.quantity) - item.bulkPricing.price}!)
                  </span>
                </div>
              )}
            </div>

            {/* Key Quality Assurances */}
            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Passed strict 14-day anti-pathogen quarantine regimen.</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-600">
                <Truck className="w-4 h-4 text-[#0A5F73]" />
                <span>Insulated climate-packing with continuous gel/heat packs.</span>
              </div>
            </div>
          </div>

          {/* Quantity and CTA Container */}
          <div>
            {item.inStock ? (
              <div className="space-y-5">
                {/* Quantity Controls */}
                <div className="flex items-center justify-between bg-slate-200/60 border border-slate-300 rounded-xl p-4">
                  <span className="text-xs font-display uppercase tracking-wider text-slate-500">Select Quantity</span>
                  <div className="flex items-center gap-4 bg-slate-100 border border-slate-300 rounded-lg px-3 py-1.5">
                    <button 
                      onClick={() => handleQtyChange(-1)} 
                      className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer p-0.5"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-mono font-semibold text-slate-700">
                      {quantity}
                    </span>
                    <button 
                      onClick={() => handleQtyChange(1)} 
                      className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer p-0.5"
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
                    className="w-full py-4 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </AnimatedButton>

                  <AnimatedButton
                    onClick={handleBuyNowClick}
                    variant="secondary"
                    className="w-full py-4 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
                  >
                    Buy Now
                  </AnimatedButton>
                </div>
              </div>
            ) : (
              <div className="bg-[#991B1B]/5 border border-[#991B1B]/10 rounded-xl p-5 text-center">
                <p className="text-[#991B1B] text-xs font-display tracking-widest font-bold uppercase mb-2">
                  Observational Quarantine Active
                </p>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  This specific batch is currently undergoing our rigorous acclimatization cycle and is not ready for delivery.
                </p>
                <AnimatedButton
                  onClick={() => alert(`✉️ Waiting List Joined!\n\nWe will notify you immediately once this ${item.name} batch is cleared.`)}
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
      <div className="border-t border-slate-200 pt-10 mt-12">
        {/* Toggle tabs head */}
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto scrollbar-none">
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
                    ? 'text-slate-800 border-[#0A5F73]' 
                    : 'text-slate-400 hover:text-slate-700 border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content panel */}
        <div className="min-h-48 bg-slate-100 border border-slate-300 rounded-2xl p-6 sm:p-8 shadow-sm">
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
                <h3 className="font-serif text-lg text-[#0F172A] font-medium mb-2 flex items-center gap-2">
                  <Info className="w-5 h-5 text-[#0A5F73]" /> Specimen Overview
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
                  {getDynamicDescription()}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl mt-3">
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
                <h3 className="font-serif text-lg text-[#0F172A] font-medium mb-6 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-[#0A5F73]" /> Recommended Care & Water Parameters
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div className="bg-slate-200/60 border border-slate-300 rounded-xl p-4">
                    <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest block mb-1">pH Threshold</span>
                    <span className="text-base font-mono font-semibold text-[#0F172A]">{params.pH}</span>
                  </div>
                  <div className="bg-slate-200/60 border border-slate-300 rounded-xl p-4">
                    <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest block mb-1">Temperature Range</span>
                    <span className="text-base font-mono font-semibold text-[#0F172A]">{params.temp}</span>
                  </div>
                  <div className="bg-slate-200/60 border border-slate-300 rounded-xl p-4">
                    <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest block mb-1">Water Hardness</span>
                    <span className="text-base font-mono font-semibold text-[#0F172A]">{params.hardness || 'Soft - Medium'}</span>
                  </div>
                  <div className="bg-slate-200/60 border border-slate-300 rounded-xl p-4">
                    <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest block mb-1">Temperament</span>
                    <span className="text-base font-medium text-[#0A5F73]">{params.temperament}</span>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <h4 className="text-xs font-display text-slate-800 uppercase tracking-wider mb-1.5">Dietary Protocol</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{params.diet}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-display text-slate-800 uppercase tracking-wider mb-1.5">Acclimation Guidelines</h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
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
                <h3 className="font-serif text-lg text-[#0F172A] font-medium mb-2 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-[#0A5F73]" /> Safe Packing & Doorstep Delivery Policy
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  All living specimens are hand-picked and prepped for shipping 12 hours before dispatch. They are packed in professional, high-density, double-layered plastic bags filled with pristine conditioned water and 100% pure compressed oxygen.
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Our custom-molded Styrofoam transport coolers maintain constant ambient heat or cooling, adapted directly to regional weather forecasts using state-of-the-art seasonal gel packs.
                </p>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mt-4 inline-flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />
                  <span className="text-xs text-slate-700">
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
