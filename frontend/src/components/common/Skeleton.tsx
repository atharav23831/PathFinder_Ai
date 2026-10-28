import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-200/80 rounded-md ${className}`} />
);

export const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-xl border border-borderSubtle p-5 shadow-xs space-y-3">
    <div className="flex items-center justify-between">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-6 w-16 rounded-full" />
    </div>
    <Skeleton className="h-6 w-48" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-3/4" />
    <div className="pt-3 border-t border-borderSubtle flex items-center justify-between">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-6 w-24 rounded-lg" />
    </div>
  </div>
);
