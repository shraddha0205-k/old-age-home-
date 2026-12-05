import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import GoogleSignInButton from '../../components/common/GoogleSignInButton';
import {
  HeartHandshake,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  HelpCircle,
} from 'lucide-react';

export default function ResidentLogin() {
  const { switchRole, addNotification, residents } = useApp();
  const navigate = useNavigate();

  const [selectedResidentId, setSelectedResidentId] = useState('res-1');

  const selectedResident =
    residents.find((r) => r.id === selectedResidentId) || residents[0];

  const handleResidentEnter = (residentObj) => {
    switchRole('resident');
    addNotification({
      type: 'success',
      title: 'Namaskara!',
      message: `Welcome back, ${residentObj.name}. Senior interface loaded.`,
    });
    navigate('/resident/dashboard');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-gradient-to-b from-teal-50 via-emerald-50/40 to-slate-100">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-teal-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mb-3 shadow-inner">
            <HeartHandshake className="w-9 h-9 text-emerald-300" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-900 mb-2">
            ಹಿರಿಯ ನಿವಾಸಿಗಳ ಲಾಗಿನ್ • Senior Resident Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Elderly Resident Access</h1>
          <p className="text-xs sm:text-sm text-teal-100 mt-1">
            Access daily meals, SAATHI voice companion, and emergency contacts
          </p>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Select Resident Profile */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ (Select Your Profile):
            </label>
            <div className="space-y-3">
              {residents.slice(0, 2).map((res) => {
                const isSelected = selectedResidentId === res.id;
                return (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => {
                      setSelectedResidentId(res.id);
                      handleResidentEnter(res);
                    }}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition flex items-center gap-4 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/80 shadow-md ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                    }`}
                  >
                    <img
                      src={res.photo}
                      alt={res.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-teal-500 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-slate-900 text-base sm:text-lg">
                          {res.name}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
                          {res.room}
                        </span>
                      </div>
                      <p className="text-xs text-teal-800 font-bold mt-0.5">
                        {res.kannadaName || 'ರಾಮಚಂದ್ರ ರಾವ್'}
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        Companion: {res.assignedVolunteerName} • Doctor: {res.assignedDoctorName}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Direct Enter Button */}
          <button
            type="button"
            onClick={() => handleResidentEnter(selectedResident)}
            className="w-full py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-base sm:text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
          >
            <span>ಪ್ರವೇಶಿಸಿ • Enter Dashboard as {selectedResident.name.split(' ')[0]}</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-white px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
              Or Sign In With Google
            </span>
          </div>

          {/* Google Firebase Sign In */}
          <GoogleSignInButton
            role="resident"
            defaultProfile={{
              name: selectedResident.name,
              email: `${selectedResident.name.toLowerCase().replace(/\s+/g, '.')}@eldercare.org`,
              photo: selectedResident.photo,
            }}
            destination="/resident/dashboard"
            label="Google ಖಾತೆಯೊಂದಿಗೆ ಲಾಗಿನ್ (Google Sign-In)"
          />

          {/* Portal Switcher Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/login" className="text-teal-700 font-bold hover:underline">
              ← All Portal Gateways
            </Link>
            <Link to="/volunteer/login" className="text-blue-700 font-bold hover:underline">
              Volunteer Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
