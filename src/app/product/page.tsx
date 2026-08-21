import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft,
  ArrowLeft, 
  Plus, 
  Minus, 
  ShoppingBag, 
  Droplets, 
  Truck, 
  Tag, 
  Info,
  Layers,
  Sparkles,
  PackageCheck,
  Shirt,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { CatalogItem, parseAvailableSizes, extractSizeLabel, calculateBulkPrice } from '../../lib/catalog';
import { fetchProductById } from '../../services/api';
import { trackProductView } from '../../lib/analyticsTracker';
import { Helmet } from 'react-helmet-async';
import FishIllustration from '../../components/FishIllustrations';
import AnimatedButton from '../../components/AnimatedButton';
import { subscribeStoreConfig, DEFAULT_SHIPPING_POLICY } from '../../services/settingsService';

interface ProductPageProps {
  item: CatalogItem;
  onBack: () => void;
  onAddToCart: (item: CatalogItem, qty: number) => void;
}

export default function ProductPage({ item, onBack, onAddToCart }: ProductPageProps) {
  const [productData, setProductData] = useState<CatalogItem>(item);
  const [globalShippingPolicy, setGlobalShippingPolicy] = useState<string>(DEFAULT_SHIPPING_POLICY);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'care' | 'shipping'>('description');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [sizeWarning, setSizeWarning] = useState(false);

  // Merchandise check
  const isMerchandise = (productData.category || '').toLowerCase() === 'merchandise' || 
    (Array.isArray((productData as any).categories) && (productData as any).categories.some((c: string) => (c || '').toLowerCase() === 'merchandise'));
  const isEquipment = (productData?.category || '').toLowerCase().includes('equipment') || (Array.isArray(productData?.categories) && productData.categories.some((c: string) => (c || '').toLowerCase().includes('equipment')));

  // Ensure active tab is valid if merchandise or equipment is selected
  useEffect(() => {
    if ((isMerchandise || isEquipment) && activeTab === 'care') {
      setActiveTab('description');
    }
  }, [isMerchandise, isEquipment, activeTab]);

  // Subscribe to master storeConfig (globalShippingPolicy) from Firestore
  useEffect(() => {
    const unsubscribe = subscribeStoreConfig((config) => {
      if (config.globalShippingPolicy) {
        setGlobalShippingPolicy(config.globalShippingPolicy);
      }
    });
    return () => unsubscribe();
  }, []);

  // Ref set to prevent double-counting in React Strict Mode during development
  const trackedViewsRef = useRef<Set<string>>(new Set());

  // Increment views count in Firestore when single product page loads
  useEffect(() => {
    const productId = item?.id;
    if (!productId) return;

    if (trackedViewsRef.current.has(productId)) {
      return; // Already tracked during this component lifecycle session
    }
    trackedViewsRef.current.add(productId);

    trackProductView(productId);
  }, [item?.id]);

  // Sync prop item and fetch single product details from backend API
  useEffect(() => {
    setProductData(item);
    setSelectedIndex(0);
    setImageError(false);

    if (item?.id) {
      fetchProductById(item.id)
        .then((fetched) => {
          if (fetched) {
            console.log('[ProductDetails] Single Product fetched from API:', fetched);
            setProductData((prev) => ({
              ...prev,
              ...fetched,
              offerPrice: fetched.offerPrice !== undefined ? fetched.offerPrice : prev.offerPrice,
            }));
          } else {
            console.log('[ProductDetails] Single Product data from props:', item);
          }
        })
        .catch((err) => {
          console.warn('[ProductDetails] Fetch error, using prop data:', err);
          console.log('[ProductDetails] Single Product data from props:', item);
        });
    } else {
      console.log('[ProductDetails] Single Product data:', item);
    }
  }, [item?.id]);

  // Safely extract and normalize all image URLs from product data
  const getImageList = (): string[] => {
    const rawImages = (productData as any).images || (productData as any).specimenImages || (productData as any).gallery;
    let list: string[] = [];

    if (Array.isArray(rawImages) && rawImages.length > 0) {
      list = rawImages
        .map((img) => (typeof img === 'string' ? img : img?.url || img?.src || ''))
        .filter((url): url is string => typeof url === 'string' && url.trim().length > 0);
    }

    if (list.length === 0) {
      const single = productData.image || (productData as any).imageUrl || (productData as any).specimenImage;
      if (typeof single === 'string' && single.trim()) {
        list.push(single.trim());
      } else if (typeof single === 'object' && single) {
        const urlStr = (single as any).url || (single as any).src;
        if (typeof urlStr === 'string' && urlStr.trim()) {
          list.push(urlStr.trim());
        }
      }
    }

    return list;
  };

  const imageList = getImageList();
  const activeImageUrl = !imageError && imageList.length > 0 ? imageList[selectedIndex] || imageList[0] : null;

  const maxStock = productData.stockQuantity !== undefined && productData.stockQuantity !== null && !isNaN(Number(productData.stockQuantity))
    ? Number(productData.stockQuantity)
    : Infinity;

  const handleQtyChange = (delta: number) => {
    setQuantity((prev) => Math.min(maxStock, Math.max(1, prev + delta)));
  };

  const offerPriceNum = typeof productData.offerPrice === 'number'
    ? productData.offerPrice
    : (typeof productData.offerPrice === 'string' && (productData.offerPrice as string) !== '' && !isNaN(Number(productData.offerPrice)) ? Number(productData.offerPrice) : null);

  const hasOfferPrice = offerPriceNum !== null && offerPriceNum > 0 && offerPriceNum < productData.price;

  // Unified Bulk Offer Calculations (used synchronously by both the Green Tag and the Yellow Promo Box)
  const bulkOfferData = React.useMemo(() => {
    const activePrice = hasOfferPrice && offerPriceNum !== null ? offerPriceNum : productData.price;

    // 1. Explicit bulkPricing object (e.g. { quantity: 12, price: 850 })
    if (productData.bulkPricing && productData.bulkPricing.quantity > 0 && productData.bulkPricing.price > 0) {
      const bulkQuantity = Number(productData.bulkPricing.quantity);
      const finalBulkPrice = Number(productData.bulkPricing.price);
      const baseUnitPrice = activePrice;
      const totalBasePrice = baseUnitPrice * bulkQuantity;
      const totalSavings = Math.max(0, totalBasePrice - finalBulkPrice);
      const unitBulkPrice = finalBulkPrice / bulkQuantity;

      return {
        bulkQuantity,
        finalBulkPrice,
        unitBulkPrice,
        baseUnitPrice,
        totalBasePrice,
        totalSavings,
      };
    }

    // 2. Dynamic flat or percentage bulk discount
    if (productData.hasBulkDiscount) {
      const bulkQuantity = productData.bulkQuantity && Number(productData.bulkQuantity) > 0 ? Number(productData.bulkQuantity) : 12;
      const baseUnitPrice = activePrice;
      let flatDiscount = 0;

      if (productData.discountAmount !== undefined && productData.discountAmount !== null && Number(productData.discountAmount) > 0) {
        flatDiscount = Number(productData.discountAmount);
      } else if (productData.bulkDiscountAmount !== undefined && productData.bulkDiscountAmount !== null && Number(productData.bulkDiscountAmount) > 0) {
        flatDiscount = Number(productData.bulkDiscountAmount);
      } else if (productData.bulkDiscountPercentage && Number(productData.bulkDiscountPercentage) > 0) {
        flatDiscount = Math.round((baseUnitPrice * Number(productData.bulkDiscountPercentage)) / 100);
      }

      if (flatDiscount > 0) {
        const unitBulkPrice = Math.max(0, baseUnitPrice - flatDiscount);
        const finalBulkPrice = bulkQuantity * unitBulkPrice;
        const totalBasePrice = baseUnitPrice * bulkQuantity;
        const totalSavings = Math.max(0, totalBasePrice - finalBulkPrice);

        return {
          bulkQuantity,
          finalBulkPrice,
          unitBulkPrice,
          baseUnitPrice,
          totalBasePrice,
          totalSavings,
        };
      }
    }

    return null;
  }, [productData, hasOfferPrice, offerPriceNum]);

  const availableSizes: string[] = React.useMemo(() => {
    return parseAvailableSizes(productData.sizes, productData.category, productData.name);
  }, [productData.sizes, productData.category, productData.name]);

  // Sync selectedSize if availableSizes changes
  useEffect(() => {
    if (availableSizes.length > 0 && (!selectedSize || !availableSizes.includes(selectedSize))) {
      setSelectedSize(availableSizes[0]);
    }
  }, [availableSizes]);

  const handleAddToCartClick = () => {
    if (!productData.inStock) return;

    if (availableSizes.length > 0 && !selectedSize) {
      setSizeWarning(true);
      return;
    }
    setSizeWarning(false);

    const payloadItem: CatalogItem = {
      ...productData,
      selectedSize: selectedSize || undefined,
      offerPrice: hasOfferPrice ? offerPriceNum : productData.offerPrice
    };
    onAddToCart(payloadItem, quantity);
  };

  const handleBuyNowClick = () => {
    if (!productData.inStock) return;

    if (availableSizes.length > 0 && !selectedSize) {
      setSizeWarning(true);
      return;
    }
    setSizeWarning(false);

    const payloadItem: CatalogItem = {
      ...productData,
      selectedSize: selectedSize || undefined,
      offerPrice: hasOfferPrice ? offerPriceNum : productData.offerPrice
    };
    onAddToCart(payloadItem, quantity);
    setTimeout(() => {
      const event = new CustomEvent('hs-navigation', { detail: 'Cart' });
      window.dispatchEvent(event);
    }, 300);
  };

  // SEO Fallback Calculations
  const seoTitle = productData?.seoTitle || (productData as any)?.seo?.seoTitle || (productData?.name ? `${productData.name} | HS Aquatics` : 'HS Aquatics - Premium Aquatic Specimens');
  const seoDescription = productData?.seoDescription || (productData as any)?.seo?.seoDescription || productData?.description || 'Discover premium live aquatic specimens, freshwater fish, and aquarium essentials with live arrival guarantee at HS Aquatics.';
  const seoKeywords = productData?.seoKeywords || (productData as any)?.seo?.seoKeywords || `${productData?.name || 'aquatic fish'}, aquarium, freshwater fish, HS Aquatics, live fish, ${productData?.category || 'aquatics'}`;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.5 }}
      className="w-full min-h-screen bg-transparent text-slate-800 py-4 animate-fade-in"
      id={`pdp-${item.id}`}
    >
      {/* Dynamic SEO Head Tags Injection */}
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={seoKeywords} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:type" content="product" />
        {activeImageUrl && <meta property="og:image" content={activeImageUrl} />}
      </Helmet>
      {/* 1. Breadcrumbs & Return CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-4">
        <nav aria-label="Breadcrumbs" className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <button onClick={onBack} className="hover:text-slate-800 transition-colors">Home</button>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <button onClick={onBack} className="hover:text-slate-800 transition-colors">Shop</button>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <span className="text-slate-500">{item.category}</span>
          <ChevronRight className="w-3 h-3 text-slate-300" />
          <span className="text-[#0A5F73] font-medium">{item.name}</span>
        </nav>

        <button 
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-display uppercase tracking-widest text-slate-500 hover:text-[#0A5F73] transition-all cursor-pointer group self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Return to Catalog</span>
        </button>
      </div>

      {/* 2. Main Dual-Column Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12">
        
        {/* Left Column: Product Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-[4/3] w-full rounded-2xl bg-slate-100 border border-slate-300 flex items-center justify-center overflow-hidden shadow-sm min-h-[250px] sm:min-h-[350px] group">
            {/* Subtle light streak */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0A5F73]/5 via-transparent to-transparent pointer-events-none" />
            
            {/* Main Product Artwork */}
            <motion.div
              key={activeImageUrl || 'fallback'}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="w-full h-full flex items-center justify-center p-4"
            >
              {activeImageUrl ? (
                <img
                  src={activeImageUrl}
                  alt={item.name}
                  onError={() => setImageError(true)}
                  className="w-full h-full max-h-[400px] object-contain hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <FishIllustration category={item.category} name={item.name} className="w-full h-full max-h-[350px] transform hover:scale-105 transition-transform duration-700" />
              )}
            </motion.div>

            {/* Previous / Next Arrow Controls for Multi-Image Carousel */}
            {imageList.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : imageList.length - 1));
                    setImageError(false);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-slate-700 shadow-md backdrop-blur-sm opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all cursor-pointer hover:scale-110"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex((prev) => (prev < imageList.length - 1 ? prev + 1 : 0));
                    setImageError(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 hover:bg-white text-slate-700 shadow-md backdrop-blur-sm opacity-80 sm:opacity-0 group-hover:opacity-100 transition-all cursor-pointer hover:scale-110"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Photo Index Counter */}
                <span className="absolute bottom-3 right-3 bg-slate-900/70 backdrop-blur-sm text-white text-[10px] font-mono px-2.5 py-1 rounded-full font-bold shadow-sm">
                  {selectedIndex + 1} / {imageList.length}
                </span>
              </>
            )}

            {/* Custom stock indicators */}
            <span className={`absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-display uppercase tracking-widest font-semibold border shadow-sm ${
              item.inStock 
                ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-600' 
                : 'bg-[#991B1B]/5 border-[#991B1B]/15 text-[#991B1B]'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${item.inStock ? 'bg-emerald-500' : 'bg-[#991B1B]'} animate-pulse`} />
              {isMerchandise
                ? (item.inStock ? 'In Stock • Ready to Ship' : 'Out of stock')
                : (item.inStock ? 'Quarantine Cleared' : 'Out of stock')}
            </span>
          </div>

          {/* Interactive Thumbnails List (rendered if multiple images exist) */}
          {imageList?.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
              {imageList.map((imgUrl, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <button
                    key={`${imgUrl}-${idx}`}
                    onClick={() => {
                      setSelectedIndex(idx);
                      setImageError(false);
                    }}
                    className={`relative aspect-square w-full rounded-xl overflow-hidden bg-slate-100 border transition-all duration-200 cursor-pointer ${
                      isSelected 
                        ? 'border-[#0A5F73] shadow-md ring-2 ring-[#0A5F73]/30 bg-white scale-[1.02]' 
                        : 'border-slate-300 hover:border-slate-400 opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View photo ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${item.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 border-2 border-[#0A5F73] rounded-xl pointer-events-none" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Premium Buy Box */}
        <div className="lg:col-span-5 flex flex-col justify-between h-full bg-slate-100 border border-slate-300 shadow-sm rounded-2xl p-6 sm:p-8 animate-fade-in">
          <div>
            {/* Category / Collection Tag */}
            <span className="text-[10px] font-display uppercase tracking-[0.2em] text-[#0A5F73] font-semibold bg-[#0A5F73]/10 border border-[#0A5F73]/20 px-3 py-1 rounded-md self-start inline-block mb-4">
              {isMerchandise ? 'Official Merchandise' : `${productData.category} Curated Selection`}
            </span>

            {/* Title */}
            <h1 className="font-serif text-3xl sm:text-4xl text-[#0F172A] font-medium leading-tight tracking-tight mb-3">
              {productData.name}
            </h1>

            {/* Size Metadata Badge */}
            {((productData as any).size || productData.metadata || (productData as any).scientificName) ? (
              <span className="inline-flex items-center gap-1.5 bg-slate-200 border border-slate-300 text-slate-700 text-xs px-3 py-1.5 rounded-full font-mono mb-6">
                <Layers className="w-3.5 h-3.5 text-[#0A5F73]" />
                Size Spec: {(productData as any).size || productData.metadata || (productData as any).scientificName}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-400 text-xs px-3 py-1.5 rounded-full font-mono mb-6">
                Standard Scaping Size
              </span>
            )}

            {/* Pricing Section */}
            <div className="border-t border-b border-slate-100 py-5 mb-6 flex flex-col gap-2 bg-slate-50/30 p-4 rounded-xl">
              {hasOfferPrice ? (
                (() => {
                  const discountAmountOff = Math.max(0, productData.price - (offerPriceNum as number));
                  return (
                    <div className="flex flex-col gap-1" id={`pdp-price-${productData.id}`}>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest">Special Price:</span>
                        <span className="text-3xl font-serif font-bold text-blue-600">₹{offerPriceNum}</span>
                        <span className="text-lg text-slate-400 line-through font-medium">₹{productData.price}</span>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-mono">
                          ₹{discountAmountOff} OFF
                        </span>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="flex items-baseline gap-2" id={`pdp-price-${productData.id}`}>
                  <span className="text-[10px] font-display text-slate-400 uppercase tracking-widest">Single Unit:</span>
                  <span className="text-3xl font-serif font-bold text-[#0F172A]">₹{productData.price}</span>
                  <span className="text-xs text-slate-500 font-mono">INR</span>
                </div>
              )}
              
              {/* Bulk Pricing Display */}
              {bulkOfferData && bulkOfferData.totalSavings > 0 && (
                <div className="mt-2 text-xs text-[#0A5F73] font-semibold flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#0A5F73]" />
                  <span>
                    Bulk Offer: Get {bulkOfferData.bulkQuantity} pcs for just ₹{bulkOfferData.finalBulkPrice} (Save ₹{bulkOfferData.totalSavings}!)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Quantity and CTA Container */}
          <div>
            {productData.inStock ? (
              <div className="space-y-5">
                {/* Size Selection Section for Products with Sizes / Merchandise */}
                {availableSizes.length > 0 && (
                  <div className="bg-slate-200/60 border border-slate-300 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shirt className="w-4 h-4 text-[#0A5F73]" />
                        <span className="text-xs font-display uppercase tracking-wider text-slate-700 font-bold">
                          Select Size <span className="text-red-500">*</span>
                        </span>
                      </div>
                      {selectedSize ? (
                        <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selected: {extractSizeLabel(selectedSize)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">
                          Required
                        </span>
                      )}
                    </div>

                    {/* Size Pill Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      {availableSizes.map((sizeItem) => {
                        const sizeLabel = extractSizeLabel(sizeItem);
                        if (!sizeLabel) return null;
                        const isSelected = selectedSize === sizeLabel;
                        return (
                          <button
                            key={sizeLabel}
                            type="button"
                            onClick={() => {
                              setSelectedSize(sizeLabel);
                              setSizeWarning(false);
                            }}
                            className={`min-w-[48px] h-11 px-4 rounded-xl text-xs font-bold font-mono transition-all duration-200 cursor-pointer flex items-center justify-center gap-1 border shadow-xs ${
                              isSelected
                                ? 'bg-sky-700 border-sky-700 text-white shadow-md shadow-sky-600/20 scale-[1.03] ring-2 ring-sky-400/30'
                                : 'bg-white border-slate-300 text-slate-700 hover:border-sky-400 hover:text-sky-800 hover:bg-sky-50/50'
                            }`}
                          >
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                            <span>{sizeLabel}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Subtle Size Warning Banner */}
                    <AnimatePresence>
                      {sizeWarning && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: 'auto' }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="flex items-center gap-2 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-300 rounded-lg p-2.5 shadow-xs"
                        >
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 animate-bounce" />
                          <span>Please select a size option before adding to cart.</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Quantity Controls */}
                <div className="flex items-center justify-between bg-slate-200/60 border border-slate-300 rounded-xl p-4">
                  <span className="text-xs font-display uppercase tracking-wider text-slate-500">Select Quantity</span>
                  <div className="flex items-center gap-4 bg-slate-100 border border-slate-300 rounded-lg px-3 py-1.5">
                    <button 
                      onClick={() => handleQtyChange(-1)} 
                      className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer p-0.5"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-mono font-semibold text-slate-700">
                      {quantity}
                    </span>
                    <button 
                      onClick={() => handleQtyChange(1)} 
                      disabled={quantity >= maxStock}
                      className="text-slate-400 hover:text-slate-800 disabled:opacity-20 transition-all cursor-pointer p-0.5"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Unified Buy in Bulk Upsell Trigger Box */}
                {bulkOfferData && bulkOfferData.totalSavings > 0 && (
                  (() => {
                    const isBulkActive = quantity >= bulkOfferData.bulkQuantity;
                    const calculatedTotal = calculateBulkPrice(productData, quantity);
                    const originalTotal = bulkOfferData.baseUnitPrice * quantity;
                    const currentSavings = isBulkActive 
                      ? Math.max(bulkOfferData.totalSavings, originalTotal - calculatedTotal)
                      : bulkOfferData.totalSavings;

                    return (
                      <button
                        type="button"
                        onClick={() => setQuantity(bulkOfferData.bulkQuantity)}
                        className={`w-full py-3 px-4 rounded-xl border-2 border-dashed font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer flex items-center justify-between gap-2 shadow-sm ${
                          isBulkActive
                            ? 'bg-emerald-100 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20'
                            : 'bg-amber-50/90 border-amber-400 hover:bg-amber-100 text-amber-950 hover:border-amber-500 active:scale-[0.99]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-600 shrink-0 animate-pulse" />
                          <span>
                            🔥 Buy {bulkOfferData.bulkQuantity}+ units for ₹{bulkOfferData.finalBulkPrice}
                          </span>
                        </div>
                        {isBulkActive ? (
                          <span className="text-[10px] bg-emerald-600 text-white font-mono px-2.5 py-1 rounded-full font-bold">
                            ✓ Saved ₹{currentSavings}
                          </span>
                        ) : (
                          <span className="text-[10px] bg-amber-200 text-amber-900 font-mono px-2 py-0.5 rounded-md font-bold">
                            Save ₹{bulkOfferData.totalSavings}
                          </span>
                        )}
                      </button>
                    );
                  })()
                )}

                {/* CTAs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AnimatedButton
                    onClick={handleAddToCartClick}
                    variant="primary"
                    className="w-full py-4 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </AnimatedButton>

                  <AnimatedButton
                    onClick={handleBuyNowClick}
                    variant="secondary"
                    className="w-full py-4 text-xs font-bold tracking-widest uppercase flex items-center justify-center gap-2"
                  >
                    Buy Now
                  </AnimatedButton>
                </div>
              </div>
            ) : (
              <div className="bg-[#991B1B]/5 border border-[#991B1B]/10 rounded-xl p-5 text-center">
                <p className="text-[#991B1B] text-xs font-display tracking-widest font-bold uppercase mb-2">
                  Out of stock
                </p>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">
                  This specific batch is currently undergoing our rigorous acclimatization cycle and is not ready for delivery.
                </p>
                <AnimatedButton
                  onClick={() => alert(`✉️ Waiting List Joined!\n\nWe will notify you immediately once this ${item.name} batch is cleared.`)}
                  variant="danger"
                  className="w-full py-3"
                >
                  Join Waiting List Notification
                </AnimatedButton>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* 3. Product / Aquatic Info Tabs (Bottom Section) */}
      <div className="border-t border-slate-200 pt-10 mt-12">
        {/* Toggle tabs head */}
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto scrollbar-none">
          {(isMerchandise || isEquipment
            ? [
                { id: 'description' as const, label: isEquipment ? 'Product Description' : 'Product Details' }
              ]
            : [
                { id: 'description' as const, label: 'Description' },
                { id: 'care' as const, label: 'Care Guide' }
              ]
          ).map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`relative px-6 py-4 text-xs font-display uppercase tracking-widest font-semibold transition-all duration-300 border-b-2 cursor-pointer whitespace-nowrap ${
                  isSelected 
                    ? 'text-slate-800 border-[#0A5F73]' 
                    : 'text-slate-400 hover:text-slate-700 border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content panel */}
        <div className="min-h-48 bg-slate-100 border border-slate-300 rounded-2xl p-6 sm:p-8 shadow-sm">
          <AnimatePresence mode="wait">
            {activeTab === 'description' && (
              <motion.div
                key="description-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <h3 className="font-serif text-lg text-[#0F172A] font-medium mb-2 flex items-center gap-2">
                  <Info className="w-5 h-5 text-[#0A5F73]" />
                  {isEquipment ? 'Product Description' : isMerchandise ? 'Product Details & Specifications' : 'Specimen Overview'}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-wrap">
                  {productData.description && productData.description.trim() ? productData.description : (isMerchandise || isEquipment ? 'No product description available.' : 'No description provided for this specimen.')}
                </p>
              </motion.div>
            )}

            {!(isMerchandise || isEquipment) && activeTab === 'care' && (
              <motion.div
                key="care-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <h3 className="font-serif text-lg text-[#0F172A] font-medium mb-2 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-[#0A5F73]" /> Recommended Care Guide
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-wrap">
                  {productData.careGuide && productData.careGuide.trim() ? productData.careGuide : 'No care guide provided for this specimen.'}
                </p>
              </motion.div>
            )}


          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

