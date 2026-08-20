import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, SlidersHorizontal, ArrowUpDown, Plus, Minus, Check, Sparkles, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { CatalogItem, PROCESSED_CATALOG } from '../lib/catalog';
import { subscribeProducts } from '../services/api';
import ProductCard from './ProductCard';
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
            offerPrice: p.offerPrice,
            image: p.imageUrl || p.image || (Array.isArray(p.images) && p.images[0]) || (p as any).specimenImage || '',
            images: Array.isArray(p.images) ? p.images : (p.imageUrl ? [p.imageUrl] : []),
            size: p.size || p.scientificName,
            sizes: p.sizes || (p.category === 'Merchandise' ? ['S', 'M', 'L', 'XL'] : undefined),
            metadata: p.size || p.scientificName,
            inStock: p.stockQuantity !== undefined ? p.stockQuantity > 0 : true,
            description: p.description,
            careGuide: p.careGuide,
            shippingPolicy: p.shippingPolicy,
            hasBulkDiscount: Boolean(p.hasBulkDiscount),
            bulkQuantity: p.bulkQuantity ? Number(p.bulkQuantity) : undefined,
            discountAmount: p.discountAmount !== undefined ? Number(p.discountAmount) : (p.bulkDiscountAmount !== undefined ? Number(p.bulkDiscountAmount) : undefined),
            bulkDiscountAmount: p.bulkDiscountAmount !== undefined ? Number(p.bulkDiscountAmount) : (p.discountAmount !== undefined ? Number(p.discountAmount) : undefined),
            bulkDiscountPercentage: p.bulkDiscountPercentage ? Number(p.bulkDiscountPercentage) : undefined,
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
      const cat = (item.category ?? '').toLowerCase();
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
      return cat === (currentSection ?? '').toLowerCase();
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
      const term = (searchTerm ?? '').toLowerCase();
      result = result.filter(
        item => 
          (item.name ?? '').toLowerCase().includes(term) || 
          (item.category ?? '').toLowerCase().includes(term)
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
          Ethically sourced and shipped via climate-controlled packaging to guarantee peak health and vitality.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        {/* Search */}
        <div className="relative md:col-span-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder={`Search ${(currentSection ?? '').toLowerCase()}...`}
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
                <ProductCard
                  key={item.id}
                  item={item}
                  quantity={qty}
                  onQtyChange={(delta) => updateQty(item.id, delta)}
                  onAddToCart={onAddToCart}
                />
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
