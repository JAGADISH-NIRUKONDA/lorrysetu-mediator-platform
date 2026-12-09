import React from 'react';

export default function ShipperSkeleton({ rows = 3 }) {
  return (
    <div
      className="space-y-4 animate-pulse"
      role="status"
      aria-label="Loading content"
    >
      <div className="h-24 rounded-2xl bg-slate-200/80" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200/80" />
        ))}
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-14 rounded-xl bg-slate-200/70" />
        ))}
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
