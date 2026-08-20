import React, { useState, useEffect } from 'react';
import Preloader from '../components/Preloader';
import Navbar from '../components/Navbar';
import Catalog from '../components/Catalog';
import FishPage from '../app/fish/page';
import CartPage from '../app/cart/page';
import Sections from '../components/Sections';
import Cart from '../components/Cart';
import ProductPage from '../app/product/page';
import { CatalogItem, PROCESSED_CATALOG } from '../lib/catalog';
import { subscribeProducts } from '../services/api';
import { useCart } from '../context/CartContext';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroBackground from '../components/HeroBackground';
import { trackVisitorSession } from '../lib/analyticsTracker';
import { MaintenanceBanner } from '../components/MaintenanceBanner';

export const ShopApp: React.FC = () => {
  const [isPreloaded, setIsPreloaded] = useState(false);
  const [currentSection, setCurrentSection] = useState('Fish');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<CatalogItem | null>(null);
  const [liveProducts, setLiveProducts] = useState<CatalogItem[]>(PROCESSED_CATALOG);
  const [isDatabaseOffline, setIsDatabaseOffline] = useState(false);

  const { cartItems, addToCart, updateQuantity, removeFromCart, clearCart } = useCart();

  // Track visitor session & active heartbeat
  useEffect(() => {
    trackVisitorSession();
    const heartbeatInterval = setInterval(() => {
      trackVisitorSession();
    }, 45000); // Send heartbeat every 45s
    return () => clearInterval(heartbeatInterval);
  }, []);

  // Subscribe to real-time products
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
            offerPrice: p.offerPrice !== undefined && p.offerPrice !== null && p.offerPrice !== '' ? Number(p.offerPrice) : undefined,
            image: p.imageUrl || p.image || (Array.isArray(p.images) && p.images[0]) || '',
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
          setLiveProducts(mapped);
        }
      },
      (err) => {
        if (err?.message?.includes('resource-exhausted') || err?.code === 'resource-exhausted') {
          setIsDatabaseOffline(true);
        }
        console.warn('ShopApp subscription warning:', err);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  // Hash-based and Path-based client-side router
  useEffect(() => {
    const handleHashAndUrlChange = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname.toLowerCase();

      // 1. Direct Checkout / Cart path detection
      if (
        pathname === '/checkout' ||
        pathname === '/cart' ||
        hash.toLowerCase().startsWith('#/checkout') ||
        hash.toLowerCase().startsWith('#checkout') ||
        hash.toLowerCase().startsWith('#/cart') ||
        hash.toLowerCase().startsWith('#cart')
      ) {
        setSelectedProduct(null);
        setCurrentSection('Cart');
        return;
      }

      // 2. Product Details Page Routing
      const isProductHash = hash.startsWith('#/product/') || hash.startsWith('#product/');
      const isProductPath = pathname.startsWith('/product/');

      if (isProductHash || isProductPath) {
        const id = isProductHash
          ? hash.replace(/^#\/?product\//, '')
          : pathname.replace('/product/', '');

        if (id) {
          const found = liveProducts.find((p) => p.id === id) || PROCESSED_CATALOG.find((p) => p.id === id);
          if (found) {
            setSelectedProduct(found);
            return;
          }
        }
      }

      // 3. Section routing by hash or pathname (Never force redirect to Fish on valid views)
      setSelectedProduct(null);

      // Check hash
      if (hash) {
        const raw = decodeURIComponent(hash.replace(/^#\/?/, '')).trim().toLowerCase();
        const sectionMap: Record<string, string> = {
          'fish': 'Fish',
          'shrimps': 'Shrimps',
          'snails': 'Snails',
          'plants': 'Plants',
          'equipment': 'Equipment',
          'equipments': 'Equipment',
          'merchandise': 'Merchandise',
          'shipping': 'Shipping',
          'policy': 'Policy',
          'about us': 'About Us',
          'about-us': 'About Us',
          'about': 'About Us',
          'cart': 'Cart',
          'checkout': 'Cart',
          'home': 'Fish'
        };

        if (sectionMap[raw]) {
          setCurrentSection(sectionMap[raw]);
          return;
        }
      }

      // Check pathname
      const pathClean = pathname.replace(/^\//, '').trim().toLowerCase();
      const pathMap: Record<string, string> = {
        'fish': 'Fish',
        'shrimps': 'Shrimps',
        'snails': 'Snails',
        'plants': 'Plants',
        'equipment': 'Equipment',
        'merchandise': 'Merchandise',
        'shipping': 'Shipping',
        'policy': 'Policy',
        'about-us': 'About Us',
        'about': 'About Us',
        'cart': 'Cart',
        'checkout': 'Cart',
        '': 'Fish'
      };

      if (pathMap[pathClean]) {
        setCurrentSection(pathMap[pathClean]);
      }
    };

    window.addEventListener('hashchange', handleHashAndUrlChange);
    window.addEventListener('popstate', handleHashAndUrlChange);
    handleHashAndUrlChange(); // Initialize on mount / change

    // Support a custom event navigation from Buy Now click
    const handleCustomNav = (e: Event) => {
      const customEvent = e as CustomEvent;
      const targetSection = customEvent.detail;
      if (targetSection === 'Cart' || targetSection === 'Checkout' || targetSection === 'checkout') {
        setSelectedProduct(null);
        setCurrentSection('Cart');
        window.location.hash = '#/checkout';
      }
    };
    window.addEventListener('hs-navigation', handleCustomNav);

    return () => {
      window.removeEventListener('hashchange', handleHashAndUrlChange);
      window.removeEventListener('popstate', handleHashAndUrlChange);
      window.removeEventListener('hs-navigation', handleCustomNav);
    };
  }, [liveProducts]);

  const handleAddToCart = (item: CatalogItem, quantity: number) => {
    addToCart(item, quantity, item.selectedSize);
    // Auto-open cart on add for exquisite UX feel
    setIsCartOpen(true);
  };

  const handleSectionChange = (section: string) => {
    window.location.hash = `#/${section}`;
  };

  const totalCartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-blue-100 selection:text-blue-900 flex flex-col justify-between font-sans relative overflow-x-hidden">
      
      {/* Background Animated Pattern overlay */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.03] z-0"
        style={{
          backgroundImage: 'radial-gradient(#0055FF 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
        }}
      />
      
      {/* Subtle soft radial gradient that evokes pristine, crystal-clear water */}
      <div 
        className="absolute inset-x-0 top-0 h-[600px] pointer-events-none z-0 opacity-80"
        style={{
          background: 'radial-gradient(circle at 50% -10%, rgba(0, 85, 255, 0.04) 0%, rgba(250, 249, 246, 0) 70%)'
        }}
      />
      
      {/* 1. Preloader Screen Overlay */}
      <Preloader onComplete={() => setIsPreloaded(true)} />
  
      {/* 2. Main Page Layout (revealed only after preloader completes) */}
      <div className={`flex-1 flex flex-col justify-between transition-opacity duration-700 ${isPreloaded ? 'opacity-100' : 'opacity-0'}`}>
        <div>
          {/* Navbar */}
          <Navbar
            currentSection={selectedProduct ? 'Product' : currentSection}
            onSectionChange={handleSectionChange}
            cartCount={totalCartCount}
            onCartClick={() => setIsCartOpen(true)}
          />

          {isDatabaseOffline && (
            <MaintenanceBanner onRetry={() => window.location.reload()} />
          )}
  
          {/* Hero Banner Area (rendered exclusively on Home page, hidden on secondary sections and PDP) */}
          {(currentSection === 'Fish' || currentSection === 'Home') && !selectedProduct && (
            <HeroBackground>
              <div className="text-center sm:text-left">

                <h1 className="font-serif text-4xl sm:text-6xl text-white font-medium leading-tight tracking-tight mb-6 drop-shadow-sm">
                  The Curated <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-100 to-sky-300 font-semibold italic">Aquatic Standard</span>
                </h1>
                <p className="text-base sm:text-lg text-slate-200/90 max-w-2xl font-light leading-relaxed drop-shadow-xs">
                  Fish • Shrimp • Plants • Aquascaping Essentials
                </p>
              </div>
            </HeroBackground>
          )}
  
          {/* Core App Display Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            {selectedProduct ? (
              <ProductPage
                item={selectedProduct}
                onBack={() => {
                  window.location.hash = `#/${currentSection}`;
                }}
                onAddToCart={handleAddToCart}
              />
            ) : currentSection === 'Cart' ? (
              <CartPage />
            ) : currentSection === 'Fish' ? (
              <FishPage onAddToCart={handleAddToCart} />
            ) : ['Shrimps', 'Snails'].includes(currentSection) ? (
              <Catalog currentSection={currentSection} onAddToCart={handleAddToCart} />
            ) : (
              <Sections section={currentSection} onAddToCart={handleAddToCart} />
            )}
          </main>
        </div>
  
        {/* Global Footer */}
        <footer className="bg-slate-50 border-t border-slate-200/80 pt-16 pb-8 text-slate-500 shadow-inner">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-slate-200/60">
              
              {/* Col 1: About Brand */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <img 
                    src="/aquatic.png" 
                    alt="HS Aquatics Logo" 
                    className="w-8 h-8 object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  <span className="font-serif text-lg font-bold tracking-wider text-blue-600">
                    Aquatics
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-500 font-light">
                  India’s foremost luxury source for ornamental livestock, delicate aquatic botany, and elite scaping materials.
                </p>
                <div className="flex gap-4 pt-2">
                  <span className="text-[10px] font-display text-slate-400 uppercase tracking-wider">EST. 2021</span>
                </div>
              </div>
  
              {/* Col 2: Navigation Links */}
              <div>
                <h4 className="text-slate-800 text-xs font-display tracking-widest uppercase font-semibold mb-4">Curations</h4>
                <ul className="space-y-2.5 text-xs">
                  {['Fish', 'Shrimps', 'Snails', 'Plants'].map((link) => (
                    <li key={link}>
                      <button 
                        onClick={() => setCurrentSection(link)}
                        className="hover:text-blue-600 transition-colors cursor-pointer"
                      >
                        {link} Collection
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
  
              {/* Col 3: Operations & Support */}
              <div>
                <h4 className="text-slate-800 text-xs font-display tracking-widest uppercase font-semibold mb-4">Operations</h4>
                <ul className="space-y-2.5 text-xs">
                  <li>
                    <button 
                      onClick={() => setCurrentSection('Shipping')}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      Shipping Hub
                    </button>
                  </li>
                  <li>
                    <Link 
                      to="/policy"
                      className="hover:text-blue-600 transition-colors cursor-pointer block"
                    >
                      Policy Hub
                    </Link>
                  </li>
                  <li>
                    <button 
                      onClick={() => setCurrentSection('About Us')}
                      className="hover:text-blue-600 transition-colors cursor-pointer"
                    >
                      About Us
                    </button>
                  </li>
                </ul>
              </div>
  
            </div>
  
            {/* Bottom Credits */}
            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-wider uppercase font-display">
              <p>© 2026 HS Aquatics Private Limited. All rights reserved.</p>
              <div className="flex flex-wrap items-center gap-6">
                <span>Climate Packing Certified</span>
                <span className="text-slate-400">Live arrival quarantine protocol</span>
                <Link 
                  to="/admin/login" 
                  className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 rounded transition-all cursor-pointer font-semibold shadow-xs"
                >
                  <ShieldCheck className="w-3 h-3 text-blue-600" />
                  <span>Admin Access</span>
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
  
      {/* 3. Global Cart Sidebar Drawer */}
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onCheckoutClick={() => {
          setIsCartOpen(false);
          setSelectedProduct(null);
          setCurrentSection('Cart');
          window.location.hash = '#/checkout';
        }}
      />
  
    </div>
  );
};

export default ShopApp;
