import React, { useState } from 'react';
import { AlertCircle, X, ShieldAlert, Sparkles } from 'lucide-react';

export const DemoNoticeBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white text-xs py-1.5 px-3 sm:px-4 shadow-inner w-full min-w-0">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 w-full min-w-0">
        <div className="flex items-center gap-2 overflow-hidden min-w-0 flex-1">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-200" />
          <span className="font-semibold tracking-wide uppercase text-[10px] bg-amber-900/60 text-amber-200 px-1.5 py-0.5 rounded shrink-0">
            Frontend Prototype
          </span>
          <p className="truncate text-amber-50 text-[11px] sm:text-xs min-w-0">
            <strong>Demo Mode:</strong> All data, role approvals, Aadhaar OTPs, and resolutions are simulated client-side. Real civic integrations connect via API service endpoints.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-amber-100 bg-amber-800/40 px-2 py-0.5 rounded">
            <Sparkles className="w-3 h-3 text-amber-300 shrink-0" /> Use top-right role switcher to test all roles
          </span>
          <button
            onClick={() => setDismissed(true)}
            className="text-amber-200 hover:text-white p-0.5 rounded transition-colors shrink-0"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
