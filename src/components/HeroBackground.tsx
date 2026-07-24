import React, { useEffect, useRef } from 'react';

interface HeroBackgroundProps {
  children?: React.ReactNode;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  wobbleSpeed: number;
  wobbleAmplitude: number;
  wobblePhase: number;
  opacity: number;
  color: string;
}

export const HeroBackground: React.FC<HeroBackgroundProps> = ({ children, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 550);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 550;
    };

    window.addEventListener('resize', handleResize);

    // Initialize ambient micro-bubbles / luminous aquatic dust particles
    const particleCount = 45;
    const particles: Particle[] = [];
    const colors = ['#38BDF8', '#0EA5E9', '#7DD3FC', '#60A5FA'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2.2 + 0.8, // subtle 0.8px - 3px micro-bubbles
        speedY: Math.random() * 0.4 + 0.2, // slow rise
        wobbleSpeed: Math.random() * 0.02 + 0.008,
        wobbleAmplitude: Math.random() * 1.5 + 0.5,
        wobblePhase: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.2 + 0.1, // strictly 0.1 to 0.3 opacity as requested
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    let time = 0;

    // Draw caustic water rays/refractions across top-right area
    const drawCaustics = (t: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Top-right concentrated water light caustics
      const causticX = width * 0.75;
      const causticY = height * 0.25;

      // Render 3 shifting caustic light ribbons / rays
      for (let i = 0; i < 3; i++) {
        const offset = i * 1.8 + t * 0.0008;
        const grad = ctx.createRadialGradient(
          causticX + Math.sin(offset) * 80,
          causticY + Math.cos(offset) * 40,
          20,
          causticX,
          causticY,
          width * 0.5
        );

        grad.addColorStop(0, 'rgba(56, 189, 248, 0.12)'); // soft ice-cyan
        grad.addColorStop(0.4, 'rgba(14, 165, 233, 0.06)'); // deep turquoise
        grad.addColorStop(1, 'rgba(6, 11, 23, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();

        // Organic caustic wave polygon
        const points = 8;
        for (let p = 0; p <= points; p++) {
          const angle = (p / points) * Math.PI * 2;
          const waveRadius =
            width * 0.35 +
            Math.sin(angle * 3 + t * 0.0012 + i) * 35 +
            Math.cos(angle * 2 - t * 0.0009) * 25;
          const px = causticX + Math.cos(angle) * waveRadius;
          const py = causticY + Math.sin(angle) * waveRadius;

          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    };

    // Draw rising particles (micro-bubbles / luminous aquatic dust)
    const updateAndDrawParticles = (t: number) => {
      particles.forEach((p) => {
        p.y -= p.speedY;
        p.wobblePhase += p.wobbleSpeed;
        const currentX = p.x + Math.sin(p.wobblePhase) * p.wobbleAmplitude;

        // Reset particle if it drifts above top border
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(currentX, p.y, p.radius, 0, Math.PI * 2);

        // Soft radial glow for particles
        const grad = ctx.createRadialGradient(
          currentX,
          p.y,
          0,
          currentX,
          p.y,
          p.radius * 2.5
        );
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.globalAlpha = p.opacity; // Strictly 0.1 - 0.3
        ctx.fill();

        // Inner bright point for micro-bubble highlights
        ctx.beginPath();
        ctx.arc(currentX - p.radius * 0.3, p.y - p.radius * 0.3, p.radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.globalAlpha = p.opacity * 0.8;
        ctx.fill();

        ctx.restore();
      });
    };

    // Animation Loop
    const render = () => {
      time++;
      ctx.clearRect(0, 0, width, height);

      // Render Caustics & Water Light Rays
      drawCaustics(time);

      // Render Micro-bubbles / Dust
      updateAndDrawParticles(time);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-b from-[#060B17] via-[#080E20] to-[#0A1128] border-b border-slate-800/80 min-h-[520px] flex items-center ${className}`}
    >
      {/* 1. Ambient Background Gradient Swells & Glows (Breathing Loop) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Ice-Cyan Top Right Glow */}
        <div
          className="absolute -top-24 -right-24 w-[550px] h-[550px] rounded-full bg-[#38BDF8]/[0.09] blur-[120px] animate-pulse"
          style={{ animationDuration: '8s' }}
        />

        {/* Deep Turquoise Center Swell */}
        <div
          className="absolute top-1/3 left-1/3 w-[450px] h-[450px] rounded-full bg-[#0EA5E9]/[0.06] blur-[140px] animate-pulse"
          style={{ animationDuration: '12s' }}
        />

        {/* Deep Electric Blue Bottom Ambient Glow */}
        <div
          className="absolute -bottom-32 left-10 w-[600px] h-[400px] rounded-full bg-[#0055FF]/[0.08] blur-[150px]"
        />

        {/* Fine Underwater Texture Mesh overlay */}
        <div
          className="absolute inset-0 opacity-[0.025] mix-blend-overlay"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, #38BDF8 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* 2. HTML Canvas Layer for 60fps Water Caustics & Ambient Particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
      />

      {/* 3. Vignette & High-Contrast Gradient Mask to ensure maximum text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#060B17]/90 via-[#060B17]/60 to-transparent pointer-events-none z-[2]" />

      {/* 4. Foreground Content Container */}
      <div className="relative z-[10] w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {children}
      </div>
    </section>
  );
};

export default HeroBackground;
