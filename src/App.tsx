import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './context';
import DataCollection from './pages/DataCollection';
import LifestyleAssessment from './pages/LifestyleAssessment';
import Results from './pages/Results';
import { Moon, Sun, Activity, Database, Heart, ClipboardList } from 'lucide-react';
import { cn } from './utils/cn';

// Premium Background Component
const particles = [...Array(20)].map(() => ({
  x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
  y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 1000),
  yEnd: Math.random() * -100,
  duration: Math.random() * 10 + 10,
  delay: Math.random() * 5
}));

const PremiumBackground = () => (
  <div className="fixed inset-0 z-0 overflow-hidden bg-[#0f172a]">
    {/* Deep Radial Gradients */}
    <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[120px] animate-pulse-slow" />
    <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-600/20 blur-[120px] animate-pulse-slow delay-1000" />
    <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] rounded-full bg-emerald-500/10 blur-[100px] animate-float" />
    
    {/* Grid Pattern Overlay */}
    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
    
    {/* Floating Particles */}
    {particles.map((p, i) => (
      <motion.div
        key={i}
        className="absolute w-1 h-1 bg-white/20 rounded-full"
        initial={{ 
          x: p.x, 
          y: p.y,
          opacity: 0 
        }}
        animate={{ 
          y: [null, p.yEnd],
          opacity: [0, 0.5, 0],
        }}
        transition={{ 
          duration: p.duration, 
          repeat: Infinity, 
          ease: "linear",
          delay: p.delay
        }}
      />
    ))}
  </div>
);

// Modern Sidebar Navigation
const Sidebar = ({ currentStep, isDark, toggleTheme }: { currentStep: number, isDark: boolean, toggleTheme: () => void }) => (
  <motion.aside 
    initial={{ x: -100, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    className="fixed left-4 top-4 bottom-4 w-24 glass-panel rounded-3xl z-50 flex flex-col items-center py-8 gap-8 hidden lg:flex"
  >
    {/* Logo Area */}
    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
      <Activity className="text-white" size={24} />
    </div>

    {/* Nav Items */}
    <div className="flex-1 flex flex-col gap-6 w-full px-2">
      {[
        { id: 1, icon: Database, label: 'Data' },
        { id: 2, icon: ClipboardList, label: 'Lifestyle' },
        { id: 3, icon: Heart, label: 'Results' }
      ].map((item) => (
        <div key={item.id} className="relative group flex flex-col items-center gap-1 cursor-default">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300",
            currentStep === item.id 
              ? "bg-white/10 text-blue-400 shadow-inner border border-white/10" 
              : "text-slate-500 hover:bg-white/5"
          )}>
            <item.icon size={20} />
          </div>
          <span className={cn(
            "text-[10px] font-medium transition-colors",
            currentStep === item.id ? "text-blue-400" : "text-slate-500"
          )}>{item.label}</span>
          
          {currentStep === item.id && (
            <motion.div 
              layoutId="activeNav"
              className="absolute -right-2 top-3 w-1 h-6 bg-blue-500 rounded-l-full"
            />
          )}
        </div>
      ))}
    </div>

    {/* Theme Toggle */}
    <button 
      onClick={toggleTheme}
      className="w-10 h-10 rounded-full bg-slate-800/50 flex items-center justify-center text-amber-400 hover:bg-slate-700/50 transition-colors border border-white/5"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  </motion.aside>
);

const AppContent: React.FC = () => {
  const { step } = useApp();
  const [isDark, setIsDark] = useState(true); // Default to dark for premium feel

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className={`min-h-screen relative transition-colors duration-500 ${isDark ? 'text-white' : 'text-slate-800'}`}>
      <PremiumBackground />
      
      <Sidebar currentStep={step} isDark={isDark} toggleTheme={() => setIsDark(!isDark)} />

      {/* Main Content Area - Floating Dashboard Style */}
      <main className="relative z-10 lg:pl-32 p-4 lg:p-8 min-h-screen flex flex-col">
        {/* Mobile Header (visible only on small screens) */}
        <header className="lg:hidden flex justify-between items-center mb-8 glass-panel p-4 rounded-2xl">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Activity className="text-white" size={16} />
            </div>
            <span className="font-bold text-lg tracking-tight">VariaPulse</span>
          </div>
          <button onClick={() => setIsDark(!isDark)} className="p-2">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        {/* Dynamic Title Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="hidden lg:flex justify-between items-end mb-8 ml-4"
        >
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-emerald-400">
              {step === 1 ? 'Clinical Data Collection' : step === 2 ? 'Lifestyle Assessment' : 'Analysis Results'}
            </h1>
            <p className="text-slate-400 mt-1 text-lg">
              {step === 1 ? 'Enter patient readings for analysis' : step === 2 ? 'Evaluate environmental factors' : 'Comprehensive risk report'}
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-panel">
            <div className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-blue-500 animate-pulse' : 'bg-slate-600'}`} />
            <div className={`w-8 h-1 rounded-full ${step >= 2 ? 'bg-purple-500' : 'bg-slate-700'}`} />
            <div className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-purple-500 animate-pulse' : 'bg-slate-600'}`} />
            <div className={`w-8 h-1 rounded-full ${step >= 3 ? 'bg-emerald-500' : 'bg-slate-700'}`} />
            <div className={`w-2 h-2 rounded-full ${step >= 3 ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
          </div>
        </motion.div>

        {/* Content Container */}
        <motion.div 
          layout
          className="flex-1 w-full max-w-7xl mx-auto"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.05, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full"
            >
              {step === 1 && <DataCollection />}
              {step === 2 && <LifestyleAssessment />}
              {step === 3 && <Results />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;