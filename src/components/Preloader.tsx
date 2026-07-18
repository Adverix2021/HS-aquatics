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
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F9FAFB]"
        >
          {/* Ripple animation container */}
          <div className="relative flex items-center justify-center w-64 h-64 mb-6">
            {/* Ripple rings */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0A5F73]/20 animate-ripple" style={{ animationDelay: '0s' }}></span>
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0A5F73]/20 animate-ripple" style={{ animationDelay: '0.6s' }}></span>
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0A5F73]/20 animate-ripple" style={{ animationDelay: '1.2s' }}></span>
              <span className="absolute w-32 h-32 rounded-full border-2 border-[#0A5F73]/20 animate-ripple" style={{ animationDelay: '1.8s' }}></span>
            </div>

            {/* Glowing core logo icon representation */}
            <div className="z-10 flex items-center justify-center w-20 h-20 rounded-full bg-white border border-[#E2E8F0] shadow-[0_10px_30px_rgba(10,95,115,0.08)] overflow-hidden p-2">
              <img 
                src="/file_00000000de1871f484cd95c1375fa7ac (1).png" 
                alt="HS Aquatics Logo" 
                className="w-12 h-12 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Premium Logo Text */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-center"
          >
            <h1 className="font-serif text-4xl font-semibold tracking-wider text-[#0A5F73]">
              Welcome to HS Aquatics
            </h1>
            <p className="mt-2 font-display text-xs tracking-[0.25em] text-slate-400 uppercase">
              Premium Aquarium Livestock
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
