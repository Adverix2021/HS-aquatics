import React from 'react';
import { motion } from 'motion/react';

export interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  asChild?: boolean;
  children: React.ReactNode;
}

export const AnimatedButton = React.forwardRef<any, AnimatedButtonProps>(({
  variant = 'primary',
  asChild,
  className = '',
  children,
  ...props
}, ref) => {
  const baseStyle = "relative overflow-hidden font-display tracking-widest text-xs uppercase font-semibold py-2.5 px-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer select-none text-white disabled:opacity-30 disabled:cursor-not-allowed";
  
  const variantStyles = {
    primary: "bg-gradient-to-r from-[#0055FF]/90 to-[#0055FF] hover:from-[#0055FF] hover:to-[#0055FF]/90 shadow-[0_0_15px_rgba(0,85,255,0.2)] hover:shadow-[0_0_25px_rgba(0,85,255,0.4)] border border-[#0055FF]/20",
    secondary: "bg-[#080C16]/50 hover:bg-[#080C16]/70 border border-[#001C44] hover:border-[#0055FF]/50 shadow-inner",
    danger: "bg-[#D00000]/20 hover:bg-[#D00000]/30 border border-[#D00000]/30 hover:border-[#D00000]/60 text-white"
  };

  const combinedClassName = `${baseStyle} ${variantStyles[variant]} ${className}`;

  const motionProps = {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring", stiffness: 400, damping: 15 }
  };

  // Add micro ripple glow overlay as visual ripple effect
  const rippleOverlay = (
    <span className="absolute inset-0 bg-white/10 opacity-0 active:opacity-100 transition-opacity duration-75 pointer-events-none" />
  );

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<any>;
    const Component = motion.create(child.type as any);
    return (
      <Component
        ref={ref}
        {...motionProps}
        {...props}
        {...child.props}
        className={`${combinedClassName} ${child.props.className || ''}`}
      >
        {child.props.children}
        {rippleOverlay}
      </Component>
    );
  }

  return (
    <motion.button
      ref={ref}
      {...motionProps}
      className={combinedClassName}
      {...props}
    >
      {children}
      {rippleOverlay}
    </motion.button>
  );
});

AnimatedButton.displayName = 'AnimatedButton';
export default AnimatedButton;
