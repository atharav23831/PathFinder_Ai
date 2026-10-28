import React from 'react';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'matched'
  | 'partial'
  | 'missing'
  | 'neutral'
  | 'outline';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  icon,
  className = '',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-2xs font-semibold' : 'px-2.5 py-1 text-xs font-semibold';

  const variantClasses: Record<BadgeVariant, string> = {
    primary: 'bg-brand-50 text-brand-700 border border-brand-500/25',
    secondary: 'bg-tealAccent-50 text-tealAccent-700 border border-tealAccent-500/25',
    matched: 'bg-emerald-50 text-emerald-700 border border-emerald-200/90',
    partial: 'bg-amber-50 text-amber-700 border border-amber-200/90',
    missing: 'bg-rose-50 text-rose-700 border border-rose-200/90',
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200/90',
    outline: 'bg-transparent text-slate-600 border border-borderSubtle',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md leading-none whitespace-nowrap shrink-0 transition-colors ${sizeClasses} ${variantClasses[variant]} ${className}`}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
