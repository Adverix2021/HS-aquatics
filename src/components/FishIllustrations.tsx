import React, { useState, useEffect } from 'react';
import { PROCESSED_CATALOG } from '../lib/catalog';

interface IllustrationProps {
  category: string;
  name?: string;
  className?: string;
}

export default function FishIllustration({ category, name = '', className = "w-full h-48" }: IllustrationProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const cat = category.toLowerCase();
  const nm = name.toLowerCase();

  // Reset loading state if name/category changes
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [category, name]);

  const getRealisticImageUrl = (): string => {
    // Check if the item exists in our PROCESSED_CATALOG and has a custom local image
    const matchedItem = PROCESSED_CATALOG.find(
      (item) => item.name.toLowerCase() === nm && item.category.toLowerCase() === cat
    );
    if (matchedItem && matchedItem.image) {
      return matchedItem.image;
    }

    // 1. Bettas
    if (cat.includes('betta') || nm.includes('betta')) {
      if (nm.includes('hell boy') || nm.includes('red') || nm.includes('samurai')) {
        return 'https://images.unsplash.com/photo-1600353068444-f47d51b0a51c?auto=format&fit=crop&w=600&h=450&q=80';
      }
      return 'https://images.unsplash.com/photo-1524704654690-b56c05c78a02?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 2. Neon Tetras / Cardinals / Tetras
    if (cat.includes('tetra') || nm.includes('tetra')) {
      if (nm.includes('neon') || nm.includes('cardinal')) {
        return 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&h=450&q=80';
      }
      if (nm.includes('rummy')) {
        return 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&h=450&q=80';
      }
      return 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 3. Shrimps
    if (cat.includes('shrimp') || nm.includes('shrimp')) {
      if (nm.includes('amano')) {
        return 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=600&h=450&q=80';
      }
      return 'https://images.unsplash.com/photo-1565191999001-551c187427bb?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 4. Snails
    if (cat.includes('snail') || nm.includes('snail')) {
      return 'https://images.unsplash.com/photo-1533038590840-1cde6b66b726?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 5. Corydoras
    if (cat.includes('cory') || nm.includes('cory') || nm.includes('corydoras')) {
      return 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 6. Angelfish
    if (cat.includes('angel') || nm.includes('angel')) {
      return 'https://images.unsplash.com/photo-1501443762634-0bcbeafc575a?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 7. Guppies / Endlers / Livebearers
    if (nm.includes('guppy') || nm.includes('endler')) {
      return 'https://images.unsplash.com/photo-1615959950785-5b48590cb7c8?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 8. Pea Puffer
    if (nm.includes('puffer') || nm.includes('pea')) {
      return 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 9. Flowerhorn
    if (nm.includes('flowerhorn') || cat.includes('flowerhorn')) {
      return 'https://images.unsplash.com/photo-1534567153574-2b12153a87f0?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 10. Discus / Rams / Cichlids
    if (nm.includes('ram') || nm.includes('cichlid') || nm.includes('discus')) {
      return 'https://images.unsplash.com/photo-1572111504021-40afd33115da?auto=format&fit=crop&w=600&h=450&q=80';
    }

    // 11. Generic/Fallback category based dynamic search on Unsplash (very high-quality images!)
    const cleanCat = category.replace(/[^a-zA-Z0-9]/g, ' ');
    const cleanNm = name.replace(/[^a-zA-Z0-9]/g, ' ');
    return `https://images.unsplash.com/featured/?aquarium,${encodeURIComponent(cleanCat)},${encodeURIComponent(cleanNm)}&w=600&h=450&q=80`;
  };

  const imageUrl = getRealisticImageUrl();

  const renderSVGPlaceholder = () => {
    // Return elegant custom high-end stylized SVG vector representations of aquatic animals
    if (cat.includes('angel')) {
      return (
        <svg className={`${className} text-white shrink-0`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="angelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0055FF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#001C44" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="50" fill="url(#angelGrad)" opacity="0.15" filter="blur(15px)" />
          <path d="M70 100C90 70 120 40 145 35C140 60 135 85 125 100C135 115 140 140 145 165C120 160 90 130 70 100Z" fill="url(#angelGrad)" stroke="#0055FF" strokeWidth="1.5" />
          <path d="M100 70C95 30 70 10 65 15C75 35 90 55 95 70Z" fill="#0055FF" opacity="0.6" />
          <path d="M100 130C95 170 70 190 65 185C75 165 90 145 95 130Z" fill="#0055FF" opacity="0.6" />
          <path d="M145 35C165 25 185 20 180 25C165 35 150 45 145 35Z" fill="#0055FF" opacity="0.8" />
          <path d="M145 165C165 175 185 180 180 175C165 165 150 155 145 165Z" fill="#0055FF" opacity="0.8" />
          <circle cx="85" cy="100" r="3" fill="#ffffff" />
          <circle cx="85" cy="100" r="1.5" fill="#0B0B0C" />
          <path d="M95 78C100 90 100 110 95 122" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.4" />
          <path d="M110 85C115 95 115 105 110 115" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.3" />
        </svg>
      );
    }

    if (cat.includes('betta')) {
      return (
        <svg className={`${className} text-white shrink-0`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bettaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0055FF" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#001C44" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#D00000" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="60" fill="url(#bettaGrad)" opacity="0.1" filter="blur(20px)" />
          <path d="M110 100C130 65 170 45 185 60C175 100 180 120 185 140C170 155 130 135 110 100Z" fill="url(#bettaGrad)" opacity="0.7" stroke="#0055FF" strokeWidth="1" />
          <path d="M110 100C125 75 155 60 170 70C160 100 162 110 170 130C155 140 125 125 110 100Z" fill="#001C44" opacity="0.5" />
          <path d="M50 100C70 85 105 85 120 100C105 115 70 115 50 100Z" fill="#16171A" stroke="#0055FF" strokeWidth="1.5" />
          <path d="M90 90C100 60 130 50 140 55C125 75 115 85 105 90Z" fill="url(#bettaGrad)" opacity="0.8" />
          <path d="M90 110C100 140 130 150 140 145C125 125 115 115 105 110Z" fill="url(#bettaGrad)" opacity="0.8" />
          <circle cx="65" cy="97" r="2.5" fill="#ffffff" />
          <circle cx="65" cy="97" r="1" fill="#0B0B0C" />
        </svg>
      );
    }

    if (cat.includes('pleco')) {
      return (
        <svg className={`${className} text-white shrink-0`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="plecoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#16171A" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path d="M40 100C60 85 120 80 150 100C120 120 60 115 40 100Z" fill="#16171A" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.3" />
          <circle cx="60" cy="95" r="2" fill="#0055FF" />
          <circle cx="75" cy="92" r="2.5" fill="#0055FF" />
          <circle cx="90" cy="94" r="1.5" fill="#0055FF" />
          <circle cx="105" cy="93" r="2" fill="#0055FF" />
          <circle cx="120" cy="96" r="2.5" fill="#0055FF" />
          <circle cx="135" cy="98" r="1.5" fill="#0055FF" />
          <circle cx="70" cy="105" r="2" fill="#0055FF" />
          <circle cx="85" cy="107" r="2.5" fill="#0055FF" />
          <circle cx="100" cy="106" r="1.5" fill="#0055FF" />
          <circle cx="115" cy="107" r="2" fill="#0055FF" />
          <path d="M80 88C95 40 125 50 135 65C115 80 105 85 95 88Z" fill="#16171A" stroke="#0055FF" strokeWidth="1" />
          <path d="M150 100C165 85 175 80 180 85C170 100 170 100 180 115C175 120 165 115 150 100Z" fill="#0055FF" opacity="0.7" />
        </svg>
      );
    }

    if (cat.includes('shrimp')) {
      return (
        <svg className={`${className} text-white shrink-0`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="shrimpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D00000" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0055FF" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <path d="M50 100C55 85 70 80 85 83C95 85 105 92 115 100C125 108 140 112 150 105C140 115 120 120 110 112C100 105 90 98 80 97C70 96 60 98 50 100Z" fill="url(#shrimpGrad)" stroke="#0055FF" strokeWidth="1.2" />
          <path d="M150 105C165 102 170 108 175 105C168 112 160 115 150 105Z" fill="#0055FF" />
          <path d="M50 100C25 90 15 75 10 70" stroke="#0055FF" strokeWidth="1" opacity="0.7" />
          <path d="M50 100C20 105 10 115 5 120" stroke="#0055FF" strokeWidth="1" opacity="0.5" />
          <path d="M75 97L70 110" stroke="#0055FF" strokeWidth="1.2" />
          <path d="M85 100L82 112" stroke="#0055FF" strokeWidth="1.2" />
          <path d="M95 103L92 115" stroke="#0055FF" strokeWidth="1.2" />
          <circle cx="58" cy="94" r="2" fill="#ffffff" />
          <circle cx="58" cy="94" r="0.8" fill="#0B0B0C" />
        </svg>
      );
    }

    if (cat.includes('snail')) {
      return (
        <svg className={`${className} text-white shrink-0`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="snailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0055FF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#16171A" stopOpacity="0.6" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="90" r="35" fill="url(#snailGrad)" stroke="#0055FF" strokeWidth="1.5" />
          <path d="M100 90C110 90 115 100 110 110C100 115 85 110 85 95C85 85 95 80 100 80" stroke="#0055FF" strokeWidth="1.2" opacity="0.6" />
          <path d="M60 120C80 115 130 115 150 120C155 120 160 124 150 126C130 126 80 126 60 120Z" fill="#16171A" stroke="#0055FF" strokeWidth="1" />
          <path d="M65 115C60 105 58 100 58 98" stroke="#0055FF" strokeWidth="1" />
          <path d="M68 116C65 108 65 103 66 101" stroke="#0055FF" strokeWidth="1" />
        </svg>
      );
    }

    // Generic clean elegant tropical fish design for any other fish category
    return (
      <svg className={`${className} text-white shrink-0`} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="fishGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0055FF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#001C44" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="45" fill="url(#fishGrad)" opacity="0.1" filter="blur(10px)" />
        <path d="M50 100C75 75 125 75 150 100C125 125 75 125 50 100Z" fill="url(#fishGrad)" stroke="#0055FF" strokeWidth="1.5" />
        <path d="M150 100C165 80 175 75 170 100C175 125 165 120 150 100Z" fill="#0055FF" stroke="#0055FF" strokeWidth="1" opacity="0.8" />
        <path d="M90 85C100 65 115 65 110 83" fill="#0055FF" opacity="0.7" />
        <path d="M90 115C100 135 115 135 110 117" fill="#0055FF" opacity="0.7" />
        <circle cx="70" cy="95" r="2.5" fill="#ffffff" />
        <circle cx="70" cy="95" r="1" fill="#0B0B0C" />
        <path d="M95 95C105 100 115 100 120 95" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.3" />
      </svg>
    );
  };

  return (
    <div className={`relative flex items-center justify-center overflow-hidden shrink-0 ${className}`}>
      {/* Dynamic Image from Unsplash */}
      {!imageError && (
        <img
          src={imageUrl}
          alt={name || category}
          referrerPolicy="no-referrer"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-in-out ${
            imageLoaded 
              ? 'opacity-100 scale-100 filter brightness-105 contrast-105' 
              : 'opacity-0 scale-95'
          }`}
        />
      )}

      {/* SVG Placeholder / Loading state / Error State fallback */}
      {(!imageLoaded || imageError) && (
        <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-black/20 backdrop-blur-[1px] transition-opacity duration-300">
          {renderSVGPlaceholder()}
        </div>
      )}
    </div>
  );
}
