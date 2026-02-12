import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import DataCollection from './pages/DataCollection';
import LifestyleAssessment from './pages/LifestyleAssessment';
import Results from './pages/Results';
import { Moon, Sun } from 'lucide-react';

const HeartbeatLine = () => (
  <div className="absolute top-0 left-0 w-full h-1 overflow-hidden opacity-20">
    <motion.svg 
      className="w-full h-full"
      viewBox="0 0 1000 40"
      preserveAspectRatio="none"
    >
      <motion.path
        d="M0 20 L400 20 L410 10 L425 35 L440 5 L455 30 L465 20 L1000 20"
        fill="none"
        stroke="#1E88E5"
        strokeWidth="2"
        initial={{ pathLength: 0, x: -1000 }}
        animate={{ 
          pathLength: [0, 1, 1],
          x: [1000, 0, -1000]
        }}
        transition={{ 
          duration: 4, 
          repeat: Infinity, 
          ease: "linear" 
        }}
      />
    </motion.svg>
  </div>
);

const AppContent: React.FC = () => {
  const { step } = useApp();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-500 ${isDark ? 'bg-slate-900 text-white' : 'bg-medical-gray text-slate-800'}`}>
      <HeartbeatLine />
      
      {/* Background Particles */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className={`absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] animate-pulse-slow ${isDark ? 'bg-medical-primary/5' : 'bg-medical-primary/10'}`} />
        <div className={`absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] animate-pulse-slow ${isDark ? 'bg-medical-accent/5' : 'bg-medical-accent/10'}`} />
        
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-medical-primary/10 select-none"
            initial={{ 
              x: Math.random() * 100 + "%", 
              y: Math.random() * 100 + "%",
              opacity: 0 
            }}
            animate={{ 
              y: ["0%", "-10%"],
              opacity: [0, 0.3, 0],
              rotate: [0, 180]
            }}
            transition={{ 
              duration: Math.random() * 10 + 10, 
              repeat: Infinity, 
              ease: "linear" 
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
          </motion.div>
        ))}
      </div>

      <header className={`relative z-50 backdrop-blur-md border-b px-6 py-4 flex justify-between items-center ${isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white/70 border-white/20'}`}>
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ scale: 1.1 }}
            className="w-10 h-10 bg-medical-primary rounded-lg flex items-center justify-center text-white animate-heartbeat shadow-lg shadow-medical-primary/30"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
          </motion.div>
          <h1 className={`text-xl font-bold tracking-tight ${isDark ? 'text-white' : 'text-medical-dark'}`}>
            Varia<span className="text-medical-primary">Pulse</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-2">
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                className={`h-2 w-8 rounded-full transition-all duration-500 ${step >= s ? 'bg-medical-primary w-12' : (isDark ? 'bg-slate-800' : 'bg-slate-200')}`}
              />
            ))}
          </div>
          <button 
            onClick={() => setIsDark(!isDark)}
            className={`p-2 rounded-xl transition-colors ${isDark ? 'bg-slate-800 text-amber-400 hover:bg-slate-700' : 'bg-white text-slate-500 hover:bg-slate-100 shadow-sm border border-slate-200'}`}
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              <DataCollection />
            </motion.div>
          )}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              <LifestyleAssessment />
            </motion.div>
          )}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
              <Results />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className={`relative z-10 py-12 px-6 mt-12 backdrop-blur-sm border-t ${isDark ? 'bg-slate-900/50 border-white/5' : 'bg-white/30 border-white/20'}`}>
        <div className="container mx-auto text-center">
          <p className="text-slate-500 text-sm max-w-2xl mx-auto italic">
            Disclaimer: This tool is for educational and research purposes only. It is not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
          <div className="mt-8 text-slate-400 text-xs">
            © 2026 VariaPulse Analysis. Built for medical excellence.
          </div>
        </div>
      </footer>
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
