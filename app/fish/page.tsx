import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  SlidersHorizontal, 
  X, 
  Filter, 
  RefreshCw, 
  Search, 
  HelpCircle,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { CatalogItem, getItemsByCategory, PROCESSED_CATALOG } from '../../src/lib/catalog';
import ProductCard from '../../src/components/ProductCard';

// Exact 18 subcategories requested by user, alphabetized
const ALLOWED_SUBCATEGORIES = [
  'Algae Eaters',
  'Angels',
  'Barbs',
  'Betta',
  'Corydoras',
  'Dollar',
  'Flowerhorn',
  'Goby',
  'Gourami',
  'Killifish',
  'Livebearers',
  'Loach',
  'Pleco',
  'Rainbow',
  'Rasbora',
  'Shrimps',
  'Snails',
  'Tetra'
].sort();

interface FishPageProps {
  onAddToCart?: (item: CatalogItem, qty: number) => void;
}

export default function FishPage({ onAddToCart }: FishPageProps) {
  // 1. Sidebar open/closed state with localStorage persistence
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('hs-aquatics-sidebar-expanded');
      return saved !== null ? JSON.parse(saved) : true;
    }
    return true;
  });

  // Sync sidebar state to localStorage
  useEffect(() => {
    localStorage.setItem('hs-aquatics-sidebar-expanded', JSON.stringify(isSidebarOpen));
  }, [isSidebarOpen]);

  // 2. Filter states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  // 3. Fetch fish items using getItemsByCategory('Fish')
  const baseFishItems = useMemo(() => {
    return getItemsByCategory('Fish');
  }, []);

  // 4. Filtering logic
  const filteredItems = useMemo(() => {
    let items = [...baseFishItems];

    // If categories are selected, filter by matching categories
    // "selecting multiple categories shows union of items"
    // Since Shrimps/Snails can be selected but are not under baseFishItems,
    // we match selected categories against the full PROCESSED_CATALOG as well
    if (selectedCategories.length > 0) {
      items = PROCESSED_CATALOG.filter(item => 
        selectedCategories.some(cat => cat.toLowerCase() === item.category.toLowerCase())
      );
    }

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const term = searchQuery.toLowerCase();
      items = items.filter(
        item => 
          item.name.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term)
      );
    }

    // Filter by stock if applicable
    if (inStockOnly) {
      items = items.filter(item => item.inStock);
    }

    return items;
  }, [baseFishItems, selectedCategories, searchQuery, inStockOnly]);

  // Handle local Cart persistence if no global onAddToCart is passed
  const handleAddToCart = (item: CatalogItem, qty: number) => {
    if (onAddToCart) {
      onAddToCart(item, qty);
    } else {
      // Standalone mode cart handler
      try {
        const saved = localStorage.getItem('hs-aquatics-cart');
        let cart = saved ? JSON.parse(saved) : [];
        const existingIndex = cart.findIndex((i: any) => i.item.id === item.id);
        if (existingIndex > -1) {
          cart[existingIndex].quantity += qty;
        } else {
          cart.push({ item, quantity: qty });
        }
        localStorage.setItem('hs-aquatics-cart', JSON.stringify(cart));
        window.dispatchEvent(new Event('storage')); // trigger update
        alert(`✨ Success!\n\nAdded ${qty}x ${item.name} to your Booking Bag.`);
      } catch (e) {
        console.error('Error adding to local storage cart', e);
      }
    }
  };

  const handleQtyChange = (itemId: string, delta: number) => {
    setQuantities(prev => {
      const current = prev[itemId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [itemId]: next };
    });
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category) 
        : [...prev, category]
    );
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setSearchQuery('');
    setInStockOnly(false);
  };

  // Keyboard support for sidebar closing on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && window.innerWidth < 1024 && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  return (
    <div className="w-full min-h-screen bg-[#000000] text-white py-6 flex flex-col">
      
      {/* Header Panel */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#0055FF] font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>India's Premium Livestock</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Fish Catalog Curations
          </h1>
          <p className="text-xs text-white/40 mt-1 max-w-xl">
            Select high-grade, meticulously quarantined specimens. Filter by precise subcategories to design your masterwork aquascape.
          </p>
        </div>

        {/* Floating/Action controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsSidebarOpen(prev => !prev)}
            aria-expanded={isSidebarOpen}
            aria-controls="fish-sidebar"
            aria-label={isSidebarOpen ? "Collapse sidebar filters" : "Expand sidebar filters"}
            className="flex items-center gap-2 bg-[#16171A] hover:bg-[#1f2024] border border-white/10 hover:border-[#0055FF]/30 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all"
          >
            <SlidersHorizontal className="w-4 h-4 text-[#0055FF]" />
            <span>{isSidebarOpen ? "Hide Filters" : "Show Filters"}</span>
          </button>
        </div>
      </div>

      {/* Main Container Layout */}
      <div className="flex-1 flex flex-col lg:flex-row gap-8 relative items-start">
        
        {/* Accessible Collapsible Sidebar */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.aside
              id="fish-sidebar"
              role="complementary"
              aria-label="Fish Subcategories"
              initial={{ width: 0, opacity: 0, marginRight: 0 }}
              animate={{ width: 280, opacity: 1, marginRight: 32 }}
              exit={{ width: 0, opacity: 0, marginRight: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-full lg:w-[280px] shrink-0 bg-[#080C16] border border-[#001C44] rounded-2xl p-5 overflow-hidden flex flex-col self-stretch"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-5">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#0055FF]" />
                  <h2 className="font-serif text-base font-semibold text-white">Subcategories</h2>
                </div>
                {(selectedCategories.length > 0 || searchQuery !== '' || inStockOnly) && (
                  <button
                    onClick={clearAllFilters}
                    className="text-[10px] text-[#0055FF] hover:text-white uppercase tracking-wider font-semibold transition-colors flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reset
                  </button>
                )}
              </div>

              {/* In-sidebar Search */}
              <div className="relative mb-5">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  placeholder="Search species..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#000000] border border-[#001C44] focus:border-[#0055FF]/40 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-white/30 outline-none transition-all duration-300"
                />
              </div>

              {/* Subcategories Scroll list */}
              <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[420px] pr-1 scrollbar-thin scrollbar-thumb-white/10">
                {ALLOWED_SUBCATEGORIES.map((category) => {
                  const isChecked = selectedCategories.includes(category);
                  return (
                    <label
                      key={category}
                      className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition-all duration-200 border ${
                        isChecked 
                          ? 'bg-[#0055FF]/5 border-[#0055FF]/30 text-white' 
                          : 'bg-[#000000]/40 border-transparent hover:border-[#001C44] text-white/60 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCategory(category)}
                          className="w-4 h-4 rounded border-white/10 bg-[#000000] text-[#0055FF] focus:ring-[#0055FF] focus:ring-offset-[#080C16] focus:ring-2 cursor-pointer accent-[#0055FF]"
                        />
                        <span className="text-xs font-medium tracking-wide">{category}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* In stock switch */}
              <div className="pt-4 border-t border-white/5 mt-5">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-xs text-white/60 group-hover:text-white transition-colors">In-Stock Only</span>
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-white/10 bg-[#000000] text-[#0055FF] focus:ring-[#0055FF] cursor-pointer accent-[#0055FF]"
                  />
                </label>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Results Grid Panel */}
        <div className="flex-1 w-full">
          {/* Active filter badges display */}
          {selectedCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-[10px] font-display text-white/30 uppercase tracking-widest mr-1">Active:</span>
              {selectedCategories.map(cat => (
                <span 
                  key={cat} 
                  className="inline-flex items-center gap-1.5 bg-[#0055FF]/10 border border-[#001C44] text-white text-xs px-2.5 py-1 rounded-full font-medium"
                >
                  {cat}
                  <button 
                    onClick={() => toggleCategory(cat)}
                    className="text-white/40 hover:text-white"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button 
                onClick={() => setSelectedCategories([])}
                className="text-[10px] text-white/40 hover:text-white underline underline-offset-2 ml-1"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Catalog Count Banner */}
          <div className="mb-6 flex justify-between items-center text-xs text-white/40 font-mono">
            <span>SHOWING {filteredItems.length} OF {selectedCategories.length > 0 ? 'UNION FILTERED' : baseFishItems.length} SELECTIONS</span>
            <span>CLIMATE PACKING COMPLIANT</span>
          </div>

          {/* Grid View */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 bg-[#080C16] rounded-2xl border border-[#001C44] flex flex-col items-center justify-center p-6">
              <HelpCircle className="w-12 h-12 text-white/10 mb-4" />
              <h3 className="font-serif text-lg text-white">No specimens found</h3>
              <p className="text-xs text-white/40 mt-1 max-w-xs">
                We couldn't find any premium specimens matching your selected subcategory filters or search queries.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-6 px-4 py-2 bg-[#000000] border border-[#001C44] hover:border-[#0055FF]/40 text-white text-xs font-display tracking-widest uppercase rounded-xl transition-all"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <ProductCard
                  key={item.id}
                  item={item}
                  quantity={quantities[item.id] || 1}
                  onQtyChange={(delta) => handleQtyChange(item.id, delta)}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
