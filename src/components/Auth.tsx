import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, ArrowRight, Wallet } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AuthProps {
  onLogin: (user: any) => void;
  isDarkMode: boolean;
}

export default function Auth({ onLogin, isDarkMode }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) return;

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const body = isLogin ? { email, password } : { name, email, password };
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Authentication failed');
        return;
      }
      
      onLogin(data.user);
    } catch (err) {
      console.error(err);
      alert('Network error. Please try again.');
    }
  };

  const inputClasses = cn(
    "w-full pl-11 pr-4 py-3.5 rounded-xl font-medium text-sm outline-none transition-all duration-200 placeholder:text-zinc-500 dark:placeholder:text-zinc-500",
    isDarkMode 
      ? "bg-zinc-800/60 border border-zinc-700 focus:bg-zinc-800 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/10 text-zinc-100" 
      : "bg-blue-50/40 border border-zinc-200 focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 text-zinc-900"
  );

  return (
    <div className={cn(
      "min-h-screen flex items-center justify-center p-6 transition-colors duration-500 font-sans",
      isDarkMode ? "bg-[#0a0a0b]" : "bg-[#f5f7fa]"
    )}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={cn(
          "w-full max-w-md p-8 md:p-10 rounded-2xl shadow-xl relative overflow-hidden border",
          isDarkMode ? "bg-[#111113] border-zinc-800/80 shadow-black/20" : "bg-white border-zinc-100 shadow-zinc-200/50"
        )}
      >
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-blue-600" />

        {/* Logo & Title */}
        <div className="flex flex-col items-center mb-10">
          <motion.div 
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20 mb-6"
          >
            <Wallet size={28} strokeWidth={2.5} />
          </motion.div>
          <h1 className={cn("text-2xl font-bold tracking-tight", isDarkMode ? "text-zinc-50" : "text-zinc-900")}>
            Smart Finance
          </h1>
          <p className="text-xs font-semibold text-zinc-900 mt-2 tracking-widest uppercase">
            {isLogin ? 'Welcome back' : 'Create account'}
          </p>
        </div>

        {/* Form */}
        <AnimatePresence mode="wait">
          <motion.form
            key={isLogin ? 'login' : 'signup'}
            initial={{ opacity: 0, x: isLogin ? -15 : 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isLogin ? 15 : -15 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {!isLogin && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-900 uppercase tracking-[0.2em] ml-1">Full Name</label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-900 group-focus-within:text-zinc-900 transition-colors">
                    <User size={16} strokeWidth={2.5} />
                  </span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className={inputClasses}
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-900 uppercase tracking-[0.2em] ml-1">Email Address</label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-900 group-focus-within:text-zinc-900 transition-colors">
                  <Mail size={16} strokeWidth={2.5} />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-bold text-zinc-900 uppercase tracking-[0.2em]">Password</label>
                {isLogin && (
                  <button type="button" className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-blue-400 transition-colors">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-900 group-focus-within:text-zinc-900 transition-colors">
                  <Lock size={16} strokeWidth={2.5} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClasses}
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold text-sm transition-colors shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 mt-8"
            >
              <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight size={16} strokeWidth={2.5} />
            </motion.button>
          </motion.form>
        </AnimatePresence>

        {/* Toggle */}
        <div className="mt-8 text-center">
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-500">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setEmail('');
                setPassword('');
                setName('');
              }}
              className="font-bold text-zinc-900 dark:text-zinc-100 hover:text-zinc-900 dark:hover:text-blue-400 transition-colors"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
