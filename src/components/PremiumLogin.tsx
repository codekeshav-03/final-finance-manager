import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, TrendingUp, CircleDollarSign, Coins } from 'lucide-react';
import { cn } from '../utils/cn';
import Logo from './Logo';

interface AuthProps {
  onLogin: (user: any) => void;
  isDarkMode: boolean;
  toggleDarkMode?: () => void;
}

export default function PremiumLogin({ onLogin, isDarkMode, toggleDarkMode }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) return;

    setIsLoading(true);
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
        setIsLoading(false);
        return;
      }
      
      // Simulate loading for premium feel
      setTimeout(() => {
        onLogin(data.user);
        setIsLoading(false);
      }, 1000);
    } catch (err) {
      console.error(err);
      alert('Network error. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className={cn(
      "min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden font-sans transition-colors duration-700 dark",
      "bg-[#050505] text-white"
    )}>
      {/* Dynamic Background Gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-blue-600/20 blur-[120px]" 
        />
        <motion.div 
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -40, 0],
            y: [0, -60, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-purple-600/20 blur-[120px]" 
        />
        <motion.div 
          animate={{
            scale: [1, 1.1, 1],
            x: [0, 20, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-[20%] right-[10%] w-[40%] h-[40%] rounded-full bg-teal-500/10 blur-[100px]" 
        />
      </div>

      {/* Floating Particles/Coins */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-blue-500/20 pointer-events-none"
          initial={{ 
            x: Math.random() * 100 + "%", 
            y: "110%", 
            rotate: 0,
            scale: Math.random() * 0.5 + 0.5 
          }}
          animate={{ 
            y: "-10%", 
            rotate: 360,
          }}
          transition={{ 
            duration: 15 + Math.random() * 10, 
            repeat: Infinity, 
            delay: Math.random() * 15,
            ease: "linear"
          }}
        >
          {i % 2 === 0 ? <Coins size={24 + i * 4} /> : <span className="text-2xl font-bold">₹</span>}
        </motion.div>
      ))}

      {/* Main Container */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "w-full max-w-5xl grid lg:grid-cols-2 overflow-hidden rounded-[32px] border relative z-10",
          isDarkMode 
            ? "bg-zinc-900/40 border-white/10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] backdrop-blur-3xl" 
            : "bg-white/70 border-zinc-200/50 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] backdrop-blur-xl"
        )}
      >
        {/* Left Side: Animated Illustration */}
        <div className="hidden lg:flex flex-col items-center justify-center p-12 bg-gradient-to-br from-blue-600/10 to-purple-600/10 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/[0.05] [mask-image:radial-gradient(white,transparent_70%)]" />
          
          <div className="relative z-10 w-full max-w-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mb-12"
            >
              <div className="flex items-center gap-4 mb-4">
                <Logo size={48} className="shadow-xl" />
                <div>
                  <h2 className={cn("text-2xl font-bold tracking-tight", isDarkMode ? "text-white" : "text-zinc-900")}>
                    Smart Finance
                  </h2>
                  <p className={cn("text-sm", isDarkMode ? "text-zinc-400" : "text-zinc-500")}>
                    Manage Your Money Smarter 💸
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Mock Chart Animation */}
            <div className="relative h-64 w-full bg-white/5 rounded-2xl border border-white/10 p-6 backdrop-blur-md">
              <div className="flex justify-between items-end h-full gap-2">
                {[40, 70, 45, 90, 65, 85, 100].map((height, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ 
                      delay: 0.5 + i * 0.1, 
                      duration: 1, 
                      ease: [0.16, 1, 0.3, 1] 
                    }}
                    className="w-full bg-gradient-to-t from-blue-600 to-cyan-400 rounded-t-lg relative group"
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-zinc-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      ${height * 10}
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {/* Floating Element */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-4 right-4 bg-white/10 border border-white/20 p-3 rounded-xl backdrop-blur-lg flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                  <TrendingUp size={16} />
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Growth</div>
                  <div className="text-sm font-bold text-white">+24.5%</div>
                </div>
              </motion.div>
            </div>

            <div className="mt-12 space-y-4">
              {[
                { label: "Smart Budgeting", icon: CircleDollarSign },
                { label: "AI Insights", icon: TrendingUp },
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 + i * 0.2 }}
                  className="flex items-center gap-3 text-zinc-400"
                >
                  <item.icon size={18} className="text-blue-500" />
                  <span className="text-sm font-medium">{item.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-8 md:p-12 lg:p-16 flex flex-col justify-center relative">
          {/* Mobile Logo */}
          <div className="lg:hidden flex flex-col items-center mb-10">
            <Logo size={64} className="mb-4" />
            <h1 className={cn("text-3xl font-bold", isDarkMode ? "text-white" : "text-zinc-900")}>
              Smart Finance
            </h1>
          </div>

          <div className="max-w-md mx-auto w-full">
            <div className="mb-10 text-center lg:text-left">
              <motion.h2 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn("text-3xl font-bold mb-2", isDarkMode ? "text-white" : "text-zinc-900")}
              >
                {isLogin ? "Welcome Back" : "Join Us"}
              </motion.h2>
              <p className={cn("text-zinc-500", isDarkMode ? "text-zinc-400" : "text-zinc-500")}>
                {isLogin ? "Enter your details to manage your wealth." : "Start your journey to financial freedom today."}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.form
                key={isLogin ? 'login' : 'signup'}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {!isLogin && (
                  <div className="relative">
                    <label className={cn(
                      "absolute left-11 transition-all duration-200 pointer-events-none",
                      name ? "-top-2.5 text-xs font-bold text-blue-500 bg-inherit px-2" : "top-3.5 text-zinc-500"
                    )}>
                      Full Name
                    </label>
                    <div className="relative group">
                      <User className={cn(
                        "absolute left-4 top-1/2 -translate-y-1/2 transition-colors",
                        isDarkMode ? "text-zinc-600 group-focus-within:text-blue-500" : "text-zinc-400 group-focus-within:text-blue-600"
                      )} size={20} />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={cn(
                          "w-full pl-12 pr-4 py-3.5 rounded-2xl border outline-none transition-all duration-300",
                          isDarkMode 
                            ? "bg-zinc-800/50 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 text-white" 
                            : "bg-zinc-50 border-zinc-200 focus:bg-white focus:border-blue-600/50 focus:ring-4 focus:ring-blue-600/5 text-zinc-900"
                        )}
                      />
                    </div>
                  </div>
                )}

                <div className="relative">
                  <label className={cn(
                    "absolute left-11 transition-all duration-200 pointer-events-none",
                    email ? "-top-2.5 text-xs font-bold text-blue-500 bg-transparent px-2" : "top-3.5 text-zinc-500"
                  )}>
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2 transition-colors",
                      isDarkMode ? "text-zinc-600 group-focus-within:text-blue-500" : "text-zinc-400 group-focus-within:text-blue-600"
                    )} size={20} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={cn(
                        "w-full pl-12 pr-4 py-3.5 rounded-2xl border outline-none transition-all duration-300",
                        isDarkMode 
                          ? "bg-zinc-800/50 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 text-white" 
                          : "bg-zinc-50 border-zinc-200 focus:bg-white focus:border-blue-600/50 focus:ring-4 focus:ring-blue-600/5 text-zinc-900"
                      )}
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className={cn(
                    "absolute left-11 transition-all duration-200 pointer-events-none",
                    password ? "-top-2.5 text-xs font-bold text-blue-500 bg-transparent px-2" : "top-3.5 text-zinc-500"
                  )}>
                    Password
                  </label>
                  <div className="relative group">
                    <Lock className={cn(
                      "absolute left-4 top-1/2 -translate-y-1/2 transition-colors",
                      isDarkMode ? "text-zinc-600 group-focus-within:text-blue-500" : "text-zinc-400 group-focus-within:text-blue-600"
                    )} size={20} />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={cn(
                        "w-full pl-12 pr-12 py-3.5 rounded-2xl border outline-none transition-all duration-300",
                        isDarkMode 
                          ? "bg-zinc-800/50 border-white/5 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 text-white" 
                          : "bg-zinc-50 border-zinc-200 focus:bg-white focus:border-blue-600/50 focus:ring-4 focus:ring-blue-600/5 text-zinc-900"
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-blue-500 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {isLogin && (
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500" />
                      <span className={cn("text-sm", isDarkMode ? "text-zinc-400" : "text-zinc-600")}>Remember me</span>
                    </label>
                    <button type="button" className="text-sm font-bold text-blue-500 hover:text-blue-600 transition-colors">
                      Forgot Password?
                    </button>
                  </div>
                )}

                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgba(59, 130, 246, 0.2)" }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isLoading}
                  type="submit"
                  className={cn(
                    "w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-2 relative overflow-hidden",
                    isLoading && "opacity-80 cursor-not-allowed"
                  )}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      <span>{isLogin ? "Sign In" : "Create Account"}</span>
                      <ArrowRight size={20} />
                    </>
                  )}
                </motion.button>
              </motion.form>
            </AnimatePresence>

            <div className="mt-10 text-center">
              <p className={cn("text-sm", isDarkMode ? "text-zinc-500" : "text-zinc-600")}>
                {isLogin ? "Don't have an account?" : "Already joined us?"}{" "}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setEmail('');
                    setPassword('');
                    setName('');
                  }}
                  className="font-bold text-blue-500 hover:text-blue-600 transition-colors"
                >
                  {isLogin ? "Register Now" : "Login Here"}
                </button>
              </p>
            </div>
          </div>

          {/* Bottom Bar: Dark Mode Toggle */}
{/* Dark mode toggle removed - forcing dark mode */}
        </div>
      </motion.div>
    </div>
  );
}
