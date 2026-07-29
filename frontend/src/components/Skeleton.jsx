import React from 'react';

export const CardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-premium animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-4 bg-slate-200 rounded w-1/3"></div>
        <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
      </div>
      <div className="h-8 bg-slate-200 rounded w-1/2 mb-4"></div>
      <div className="h-3 bg-slate-200 rounded w-full mb-2"></div>
      <div className="h-3 bg-slate-200 rounded w-3/4"></div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/60 shadow-premium p-6 animate-pulse">
      <div className="h-6 bg-slate-200 rounded w-1/4 mb-6"></div>
      <div className="space-y-4">
        {/* Header row placeholder */}
        <div className="grid grid-cols-4 gap-4 pb-2 border-b border-slate-100">
          <div className="h-4 bg-slate-200 rounded col-span-1"></div>
          <div className="h-4 bg-slate-200 rounded col-span-1"></div>
          <div className="h-4 bg-slate-200 rounded col-span-1"></div>
          <div className="h-4 bg-slate-200 rounded col-span-1"></div>
        </div>
        {/* Data rows placeholders */}
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="grid grid-cols-4 gap-4 py-2">
            <div className="h-4 bg-slate-100 rounded col-span-1"></div>
            <div className="h-4 bg-slate-100 rounded col-span-1"></div>
            <div className="h-4 bg-slate-100 rounded col-span-1"></div>
            <div className="h-4 bg-slate-100 rounded col-span-1"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChartSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-premium animate-pulse h-80 flex flex-col justify-between">
      <div className="h-4 bg-slate-200 rounded w-1/3 mb-4"></div>
      <div className="flex-1 flex items-end justify-between space-x-4 px-2">
        <div className="h-1/3 bg-slate-100 rounded w-12"></div>
        <div className="h-3/4 bg-slate-100 rounded w-12"></div>
        <div className="h-2/3 bg-slate-100 rounded w-12"></div>
        <div className="h-1/2 bg-slate-100 rounded w-12"></div>
        <div className="h-5/6 bg-slate-100 rounded w-12"></div>
        <div className="h-2/3 bg-slate-100 rounded w-12"></div>
      </div>
      <div className="mt-4 flex justify-center space-x-6">
        <div className="h-3 bg-slate-200 rounded w-16"></div>
        <div className="h-3 bg-slate-200 rounded w-16"></div>
      </div>
    </div>
  );
};
