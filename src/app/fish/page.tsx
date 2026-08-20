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
import { CatalogItem, getItemsByCategory, PROCESSED_CATALOG } from '../../lib/catalog';
import { subscribeProducts } from '../../services/api';
import ProductCard from '../../components/ProductCard';

// Default subcategories
const ALLOWED_SUBCATEGORIES = [
  'Algae Eaters',
  'Angels',
  'Barbs',
  'Betta',
  'Corydoras',
  'Danio',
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
];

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
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 15;

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategories, searchQuery, inStockOnly]);

  // Listen to temporary filters from dropdown navigation clicks
  useEffect(() => {
    const checkTempFilter = () => {
      const temp = localStorage.getItem('hs-aquatics-temp-filter');
      if (temp) {
        // Map 'Flower Horn' -> 'Flowerhorn'
        const mapped = temp === 'Flower Horn' ? 'Flowerhorn' : temp;
        setSelectedCategories([mapped]);
        localStorage.removeItem('hs-aquatics-temp-filter');
      }
    };

    checkTempFilter();

    const handleCustomFilter = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        const mapped = customEvent.detail === 'Flower Horn' ? 'Flowerhorn' : customEvent.detail;
        setSelectedCategories([mapped]);
      }
    };

    window.addEventListener('hs-fish-filter', handleCustomFilter);
    return () => {
      window.removeEventListener('hs-fish-filter', handleCustomFilter);
    };
  }, []);

  // 3. Real-time Firestore sync listener for Fish page catalog
  const [fishItems, setFishItems] = useState<CatalogItem[]>(() => PROCESSED_CATALOG);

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
            metadata: p.size || p.scientificName,
            inStock: p.stockQuantity !== undefined ? p.stockQuantity > 0 : true,
            description: p.description,
            careGuide: p.careGuide,
            shippingPolicy: p.shippingPolicy,
          }));
          setFishItems(mapped);
        }
      },
      (err) => {
        console.error('FishPage Firestore onSnapshot real-time sync error:', err?.code || err?.message, err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  // Compute base non-shrimp/non-snail items
  const baseFishItems = useMemo(() => {
    return fishItems.filter((item) => {
      const cat = (item.category ?? '').toLowerCase();
      return cat !== 'shrimps' && cat !== 'snails' && cat !== 'equipment' && cat !== 'merchandise';
    });
  }, [fishItems]);

  // Dynamically compute available subcategories from catalog items
  const subcategoryList = useMemo(() => {
    const set = new Set<string>(ALLOWED_SUBCATEGORIES);
    fishItems.forEach((item) => {
      if (item.category && !['Shrimps', 'Snails', 'Equipment', 'Merchandise'].includes(item.category)) {
        set.add(item.category);
      }
    });
    return Array.from(set).sort();
  }, [fishItems]);

  // 4. Filtering logic
  const filteredItems = useMemo(() => {
    let items = [...baseFishItems];

    // If categories are selected, filter by matching categories
    if (selectedCategories.length > 0) {
      items = fishItems.filter(item => 
        selectedCategories.some(cat => (cat ?? '').toLowerCase() === (item.category ?? '').toLowerCase())
      );
    }

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const term = (searchQuery ?? '').toLowerCase();
      items = items.filter(
        item => 
          (item.name ?? '').toLowerCase().includes(term) ||
          (item.category ?? '').toLowerCase().includes(term) ||
          ((item.metadata ?? '').toLowerCase().includes(term))
      );
    }

    // Filter by stock if applicable
    if (inStockOnly) {
      items = items.filter(item => item.inStock);
    }

    return items;
  }, [baseFishItems, fishItems, selectedCategories, searchQuery, inStockOnly]);

  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
  const activePage = Math.min(currentPage, Math.max(1, totalPages));

  const paginatedItems = useMemo(() => {
    const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredItems, activePage]);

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

  const handleAddToCart = (item: CatalogItem, qty: number) => {
    if (onAddToCart) {
      onAddToCart(item, qty);
    }
  };

  // Setup sidebar escape key listener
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
    <div className="w-full min-h-screen bg-transparent text-slate-900 py-6 flex flex-col">
      
      {/* Header Panel */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-blue-600 font-bold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>India's Premium Livestock</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
            Fish Catalog Curations
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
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
            className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-blue-400 text-slate-700 px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span>{isSidebarOpen ? "Hide Filters" : "Show Filters"}</span>
          </button>
        </div>
      </div>

      {/* Main Container Layout */}
      <div className="flex-1 flex flex-col gap-8 w-full">
        
        {/* Accessible Collapsible Horizontal Filter Panel */}
        <AnimatePresence initial={false}>
          {isSidebarOpen && (
            <motion.aside
              id="fish-sidebar"
              role="complementary"
              aria-label="Fish Subcategories"
              initial={{ height: 0, opacity: 0, marginBottom: 0 }}
              animate={{ height: 'auto', opacity: 1, marginBottom: 12 }}
              exit={{ height: 0, opacity: 0, marginBottom: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl p-5 md:p-6 overflow-hidden flex flex-col gap-5 self-stretch shadow-sm"
            >
              {/* Header and Quick Stats row */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/60 pb-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-blue-600" />
                  <h2 className="font-serif text-base font-semibold text-slate-900">Filter Curations</h2>
                  <span className="text-[10px] font-mono text-blue-600 bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded-md font-medium uppercase tracking-wider">
                    {filteredItems.length} found
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                  {/* In-Stock filter */}
                  <label className="flex items-center gap-2.5 bg-slate-100 border border-slate-300 px-3.5 py-2 rounded-xl text-xs text-slate-700 hover:text-slate-900 hover:border-blue-400 transition-all cursor-pointer select-none shadow-sm">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 bg-white text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                    />
                    <span>In-Stock Only</span>
                  </label>

                  {/* Reset Filters button */}
                  {(selectedCategories.length > 0 || searchQuery !== '' || inStockOnly) && (
                    <button
                      onClick={clearAllFilters}
                      className="text-[11px] bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-100 hover:border-transparent px-3.5 py-2 rounded-xl font-semibold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>

              {/* Input & Subcategories Grid / Row */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                
                {/* Search species input */}
                <div className="relative lg:col-span-3">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search species..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-slate-200 focus:border-blue-500 text-xs text-slate-800 placeholder-slate-400 rounded-xl py-2.5 pl-10 pr-3 outline-none transition-all duration-300 shadow-sm"
                  />
                </div>

                {/* Subcategories Horizontal Scroll Area */}
                <div className="lg:col-span-9 w-full flex flex-col gap-1.5 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-display uppercase tracking-widest text-slate-500">Select Subcategories</span>
                    {selectedCategories.length > 0 && (
                      <span className="text-[9px] font-mono text-blue-600">{selectedCategories.length} selected</span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 overflow-x-auto pb-2.5 pt-1 px-1 -mx-1 scrollbar-thin scrollbar-thumb-slate-200 select-none w-full touch-pan-x">
                    {subcategoryList.map((category) => {
                      const isChecked = selectedCategories.includes(category);
                      return (
                        <button
                          key={category}
                          onClick={() => toggleCategory(category)}
                          className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-display tracking-wider font-semibold transition-all duration-300 border cursor-pointer ${
                            isChecked 
                              ? 'bg-blue-600 text-white border-transparent shadow-[0_4px_12px_rgba(0,85,255,0.15)]' 
                              : 'bg-white border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-400'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Results Grid Panel */}
        <div className="flex-1 w-full">
          {/* Active filter badges display */}
          {selectedCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest mr-1">Active:</span>
              {selectedCategories.map(cat => (
                <span 
                  key={cat} 
                  className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-700 text-xs px-2.5 py-1 rounded-full font-medium"
                >
                  {cat}
                  <button 
                    onClick={() => toggleCategory(cat)}
                    className="text-slate-400 hover:text-slate-800 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <button 
                onClick={() => setSelectedCategories([])}
                className="text-[10px] text-slate-500 hover:text-slate-800 underline underline-offset-2 ml-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Catalog Count Banner */}
          <div className="mb-6 flex justify-between items-center text-xs text-slate-400 font-mono">
            <span>SHOWING {filteredItems.length > 0 ? `${Math.min((activePage - 1) * ITEMS_PER_PAGE + 1, filteredItems.length)}–${Math.min(activePage * ITEMS_PER_PAGE, filteredItems.length)}` : 0} OF {filteredItems.length} SELECTIONS</span>
            <span>CLIMATE PACKING COMPLIANT</span>
          </div>

          {/* Grid View */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center p-6 shadow-sm">
              <HelpCircle className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="font-serif text-lg text-slate-800">No specimens found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                We couldn't find any premium specimens matching your selected subcategory filters or search queries.
              </p>
              <button
                onClick={clearAllFilters}
                className="mt-6 px-4 py-2 bg-white border border-slate-200 hover:border-blue-500 hover:bg-blue-50 text-slate-700 text-xs font-display tracking-widest uppercase rounded-xl transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 xs:gap-4 sm:gap-6">
                {paginatedItems.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    quantity={quantities[item.id] || 1}
                    onQtyChange={(delta) => handleQtyChange(item.id, delta)}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-8 sm:mt-12 flex flex-col xs:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 px-4 sm:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-sm">
                  <div className="text-[10px] sm:text-xs font-mono text-slate-500 tracking-wider uppercase text-center xs:text-left">
                    Showing {Math.min((activePage - 1) * ITEMS_PER_PAGE + 1, filteredItems.length)}–{Math.min(activePage * ITEMS_PER_PAGE, filteredItems.length)} of {filteredItems.length} specimens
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

      </div>
    </div>
  );
}
