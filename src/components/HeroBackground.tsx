import React from 'react';
import AquaticHeroBackground from './AquaticHeroBackground';

interface HeroBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

export const HeroBackground: React.FC<HeroBackgroundProps> = ({ children, className = '' }) => {
  return (
    <AquaticHeroBackground className={className}>
      <div className="max-w-3xl">
        {children}
      </div>
    </AquaticHeroBackground>
  );
};

export default HeroBackground;


