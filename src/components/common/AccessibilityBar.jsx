import React from 'react';
import { useApp } from '../../context/useApp';
import { Phone, Contrast, RotateCcw } from 'lucide-react';

export default function AccessibilityBar() {
  const { fontScale, setFontScale, highContrast, setHighContrast, resetDemoData } = useApp();

  return (
    <div className="bg-stone-900 text-stone-200 text-xs py-1.5 px-4 border-b border-stone-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 font-medium text-teal-300">
            <Phone className="w-3.5 h-3.5 text-teal-400" />
            <span>
              24/7 Elder Support Helpline:{' '}
              <strong className="text-white tabular-nums">+91 800-456-2273</strong>
            </span>
          </span>
          <span className="hidden md:inline text-stone-600">•</span>
          <span className="hidden md:inline text-stone-400">
            Mangaluru &amp; Bengaluru Care Network
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Font Resizing Controls */}
          <div
            className="flex items-center gap-0.5 bg-stone-800 rounded-lg p-0.5 border border-stone-700"
            role="group"
            aria-label="Text size"
          >
            <button
              type="button"
              onClick={() => setFontScale('normal')}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition ${
                fontScale === 'normal' ? 'bg-teal-700 text-white' : 'text-stone-300 hover:text-white'
              }`}
              title="Normal font size"
            >
              A
            </button>
            <button
              type="button"
              onClick={() => setFontScale('large')}
              className={`px-2 py-0.5 rounded text-[12px] font-bold transition ${
                fontScale === 'large' ? 'bg-teal-700 text-white' : 'text-stone-300 hover:text-white'
              }`}
              title="Large font size for seniors"
            >
              A+
            </button>
            <button
              type="button"
              onClick={() => setFontScale('xlarge')}
              className={`px-2 py-0.5 rounded text-[13px] font-bold transition ${
                fontScale === 'xlarge' ? 'bg-teal-700 text-white' : 'text-stone-300 hover:text-white'
              }`}
              title="Extra large font size"
            >
              A++
            </button>
          </div>

          {/* High Contrast Toggle */}
          <button
            type="button"
            onClick={() => setHighContrast(!highContrast)}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold transition ${
              highContrast
                ? 'bg-amber-400 text-stone-950 border-amber-300'
                : 'bg-stone-800 text-stone-300 border-stone-700 hover:text-white'
            }`}
            title="Toggle High Contrast Mode for improved visibility"
          >
            <Contrast className="w-3 h-3" />
            <span>High Contrast</span>
          </button>

          {/* Local Sandbox Reset */}
          <div className="hidden lg:flex items-center gap-1.5 pl-2 border-l border-stone-700">
            <span className="px-2 py-0.5 rounded bg-stone-800 border border-stone-700 text-[10px] text-stone-300 font-medium">
              Local Sandbox
            </span>
            <button
              type="button"
              onClick={resetDemoData}
              className="text-[11px] text-stone-400 hover:text-white flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-stone-800 transition"
              title="Restore initial sample records"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
