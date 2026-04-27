import React from 'react';

export const SkeletonCard = () => {
  return (
    <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 h-full animate-pulse shadow-sm dark:shadow-none">
      <div className="flex items-center justify-between mb-6">
        <div className="h-4 w-24 bg-slate-100 dark:bg-slate-800 rounded"></div>
      </div>
      <div className="flex-grow flex flex-col justify-center items-center py-8">
        <div className="h-16 w-16 bg-slate-100 dark:bg-slate-800 rounded-full mb-4"></div>
        <div className="h-8 w-32 bg-slate-100 dark:bg-slate-800 rounded mb-2"></div>
        <div className="h-4 w-20 bg-slate-100 dark:bg-slate-800 rounded"></div>
      </div>
    </div>
  );
};
