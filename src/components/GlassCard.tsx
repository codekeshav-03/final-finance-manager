import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';
import { cn } from '../utils/cn';

interface GlassCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  hoverEffect?: boolean;
}

export default function GlassCard({ 
  children, 
  className, 
  hoverEffect = true, 
  delay = 0,
  ...props 
}: GlassCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={hoverEffect ? { 
        y: -5, 
        scale: 1.01,
        transition: { duration: 0.3 } 
      } : {}}
      className={cn(
        "relative overflow-hidden rounded-[2rem] border backdrop-blur-xl transition-all duration-300",
        "bg-white/80 border-white/40 shadow-[0_8px_30px_rgba(0,0,0,0.04)]",
        "dark:bg-zinc-900/50 dark:border-white/10 dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)]",
        "hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)]",
        className
      )}
      {...props}
    >
      {/* Subtle Glow Accents */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none" />
      
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </motion.div>
  );
}
