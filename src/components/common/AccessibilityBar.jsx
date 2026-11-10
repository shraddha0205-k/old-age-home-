import React from 'react';
import { useApp } from '../../context/AppContext';
import { Phone, Eye, ZoomIn, ZoomOut, Contrast, ShieldAlert } from 'lucide-react';

export default function AccessibilityBar() {
  const { fontScale, setFontScale, highContrast, setHighContrast, triggerEmergency } = useApp();

  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-1.5 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium text-teal-300">
            <Phone className="w-3.5 h-3.5 text-teal-400" />
            24/7 Elder Support Helpline: <strong className="text-white">+91 800-456-CARE (2273)</strong>
          </span>
          <span className="hidden md:inline text-slate-500">•</span>
          <span className="hidden md:inline text-slate-400">
            Mangaluru & Bengaluru Geriatric Care Network
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Font Resizing Controls */}
          <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setFontScale('normal')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                fontScale === 'normal' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
              title="Normal font size"
            >
              A
            </button>
            <button
              onClick={() => setFontScale('large')}
              className={`px-2 py-0.5 rounded text-[12px] font-bold ${
                fontScale === 'large' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
              title="Large font size for seniors"
            >
              A+
            </button>
            <button
              onClick={() => setFontScale('xlarge')}
              className={`px-2 py-0.5 rounded text-[13px] font-bold ${
                fontScale === 'xlarge' ? 'bg-teal-600 text-white' : 'text-slate-300 hover:text-white'
              }`}
              title="Extra large font size"
            >
              A++
            </button>
          </div>

          {/* High Contrast Toggle */}
          <button
            onClick={() => setHighContrast(!highContrast)}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold transition ${
              highContrast
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="Toggle High Contrast Mode for improved visibility"
          >
            <Contrast className="w-3 h-3" />
            <span>High Contrast</span>
          </button>
        </div>
      </div>
    </div>
  );
}

