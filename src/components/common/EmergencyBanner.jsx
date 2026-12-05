import React from 'react';
import { useApp } from '../../context/useApp';
import { AlertTriangle, CheckCircle, ArrowRight, VolumeX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function EmergencyBanner() {
  const { emergencyAlerts, updateEmergencyStatus, isSirenBuzzing, silenceEmergencySiren } = useApp();
  const navigate = useNavigate();

  // Find most recent active/responding emergency
  const activeAlert = emergencyAlerts.find(
    (a) => a.status === 'Active' || a.status === 'Responding'
  );

  if (!activeAlert) return null;

  const isCritical = activeAlert.status === 'Active';

  return (
    <div
      className={`w-full text-white px-4 py-3 shadow-lg transition-all ${
        isCritical ? 'bg-rose-700' : 'bg-amber-600'
      }`}
      role="alert"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-white/20 rounded-full">
            <AlertTriangle className="w-5 h-5 text-white" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold uppercase tracking-wider text-xs px-2 py-0.5 bg-white text-rose-800 rounded font-mono">
                {activeAlert.status === 'Active' ? 'LIVE SOS ALERT' : 'IN PROGRESS'}
              </span>
              <span className="font-bold text-sm sm:text-base">
                {activeAlert.residentName} ({activeAlert.room})
              </span>
            </div>
            <p className="text-xs sm:text-sm text-white/90">
              Type: <strong className="underline">{activeAlert.type}</strong> — {activeAlert.description}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSirenBuzzing && (
            <button
              type="button"
              onClick={silenceEmergencySiren}
              className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition shadow"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Silence Siren</span>
            </button>
          )}

          {activeAlert.status === 'Active' && (
            <button
              type="button"
              onClick={() => updateEmergencyStatus(activeAlert.id, 'Responding', 'Staff dispatched to room')}
              className="px-3 py-1.5 bg-white text-rose-800 font-semibold rounded-lg text-xs hover:bg-rose-50 transition shadow"
            >
              Acknowledge &amp; Dispatch Staff
            </button>
          )}

          {activeAlert.status === 'Responding' && (
            <button
              type="button"
              onClick={() => updateEmergencyStatus(activeAlert.id, 'Resolved', 'Medical team stabilized resident')}
              className="px-3 py-1.5 bg-emerald-600 text-white font-semibold rounded-lg text-xs hover:bg-emerald-700 transition flex items-center gap-1 shadow"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Mark Resolved</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/admin/dashboard?tab=emergency')}
            className="px-3 py-1.5 bg-black/30 hover:bg-black/50 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition"
          >
            <span>Open Emergency Panel</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
