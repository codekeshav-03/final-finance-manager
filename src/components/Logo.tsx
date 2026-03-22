import React from 'react';
import { cn } from '../utils/cn'; // I'll assume I should create a small utility or just use the local one

export default function Logo({ className = "", size = 48 }: { className?: string, size?: number }) {
  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: size, height: size }}>
      {/* Background Glow */}
      <div className="absolute inset-0 bg-blue-500/30 blur-xl rounded-full animate-pulse" />
      
      <svg 
        width={size} 
        height={size} 
        viewBox="0 0 48 48" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-2xl"
      >
        <defs>
          <linearGradient id="logo-gradient" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" />
            <stop offset="0.5" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <filter id="blur-filter">
             <feGaussianBlur in="SourceGraphic" stdDeviation="1" />
          </filter>
        </defs>
        
        {/* Main Logo Body (Stylized Wallet/Chip) */}
        <rect 
          x="8" 
          y="10" 
          width="32" 
          height="28" 
          rx="8" 
          fill="url(#logo-gradient)" 
          className="animate-float"
        />
        
        {/* Glassmorphic Overlay */}
        <rect 
          x="12" 
          y="14" 
          width="24" 
          height="20" 
          rx="6" 
          fill="white" 
          fillOpacity="0.1" 
          stroke="white" 
          strokeOpacity="0.2" 
          strokeWidth="1.5"
          className="backdrop-blur-sm"
        />
        
        {/* Modern "S" or Rising Chart inside */}
        <path 
          d="M18 28L22 24L26 26L30 20" 
          stroke="white" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className="animate-draw"
        />
        
        {/* Glowing Chip Detail */}
        <circle 
          cx="30" 
          cy="20" 
          r="2.5" 
          fill="#22D3EE" 
          className="animate-pulse"
        />
      </svg>
    </div>
  );
}
