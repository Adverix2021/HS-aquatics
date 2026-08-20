import React from 'react';
import { RefreshCw, Clock, ShieldAlert } from 'lucide-react';

export const MaintenanceBanner: React.FC<{ onRetry?: () => void }> = ({ onRetry }) => {
  return (
    <div className="w-full bg-amber-50 border-b border-amber-200/80 px-4 py-3 text-amber-900 flex items-center justify-between gap-4 shadow-xs">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
          <Clock className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
        </div>
        <div>
          <p className="text-xs font-semibold">Catalog Live Sync Notice</p>
          <p className="text-[11px] text-amber-700">Our catalog is currently undergoing a live sync. Please check back in a few hours.</p>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-3 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Sync</span>
        </button>
      )}
    </div>
  );
};
