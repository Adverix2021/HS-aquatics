import React, { useState, useEffect } from 'react';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Catalog from './components/Catalog';
import FishPage from './app/fish/page';
import CartPage from './app/cart/page';
import Sections from './components/Sections';
import Cart from './components/Cart';
import ProductPage from './app/product/page';
import { CatalogItem, PROCESSED_CATALOG } from './lib/catalog';
import { useCart } from './context/CartContext';
import { Ship, Mail, Phone, MapPin, Compass, ShieldCheck, Heart, Sparkles } from 'lucide-react';

export default function App() {
  const [isPreloaded, setIsPreloaded] = useState(false);
  const [currentSection, setCurrentSection] = useState('Fish');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<CatalogItem | null>(null);

  const { cartItems, addToCart, updateQuantity, removeFromCart, clearCart } = useCart();

  // Hash-based client-side router
  useEffect(() => {
    const handleHashAndUrlChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/product/')) {
        const id = hash.replace('#/product/', '');
        const found = PROCESSED_CATALOG.find(p => p.id === id);
        if (found) {
          setSelectedProduct(found);
        } else {
          setSelectedProduct(null);
          window.location.hash = '#/Fish';
        }
      } else {
        setSelectedProduct(null);
        if (hash.startsWith('#/')) {
          const section = decodeURIComponent(hash.replace('#/', ''));
          const validSections = ['Fish', 'Shrimps', 'Snails', 'Plants', 'Equipment', 'Merchandise', 'Shipping', 'Policy', 'About Us', 'Cart'];
          if (validSections.includes(section)) {
            setCurrentSection(section);
          }
        }
      }
    };

    window.addEventListener('hashchange', handleHashAndUrlChange);
    handleHashAndUrlChange(); // Initialize on mount

    // Support a custom event navigation from Buy Now click
    const handleCustomNav = (e: Event) => {
      const customEvent = e as CustomEvent;
      const targetSection = customEvent.detail;
      if (targetSection === 'Cart') {
        window.location.hash = '#/Cart';
      }
    };
    window.addEventListener('hs-navigation', handleCustomNav);

    return () => {
      window.removeEventListener('hashchange', handleHashAndUrlChange);
      window.removeEventListener('hs-navigation', handleCustomNav);
    };
  }, []);

  const handleAddToCart = (item: CatalogItem, quantity: number) => {
    addToCart(item, quantity);
    // Auto-open cart on add for exquisite UX feel
    setIsCartOpen(true);
  };

  const handleSectionChange = (section: string) => {
    window.location.hash = `#/${section}`;
  };

  const totalCartCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="min-h-screen bg-[#000000] text-white selection:bg-[#0055FF] selection:text-white flex flex-col justify-between font-sans relative overflow-x-hidden">
      
      {/* Subtle animated background pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-15 z-0"
        style={{
          backgroundImage: 'radial-gradient(#0055FF 1.5px, transparent 1.5px)',
          backgroundSize: '32px 32px',
          backgroundPosition: 'center',
          animation: 'bgPulse 60s infinite linear'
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

          {/* Hero Banner Area (changes contextually based on section, hidden on PDP) */}
          {currentSection !== 'Cart' && !selectedProduct && (
            <section className="relative overflow-hidden pt-12 pb-16 border-b border-white/5 bg-gradient-to-b from-[#16171A]/20 to-transparent">
              {/* Background geometric accents */}
              <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#0055FF]/5 rounded-full blur-[100px] pointer-events-none" />
              <div className="absolute -bottom-20 left-1/4 w-[300px] h-[300px] bg-[#0055FF]/5 rounded-full blur-[80px] pointer-events-none" />

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:text-left relative z-10">
                <div className="inline-flex items-center gap-2 bg-[#16171A] border border-white/10 px-3 py-1 rounded-full text-[10px] font-display uppercase tracking-[0.2em] text-white/70 mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-[#0055FF]" />
                  <span>Bespoke Living Water Artistry</span>
                </div>
                <h1 className="font-serif text-4xl sm:text-6xl text-white font-semibold leading-tight tracking-tight">
                  The Curated <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#0055FF] to-[#0055FF]">Aquatic Standard</span>
                </h1>
                <p className="mt-4 text-base sm:text-lg text-white/50 max-w-2xl font-light">
                  Delivering highly acclimated, genetically immaculate specimens and pro-grade aquascaping gear across India. Every parcel is custom-insulated and oxygenated for prime health.
                </p>
              </div>
            </section>
          )}

          {/* Core App Display Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {selectedProduct ? (
              <ProductPage
                item={selectedProduct}
                onBack={() => {
                  // Switch back to previous category or default category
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
        <footer className="bg-[#16171A] border-t border-white/5 pt-16 pb-8 text-white/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/5">
              
              {/* Col 1: About Brand */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0055FF] flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <span className="font-serif text-lg font-bold tracking-wider text-white">
                    HS <span className="text-[#0055FF]">Aquatics</span>
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-white/40">
                  India’s foremost luxury source for acclimated ornamental livestock, delicate aquatic botany, and elite scaping materials.
                </p>
                <div className="flex gap-4 pt-2">
                  <span className="text-[10px] font-display text-white/30 uppercase tracking-wider">EST. 2021</span>
                  <span className="text-[10px] font-display text-[#0055FF] uppercase tracking-wider font-semibold">DELHI HUB</span>
                </div>
              </div>

              {/* Col 2: Navigation Links */}
              <div>
                <h4 className="text-white text-xs font-display tracking-widest uppercase font-semibold mb-4">Curations</h4>
                <ul className="space-y-2.5 text-xs">
                  {['Fish', 'Shrimps', 'Snails', 'Plants'].map((link) => (
                    <li key={link}>
                      <button 
                        onClick={() => setCurrentSection(link)}
                        className="hover:text-white transition-colors"
                      >
                        {link} Collection
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3: Operations & Support */}
              <div>
                <h4 className="text-white text-xs font-display tracking-widest uppercase font-semibold mb-4">Operations</h4>
                <ul className="space-y-2.5 text-xs">
                  {['Shipping', 'Policy', 'About Us'].map((link) => (
                    <li key={link}>
                      <button 
                        onClick={() => setCurrentSection(link)}
                        className="hover:text-white transition-colors"
                      >
                        {link} Hub
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 4: Contact & Facilities */}
              <div className="space-y-3.5">
                <h4 className="text-white text-xs font-display tracking-widest uppercase font-semibold mb-2">Concierge Desk</h4>
                <div className="flex items-center gap-2.5 text-xs">
                  <Phone className="w-4 h-4 text-[#0055FF] shrink-0" />
                  <span className="text-white/70 font-mono">+91 9810X XXXXX</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs">
                  <Mail className="w-4 h-4 text-[#0055FF] shrink-0" />
                  <span className="text-white/70">concierge@hsaquatics.in</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs">
                  <MapPin className="w-4 h-4 text-[#0055FF] shrink-0" />
                  <span className="text-white/70">Mehrauli, New Delhi, India</span>
                </div>
              </div>

            </div>

            {/* Bottom Credits */}
            <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] tracking-wider uppercase font-display">
              <p>© 2026 HS Aquatics Private Limited. All rights reserved.</p>
              <div className="flex gap-6">
                <span>Climate Packing Certified</span>
                <span className="text-white/60">Live arrival quarantine protocol</span>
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
          setCurrentSection('Cart');
        }}
      />

    </div>
  );
}
