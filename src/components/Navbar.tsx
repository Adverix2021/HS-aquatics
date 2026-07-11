import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShoppingCart, Menu, X, ShieldAlert } from 'lucide-react';

interface NavbarProps {
  currentSection: string;
  onSectionChange: (section: string) => void;
  cartCount: number;
  onCartClick: () => void;
}

export default function Navbar({ currentSection, onSectionChange, cartCount, onCartClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = React.useState(false);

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
    setMobileMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 border-b border-white/10 ${scrolled ? 'backdrop-blur-lg bg-[#16171A]/60 shadow-[0_4px_30px_rgba(0,0,0,0.3)]' : 'backdrop-blur-md bg-[#16171A]/30'}`}>
      {/* Top Banner for Alert/Status */}
      <div className="w-full bg-[#D00000] text-white text-[11px] font-display font-medium tracking-widest text-center py-1.5 uppercase px-4 flex items-center justify-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
        <span>Premium Air Cargo Shipping Active • 100% Live Arrival Guarantee</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div className="flex-shrink-0 cursor-pointer flex items-center gap-3" onClick={() => handleNavClick('Fish')}>
            <div className="w-10 h-10 rounded-xl bg-[#0055FF] flex items-center justify-center shadow-[0_0_15px_rgba(0,85,255,0.4)]">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-wider text-white">
                HS <span className="text-[#0055FF]">Aquatics</span>
              </span>
              <p className="text-[9px] font-display tracking-[0.2em] text-white/40 uppercase">Livestock Store</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-1">
            {navItems.map((item) => {
              const isActive = currentSection === item;
              return (
                <button
                  key={item}
                  onClick={() => handleNavClick(item)}
                  className={`relative px-3.5 py-2 text-xs font-display font-medium tracking-widest uppercase transition-all duration-300 rounded-lg ${
                    isActive ? 'text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#0055FF] rounded-full shadow-[0_0_8px_#0055FF]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-4">
            {/* Cart Button */}
            <button
              onClick={onCartClick}
              className="relative p-2.5 rounded-xl bg-[#16171A] border border-white/5 hover:border-[#0055FF]/40 text-white/80 hover:text-white transition-all duration-300 shadow-sm"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#D00000] text-white font-mono text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#0B0B0C]">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-xl bg-[#16171A] border border-white/5 text-white/80 hover:text-white hover:bg-white/5 transition-all duration-300"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="lg:hidden bg-[#16171A] border-b border-white/10"
        >
          <div className="px-4 pt-2 pb-6 space-y-1">
            {navItems.map((item) => {
              const isActive = currentSection === item;
              return (
                <button
                  key={item}
                  onClick={() => handleNavClick(item)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-display tracking-wider uppercase font-medium transition-all ${
                    isActive 
                      ? 'bg-[#0055FF]/10 text-white border-l-4 border-[#0055FF]' 
                      : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </header>
  );
}
