import React from 'react';
import { motion } from 'motion/react';
import { Tag, Sparkles, Plus, Bell } from 'lucide-react';
import { CatalogItem } from '../src/lib/catalog';
import FishIllustration from '../src/components/FishIllustrations';
import AnimatedButton from './AnimatedButton';

interface ProductCardProps {
  key?: string | number;
  item: CatalogItem;
  quantity: number;
  onQtyChange: (delta: number) => void;
  onAddToCart: (item: CatalogItem, qty: number) => void;
}

export default function ProductCard({ item, quantity, onQtyChange, onAddToCart }: ProductCardProps) {
  const renderBulkOfferBadge = () => {
    if (!item.bulkPricing) return null;
    const { quantity: bulkQty, price: bulkPrice } = item.bulkPricing;
    const originalPrice = item.price * bulkQty;
    const savings = originalPrice - bulkPrice;

    if (savings <= 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white/50 bg-white/5 px-2 py-0.5 rounded">
          <Tag className="w-3 h-3 text-[#0055FF]" />
          Bundle Available
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0055FF] bg-[#0055FF]/10 border border-[#001C44] px-2 py-0.5 rounded shadow-[0_0_10px_rgba(0,85,255,0.05)]">
        <Sparkles className="w-3 h-3 text-[#0055FF]" />
        Save ₹{savings} on {bulkQty} pcs
      </span>
    );
  };

  const handleJoinWaitingList = (e: React.MouseEvent) => {
    e.stopPropagation();
    alert(`✉️ Waiting List Joined!\n\nWe have recorded your interest for: ${item.name}.\nOur import team will notify you as soon as the next shipment passes quarantine observation.`);
  };

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-[#080C16]/50 border border-[#001C44] hover:bg-[#080C16]/70 hover:border-[#0055FF]/40 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,85,255,0.15)]"
      id={`product-card-${item.id}`}
    >
      {/* Visual Header / Illustration Wrapped in Routing link */}
      <a
        href={`#/product/${item.id}`}
        onClick={(e) => {
          // Only intercept left clicks without modifier keys
          if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            window.location.hash = `#/product/${item.id}`;
          }
        }}
        className="relative h-44 bg-gradient-to-br from-[#0055FF]/10 via-transparent to-[#0055FF]/10 bg-[length:150%_150%] bg-[position:0%_0%] group-hover:bg-[position:100%_100%] transition-all duration-500 flex items-center justify-center overflow-hidden border-b border-white/5 cursor-pointer block"
      >
        {/* Subtle shine effect overlay */}
        <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-[150%] group-hover:translate-x-[250%] transition-transform duration-1000 ease-out pointer-events-none" />

        {/* Background glow on card hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-[#0055FF]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        
        {/* Animated animal representation */}
        <FishIllustration category={item.category} className="w-36 h-36 transform group-hover:scale-105 transition-transform duration-500" />

        {/* Category Label */}
        <span className="absolute top-3 left-3 bg-white/5 border border-white/10 text-white/60 text-[9px] font-display uppercase tracking-widest px-2 py-0.5 rounded">
          {item.category}
        </span>

        {/* Stock Status Badge */}
        <span className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-display uppercase tracking-widest font-semibold bg-black/40 border border-white/10">
          <span className={`w-1.5 h-1.5 rounded-full ${item.inStock ? 'bg-[#0055FF]' : 'bg-[#D00000]'} animate-pulse`} />
          <span className={item.inStock ? 'text-white/80' : 'text-[#D00000]'}>
            {item.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </span>

        {/* Out of stock cover overlay */}
        {!item.inStock && (
          <div className="absolute inset-0 bg-[#0B0B0C]/85 flex flex-col items-center justify-center p-4 text-center z-10" onClick={(e) => e.preventDefault()}>
            <p className="text-[#D00000] text-[10px] font-display tracking-widest font-bold uppercase mb-3 px-3 py-1 bg-[#D00000]/10 border border-[#D00000]/20 rounded-md">
              Awaiting Quarantine Clearance
            </p>
            <AnimatedButton
              onClick={handleJoinWaitingList}
              variant="danger"
              className="px-3.5 py-2 text-[9px]"
            >
              <Bell className="w-3 h-3" />
              Join Waiting List
            </AnimatedButton>
          </div>
        )}
      </a>

      {/* Details Box */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <a
          href={`#/product/${item.id}`}
          onClick={(e) => {
            if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              window.location.hash = `#/product/${item.id}`;
            }
          }}
          className="cursor-pointer block flex-1 group"
        >
          <h3 className="font-serif text-base text-white font-semibold line-clamp-1 group-hover:text-[#0055FF] transition-colors duration-300">
            {item.name}
          </h3>

          {/* Size / Metadata */}
          {item.metadata ? (
            <p className="text-xs text-[#9CA3AF] mt-1 flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-[#0055FF]" />
              Size: {item.metadata}
            </p>
          ) : (
            <p className="text-xs text-white/20 mt-1 italic">Standard Size Specimen</p>
          )}

          {/* Pricing Row */}
          <div className="mt-4 flex flex-col gap-1.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-bold text-[#0055FF]">₹{item.price}</span>
              <span className="text-[9px] text-white/30 uppercase tracking-widest font-mono">INR per unit</span>
            </div>
            
            {/* Bulk Offer Area */}
            <div className="h-5 flex items-center">
              {renderBulkOfferBadge()}
            </div>
          </div>
        </a>

        {/* Action Controls */}
        <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between gap-2">
          {/* Quantity selector */}
          <div className="flex items-center bg-[#0B0B0C] border border-white/10 rounded-xl px-2 py-1 scale-95 origin-left">
            <button
              onClick={() => onQtyChange(-1)}
              disabled={!item.inStock}
              className="p-1 text-white/40 hover:text-white disabled:opacity-20 transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
              </svg>
            </button>
            <span className="w-6 text-center text-xs font-mono text-white/80">
              {quantity}
            </span>
            <button
              onClick={() => onQtyChange(1)}
              disabled={!item.inStock}
              className="p-1 text-white/40 hover:text-white disabled:opacity-20 transition-all"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* Purchase button */}
          <AnimatedButton
            onClick={() => onAddToCart(item, quantity)}
            disabled={!item.inStock}
            variant="primary"
            className="flex-1 text-[10px] py-2.5 px-3 rounded-xl"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Cart
          </AnimatedButton>
        </div>
      </div>
    </motion.div>
  );
}
