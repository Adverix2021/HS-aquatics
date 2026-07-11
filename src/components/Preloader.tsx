import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface PreloaderProps {
  onComplete: () => void;
}

export default function Preloader({ onComplete }: PreloaderProps) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
    }, 2200); // 1.5s delay + animation buffer

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {show && (
        <motion.div
          id="preloader-overlay"
          initial={{ y: 0 }}
          exit={{ 
            y: '-100%',
            transition: { 
              duration: 0.9, 
              ease: [0.22, 1, 0.36, 1] // Custom Bezier Curve
            }
          }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#000000]"
        >
          {/* Ripple animation container */}
          <div className="relative flex items-center justify-center w-64 h-64 mb-6">
            {/* Ripple rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0055FF]/40 animate-ripple" style={{ animationDelay: '0s' }}></span>
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0055FF]/40 animate-ripple" style={{ animationDelay: '0.6s' }}></span>
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0055FF]/40 animate-ripple" style={{ animationDelay: '1.2s' }}></span>
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0055FF]/40 animate-ripple" style={{ animationDelay: '1.8s' }}></span>
            </div>

            {/* Glowing core logo icon representation */}
            <div className="z-10 flex items-center justify-center w-20 h-20 rounded-full bg-[#080C16] border border-[#001C44] shadow-[0_0_30px_rgba(0,85,255,0.25)]">
              <svg className="w-10 h-10 text-[#0055FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </div>
          </div>

          {/* Premium Logo Text */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-center"
          >
            <h1 className="font-serif text-4xl font-semibold tracking-wider text-[#0055FF] drop-shadow-[0_0_15px_rgba(0,85,255,0.5)]">
              HS Aquatics
            </h1>
            <p className="mt-2 font-display text-xs tracking-[0.25em] text-white/40 uppercase">
              Premium Aquarium Livestock
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
