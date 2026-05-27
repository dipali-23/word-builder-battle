import React from 'react';

export function CardSkeleton() {
  return (
    <div className="glass-panel p-6 space-y-4 animate-pulse">
      <div className="h-6 w-1/3 bg-slate-800 rounded-lg"></div>
      <div className="h-4 w-2/3 bg-slate-850 rounded-lg"></div>
      <div className="grid grid-cols-2 gap-4 pt-2">
        <div className="h-16 bg-slate-900/50 rounded-xl border border-slate-800/40"></div>
        <div className="h-16 bg-slate-900/50 rounded-xl border border-slate-800/40"></div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="glass-panel p-6 space-y-4 animate-pulse">
      <div className="h-6 w-1/4 bg-slate-800 rounded-lg mb-4"></div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="flex justify-between items-center py-3 border-b border-slate-900">
            <div className="flex items-center gap-3 w-1/2">
              <div className="w-8 h-8 rounded-full bg-slate-800"></div>
              <div className="h-4 bg-slate-800 rounded w-1/2"></div>
            </div>
            <div className="h-4 bg-slate-850 rounded w-16"></div>
            <div className="h-4 bg-slate-850 rounded w-12"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-pulse">
      <div className="glass-panel p-8 text-center space-y-6">
        <div className="mx-auto w-24 h-24 rounded-full bg-slate-800"></div>
        <div className="h-6 bg-slate-800 rounded w-1/4 mx-auto"></div>
        <div className="h-4 bg-slate-850 rounded w-1/3 mx-auto"></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="glass-panel p-4 text-center h-24"></div>
        ))}
      </div>
    </div>
  );
}
