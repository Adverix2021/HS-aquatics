import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, Menu, X, ShieldAlert, Search } from 'lucide-react';
import { PROCESSED_CATALOG } from '../lib/catalog';
import { fetchCategories, subscribeCategories, subscribeProducts } from '../services/api';

// Central lists for non-livestock search mapping
const PLANTS = [
  { id: 'plant-bucephalandra', name: 'Bucephalandra "Kedagang"', price: 450, category: 'Rare', section: 'Plants', inStock: true, info: 'Stunning premium metallic blue-purple leaves.' },
  { id: 'plant-anubias-nana', name: 'Anubias Nana Petite', price: 180, category: 'Anubias', section: 'Plants', inStock: true, info: 'Perfect miniature foreground plant.' },
  { id: 'plant-monte-carlo', name: 'Micranthemum "Monte Carlo"', price: 150, category: 'Carpeting', section: 'Plants', inStock: true, info: 'Bright green carpet, high success rate.' },
  { id: 'plant-java-fern', name: 'Java Fern "Windelov"', price: 200, category: 'Ferns', section: 'Plants', inStock: true, info: 'Unique lace-like split leaf tips.' },
  { id: 'plant-ludwigia-pantanal', name: 'Ludwigia Pantanal', price: 350, category: 'Rare Stem', section: 'Plants', inStock: true, info: 'Intense crimson red with feather-like leaves.' },
  { id: 'plant-flame', name: 'Fissidens Fontanus (Phoenix Moss)', price: 250, category: 'Moss', section: 'Plants', inStock: true, info: 'Elegantly arching deep green moss branches.' }
];

const EQUIPMENT = [
  { id: 'eq-tank', name: 'Premium Ultra-Clear Rimless Tank (ADA Style)', price: 4200, category: 'Enclosures', section: 'Equipment', inStock: true, info: 'High-transparency low-iron glass with polished mitered edges.' },
  { id: 'eq-light', name: 'Spectra RGB+W Smart LED Controller', price: 6800, category: 'Lighting', section: 'Equipment', inStock: true, info: 'Full spectrum lighting with programmed sunrise/sunset cycles.' },
  { id: 'eq-filter', name: 'Crystal Canister Filter Pro', price: 3900, category: 'Filtration', section: 'Equipment', inStock: true, info: 'Ultra-quiet multi-stage external filtration for crystal waters.' },
  { id: 'eq-co2', name: 'Professional Dual-Gauge CO2 Regulator', price: 5200, category: 'Co2', section: 'Equipment', inStock: true, info: 'Precision bubble adjustment with integrated quiet electronic valve.' }
];

const MERCHANDISE = [
  { id: 'merch-tools', name: 'Scaper Tool Set (Black Carbon)', price: 1499, category: 'Tools', section: 'Merchandise', inStock: true, info: 'Aesthetic matte black carbon steel curved tweezers, sand flattener, and spring scissors in a leather roll pouch.' },
  { id: 'merch-origin', name: 'Origin Premium Heavyweight Tee', price: 899, category: 'Apparel', section: 'Merchandise', inStock: true, info: 'Ultra-soft 240GSM cotton screen-printed with the iconic geometric angelfish emblem.' }
];

const ALL_SEARCH_ITEMS = [
  ...PROCESSED_CATALOG.map(item => ({
    ...item,
    section: item.category === 'Shrimps' ? 'Shrimps' : item.category === 'Snails' ? 'Snails' : 'Fish',
    info: 'Acclimated premium livestock batch.'
  })),
  ...PLANTS,
  ...EQUIPMENT,
  ...MERCHANDISE
];

const FISH_CATEGORIES = [
  'Tetra',
  'Rasbora',
  'Rainbow',
  'Corydoras',
  'Loach',
  'Goby',
  'Killifish',
  'Danio',
  'Pleco',
  'Apistogramma',
  'Dwarf Cichlids',
  'Gourami',
  'Cichlids',
  'Angels',
  'Livebearers',
  'Barbs',
  'Betta',
  'Algae Eaters',
  'Flower Horn'
];

interface NavbarProps {
  currentSection: string;
  onSectionChange: (section: string) => void;
  cartCount: number;
  onCartClick: () => void;
}

function MobileFishMenuSection({
  isActive,
  onSectionChange,
  onCategoryClick,
  categories,
  loading,
  error
}: {
  key?: React.Key;
  isActive: boolean;
  onSectionChange: (sec: string) => void;
  onCategoryClick: (cat: string) => void;
  categories: any[];
  loading: boolean;
  error: string | null;
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="space-y-2">
      <button
        onClick={() => {
          onSectionChange('Fish');
          setIsExpanded(!isExpanded);
        }}
        className={`w-full text-left px-4 py-3.5 rounded-2xl text-xs font-display font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-between border ${
          isActive
            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 hover:text-blue-600 border-transparent'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-100/50 flex items-center justify-center text-sm shrink-0">
            🐟
          </div>
          <div className="text-left">
            <span className="font-display font-bold text-xs uppercase tracking-wider block">Fish</span>
            <p className="text-[10px] text-slate-400 font-sans normal-case font-normal mt-0.5">Explore premium categories</p>
          </div>
        </div>
        <svg
          className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-blue-600' : 'text-slate-400'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden bg-slate-50/50 border border-slate-100 rounded-2xl p-2 grid grid-cols-2 gap-2"
          >
            {loading ? (
              <div className="col-span-2 py-4 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                <span className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                Loading categories...
              </div>
            ) : error ? (
              <div className="col-span-2 py-3 px-2 text-center text-[11px] text-amber-600 bg-amber-50 rounded-xl">
                {error}
              </div>
            ) : categories.length === 0 ? (
              <div className="col-span-2 py-3 text-center text-xs text-slate-400">
                No categories available
              </div>
            ) : (
              categories.map((cat: any) => {
                const catName = typeof cat === 'string' ? cat : cat.name;
                const catId = typeof cat === 'object' ? (cat._id || cat.id) : catName;
                return (
                  <button
                    key={catId || catName}
                    onClick={() => onCategoryClick(catName)}
                    className="w-full text-left px-3 py-2.5 text-[11px] font-sans text-slate-700 hover:text-white hover:bg-[#0055FF] rounded-xl transition-all font-medium truncate border border-slate-200/40 bg-white hover:border-[#0055FF] hover:shadow-sm"
                  >
                    {catName}
                  </button>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar({ currentSection, onSectionChange, cartCount, onCartClick }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [liveSearchItems, setLiveSearchItems] = useState<any[]>(ALL_SEARCH_ITEMS);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoriesError(null);
        const res = await fetchCategories();
        if (isMounted) {
          if (res && res.success && Array.isArray(res.categories)) {
            setCategories(res.categories);
          } else if (res && Array.isArray(res.categories)) {
            setCategories(res.categories);
          } else {
            setCategories([]);
          }
        }
      } catch (err: any) {
        if (isMounted) {
          console.error('Error fetching categories for Navbar:', err);
          setCategoriesError('Unable to load categories');
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    const unsubscribe = subscribeCategories(
      (data) => {
        if (isMounted && data && Array.isArray(data.categories)) {
          setCategories(data.categories);
          setCategoriesLoading(false);
        }
      },
      (err) => {
        console.warn('Navbar categories subscription:', err);
      }
    );

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeProducts(
      { limit: 0 },
      (data) => {
        if (data.products && data.products.length > 0) {
          const dynamicLivestock = data.products.map((p) => ({
            id: p._id || p.id,
            name: p.title,
            category: p.category,
            price: p.price,
            image: p.imageUrl,
            section: p.category === 'Shrimps' ? 'Shrimps' : p.category === 'Snails' ? 'Snails' : 'Fish',
            info: (p.size || p.scientificName) ? `Size: ${p.size || p.scientificName}` : 'Acclimated premium livestock batch.',
          }));

          setLiveSearchItems([
            ...dynamicLivestock,
            ...PLANTS,
            ...EQUIPMENT,
            ...MERCHANDISE,
          ]);
        }
      },
      (err) => {
        console.warn('Navbar search subscription warning:', err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

const excludedCategories = ['plants', 'snails', 'shrimps', 'equipment', 'merchandise'];

  const filteredFishCategories = React.useMemo(() => {
    if (!Array.isArray(categories)) return [];
    return categories.filter((cat: any) => {
      const catName = typeof cat === 'string' ? cat : (cat?.name || '');
      return !excludedCategories.includes(catName.toLowerCase().trim());
    });
  }, [categories]);

  const handleCategoryDropdownClick = (category: string) => {
    const mapped = category === 'Flower Horn' ? 'Flowerhorn' : category;
    localStorage.setItem('hs-aquatics-temp-filter', mapped);
    window.dispatchEvent(new CustomEvent('hs-fish-filter', { detail: mapped }));
    onSectionChange('Fish');
  };

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    'Fish',
    'Shrimps',
    'Snails',
    'Plants',
    'Equipment',
    'Merchandise',
    'Shipping',
    'Policy',
    'About Us'
  ];

  const handleNavClick = (section: string) => {
    onSectionChange(section);
  };

  // Filter search results with live items
  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return liveSearchItems.filter(item => 
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.info && item.info.toLowerCase().includes(q))
    ).slice(0, 6);
  }, [searchQuery, liveSearchItems]);

  const handleResultClick = (item: any) => {
    setSearchQuery('');
    
    if (['Fish', 'Shrimps', 'Snails'].includes(item.section)) {
      window.location.hash = `#/product/${item.id}`;
    } else {
      window.location.hash = `#/${item.section}`;
      // Allow DOM state update and scroll beautifully
      setTimeout(() => {
        const el = document.getElementById(item.id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-[#0055FF]/50', 'ring-offset-2');
          setTimeout(() => {
            el.classList.remove('ring-2', 'ring-[#0055FF]/50', 'ring-offset-2');
          }, 2500);
        }
      }, 300);
    }
  };

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 border-b border-slate-200/80 ${scrolled ? 'backdrop-blur-lg bg-white/95 shadow-sm' : 'backdrop-blur-md bg-white/80'}`}>
      {/* Top Banner for Alert/Status */}
      <div className="w-full bg-blue-50 border-b border-blue-100/60 text-blue-800 text-[10px] font-display font-medium tracking-[0.2em] text-center py-2.5 uppercase px-4 flex items-center justify-center gap-2 shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-[#0055FF] animate-pulse"></span>
        <span>One stop shop for all your Aquarium needs . Shipping all over india</span>
      </div>

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4 md:gap-6">
          
          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-100/80 border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 transition-all cursor-pointer shrink-0 min-h-[42px] min-w-[42px] flex items-center justify-center"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand & Logo */}
          <div 
            className="flex items-center gap-2 sm:gap-3 shrink-0 cursor-pointer select-none group" 
            onClick={() => handleNavClick('Fish')}
          >
            <img 
              src="/aquatic.png" 
              alt="HS Aquatics Logo" 
              className="w-9 h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 object-contain rounded-xl shadow-xs transition-transform group-hover:scale-105 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col justify-center">
              <span className="font-serif text-base sm:text-lg md:text-xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors leading-none">
                HS Aquatics
              </span>
            </div>
          </div>

          {/* Elegant Horizontal Navigation - Centered & Balanced */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 overflow-visible py-1 flex-1 justify-center px-2 select-none">
            {navItems.map((item) => {
              const isActive = currentSection === item;

              if (item === 'Fish') {
                return (
                  <div key={item} className="relative group shrink-0">
                    <button
                      onClick={() => handleNavClick(item)}
                      className={`relative shrink-0 px-3 py-2 text-[11px] font-display font-bold tracking-wider uppercase transition-all duration-200 rounded-xl cursor-pointer flex items-center gap-1.5 ${
                        isActive 
                          ? 'text-blue-700 bg-blue-50 border border-blue-200 shadow-2xs font-extrabold'
                          : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100/80 font-semibold'
                      }`}
                    >
                      <span>{item}</span>
                      <svg className="w-3 h-3 opacity-60 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
                    </button>
                    
                    {/* Two-Column Premium Dropdown Menu */}
                    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transform translate-y-[10px] group-hover:translate-y-0 transition-all duration-[250ms] ease-out z-50">
                      <div className="w-[420px] bg-white text-slate-700 p-5 rounded-2xl shadow-xl border border-slate-200/80">
                        <div className="flex items-center justify-between mb-3 px-1">
                          <span className="text-[10px] font-display font-bold text-slate-400 uppercase tracking-widest">
                            Browse Fish Categories
                          </span>
                          {filteredFishCategories.length > 0 && (
                            <span className="text-[9px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md font-bold">
                              {filteredFishCategories.length} Categories
                            </span>
                          )}
                        </div>

                        {categoriesLoading ? (
                          <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-400 font-sans">
                            <span className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                            Loading categories...
                          </div>
                        ) : categoriesError ? (
                          <div className="p-3 text-center text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl font-sans">
                            {categoriesError}
                          </div>
                        ) : filteredFishCategories.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-400 font-sans">
                            No categories found.
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 gap-2 max-h-[320px] overflow-y-auto pr-1">
                            {filteredFishCategories.map((cat: any) => {
                              const catName = typeof cat === 'string' ? cat : cat.name;
                              const catId = typeof cat === 'object' ? (cat._id || cat.id) : catName;
                              return (
                                <a
                                  key={catId || catName}
                                  href={`/shop?category=${encodeURIComponent(catName)}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleCategoryDropdownClick(catName);
                                  }}
                                  className="block px-3 py-2 text-xs font-sans text-slate-600 hover:text-blue-600 hover:bg-blue-50/80 rounded-xl transition-colors text-left font-semibold truncate"
                                >
                                  {catName}
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={item}
                  onClick={() => handleNavClick(item)}
                  className={`relative shrink-0 px-3 py-2 text-[11px] font-display font-bold tracking-wider uppercase transition-all duration-200 rounded-xl cursor-pointer ${
                    isActive 
                      ? 'text-blue-700 bg-blue-50 border border-blue-200 shadow-2xs font-extrabold'
                      : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100/80 font-semibold'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>

          {/* Action Icons & Search Bar */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            
            {/* Search Input Bar */}
            <div className="relative w-28 xs:w-36 sm:w-48 md:w-52 lg:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="w-3.5 h-3.5 text-slate-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                className="w-full pl-9 pr-8 py-2 text-xs bg-slate-100/80 border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-slate-800 placeholder-slate-400 transition-all duration-200 shadow-2xs min-h-[40px]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              
              {/* Search Results Dropdown Overlay */}
              {searchQuery && (
                <div className="absolute right-0 top-full mt-2 w-72 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 overflow-hidden max-h-[420px] flex flex-col">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] font-display text-slate-500 uppercase tracking-widest font-bold">
                      Search Results ({searchResults.length})
                    </span>
                    {searchResults.length > 0 && (
                      <span className="text-[9px] text-blue-600 font-mono bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md font-bold">
                        Live Catalog
                      </span>
                    )}
                  </div>
                  
                  <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
                    {searchResults.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-xs text-slate-400">No premium specimens match your query.</p>
                        <p className="text-[10px] text-slate-400 mt-1">Try searching "Angels", "Shrimps", "Tank" or "Anubias"</p>
                      </div>
                    ) : (
                      searchResults.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleResultClick(item)}
                          className="w-full text-left p-3 hover:bg-slate-50 flex items-start gap-3 transition-colors group cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-mono text-blue-600 font-bold">
                              {item.category.slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[9px] font-display uppercase tracking-widest text-slate-400 font-semibold truncate">
                                {item.section} • {item.category}
                              </span>
                              {!item.inStock && (
                                <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded font-medium">
                                  Quarantine
                                </span>
                              )}
                            </div>
                            <h4 className="font-serif text-sm text-slate-800 font-medium truncate group-hover:text-blue-600 transition-colors mt-0.5">
                              {item.name}
                            </h4>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono text-xs font-semibold text-slate-800">₹{item.price}</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button with Count Badge */}
            <button
              onClick={onCartClick}
              className="relative p-2.5 rounded-xl bg-slate-100/80 border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-slate-700 hover:text-blue-600 transition-all duration-200 shadow-2xs cursor-pointer shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Cart"
            >
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white font-mono text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-xs animate-in zoom-in-50 duration-200">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[150] md:hidden bg-white w-screen h-[100dvh] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white shadow-sm">
              <div className="flex items-center gap-2.5">
                <img 
                  src="/aquatic.png" 
                  alt="Aquatics Logo" 
                  className="w-9 h-9 object-contain rounded-xl shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-col">
                  <span className="font-serif text-base font-bold tracking-tight text-slate-900 leading-none flex items-center gap-0.5">
                    <span className="text-[#0055FF]">Aquatics</span>
                  </span>
                  <span className="text-[7px] font-display tracking-[0.18em] text-slate-400 font-bold uppercase mt-1">LIVESTOCK STORE</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* Direct Cart Access inside Menu */}
                <button
                  onClick={() => {
                    onCartClick();
                    setIsOpen(false);
                  }}
                  className="relative p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#0055FF] transition-all cursor-pointer"
                  aria-label="View Cart"
                >
                  <ShoppingCart className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-white font-mono text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>
                
                {/* Close Button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer transition-all"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Search section inside full page menu */}
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-100 shrink-0">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search livestock, plants, and equipment..."
                  className="w-full pl-9 pr-8 py-2.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-all shadow-sm"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              {searchQuery ? (
                /* Search Results in Mobile Menu */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest font-bold">
                      Live Search Results ({searchResults.length})
                    </span>
                    {searchResults.length > 0 && (
                      <span className="text-[9px] text-[#0055FF] font-mono bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-md font-medium">
                        Live Catalog
                      </span>
                    )}
                  </div>
                  
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl bg-white overflow-hidden shadow-sm">
                    {searchResults.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-xs text-slate-400">No matching premium specimens found.</p>
                        <p className="text-[10px] text-slate-400 mt-1">Try "Angels", "Shrimps", "Tank" or "Anubias"</p>
                      </div>
                    ) : (
                      searchResults.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            handleResultClick(item);
                            setIsOpen(false);
                          }}
                          className="w-full text-left p-3.5 hover:bg-slate-50 flex items-center gap-3.5 transition-colors group cursor-pointer"
                        >
                          <div className="w-10 h-10 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-mono text-[#0055FF] font-bold">
                              {item.category.slice(0, 2).toUpperCase()}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[9px] font-display uppercase tracking-widest text-slate-400 font-bold truncate">
                                {item.section} • {item.category}
                              </span>
                              {!item.inStock && (
                                <span className="text-[8px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded font-medium">
                                  Quarantine
                                </span>
                              )}
                            </div>
                            <h4 className="font-serif text-sm text-slate-800 font-medium truncate group-hover:text-[#0055FF] transition-colors mt-0.5">
                              {item.name}
                            </h4>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-mono text-xs font-semibold text-slate-800">₹{item.price}</span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : (
                /* Main Menu Categories Grid */
                <>
                  {/* Livestock Group */}
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-display text-slate-400 uppercase tracking-[0.18em] font-bold">
                      Premium Livestock Collection
                    </div>
                    <div className="space-y-2">
                      {/* Fish with nested expandable categories */}
                      <MobileFishMenuSection
                        isActive={currentSection === 'Fish'}
                        onSectionChange={(sec) => {
                          onSectionChange(sec);
                          // Don't auto-close when they expand fish, as they need to pick a category!
                        }}
                        onCategoryClick={(cat) => {
                          handleCategoryDropdownClick(cat);
                          setIsOpen(false);
                        }}
                        categories={filteredFishCategories}
                        loading={categoriesLoading}
                        error={categoriesError}
                      />

                      {/* Shrimps Button */}
                      <button
                        onClick={() => {
                          handleNavClick('Shrimps');
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3.5 rounded-2xl text-xs font-display font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-between border ${
                          currentSection === 'Shrimps'
                            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-orange-100/50 flex items-center justify-center text-sm shrink-0">
                            🦐
                          </div>
                          <div className="text-left font-sans">
                            <span className="font-display font-bold text-xs uppercase tracking-wider block">Shrimps</span>
                            <p className="text-[10px] text-slate-400 normal-case font-normal mt-0.5">High-grade ornamental caridinas</p>
                          </div>
                        </div>
                        <span className="text-[9px] bg-blue-500/10 text-blue-600 px-2 py-0.5 rounded-md font-mono lowercase">Grade A</span>
                      </button>

                      {/* Snails Button */}
                      <button
                        onClick={() => {
                          handleNavClick('Snails');
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3.5 rounded-2xl text-xs font-display font-bold tracking-wider uppercase transition-all duration-200 flex items-center justify-between border ${
                          currentSection === 'Snails'
                            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-amber-100/50 flex items-center justify-center text-sm shrink-0">
                            🐌
                          </div>
                          <div className="text-left font-sans">
                            <span className="font-display font-bold text-xs uppercase tracking-wider block">Snails</span>
                            <p className="text-[10px] text-slate-400 normal-case font-normal mt-0.5">Best organic cleaning crew</p>
                          </div>
                        </div>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-md font-mono lowercase">Active</span>
                      </button>
                    </div>
                  </div>

                  {/* Nature & Aquascape Group */}
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-display text-slate-400 uppercase tracking-[0.18em] font-bold">
                      Nature Aquascaping & Gear
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Plants */}
                      <button
                        onClick={() => {
                          handleNavClick('Plants');
                          setIsOpen(false);
                        }}
                        className={`text-left p-3.5 rounded-2xl text-xs font-display font-bold uppercase transition-all duration-200 flex items-center gap-3 border ${
                          currentSection === 'Plants'
                            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-emerald-100/50 flex items-center justify-center text-sm shrink-0">
                          🌿
                        </div>
                        <div className="text-left font-sans">
                          <span className="font-display font-bold text-xs uppercase tracking-wider block">Plants</span>
                          <p className="text-[10px] text-slate-400 normal-case font-normal mt-0.5">Tissue culture & rare stems</p>
                        </div>
                      </button>
                      {/* Equipment */}
                      <button
                        onClick={() => {
                          handleNavClick('Equipment');
                          setIsOpen(false);
                        }}
                        className={`text-left p-3.5 rounded-2xl text-xs font-display font-bold uppercase transition-all duration-200 flex items-center gap-3 border ${
                          currentSection === 'Equipment'
                            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-sm shrink-0">
                          🛠️
                        </div>
                        <div className="text-left font-sans">
                          <span className="font-display font-bold text-xs uppercase tracking-wider block">Equipment</span>
                          <p className="text-[10px] text-slate-400 normal-case font-normal mt-0.5">ADA-style rimless tanks & LEDs</p>
                        </div>
                      </button>

                      {/* Merchandise */}
                      <button
                        onClick={() => {
                          handleNavClick('Merchandise');
                          setIsOpen(false);
                        }}
                        className={`text-left p-3.5 rounded-2xl text-xs font-display font-bold uppercase transition-all duration-200 flex items-center gap-3 border ${
                          currentSection === 'Merchandise'
                            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-indigo-100/50 flex items-center justify-center text-sm shrink-0">
                          👕
                        </div>
                        <div className="text-left font-sans">
                          <span className="font-display font-bold text-xs uppercase tracking-wider block">Merchandise</span>
                          <p className="text-[10px] text-slate-400 normal-case font-normal mt-0.5">Scaper tools & heavy apparel</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Informational Group */}
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-display text-slate-400 uppercase tracking-[0.18em] font-bold">
                      Shipping, policies & store info
                    </div>
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        {/* Shipping */}
                        <button
                          onClick={() => {
                            handleNavClick('Shipping');
                            setIsOpen(false);
                          }}
                          className={`text-left p-3 rounded-xl text-xs font-display font-bold uppercase transition-all duration-200 flex flex-col justify-between h-20 border ${
                            currentSection === 'Shipping'
                              ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                              : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                          }`}
                        >
                          <span className="text-base">📦</span>
                          <span className="font-display font-bold text-[10px] uppercase tracking-wider">Shipping info</span>
                        </button>

                        {/* Policy */}
                        <button
                          onClick={() => {
                            handleNavClick('Policy');
                            setIsOpen(false);
                          }}
                          className={`text-left p-3 rounded-xl text-xs font-display font-bold uppercase transition-all duration-200 flex flex-col justify-between h-20 border ${
                            currentSection === 'Policy'
                              ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                              : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                          }`}
                        >
                          <span className="text-base">🛡️</span>
                          <span className="font-display font-bold text-[10px] uppercase tracking-wider">Store Policy</span>
                        </button>
                      </div>

                      {/* About Us */}
                      <button
                        onClick={() => {
                          handleNavClick('About Us');
                          setIsOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3.5 rounded-2xl text-xs font-display font-bold tracking-wider uppercase transition-all duration-200 flex items-center gap-3 border ${
                          currentSection === 'About Us'
                            ? 'bg-blue-50/80 text-blue-600 border-blue-100 shadow-sm'
                            : 'text-slate-800 bg-slate-50 hover:bg-slate-100 border-transparent'
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-purple-100/50 flex items-center justify-center text-sm shrink-0">
                          🤝
                        </div>
                        <div className="text-left font-sans">
                          <span className="font-display font-bold text-xs uppercase tracking-wider block">About HS Aquatics</span>
                          <p className="text-[10px] text-slate-400 normal-case font-normal mt-0.5">Our quarantine setups, team & standards</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer with high contrast status */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 text-center shrink-0">
              <p className="text-[10px] font-display tracking-[0.18em] text-blue-700 font-extrabold uppercase">India-Wide Insulated Shipping</p>
              <p className="text-[9px] text-slate-500 mt-1">Live arrival guarantee on all premium livestock packages</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
