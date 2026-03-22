/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  MinusCircle, 
  Wallet, 
  PieChart as PieChartIcon, 
  BarChart3, 
  LogOut, 
  Moon, 
  Sun, 
  Bell, 
  GraduationCap, 
  Calendar, 
  Filter, 
  Trash2, 
  Edit2,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Search,
  Download,
  X
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './utils/cn';
import PremiumLogin from './components/PremiumLogin';
import Logo from './components/Logo';
import GlassCard from './components/GlassCard';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

// --- Types ---

type TransactionType = 'income' | 'expense';

interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description: string;
}

interface Budget {
  monthly: number;
  categories: Record<string, number>;
}

interface Scholarship {
  id: string;
  name: string;
  amount: number;
  status: 'pending' | 'received';
}

interface Reminder {
  id: string;
  title: string;
  dueDate: string;
  type: 'fee' | 'rent' | 'exam' | 'other';
}

const CATEGORIES = [
  'Food',
  'Travel',
  'Books',
  'Tuition Fees',
  'Exam Fees',
  'Hostel/Mess',
  'Recharge',
  'Other'
];

const REMINDER_TYPES = ['fee', 'rent', 'exam', 'other'];

// --- Main Component ---

export default function App() {
  // State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<Budget>({ monthly: 5000, categories: {} });
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'budget' | 'scholarships'>('dashboard');
  const [user, setUser] = useState<any>(() => {
    const saved = localStorage.getItem('ssfm_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  // Form States
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterDate, setFilterDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);



  // Save Local State
  useEffect(() => {
    localStorage.setItem('ssfm_user', JSON.stringify(user));
  }, [user]);

  // Fetch API Data when User changes
  useEffect(() => {
    if (!user) return;

    const headers = { 'x-user-id': user.id };

    Promise.all([
      fetch('/api/transactions', { headers }).then(res => res.json()),
      fetch('/api/budget', { headers }).then(res => res.json()),
      fetch('/api/scholarships', { headers }).then(res => res.json()),
      fetch('/api/reminders', { headers }).then(res => res.json())
    ]).then(([txData, budgetData, scholarshipsData, remindersData]) => {
      setTransactions(Array.isArray(txData) ? txData : []);
      if (budgetData && !budgetData.error) setBudget(budgetData);
      setScholarships(Array.isArray(scholarshipsData) ? scholarshipsData : []);
      setReminders(Array.isArray(remindersData) ? remindersData : []);
    }).catch(console.error);
  }, [user]);

  // --- Calculations ---

  const totals = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      income,
      expenses,
      balance: income - expenses
    };
  }, [transactions]);

  const categoryExpenses = useMemo(() => {
    const counts: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        counts[t.category] = (counts[t.category] || 0) + t.amount;
      });
    return counts;
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const incomeByMonth = new Array(12).fill(0);
    const expenseByMonth = new Array(12).fill(0);

    transactions.forEach(t => {
      const date = new Date(t.date);
      const monthIndex = date.getMonth();
      if (t.type === 'income') incomeByMonth[monthIndex] += t.amount;
      else expenseByMonth[monthIndex] += t.amount;
    });

    return { months, incomeByMonth, expenseByMonth };
  }, [transactions]);

  // --- Handlers ---

  const handleAddTransaction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const formData = new FormData(e.currentTarget);
    const transactionData = {
      type: formData.get('type') as TransactionType,
      category: formData.get('category') as string,
      amount: Number(formData.get('amount')),
      date: formData.get('date') as string,
      description: formData.get('description') as string,
    };

    try {
      const endpoint = editingTransaction ? `/api/transactions/${editingTransaction.id}` : '/api/transactions';
      const method = editingTransaction ? 'PUT' : 'POST';
      
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify(transactionData)
      });
      
      const savedTransaction = await res.json();
      
      if (editingTransaction) {
        setTransactions(prev => prev.map(t => t.id === savedTransaction.id ? savedTransaction : t));
      } else {
        setTransactions(prev => [savedTransaction, ...prev]);
      }
      
      setIsTransactionModalOpen(false);
      setEditingTransaction(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save transaction');
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!user) return;
    try {
      await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
        headers: { 'x-user-id': user.id }
      });
      setTransactions(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete transaction');
    }
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout? This will clear your session.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  // --- Helpers ---

  const getDaysUntil = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr);
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) !== 1 ? 's' : ''} overdue`;
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    return `Due in ${diff} days`;
  };

  const getDaysUntilClass = (dateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr);
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return 'text-rose-600 dark:text-rose-400';
    if (diff <= 3) return 'text-amber-600 dark:text-amber-400';
    return 'text-zinc-900 dark:text-zinc-500';
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = filteredTransactions.map(t => [
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.category,
      t.type,
      t.type === 'income' ? t.amount : -t.amount
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // --- Charts Data ---

  const pieData = {
    labels: Object.keys(categoryExpenses),
    datasets: [{
      data: Object.values(categoryExpenses),
      backgroundColor: [
        '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#64748b'
      ],
      borderWidth: 0,
    }]
  };

  const barData = {
    labels: monthlyData.months,
    datasets: [
      {
        label: 'Income',
        data: monthlyData.incomeByMonth,
        backgroundColor: '#10b981',
        borderRadius: 4,
      },
      {
        label: 'Expense',
        data: monthlyData.expenseByMonth,
        backgroundColor: '#ef4444',
        borderRadius: 4,
      }
    ]
  };

  // --- Filtered Transactions ---
  const filteredTransactions = transactions.filter(t => {
    const matchesCategory = filterCategory === 'All' || t.category === filterCategory;
    const matchesDate = !filterDate || t.date === filterDate;
    const matchesSearch = !searchQuery || t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesDate && matchesSearch;
  });

  if (!user) {
    return <PremiumLogin onLogin={setUser} isDarkMode={true} />;
  }

  return (
    <div className={cn(
      "min-h-screen flex transition-colors duration-700 font-sans z-0 relative overflow-hidden dark",
      "bg-[#0a0a0b] text-zinc-100"
    )}>
      {/* Persistent Dynamic Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1]">
        <motion.div 
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
            y: [0, 50, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-[10%] -left-[5%] w-[60%] h-[60%] rounded-full bg-blue-600/5 dark:bg-blue-600/10 blur-[120px]" 
        />
        <motion.div 
          animate={{
            scale: [1, 1.3, 1],
            x: [0, -80, 0],
            y: [0, -40, 0],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-[10%] -right-[5%] w-[50%] h-[50%] rounded-full bg-purple-600/5 dark:bg-purple-600/10 blur-[120px]" 
        />
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "w-72 flex flex-col sticky top-0 h-screen z-40 transition-all duration-300",
        isDarkMode 
          ? "bg-[#111113]/60 border-r border-white/5 backdrop-blur-3xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)]" 
          : "bg-white/70 border-r border-zinc-200/50 backdrop-blur-2xl shadow-[0_4px_30px_rgb(0,0,0,0.02)]"
      )}>
        <div className="p-10 flex items-center gap-4">
          <Logo size={42} className="shadow-lg" />
          <div>
            <h1 className="font-extrabold text-xl tracking-tight leading-none">Smart</h1>
            <span className={cn("font-bold text-[10px] tracking-[0.2em] uppercase", isDarkMode ? "text-blue-500" : "text-blue-600")}>Finance</span>
          </div>
        </div>

        <nav className="flex-1 px-8 py-6 space-y-2">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Overview' },
            { id: 'transactions', icon: BarChart3, label: 'History' },
            { id: 'budget', icon: PieChartIcon, label: 'Planning' },
            { id: 'scholarships', icon: GraduationCap, label: 'Education' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 font-bold text-sm group relative overflow-hidden",
                activeTab === item.id 
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25" 
                  : "hover:bg-blue-50/60 dark:hover:bg-white/5 text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400"
              )}
            >
              {activeTab === item.id && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 z-0" 
                />
              )}
              <item.icon size={18} className={cn("relative z-10 transition-transform duration-300 group-hover:scale-110", activeTab === item.id ? "text-white" : "text-inherit")} />
              <span className="relative z-10 tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-zinc-100 dark:border-zinc-800/40 space-y-3">
{/* Mode toggle removed - forcing dark mode */}
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-5 py-3 rounded-2xl hover:bg-rose-50 dark:hover:bg-rose-500/10 text-zinc-500 hover:text-rose-600 transition-all duration-300 font-bold text-xs uppercase tracking-wider"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 lg:p-14 overflow-y-auto relative z-10 transition-all duration-500">
        <header className="flex justify-between items-center mb-16">
          <div className="space-y-2">
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="px-3 py-1 bg-blue-600/10 border border-blue-500/20 rounded-full">
                <span className="text-[10px] font-bold text-blue-500 uppercase tracking-[0.2em]">Student Portal</span>
              </div>
              <div className="h-1 w-8 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
            </motion.div>
            <h2 className="text-5xl font-extrabold tracking-tighter text-zinc-900 dark:text-zinc-50">
              {activeTab === 'dashboard' ? 'Overview' : 
               activeTab === 'transactions' ? 'History' :
               activeTab === 'budget' ? 'Planning' : 'Education'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/40 dark:bg-white/[0.03] rounded-lg border border-blue-100/60 dark:border-zinc-700 hidden sm:flex">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">Live Updates</span>
            </div>
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-blue-200 dark:hover:border-zinc-700 transition-colors relative group"
              >
                <Bell size={18} className="text-zinc-900 dark:text-zinc-100 group-hover:text-black dark:group-hover:text-zinc-900 transition-colors" />
                {reminders.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{reminders.length}</span>
                )}
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={cn(
                      "absolute right-0 top-full mt-3 w-80 rounded-2xl border shadow-xl z-50 overflow-hidden",
                      isDarkMode ? "bg-[#111113] border-zinc-800/80" : "bg-white border-zinc-100"
                    )}
                  >
                    <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800/60">
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Notifications</h4>
                      <button onClick={() => setShowNotifications(false)} className="p-1 hover:bg-blue-50/60 dark:hover:bg-white/5 rounded-lg transition-colors">
                        <X size={14} className="text-zinc-500" />
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {reminders.length > 0 ? reminders.map(r => (
                        <div key={r.id} className="p-4 border-b border-zinc-50 dark:border-zinc-800/40 hover:bg-blue-50/30 dark:hover:bg-white/[0.02] transition-colors">
                          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{r.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={cn("text-[10px] font-bold uppercase tracking-wider", getDaysUntilClass(r.dueDate))}>{getDaysUntil(r.dueDate)}</span>
                            <span className="w-1 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
                            <span className="text-[10px] font-medium text-zinc-900 dark:text-zinc-500">{r.dueDate}</span>
                          </div>
                        </div>
                      )) : (
                        <div className="p-8 text-center">
                          <p className="text-sm text-zinc-900 font-medium">No notifications</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <button 
              onClick={() => {
                setEditingTransaction(null);
                setIsTransactionModalOpen(true);
              }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-blue-50 px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors shadow-sm"
            >
              <PlusCircle size={16} strokeWidth={2.5} />
              New Entry
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {[
                  { label: 'Total Income', value: totals.income, icon: PlusCircle, color: 'text-emerald-500', glow: 'bg-emerald-500/20' },
                  { label: 'Total Expenses', value: totals.expenses, icon: MinusCircle, color: 'text-rose-500', glow: 'bg-rose-500/20' },
                  { label: 'Net Balance', value: totals.balance, icon: Wallet, color: 'text-blue-500', glow: 'bg-blue-500/20' },
                ].map((stat, i) => (
                  <GlassCard key={i} delay={i * 0.1}>
                    <div className="p-10 flex flex-col gap-6">
                      <div className="flex items-center justify-between">
                        <div className={cn("p-4 rounded-2xl", stat.glow)}>
                          <stat.icon className={stat.color} size={28} strokeWidth={2.5} />
                        </div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-zinc-100 dark:bg-white/5 py-1 px-3 rounded-full">Monthly</span>
                      </div>
                      <div>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm font-bold tracking-tight mb-2 uppercase tracking-wide">{stat.label}</p>
                        <h3 className="text-4xl font-extrabold tracking-tight font-mono text-zinc-900 dark:text-zinc-50">
                          <span className="text-xl font-medium opacity-40 mr-1">₹</span>
                          {stat.value.toLocaleString()}
                        </h3>
                      </div>
                      <div className="w-full h-1 bg-zinc-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: '60%' }}
                          transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                          className={cn("h-full", stat.color.replace('text', 'bg'))}
                        />
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <GlassCard delay={0.4}>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-10">
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 italic">Expense Distribution</h3>
                        <p className="text-xs text-zinc-500 font-medium tracking-wide border-l-2 border-blue-500 pl-3 mt-1">Breakdown by categories</p>
                      </div>
                      <div className="w-12 h-12 bg-blue-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-blue-500">
                        <PieChartIcon size={20} />
                      </div>
                    </div>
                    <div className="h-[340px] flex items-center justify-center">
                      {Object.keys(categoryExpenses).length > 0 ? (
                        <Pie 
                          data={pieData} 
                          options={{ 
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                position: 'bottom',
                                labels: {
                                  usePointStyle: true,
                                  boxWidth: 8,
                                  padding: 25,
                                  font: { family: 'Inter', size: 10, weight: 'bold' },
                                  color: isDarkMode ? '#a1a1aa' : '#52525b'
                                }
                              }
                            }
                          }} 
                        />
                      ) : (
                        <div className="text-center">
                          <div className="w-16 h-16 bg-blue-50 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search size={24} className="text-zinc-300 dark:text-zinc-600" />
                          </div>
                          <p className="text-zinc-400 text-sm font-medium italic">No expenses recorded found</p>
                        </div>
                      )}
                    </div>
                  </div>
                </GlassCard>

                <GlassCard delay={0.5}>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-10">
                      <div>
                        <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 italic">Financial Flow</h3>
                        <p className="text-xs text-zinc-500 font-medium tracking-wide border-l-2 border-emerald-500 pl-3 mt-1">Monthly Analytics</p>
                      </div>
                      <div className="w-12 h-12 bg-emerald-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center text-emerald-500">
                        <BarChart3 size={20} />
                      </div>
                    </div>
                    <div className="h-[340px]">
                      <Bar 
                        data={barData} 
                        options={{ 
                          maintainAspectRatio: false, 
                          scales: { 
                            y: { 
                              beginAtZero: true,
                              grid: { color: isDarkMode ? 'rgba(255,255,255,0.03)' : '#f4f4f5' },
                              ticks: { font: { family: 'Inter', size: 10 }, color: '#71717a' }
                            },
                            x: {
                              grid: { display: false },
                              ticks: { font: { family: 'Inter', size: 10 }, color: '#71717a' }
                            }
                          },
                          plugins: {
                            legend: { display: false }
                          }
                        }} 
                      />
                    </div>
                  </div>
                </GlassCard>
              </div>

            </motion.div>
          )}

          {activeTab === 'scholarships' && (
            <motion.div 
              key="scholarships"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Reminders */}
                <div className={cn(
                  "p-8 rounded-[2rem] border relative",
                  isDarkMode ? "bg-[#111113] border-zinc-800/80" : "bg-white border-zinc-100 shadow-sm"
                )}>
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-xl font-bold tracking-tight flex items-center gap-3 text-zinc-900 dark:text-zinc-50">
                        <Calendar size={22} className="text-blue-600 dark:text-blue-400" />
                        Upcoming Deadlines
                      </h3>
                      <p className="text-xs text-zinc-900 dark:text-zinc-100 font-medium mt-1">Don't miss these payments</p>
                    </div>
                    <button 
                      onClick={async () => {
                        const title = prompt('Reminder title?');
                        const date = prompt('Due date (YYYY-MM-DD)?');
                        const type = prompt('Type (fee/rent/exam/other)?') as any;
                        if (title && date && REMINDER_TYPES.includes(type) && user) {
                          try {
                            const res = await fetch('/api/reminders', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
                              body: JSON.stringify({ title, dueDate: date, type })
                            });
                            const saved = await res.json();
                            setReminders(prev => [...prev, saved]);
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      }}
                      className="w-10 h-10 rounded-full bg-blue-50 text-black dark:bg-blue-500/10 dark:text-zinc-900 flex items-center justify-center hover:bg-blue-600 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white transition-all duration-300 shadow-sm"
                    >
                      <PlusCircle size={20} />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {reminders.length > 0 ? reminders.map(reminder => (
                      <div key={reminder.id} className="group flex items-center justify-between p-5 rounded-2xl bg-blue-50/30 dark:bg-white/[0.02] border border-blue-100/60 dark:border-zinc-800/50 hover:border-blue-200 dark:hover:border-blue-500/30 transition-all duration-300">
                        <div className="flex items-center gap-5">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300",
                            reminder.type === 'fee' ? "bg-blue-50 text-black dark:bg-blue-500/10 dark:text-blue-400" :
                            reminder.type === 'rent' ? "bg-orange-50 text-black dark:bg-orange-500/10 dark:text-orange-400" :
                            "bg-purple-50 text-black dark:bg-purple-500/10 dark:text-purple-400"
                          )}>
                            <Calendar size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm tracking-tight text-zinc-900 dark:text-zinc-100">{reminder.title}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={cn("text-[10px] font-bold uppercase tracking-wider", getDaysUntilClass(reminder.dueDate))}>{getDaysUntil(reminder.dueDate)}</span>
                              <span className="w-1 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />
                              <p className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">{reminder.dueDate}</p>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={async () => {
                            if (!user) return;
                            try {
                              await fetch(`/api/reminders/${reminder.id}`, {
                                method: 'DELETE',
                                headers: { 'x-user-id': user.id }
                              });
                              setReminders(prev => prev.filter(r => r.id !== reminder.id));
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className="opacity-0 group-hover:opacity-100 p-2 text-zinc-900 hover:text-blue-600 hover:bg-rose-50 dark:text-black dark:hover:text-black dark:hover:bg-rose-500/10 rounded-lg transition-all duration-300"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-blue-50/60 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Bell size={24} className="text-zinc-300 dark:text-zinc-600" />
                        </div>
                        <p className="text-zinc-900 dark:text-zinc-100 text-sm font-medium italic">No reminders set</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Scholarship Tracker */}
                <div className={cn(
                  "p-8 rounded-[2rem] border relative",
                  isDarkMode ? "bg-[#111113] border-zinc-800/80" : "bg-white border-zinc-100 shadow-sm"
                )}>
                  <div className="flex justify-between items-center mb-8">
                    <div>
                      <h3 className="text-xl font-bold tracking-tight flex items-center gap-3 text-zinc-900 dark:text-zinc-50">
                        <GraduationCap size={22} className="text-emerald-600 dark:text-emerald-400" />
                        Scholarship Hub
                      </h3>
                      <p className="text-xs text-zinc-900 dark:text-zinc-100 font-medium mt-1">Track your academic funding</p>
                    </div>
                    <button 
                      onClick={async () => {
                        const name = prompt('Scholarship name?');
                        const amount = Number(prompt('Amount?'));
                        if (name && amount && user) {
                          try {
                            const res = await fetch('/api/scholarships', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
                              body: JSON.stringify({ name, amount, status: 'pending' })
                            });
                            const saved = await res.json();
                            setScholarships(prev => [saved, ...prev]);
                          } catch (err) {
                            console.error(err);
                          }
                        }
                      }}
                      className="w-10 h-10 rounded-full bg-emerald-50 text-black dark:bg-emerald-500/10 dark:text-zinc-900 flex items-center justify-center hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-white transition-all duration-300 shadow-sm"
                    >
                      <PlusCircle size={20} />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {scholarships.length > 0 ? scholarships.map(scholarship => (
                      <div key={scholarship.id} className="group flex items-center justify-between p-5 rounded-2xl bg-blue-50/30 dark:bg-white/[0.02] border border-blue-100/60 dark:border-zinc-800/50 hover:border-emerald-200 dark:hover:border-emerald-500/30 transition-all duration-300">
                        <div className="flex items-center gap-5">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300",
                            scholarship.status === 'received' ? "bg-emerald-50 text-black dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-amber-50 text-black dark:bg-amber-500/10 dark:text-amber-400"
                          )}>
                            <GraduationCap size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm tracking-tight text-zinc-900 dark:text-zinc-100">{scholarship.name}</h4>
                            <p className="text-lg font-mono font-bold mt-0.5 text-zinc-500 dark:text-zinc-400">₹{scholarship.amount.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={cn(
                            "text-[10px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full border",
                            scholarship.status === 'received' 
                              ? "bg-emerald-50 text-zinc-900 border-emerald-200 dark:bg-emerald-500/5 dark:text-black dark:border-emerald-500/20" 
                              : "bg-amber-50 text-zinc-900 border-amber-200 dark:bg-amber-500/5 dark:text-black dark:border-amber-500/20"
                          )}>
                            {scholarship.status}
                          </span>
                          {scholarship.status === 'pending' && (
                            <button 
                              onClick={async () => {
                                if (!user) return;
                                try {
                                  const res = await fetch(`/api/scholarships/${scholarship.id}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
                                    body: JSON.stringify({ ...scholarship, status: 'received' })
                                  });
                                  const saved = await res.json();
                                  setScholarships(prev => prev.map(s => s.id === scholarship.id ? saved : s));
                                } catch (err) {
                                  console.error(err);
                                }
                              }}
                              className="p-2 bg-emerald-50 text-black dark:bg-emerald-500/10 dark:text-zinc-900 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-500 dark:hover:text-white rounded-xl transition-all duration-300"
                            >
                              <CheckCircle2 size={18} />
                            </button>
                          )}
                          <button 
                            onClick={async () => {
                              if (!user) return;
                              try {
                                await fetch(`/api/scholarships/${scholarship.id}`, {
                                  method: 'DELETE',
                                  headers: { 'x-user-id': user.id }
                                });
                                setScholarships(prev => prev.filter(s => s.id !== scholarship.id));
                              } catch (err) {
                                console.error(err);
                              }
                            }}
                            className="p-2 bg-rose-50 text-black dark:bg-rose-500/10 dark:text-zinc-900 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-500 dark:hover:text-white rounded-xl transition-all duration-300"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-blue-50/60 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <GraduationCap size={24} className="text-zinc-300 dark:text-zinc-600" />
                        </div>
                        <p className="text-zinc-900 dark:text-zinc-100 text-sm font-medium italic">No scholarships tracked</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'transactions' && (
            <motion.div 
              key="transactions"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Filters */}
              <div className={cn(
                "p-6 rounded-[2rem] border flex flex-wrap gap-4 items-center",
                isDarkMode ? "bg-[#111113] border-zinc-800/80" : "bg-white border-zinc-100 shadow-sm"
              )}>
                <div className="flex items-center gap-3 bg-blue-50/40 dark:bg-white/[0.03] px-4 py-3 rounded-2xl border border-blue-100/60 dark:border-zinc-700/50 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all flex-1 min-w-[200px]">
                  <Search size={16} className="text-zinc-900 dark:text-zinc-100 shrink-0" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search transactions..."
                    className="bg-transparent text-sm font-medium focus:outline-none w-full text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-500"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="shrink-0">
                      <X size={14} className="text-zinc-900 hover:text-blue-600 transition-colors" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3 bg-blue-50/40 dark:bg-white/[0.03] px-4 py-3 rounded-2xl border border-blue-100/60 dark:border-zinc-700/50 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                  <Filter size={16} className="text-zinc-500 dark:text-zinc-400" />
                  <select 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="bg-transparent text-sm font-semibold focus:outline-none min-w-[120px] text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-3 bg-blue-50/40 dark:bg-white/[0.03] px-4 py-3 rounded-2xl border border-blue-100/60 dark:border-zinc-700/50 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                  <Calendar size={16} className="text-zinc-500 dark:text-zinc-400" />
                  <input 
                    type="date" 
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="bg-transparent text-sm font-semibold focus:outline-none text-zinc-900 dark:text-zinc-100"
                  />
                </div>
                <button 
                  onClick={() => { setFilterCategory('All'); setFilterDate(''); setSearchQuery(''); }}
                  className="text-sm text-zinc-900 dark:text-zinc-100 font-bold hover:text-zinc-900 dark:hover:text-blue-400 transition-colors px-3"
                >
                  Clear
                </button>
                <button 
                  onClick={exportToCSV}
                  disabled={filteredTransactions.length === 0}
                  className="flex items-center gap-2 bg-emerald-50 text-black dark:bg-emerald-500/10 dark:text-zinc-900 px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Download size={14} />
                  Export CSV
                </button>
              </div>

              {/* Transactions Table */}
              <div className={cn(
                "rounded-[2rem] border overflow-hidden",
                isDarkMode ? "bg-[#111113] border-zinc-800/80" : "bg-white border-zinc-100 shadow-sm"
              )}>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-blue-50 dark:border-zinc-800/50 bg-blue-50/30 dark:bg-white/[0.02]">
                        <th className="p-6 text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em]">Date</th>
                        <th className="p-6 text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em]">Description</th>
                        <th className="p-6 text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em]">Category</th>
                        <th className="p-6 text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em] text-right">Amount</th>
                        <th className="p-6 text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em] text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-50 dark:divide-zinc-800/50 relative">
                      {filteredTransactions.map(t => (
                        <tr key={t.id} className="group hover:bg-blue-50/40 dark:hover:bg-white/[0.03] transition-all duration-300 hover:shadow-md relative z-0 hover:z-10">
                          <td className="p-6 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t.date}</td>
                          <td className="p-6">
                            <p className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{t.description}</p>
                          </td>
                          <td className="p-6">
                            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-xl bg-blue-50/60 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-blue-100/60 dark:border-zinc-700/50">
                              {t.category}
                            </span>
                          </td>
                          <td className={cn(
                            "p-6 text-lg font-mono font-bold text-right",
                            t.type === 'income' ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          )}>
                            {t.type === 'income' ? '+' : '-'} ₹{t.amount.toLocaleString()}
                          </td>
                          <td className="p-6">
                            <div className="flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <button 
                                onClick={() => { setEditingTransaction(t); setIsTransactionModalOpen(true); }}
                                className="p-2.5 hover:bg-blue-50 text-black dark:hover:bg-blue-500/10 dark:text-zinc-900 rounded-xl transition-all"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button 
                                onClick={() => handleDeleteTransaction(t.id)}
                                className="p-2.5 hover:bg-rose-50 text-black dark:hover:bg-rose-500/10 dark:text-zinc-900 rounded-xl transition-all"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredTransactions.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-24 text-center">
                            <div className="w-20 h-20 bg-blue-50/40 dark:bg-zinc-800/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-dashed border-blue-100 dark:border-zinc-700">
                              <Search size={32} className="text-zinc-300 dark:text-zinc-600" />
                            </div>
                            <p className="text-zinc-900 dark:text-zinc-100 text-sm font-semibold italic">No transactions found matching your filters.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'budget' && (
            <motion.div 
              key="budget"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              {/* Monthly Budget Setting */}
              <div className={cn(
                "p-12 rounded-[2.5rem] border text-center relative overflow-hidden",
                isDarkMode ? "bg-[#111113] border-zinc-800/80" : "bg-white border-zinc-100 shadow-sm"
              )}>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-blue-600 to-emerald-500" />
                <h3 className="text-2xl font-bold mb-2 tracking-tight text-zinc-900 dark:text-zinc-50">Financial Planning</h3>
                <p className="text-zinc-900 dark:text-zinc-100 mb-10 font-medium">Define your spending boundaries</p>
                
                <div className="flex items-center justify-center gap-6 mb-12">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-[0.2em] block mb-1">Monthly Limit</span>
                    <span className="text-5xl font-black text-zinc-900 dark:text-zinc-100 tracking-tighter font-mono">₹{budget.monthly.toLocaleString()}</span>
                  </div>
                  <button 
                    onClick={async () => {
                      const val = Number(prompt('New monthly budget?'));
                      if (val && user) {
                        try {
                          const res = await fetch('/api/budget', {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
                            body: JSON.stringify({ monthly: val, categories: budget.categories })
                          });
                          const saved = await res.json();
                          setBudget(saved);
                        } catch (err) {
                          console.error(err);
                        }
                      }
                    }}
                    className="p-4 bg-blue-50 text-black dark:bg-blue-500/10 dark:text-zinc-900 rounded-2xl hover:bg-blue-600 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white transition-all duration-300 shadow-sm"
                  >
                    <Edit2 size={24} />
                  </button>
                </div>
                
                {/* Progress Bar */}
                <div className="max-w-xl mx-auto">
                  <div className="flex justify-between items-end mb-4">
                    <div className="text-left">
                      <span className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-widest block mb-1">Total Spent</span>
                      <span className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-50">₹{totals.expenses.toLocaleString()}</span>
                    </div>
                    <div className="text-right">
                      <span className={cn(
                        "text-sm font-black px-3 py-1 rounded-lg",
                        totals.expenses > budget.monthly ? "bg-rose-50 text-black dark:bg-rose-500/10 dark:text-rose-400" : "bg-emerald-50 text-black dark:bg-emerald-500/10 dark:text-emerald-400"
                      )}>
                        {Math.round((totals.expenses / budget.monthly) * 100)}% Used
                      </span>
                    </div>
                  </div>
                  <div className="h-4 w-full bg-blue-50/40 dark:bg-zinc-800/50 rounded-full overflow-hidden p-1 border border-blue-100/40 dark:border-zinc-700/50">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((totals.expenses / budget.monthly) * 100, 100)}%` }}
                      className={cn(
                        "h-full rounded-full transition-all duration-1000",
                        totals.expenses > budget.monthly ? "bg-gradient-to-r from-rose-500 to-rose-600" : "bg-gradient-to-r from-blue-500 to-blue-600"
                      )}
                    />
                  </div>
                  {totals.expenses > budget.monthly && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 flex items-center justify-center gap-3 text-zinc-900 bg-rose-500/5 py-3 rounded-2xl border border-rose-500/20"
                    >
                      <AlertCircle size={20} className="animate-bounce" />
                      <span className="text-sm font-bold uppercase tracking-wider">Critical: Budget Limit Exceeded</span>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Category Budgets */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {CATEGORIES.map(cat => {
                  const spent = categoryExpenses[cat] || 0;
                  const limit = budget.categories[cat] || 0;
                  const isOver = limit > 0 && spent > limit;
                  return (
                    <div key={cat} className={cn(
                      "p-8 rounded-[2rem] border group transition-all duration-300",
                      isDarkMode ? "bg-[#111113] border-zinc-800/80 hover:border-zinc-700" : "bg-white border-zinc-100 hover:border-blue-100 shadow-sm"
                    )}>
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <h4 className="font-bold text-lg tracking-tight text-zinc-900 dark:text-zinc-50">{cat}</h4>
                          <p className="text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-widest mt-1">Category Limit</p>
                        </div>
                        <button 
                          onClick={async () => {
                            const val = Number(prompt(`Budget for ${cat}?`));
                            if (val !== null && user) {
                              try {
                                const newCategories = { ...budget.categories, [cat]: val };
                                const res = await fetch('/api/budget', {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
                                  body: JSON.stringify({ monthly: budget.monthly, categories: newCategories })
                                });
                                const saved = await res.json();
                                setBudget(saved);
                              } catch (err) {
                                console.error(err);
                              }
                            }
                          }}
                          className="p-2 bg-blue-50/60 dark:bg-zinc-800 rounded-xl text-zinc-900 dark:text-zinc-100 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white transition-all duration-300"
                        >
                          <Edit2 size={14} />
                        </button>
                      </div>
                      
                      <div className="mb-6">
                        <span className="text-2xl font-bold font-mono">₹{limit.toLocaleString()}</span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                          <span className="text-zinc-500 dark:text-zinc-400">Spent: ₹{spent}</span>
                          <span className={isOver ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"}>
                            {limit > 0 ? `${Math.round((spent / limit) * 100)}%` : '0%'}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-blue-50/40 dark:bg-zinc-800/50 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${limit > 0 ? Math.min((spent / limit) * 100, 100) : 0}%` }}
                            className={cn(
                              "h-full rounded-full transition-all duration-700",
                              isOver ? "bg-rose-500" : "bg-emerald-500"
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Transaction Modal */}
      <AnimatePresence>
        {isTransactionModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTransactionModalOpen(false)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={cn(
                "relative w-full max-w-lg p-10 rounded-[2rem] shadow-2xl z-10 border overflow-hidden",
                isDarkMode ? "bg-[#111113] text-zinc-50 border-zinc-800/80" : "bg-white text-zinc-900 border-zinc-100"
              )}
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 to-blue-600" />
              
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h3 className="text-3xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {editingTransaction ? 'Edit Entry' : 'New Entry'}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-widest mt-1">Transaction Details</p>
                </div>
                <button 
                  onClick={() => setIsTransactionModalOpen(false)}
                  className="p-2 hover:bg-blue-50/60 dark:hover:bg-white/5 rounded-full transition-colors text-zinc-900 dark:text-zinc-100 hover:text-black dark:hover:text-zinc-200"
                >
                  <Trash2 size={20} className="rotate-45" />
                </button>
              </div>

              <form onSubmit={handleAddTransaction} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-blue-600/70 dark:text-blue-400/70 uppercase tracking-[0.2em] ml-1">Type</label>
                    <select 
                      name="type" 
                      defaultValue={editingTransaction?.type || 'expense'}
                      className="w-full bg-white border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 font-semibold text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all appearance-none cursor-pointer text-black placeholder:text-zinc-500"
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em] ml-1">Category</label>
                    <select 
                      name="category" 
                      defaultValue={editingTransaction?.category || 'Food'}
                      className="w-full bg-white border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 font-semibold text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all appearance-none cursor-pointer text-black placeholder:text-zinc-500"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em] ml-1">Amount (INR)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-zinc-500 dark:text-zinc-400">₹</span>
                    <input 
                      type="number" 
                      name="amount" 
                      required
                      defaultValue={editingTransaction?.amount}
                      placeholder="0.00"
                      className="w-full bg-white border border-zinc-200 dark:border-zinc-700 rounded-xl pl-9 pr-4 py-3 font-mono font-bold text-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-black placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-blue-600/70 dark:text-blue-400/70 uppercase tracking-[0.2em] ml-1">Date</label>
                    <input 
                      type="date" 
                      name="date" 
                      required
                      defaultValue={editingTransaction?.date || new Date().toISOString().split('T')[0]}
                      className="w-full bg-white border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 font-semibold text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-black placeholder:text-zinc-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-[0.2em] ml-1">Reference</label>
                    <input 
                      type="text" 
                      name="description" 
                      required
                      defaultValue={editingTransaction?.description}
                      placeholder="e.g. Monthly Rent"
                      className="w-full bg-white border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-3 font-semibold text-sm focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all text-black placeholder:text-zinc-500"
                    />
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsTransactionModalOpen(false)}
                    className="flex-1 px-6 py-3 rounded-xl font-bold bg-zinc-100 dark:bg-white/[0.03] hover:bg-zinc-200 dark:hover:bg-white/[0.06] transition-all active:scale-95 text-sm text-zinc-600 dark:text-zinc-400"
                  >
                    Discard
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-6 py-3 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-blue-50 shadow-md shadow-blue-500/20 transition-all active:scale-95 text-sm"
                  >
                    {editingTransaction ? 'Update Entry' : 'Confirm Entry'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
