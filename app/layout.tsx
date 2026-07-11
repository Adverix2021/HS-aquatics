import React from 'react';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[#000000] text-white font-sans overflow-x-hidden selection:bg-[#0055FF] selection:text-white">
      {/* Subtle animated background pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-15"
        style={{
          backgroundImage: 'radial-gradient(#0055FF 1.5px, transparent 1.5px)',
          backgroundSize: '32px 32px',
          backgroundPosition: 'center',
          animation: 'bgPulse 60s infinite linear'
        }}
      />
      {children}
    </div>
  );
}
