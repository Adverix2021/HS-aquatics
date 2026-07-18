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
    primary: "bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-[0_4px_12px_rgba(0,85,255,0.15)] hover:shadow-[0_6px_20px_rgba(0,85,255,0.25)] border border-blue-600/10 text-white",
    secondary: "bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-blue-400 text-blue-600 shadow-sm",
    danger: "bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 text-red-700 font-semibold"
  };

  const combinedClassName = `${baseStyle} ${variantStyles[variant]} ${className}`;

  const motionProps = {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { type: "spring", stiffness: 400, damping: 15 }
  };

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
