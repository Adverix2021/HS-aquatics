import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal, ArrowUpDown, Plus, Minus, Check, Sparkles, Tag } from 'lucide-react';
import { CatalogItem, PROCESSED_CATALOG } from '../lib/catalog';
import FishIllustration from './FishIllustrations';

interface CatalogProps {
  currentSection: string; // 'Fish' | 'Shrimps' | 'Snails' | etc.
  onAddToCart: (item: CatalogItem, qty: number) => void;
}

export default function Catalog({ currentSection, onAddToCart }: CatalogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('All');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'name-asc'>('default');
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // 1. Filter items based on the active main section
  const sectionItems = useMemo(() => {
    return PROCESSED_CATALOG.filter((item) => {
      const cat = item.category.toLowerCase();
      if (currentSection === 'Fish') {
        // Anything that is not shrimps or snails is listed under fish in our inventory
        return cat !== 'shrimps' && cat !== 'snails';
      }
      if (currentSection === 'Shrimps') {
        return cat === 'shrimps';
      }
      if (currentSection === 'Snails') {
        return cat === 'snails';
      }
      return false;
    });
  }, [currentSection]);

  // 2. Identify available subcategories for the sub-menu filters
  const subcategories = useMemo(() => {
    const list = new Set<string>();
    sectionItems.forEach(item => list.add(item.category));
    return ['All', ...Array.from(list)];
  }, [sectionItems]);

  // 3. Filter and sort logic
  const filteredAndSortedItems = useMemo(() => {
    let result = [...sectionItems];

    // Filter by subcategory
    if (selectedSubcategory !== 'All') {
      result = result.filter(item => item.category === selectedSubcategory);
    }

    // Filter by search text
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        item => 
          item.name.toLowerCase().includes(term) || 
          item.category.toLowerCase().includes(term)
      );
    }

    // Sort items
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [sectionItems, selectedSubcategory, searchTerm, sortBy]);

  // Handle quantity changes for individual cards
  const updateQty = (itemId: string, delta: number) => {
    setQuantities(prev => {
      const current = prev[itemId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const getQty = (itemId: string) => quantities[itemId] || 1;

  // Render a clean notification for bulk discounts
  const renderBulkOfferBadge = (item: CatalogItem) => {
    if (!item.bulkPricing) return null;
    const { quantity, price } = item.bulkPricing;
    const originalPrice = item.price * quantity;
    const savings = originalPrice - price;

    if (savings <= 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white/50 bg-white/5 px-2 py-0.5 rounded">
          <Tag className="w-3 h-3 text-[#0055FF]" />
          Bundle Offer Available
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0055FF] bg-[#0055FF]/10 border border-[#0055FF]/20 px-2 py-0.5 rounded shadow-[0_0_10px_rgba(0,85,255,0.05)]">
        <Sparkles className="w-3 h-3 text-[#0055FF]" />
        Save ₹{savings} on {quantity} pcs
      </span>
    );
  };

  return (
    <div className="w-full">
      {/* Category Header */}
      <div className="mb-10 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
          <span className="h-[2px] w-8 bg-gradient-to-r from-[#0055FF] to-transparent"></span>
          <span className="text-xs font-display tracking-[0.3em] text-[#0055FF] uppercase font-bold">HS Aquatics Catalog</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl text-white font-semibold">
          Luxury {currentSection} Collection
        </h2>
        <p className="mt-2 text-sm text-white/40 max-w-xl">
          Ethically sourced, carefully acclimated, and shipped via climate-controlled air transport to guarantee peak health and vitality.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#16171A] p-4 rounded-2xl border border-white/5">
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/30" />
          <input
            type="text"
            placeholder={`Search ${currentSection.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#000000] border border-[#001C44] focus:border-[#0055FF]/40 rounded-xl py-2.5 pl-11 pr-4 text-sm text-white placeholder-white/30 outline-none transition-all duration-300"
          />
        </div>

        {/* Sort */}
        <div className="relative md:col-span-4">
          <div className="flex items-center gap-2 bg-[#0B0B0C] border border-white/5 rounded-xl px-3.5 py-2.5">
            <ArrowUpDown className="w-4 h-4 text-white/30" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-transparent text-xs text-white/80 uppercase tracking-wider font-display font-medium border-none outline-none cursor-pointer"
            >
              <option value="default" className="bg-[#16171A]">Default Sorting</option>
              <option value="price-asc" className="bg-[#16171A]">Price: Low to High</option>
              <option value="price-desc" className="bg-[#16171A]">Price: High to Low</option>
              <option value="name-asc" className="bg-[#16171A]">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Count Indicator */}
        <div className="md:col-span-3 text-right text-xs font-mono text-white/30 tracking-widest uppercase">
          {filteredAndSortedItems.length} species found
        </div>
      </div>

      {/* Subcategory Pill Filters (Only applicable for Fish, as it contains multiple subcategories) */}
      {subcategories.length > 2 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {subcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubcategory(sub)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-display font-medium uppercase tracking-wider transition-all duration-300 ${
                selectedSubcategory === sub
                  ? 'bg-gradient-to-r from-[#0055FF]/90 to-[#0055FF] text-white shadow-[0_0_15px_rgba(0,85,255,0.25)] border-none'
                  : 'bg-[#080C16] border border-[#001C44] text-white/60 hover:text-white hover:border-[#0055FF]/30'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Catalog Grid */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-20 bg-[#080C16] rounded-2xl border border-[#001C44]">
          <p className="text-white/40 text-sm tracking-wider">No exquisite specimens match your search parameters.</p>
          <button 
            onClick={() => { setSearchTerm(''); setSelectedSubcategory('All'); }} 
            className="mt-4 px-4 py-2 bg-[#000000] border border-[#001C44] hover:border-[#0055FF]/30 text-white text-xs font-display tracking-widest uppercase rounded-xl transition-all"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedItems.map((item) => {
            const qty = getQty(item.id);
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="group relative bg-[#080C16] rounded-2xl border border-[#001C44] hover:border-[#0055FF]/30 transition-all duration-500 overflow-hidden flex flex-col justify-between"
              >
                {/* Visual Top Area Wrapped in Link */}
                <a
                  href={`#/product/${item.id}`}
                  onClick={(e) => {
                    if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      window.location.hash = `#/product/${item.id}`;
                    }
                  }}
                  className="cursor-pointer block group"
                >
                  <div className="relative h-48 bg-[#000000]/40 flex items-center justify-center overflow-hidden border-b border-[#001C44]">
                    {/* Background accent glow */}
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent to-[#0055FF]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Illustration representation */}
                    <FishIllustration category={item.category} className="w-40 h-40 transform group-hover:scale-105 transition-transform duration-500" />

                    {/* Left top category badge */}
                    <span className="absolute top-4 left-4 bg-[#080C16]/80 border border-[#001C44] text-white/60 text-[9px] font-display uppercase tracking-widest px-2.5 py-1 rounded-md">
                      {item.category}
                    </span>

                    {/* Right top stock/live status badge */}
                    <span className={`absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[9px] font-display uppercase tracking-widest font-semibold border ${
                      item.inStock 
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                        : 'bg-[#D00000]/10 border-[#D00000]/20 text-[#D00000]'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${item.inStock ? 'bg-emerald-400' : 'bg-[#D00000]'} animate-pulse`}></span>
                      {item.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  {/* Body Info */}
                  <div className="p-5">
                    {/* Title */}
                    <h3 className="font-serif text-lg text-white font-medium group-hover:text-[#0055FF] transition-colors duration-300">
                      {item.name}
                    </h3>

                    {/* Size metadata if available */}
                    {item.metadata ? (
                      <p className="text-xs text-[#9CA3AF] mt-1 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0055FF]" />
                        Size: {item.metadata}
                      </p>
                    ) : (
                      <p className="text-xs text-white/20 mt-1 italic">Standard Size Specimen</p>
                    )}

                    {/* Price and Bulk Info */}
                    <div className="mt-4 flex flex-col gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-serif text-white">₹{item.price}</span>
                        <span className="text-[10px] text-white/30 uppercase tracking-widest font-mono">INR per unit</span>
                      </div>
                      
                      {/* Bulk Pricing Promo */}
                      <div className="h-6 flex items-center">
                        {renderBulkOfferBadge(item)}
                      </div>
                    </div>
                  </div>
                </a>

                {/* Bottom Interactive Area */}
                <div className="p-5 pt-0 border-t border-[#001C44] bg-[#000000]/20 flex items-center justify-between gap-3">
                  {/* Quantity controls */}
                  <div className="flex items-center bg-[#000000] border border-[#001C44] rounded-xl px-2.5 py-1.5">
                    <button 
                      onClick={() => updateQty(item.id, -1)}
                      className="p-1 text-white/40 hover:text-white transition-all"
                      disabled={!item.inStock}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-mono text-white/80">
                      {qty}
                    </span>
                    <button 
                      onClick={() => updateQty(item.id, 1)}
                      className="p-1 text-white/40 hover:text-white transition-all"
                      disabled={!item.inStock}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Add to Cart button */}
                  <button
                    onClick={() => {
                      onAddToCart(item, qty);
                      // Visual feedback or reset qty
                    }}
                    disabled={!item.inStock}
                    className="flex-1 bg-gradient-to-r from-[#0055FF]/90 to-[#0055FF] hover:from-[#0055FF] hover:to-[#0055FF]/90 text-white text-xs font-display tracking-widest font-semibold uppercase py-3 px-4 rounded-xl transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,85,255,0.15)] hover:shadow-[0_0_20px_rgba(0,85,255,0.3)]"
                  >
                    Add to Cart
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
