import React, { useMemo } from 'react';

interface AmbientParticle {
  id: number;
  left: string;
  top: string;
  size: number;
  duration: number;
  delay: number;
  colorClass: string;
  opacity: number;
}

export default function StationeryBackground() {
  // Generate highly premium, slow-drifting elegant ambient color blobs
  const particles = useMemo<AmbientParticle[]>(() => {
    const colors = [
      'bg-amber-500/10 dark:bg-amber-500/5', 
      'bg-indigo-500/10 dark:bg-indigo-500/5', 
      'bg-emerald-500/10 dark:bg-emerald-500/5', 
      'bg-rose-500/10 dark:bg-rose-500/5',
      'bg-pink-500/10 dark:bg-pink-500/5',
      'bg-purple-500/10 dark:bg-purple-500/5'
    ];

    return Array.from({ length: 12 }, (_, index) => {
      return {
        id: index,
        left: `${(index * 8) + (Math.random() * 5)}%`,
        top: `${(Math.random() * 80) + 10}%`,
        size: Math.floor(Math.random() * 180) + 120, // larger soft ambient glow circles
        duration: Math.floor(Math.random() * 30) + 25, // very slow elegant drift
        delay: -Math.floor(Math.random() * 20),
        colorClass: colors[index % colors.length],
        opacity: Math.random() * 0.4 + 0.3,
      };
    });
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none select-none z-0 bg-[#faf9f6]/40 dark:bg-[#0f0e0d]/50 transition-colors duration-500">
      {/* Dynamic Ultra-Minimalist Grid & Accent Points */}
      <div 
        className="absolute inset-0 opacity-[0.02] dark:opacity-[0.04] transition-opacity" 
        style={{
          backgroundImage: `
            linear-gradient(to right, currentColor 1px, transparent 1px),
            linear-gradient(to bottom, currentColor 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          color: 'oklch(0.6 0.05 140)'
        }}
      />

      {/* Grid subtle intersection points */}
      <div 
        className="absolute inset-0 opacity-[0.015] dark:opacity-[0.03]" 
        style={{
          backgroundImage: `
            radial-gradient(circle, currentColor 1px, transparent 1px)
          `,
          backgroundSize: '160px 160px',
          color: 'oklch(0.55 0.1 50)' 
        }}
      />
      
      {/* Slow floating soft color orbs suitable for light elements and colors */}
      {particles.map((p) => (
        <div
          key={p.id}
          className={`absolute rounded-full blur-3xl animate-float-drift mix-blend-multiply dark:mix-blend-normal transition-all duration-1000 ${p.colorClass}`}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* Faint elegant rings representing canvas geometry */}
      <div className="absolute top-[10%] left-[5%] w-96 h-96 rounded-full border border-stone-200/10 dark:border-white/[0.02] pointer-events-none flex items-center justify-center">
        <div className="w-64 h-64 rounded-full border border-stone-200/[0.08] dark:border-white/[0.01]" />
      </div>
      <div className="absolute bottom-[15%] right-[8%] w-[500px] h-[500px] rounded-full border border-stone-200/5 dark:border-white/[0.01] pointer-events-none flex items-center justify-center">
        <div className="w-[300px] h-[300px] rounded-full border border-stone-200/[0.08] dark:border-white/[0.005]" />
      </div>
    </div>
  );
}
