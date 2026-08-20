import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Tag, Sparkles, Plus, Bell } from 'lucide-react';
import { CatalogItem, parseAvailableSizes, extractSizeLabel, DEFAULT_PRODUCT_IMAGE } from '../lib/catalog';
import FishIllustration from './FishIllustrations';
import AnimatedButton from './AnimatedButton';

interface ProductCardProps {
  key?: string | number;
  item: CatalogItem;
  quantity: number;
  onQtyChange: (delta: number) => void;
  onAddToCart: (item: CatalogItem, qty: number) => void;
}

export default function ProductCard({ item, quantity = 1, onQtyChange, onAddToCart }: ProductCardProps) {
  const [imageError, setImageError] = useState(false);

  // Safe fallback product values
  const productId = item?.id ?? (item as any)?._id ?? 'specimen';
  const productName = (item?.name ?? (item as any)?.title ?? 'Aquatic Specimen').trim() || 'Aquatic Specimen';
  const productCategory = (item?.category ?? 'Fish').trim() || 'Fish';
  const productMetadata = item?.metadata ?? (item as any)?.size ?? '';
  const inStock = item?.inStock !== undefined ? Boolean(item.inStock) : true;

  // Safe pricing calculations
  const priceNum = typeof item?.price === 'number' && !isNaN(item.price) && item.price >= 0
    ? item.price
    : (!isNaN(Number(item?.price)) && Number(item?.price) >= 0 ? Number(item?.price) : 0);

  const offerPriceNum = typeof item?.offerPrice === 'number' && !isNaN(item.offerPrice) && item.offerPrice > 0
    ? item.offerPrice
    : (item?.offerPrice !== undefined && item?.offerPrice !== null && !isNaN(Number(item?.offerPrice)) && Number(item?.offerPrice) > 0 ? Number(item?.offerPrice) : null);

  const hasDiscount = offerPriceNum !== null && offerPriceNum > 0 && priceNum > 0 && offerPriceNum < priceNum;
  const discountAmountOff = hasDiscount && offerPriceNum ? Math.max(0, priceNum - offerPriceNum) : 0;

  // Available sizes calculation
  const isMerchandise = productCategory.toLowerCase() === 'merchandise' || 
    (Array.isArray((item as any)?.categories) && (item as any).categories.some((c: string) => (c || '').toLowerCase() === 'merchandise'));

  const availableSizes: string[] = React.useMemo(() => {
    return parseAvailableSizes(item?.sizes, productCategory, productName);
  }, [item?.sizes, productName, productCategory]);

  const [selectedSize, setSelectedSize] = useState<string>(availableSizes[0] || '');

  React.useEffect(() => {
    if (availableSizes.length > 0 && (!selectedSize || !availableSizes.includes(selectedSize))) {
      setSelectedSize(availableSizes[0]);
    }
  }, [availableSizes]);

  // Safely extract and normalize image URL matching ProductDetails logic
  const getProductImage = (): string | null => {
    const rawImages = (item as any)?.images || (item as any)?.specimenImages || (item as any)?.gallery;
    if (Array.isArray(rawImages) && rawImages.length > 0) {
      for (const img of rawImages) {
        const url = typeof img === 'string' ? img : img?.url || img?.src;
        if (typeof url === 'string' && url.trim()) {
          return url.trim();
        }
      }
    }
    const single = item?.image || (item as any)?.imageUrl || (item as any)?.specimenImage;
    if (typeof single === 'string' && single.trim()) {
      return single.trim();
    }
    if (typeof single === 'object' && single) {
      const urlStr = (single as any)?.url || (single as any)?.src;
      if (typeof urlStr === 'string' && urlStr.trim()) {
        return urlStr.trim();
      }
    }
    return null;
  };

  const productImage = getProductImage();

  // Reset image error state whenever item or computed image changes
  React.useEffect(() => {
    setImageError(false);
  }, [productId, productImage]);

  const imageUrl = !imageError ? productImage : null;

  const renderBulkOfferBadge = () => {
    if (item?.hasBulkDiscount) {
      const bQty = item?.bulkQuantity && Number(item.bulkQuantity) > 0 ? Number(item.bulkQuantity) : 12;
      const flatDiscount = Number(item?.discountAmount ?? item?.bulkDiscountAmount ?? 0);

      if (flatDiscount > 0) {
        const totalSavings = flatDiscount * bQty;
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-100/80 px-2 py-0.5 rounded shadow-xs">
            <Sparkles className="w-3 h-3 text-blue-600" />
            Save ₹{totalSavings.toLocaleString('en-IN')} on {bQty} pcs (₹{flatDiscount.toLocaleString('en-IN')} OFF/unit)
          </span>
        );
      }
    }

    if (!item?.bulkPricing) return null;
    const bulkQty = Number(item.bulkPricing.quantity) || 0;
    const bulkPrice = Number(item.bulkPricing.price) || 0;
    const originalPrice = priceNum * bulkQty;
    const savings = originalPrice - bulkPrice;

    if (savings <= 0 || bulkQty <= 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 bg-slate-100 border border-slate-200/40 px-2 py-0.5 rounded">
          <Tag className="w-3 h-3 text-blue-600" />
          Bundle Available
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-100/80 px-2 py-0.5 rounded shadow-xs">
        <Sparkles className="w-3 h-3 text-blue-600" />
        Save ₹{savings.toLocaleString('en-IN')} on {bulkQty} pcs
      </span>
    );
  };

  const currentStock = React.useMemo(() => {
    if (isMerchandise && selectedSize && Array.isArray(item?.sizes)) {
      const sizeObj = item.sizes.find((s: any) => typeof s === 'object' && s !== null && s.size === selectedSize);
      if (sizeObj && sizeObj.stockQuantity !== undefined) {
        return Number(sizeObj.stockQuantity);
      }
    }
    return item?.stockQuantity !== undefined ? Number(item.stockQuantity) : Infinity;
  }, [item, selectedSize, isMerchandise]);

  const handleJoinWaitingList = (e: React.MouseEvent) => {
    e.stopPropagation();
    alert(`✉️ Waiting List Joined!\n\nWe have recorded your interest for: ${productName}.\nOur import team will notify you as soon as the next shipment passes quarantine observation.`);
  };

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.02 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-slate-100 border border-slate-300 shadow-sm hover:border-blue-500 hover:shadow-[0_8px_30px_rgba(0,85,255,0.08)] transition-all duration-300"
      id={`product-card-${productId}`}
    >
      {/* Visual Header / Illustration Wrapped in Routing link */}
      <a
        href={`#/product/${productId}`}
        onClick={(e) => {
          // Only intercept left clicks without modifier keys
          if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            window.location.hash = `#/product/${productId}`;
          }
        }}
        className="relative h-28 xs:h-36 sm:h-44 bg-gradient-to-br from-blue-100/40 via-slate-100 to-blue-100/20 bg-[length:150%_150%] bg-[position:0%_0%] group-hover:bg-[position:100%_100%] transition-all duration-500 flex items-center justify-center overflow-hidden border-b border-slate-300 cursor-pointer block"
      >
        {/* Subtle shine effect overlay */}
        <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 -translate-x-[150%] group-hover:translate-x-[250%] transition-transform duration-1000 ease-out pointer-events-none" />

        {/* Background glow on card hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
        
        {/* Real Product Image or Animated Illustration Fallback */}
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={productName}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        ) : (
          <FishIllustration category={productCategory} name={productName} className="w-20 h-20 xs:w-28 xs:h-28 sm:w-36 sm:h-36 transform group-hover:scale-105 transition-transform duration-500" />
        )}

        {/* Category Label */}
        <span className="absolute top-1.5 left-1.5 xs:top-3 xs:left-3 bg-slate-200 border border-slate-300 text-slate-700 text-[8px] xs:text-[9px] font-display uppercase tracking-widest px-1.5 py-0.5 rounded">
          {productCategory}
        </span>

        {/* Stock Status Badge */}
        <span className="absolute top-1.5 right-1.5 xs:top-3 xs:right-3 flex items-center gap-1.5 px-1.5 py-0.5 rounded text-[8px] xs:text-[9px] font-display uppercase tracking-widest font-semibold bg-slate-100/90 border border-slate-300 shadow-xs">
          <span className={`w-1.5 h-1.5 rounded-full ${inStock ? 'bg-blue-600' : 'bg-red-600'} animate-pulse`} />
          <span className={inStock ? 'text-slate-800' : 'text-red-700'}>
            {inStock ? 'In' : 'Out'}
          </span>
        </span>

        {/* Out of stock cover overlay */}
        {!inStock && (
          <div className="absolute inset-0 bg-white/95 border border-slate-200/60 flex flex-col items-center justify-center p-2.5 text-center z-10" onClick={(e) => e.preventDefault()}>
            <p className="text-red-700 text-[8px] xs:text-[10px] font-display tracking-widest font-bold uppercase mb-2 px-2 py-0.5 bg-red-50 border border-red-100 rounded">
              Out of stock
            </p>
            <AnimatedButton
              onClick={handleJoinWaitingList}
              variant="danger"
              className="px-2.5 py-1.5 text-[8px] xs:text-[9px]"
            >
              <Bell className="w-2.5 h-2.5" />
              Join List
            </AnimatedButton>
          </div>
        )}
      </a>

      {/* Details Box */}
      <div className="p-3 xs:p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <a
          href={`#/product/${productId}`}
          onClick={(e) => {
            if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              window.location.hash = `#/product/${productId}`;
            }
          }}
          className="cursor-pointer block flex-1 group"
        >
          <h3 className="font-serif text-xs xs:text-sm sm:text-base text-slate-800 font-semibold line-clamp-1 group-hover:text-blue-600 transition-colors duration-300">
            {productName}
          </h3>

          {/* Size / Metadata */}
          {productMetadata ? (
            <p className="text-[10px] xs:text-xs text-slate-500 mt-1 flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-blue-600" />
              Size: {productMetadata}
            </p>
          ) : (
            <p className="text-[10px] xs:text-xs text-slate-400 mt-1 italic">Standard Size Specimen</p>
          )}

          {/* Pricing Row */}
          <div className="mt-2.5 sm:mt-4 flex flex-col gap-1">
            {hasDiscount && offerPriceNum ? (
              <div className="flex items-center flex-wrap gap-1.5" id={`product-card-pricing-${productId}`}>
                <span className="text-xs xs:text-sm text-slate-400 line-through font-medium">₹{priceNum.toLocaleString('en-IN')}</span>
                <span className="text-sm xs:text-base sm:text-xl font-bold text-blue-600">₹{offerPriceNum.toLocaleString('en-IN')}</span>
                <span className="text-[9px] xs:text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md font-mono">
                  ₹{discountAmountOff.toLocaleString('en-IN')} OFF
                </span>
              </div>
            ) : (
              <div className="flex items-baseline gap-1" id={`product-card-pricing-${productId}`}>
                <span className="text-sm xs:text-base sm:text-xl font-bold text-blue-600">
                  {priceNum > 0 ? `₹${priceNum.toLocaleString('en-IN')}` : '₹0'}
                </span>
                <span className="text-[8px] xs:text-[9px] text-slate-400 uppercase tracking-widest font-mono">INR</span>
              </div>
            )}
            
            {/* Bulk Offer Area */}
            <div className="h-4 sm:h-5 flex items-center">
              {renderBulkOfferBadge()}
            </div>
          </div>

          {/* Size Pill Selector for Apparel / Products with Sizes */}
          {availableSizes.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
              <span className="text-[9px] font-mono text-slate-400 font-medium">Size:</span>
              <div className="flex items-center gap-1">
                {availableSizes.map((sizeItem) => {
                  const sizeLabel = extractSizeLabel(sizeItem);
                  if (!sizeLabel) return null;
                  const isSelected = selectedSize === sizeLabel;
                  return (
                    <button
                      key={sizeLabel}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedSize(sizeLabel);
                      }}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-700'
                      }`}
                    >
                      {sizeLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </a>

        {/* Action Controls */}
        <div className="mt-3 pt-3 border-t border-slate-300 flex flex-col xs:flex-row items-stretch xs:items-center justify-between gap-2">
          {/* Quantity selector */}
          <div className="flex items-center justify-between xs:justify-start bg-slate-200/60 border border-slate-300 rounded-xl px-2 py-1 xs:py-1 w-full xs:w-auto shadow-xs">
            <button
              onClick={(e) => { e.stopPropagation(); onQtyChange(-1); }}
              disabled={currentStock <= 0 || !inStock}
              className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-20 transition-all cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-slate-300/50"
              aria-label="Decrease quantity"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
              </svg>
            </button>
            <span className="w-8 text-center text-xs font-mono text-slate-700 font-semibold select-none">
              {quantity}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); if (quantity < currentStock) onQtyChange(1); }}
              disabled={!inStock || quantity >= currentStock}
              className="p-1 text-slate-500 hover:text-slate-800 disabled:opacity-20 transition-all cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-slate-300/50"
              aria-label="Increase quantity"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {/* Purchase button */}
          <AnimatedButton
            onClick={() => {
              const payloadItem: CatalogItem = {
                ...item,
                id: productId,
                name: productName,
                category: productCategory,
                price: priceNum,
                offerPrice: offerPriceNum ?? undefined,
                inStock,
                selectedSize: selectedSize || (availableSizes.length > 0 ? availableSizes[0] : undefined),
              };
              onAddToCart(payloadItem, quantity);
            }}
            disabled={!inStock || currentStock <= 0}
            variant="primary"
            className="w-full xs:flex-1 text-[11px] py-3 px-3 rounded-xl font-bold tracking-wider uppercase h-11 flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{currentStock <= 0 ? 'Out of Stock' : 'Add to Cart'}</span>
          </AnimatedButton>
        </div>
      </div>
    </motion.div>
  );
}

