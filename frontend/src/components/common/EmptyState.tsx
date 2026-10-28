import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionText,
  onAction,
  className = '',
}) => {
  const isComponent = typeof icon === 'function' || (typeof icon === 'object' && icon !== null && 'render' in (icon as any));

  return (
    <div className={`p-8 text-center flex flex-col items-center justify-center rounded-xl border border-dashed border-borderSubtle bg-slate-50/40 ${className}`}>
      <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
        {isComponent ? React.createElement(icon as any, { className: 'w-6 h-6' }) : (icon as React.ReactNode)}
      </div>
      <h4 className="text-sm font-bold text-textPrimary">{title}</h4>
      <p className="text-xs text-textSecondary max-w-sm mt-1 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-4">
          {actionText}
        </Button>
      )}
    </div>
  );
};
