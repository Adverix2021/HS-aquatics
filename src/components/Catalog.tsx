import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal, ArrowUpDown, Plus, Minus, Check, Sparkles, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { CatalogItem, PROCESSED_CATALOG } from '../lib/catalog';
import { subscribeProducts } from '../services/api';
import FishIllustration from './FishIllustrations';
import AnimatedButton from './AnimatedButton';

interface CatalogProps {
  currentSection: string; // 'Fish' | 'Shrimps' | 'Snails' | etc.
  onAddToCart: (item: CatalogItem, qty: number) => void;
}

export default function Catalog({ currentSection, onAddToCart }: CatalogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('All');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'name-asc'>('default');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(PROCESSED_CATALOG);
  const ITEMS_PER_PAGE = 15;

  // Real-time Firestore sync listener for storefront catalog
  useEffect(() => {
    const unsubscribe = subscribeProducts(
      { limit: 0 },
      (data) => {
        if (data.products && data.products.length > 0) {
          const mapped: CatalogItem[] = data.products.map((p) => ({
            id: p._id || p.id,
            name: p.title,
            category: p.category,
            price: p.price,
            image: p.imageUrl,
            size: p.size || p.scientificName,
            metadata: p.size || p.scientificName,
            inStock: p.stockQuantity !== undefined ? p.stockQuantity > 0 : true,
            description: p.description,
            careGuide: p.careGuide,
            shippingPolicy: p.shippingPolicy,
          }));
          setCatalogItems(mapped);
        }
      },
      (err) => {
        console.error('Storefront live catalog subscription error:', err?.code || err?.message, err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [currentSection, searchTerm, selectedSubcategory, sortBy]);

  // 1. Filter items based on the active main section
  const sectionItems = useMemo(() => {
    return catalogItems.filter((item) => {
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
      return cat === currentSection.toLowerCase();
    });
  }, [currentSection, catalogItems]);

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

  const totalPages = Math.ceil(filteredAndSortedItems.length / ITEMS_PER_PAGE);
  const activePage = Math.min(currentPage, Math.max(1, totalPages));

  const paginatedItems = useMemo(() => {
    const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedItems, activePage]);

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
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 border border-slate-200/40 px-2.5 py-1 rounded-md">
          <Tag className="w-3 h-3 text-blue-600" />
          Bundle Offer Available
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-600 bg-blue-50 border border-blue-100/80 px-2.5 py-1 rounded-md shadow-sm">
        <Sparkles className="w-3 h-3 text-blue-600" />
        Save ₹{savings} on {quantity} pcs
      </span>
    );
  };

  return (
    <div className="w-full">
      {/* Category Header */}
      <div className="mb-12 text-center sm:text-left">
        <div className="flex items-center justify-center sm:justify-start gap-3 mb-3">
          <span className="h-[1.5px] w-8 bg-blue-600/50"></span>
          <span className="text-xs font-display tracking-[0.25em] text-blue-600 uppercase font-bold">HS Aquatics Catalog</span>
        </div>
        <h2 className="font-serif text-3.5xl sm:text-4xl text-slate-900 font-medium tracking-tight">
          Luxury {currentSection} Collection
        </h2>
        <p className="mt-3 text-sm text-slate-600 max-w-xl leading-relaxed">
          Ethically sourced, carefully acclimated, and shipped via climate-controlled air transport to guarantee peak health and vitality.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${currentSection.toLowerCase()}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl py-2.5 pl-11 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition-all duration-300 shadow-inner"
          />
        </div>

        {/* Sort */}
        <div className="relative md:col-span-4">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-inner">
            <ArrowUpDown className="w-4 h-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-transparent text-xs text-slate-700 uppercase tracking-wider font-display font-medium border-none outline-none cursor-pointer"
            >
              <option value="default" className="bg-white text-slate-800">Default Sorting</option>
              <option value="price-asc" className="bg-white text-slate-800">Price: Low to High</option>
              <option value="price-desc" className="bg-white text-slate-800">Price: High to Low</option>
              <option value="name-asc" className="bg-white text-slate-800">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Count Indicator */}
        <div className="md:col-span-3 text-right text-xs font-mono text-slate-500 tracking-widest uppercase">
          {filteredAndSortedItems.length} species found
        </div>
      </div>

      {/* Subcategory Pill Filters (Only applicable for Fish, as it contains multiple subcategories) */}
      {subcategories.length > 2 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-10 scrollbar-none">
          {subcategories.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubcategory(sub)}
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-display font-medium uppercase tracking-widest transition-all duration-300 border ${
                selectedSubcategory === sub
                  ? 'bg-blue-600 text-white border-transparent shadow-[0_4px_12px_rgba(0,85,255,0.15)]'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50/30 shadow-sm'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Catalog Grid */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm tracking-wider">No exquisite specimens match your search parameters.</p>
          <button 
            onClick={() => { setSearchTerm(''); setSelectedSubcategory('All'); }} 
            className="mt-4 px-4 py-2 bg-white border border-slate-200 hover:bg-blue-50 text-slate-700 text-xs font-display tracking-widest uppercase rounded-xl transition-all cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 xs:gap-4 sm:gap-6">
            {paginatedItems.map((item) => {
              const qty = getQty(item.id);
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="group relative bg-slate-100 rounded-2xl border border-slate-300 hover:border-blue-500 shadow-sm hover:shadow-[0_8px_30px_rgba(0,85,255,0.08)] transition-all duration-500 overflow-hidden flex flex-col justify-between"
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
                    <div className="relative h-28 xs:h-36 sm:h-48 bg-gradient-to-br from-blue-100/40 via-slate-100 to-blue-100/20 flex items-center justify-center overflow-hidden border-b border-slate-300">
                      {/* Background accent glow */}
                      <div className="absolute inset-0 bg-gradient-to-t from-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      
                      {/* Illustration representation */}
                      <FishIllustration category={item.category} name={item.name} className="w-20 h-20 xs:w-28 xs:h-28 sm:w-36 sm:h-36 transform group-hover:scale-105 transition-transform duration-500" />
   
                      {/* Left top category badge */}
                      <span className="absolute top-1.5 left-1.5 xs:top-3 xs:left-3 bg-slate-200 border border-slate-300 text-slate-700 text-[8px] xs:text-[9px] font-display uppercase tracking-widest px-1.5 py-0.5 rounded">
                        {item.category}
                      </span>
   
                      {/* Right top stock/live status badge */}
                      <span className={`absolute top-1.5 right-1.5 xs:top-3 xs:right-3 flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] font-display uppercase tracking-widest font-semibold border bg-slate-100/90 border-slate-300 shadow-sm`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${item.inStock ? 'bg-emerald-600' : 'bg-[#D00000]'} animate-pulse`}></span>
                        {item.inStock ? 'In Stock' : 'Out'}
                      </span>
                    </div>
   
                    {/* Body Info */}
                    <div className="p-2.5 xs:p-4 sm:p-6">
                      {/* Title */}
                      <h3 className="font-serif text-xs xs:text-sm sm:text-lg text-slate-800 group-hover:text-blue-600 transition-colors duration-300 tracking-wide line-clamp-1">
                        {item.name}
                      </h3>
   
                      {/* Size metadata if available */}
                      {item.metadata ? (
                        <p className="text-[9px] xs:text-[10px] sm:text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          Size: {item.metadata}
                        </p>
                      ) : (
                        <p className="text-[9px] xs:text-[10px] sm:text-xs text-slate-400 mt-1 italic">Standard Size Specimen</p>
                      )}
   
                      {/* Price and Bulk Info */}
                      <div className="mt-2.5 sm:mt-4 flex flex-col gap-1 sm:gap-1.5">
                        <div className="flex items-baseline gap-1 sm:gap-2">
                          <span className="text-sm xs:text-base sm:text-2xl font-serif text-slate-800">₹{item.price}</span>
                          <span className="text-[8px] xs:text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-widest font-mono">INR</span>
                        </div>
                        
                        {/* Bulk Pricing Promo */}
                        <div className="h-4 sm:h-5 flex items-center">
                          {renderBulkOfferBadge(item)}
                        </div>
                      </div>
                    </div>
                  </a>
   
                  {/* Bottom Interactive Area */}
                  <div className="p-2.5 xs:p-4 sm:p-6 pt-3 sm:pt-4 border-t border-slate-300 bg-slate-200/40 flex flex-col xs:flex-row items-stretch xs:items-center justify-between gap-2.5 sm:gap-3">
                    {/* Quantity controls */}
                    <div className="flex items-center justify-between xs:justify-start bg-slate-100 border border-slate-300 rounded-xl px-2 py-1 xs:py-1.5 shadow-sm w-full xs:w-auto">
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateQty(item.id, -1); }}
                        className="p-1 text-slate-500 hover:text-slate-800 transition-all cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-slate-300/50"
                        disabled={!item.inStock}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-mono text-slate-700 font-semibold select-none">
                        {qty}
                      </span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); updateQty(item.id, 1); }}
                        className="p-1 text-slate-500 hover:text-slate-800 transition-all cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-slate-300/50"
                        disabled={!item.inStock}
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
   
                    {/* Add to Cart button */}
                    <AnimatedButton
                      onClick={() => {
                        onAddToCart(item, qty);
                      }}
                      disabled={!item.inStock}
                      variant="primary"
                      className="w-full xs:flex-1 text-[11px] py-3 px-3 rounded-xl font-bold tracking-wider uppercase h-11 flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>Add to Cart</span>
                    </AnimatedButton>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-8 sm:mt-12 flex flex-col xs:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-sm">
              <div className="text-[10px] sm:text-xs font-mono text-slate-500 tracking-wider uppercase text-center xs:text-left">
                Showing {Math.min((activePage - 1) * ITEMS_PER_PAGE + 1, filteredAndSortedItems.length)}–{Math.min(activePage * ITEMS_PER_PAGE, filteredAndSortedItems.length)} of {filteredAndSortedItems.length} specimens
              </div>
              
              <div className="flex items-center gap-1 sm:gap-1.5 select-none">
                <button
                  onClick={() => {
                    if (currentPage > 1) {
                      setCurrentPage(currentPage - 1);
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }
                  }}
                  disabled={activePage === 1}
                  className="p-1.5 sm:p-2 bg-slate-50 border border-slate-200 hover:border-blue-400 disabled:opacity-40 rounded-lg sm:rounded-xl text-slate-600 hover:text-blue-600 transition-all cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  const isCurrent = page === activePage;
                  return (
                    <button
                      key={page}
                      onClick={() => {
                        setCurrentPage(page);
                        window.scrollTo({ top: 300, behavior: 'smooth' });
                      }}
                      className={`w-7 h-7 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-display tracking-wider font-semibold transition-all border cursor-pointer ${
                        isCurrent
                          ? 'bg-blue-600 border-transparent text-white shadow-[0_4px_12px_rgba(0,85,255,0.15)]'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-400 hover:bg-blue-50/30'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}

                <button
                  onClick={() => {
                    if (currentPage < totalPages) {
                      setCurrentPage(currentPage + 1);
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }
                  }}
                  disabled={activePage === totalPages}
                  className="p-1.5 sm:p-2 bg-slate-50 border border-slate-200 hover:border-blue-400 disabled:opacity-40 rounded-lg sm:rounded-xl text-slate-600 hover:text-blue-600 transition-all cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
