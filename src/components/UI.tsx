import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
    const variants = {
      primary: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-[1.02] active:scale-[0.98] border border-blue-400/20',
      secondary: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.02] active:scale-[0.98] border border-purple-400/20',
      outline: 'bg-transparent border border-white/10 text-slate-300 hover:bg-white/5 hover:border-white/30 backdrop-blur-sm',
      ghost: 'text-slate-400 hover:text-white hover:bg-white/5',
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm',
      md: 'px-6 py-3 text-base',
      lg: 'px-8 py-4 text-lg font-bold',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'relative inline-flex items-center justify-center rounded-xl font-medium transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group overflow-hidden',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {/* Subtle shine effect on hover */}
        <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 pointer-events-none" />
        
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-inherit rounded-xl z-10">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        )}
        <span className={cn('relative z-0 flex items-center', isLoading && 'opacity-0')}>{children}</span>
      </button>
    );
  }
);

export const Card = ({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6, delay, type: "spring", stiffness: 100 }}
    className={cn(
      'relative overflow-hidden rounded-3xl p-6 md:p-8',
      'bg-slate-900/40 backdrop-blur-xl border border-white/10 shadow-2xl',
      'hover:border-white/20 hover:shadow-blue-500/10 transition-all duration-500',
      className
    )}
  >
    {/* Subtle gradient overlay for depth */}
    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
    <div className="relative z-10">{children}</div>
  </motion.div>
);

export const Input = ({ label, icon: Icon, ...props }: { label: string; icon?: React.ElementType } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="space-y-2 group">
    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 ml-1 group-focus-within:text-blue-400 transition-colors">{label}</label>
    <div className="relative">
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors duration-300">
          <Icon size={20} />
        </div>
      )}
      <input
        {...props}
        className={cn(
          'w-full bg-slate-950/50 border border-slate-700 rounded-xl py-3 px-4 text-slate-200 placeholder-slate-600',
          'transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 focus:bg-slate-900',
          'hover:border-slate-600 shadow-inner',
          Icon && 'pl-12'
        )}
      />
    </div>
  </div>
);