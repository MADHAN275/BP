import React from 'react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
    const variants = {
      primary: 'bg-medical-primary text-white shadow-lg shadow-medical-primary/30 hover:bg-medical-primary/90 hover:scale-[1.02] active:scale-[0.98]',
      secondary: 'bg-medical-accent text-white shadow-lg shadow-medical-accent/30 hover:bg-medical-accent/90 hover:scale-[1.02] active:scale-[0.98]',
      outline: 'border-2 border-medical-primary text-medical-primary hover:bg-medical-primary/5 hover:scale-[1.02] active:scale-[0.98]',
      ghost: 'text-medical-primary hover:bg-medical-primary/5',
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
          'relative inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-medical-primary/50 disabled:opacity-50 disabled:pointer-events-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-inherit rounded-xl">
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        )}
        <span className={cn(isLoading && 'opacity-0')}>{children}</span>
      </button>
    );
  }
);

export const Card = ({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] }}
    className={cn('glass rounded-3xl p-6 md:p-8', className)}
  >
    {children}
  </motion.div>
);

export const Input = ({ label, icon: Icon, ...props }: { label: string; icon?: any } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="space-y-2">
    <label className="block text-sm font-semibold text-slate-600 ml-1">{label}</label>
    <div className="relative group">
      {Icon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-medical-primary transition-colors">
          <Icon size={20} />
        </div>
      )}
      <input
        {...props}
        className={cn(
          'w-full bg-white/50 border border-slate-200 rounded-xl py-3 px-4 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-medical-primary/20 focus:border-medical-primary focus:bg-white',
          Icon && 'pl-12'
        )}
      />
    </div>
  </div>
);
