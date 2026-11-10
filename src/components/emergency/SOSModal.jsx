import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  AlertOctagon,
  PhoneCall,
  Activity,
  HeartPulse,
  UserX,
  ShieldAlert,
  CheckCircle2,
  X,
  Volume2,
} from 'lucide-react';

export default function SOSModal({ isOpen, onClose }) {
  const { currentUser, triggerEmergency, addNotification } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Medical emergency');
  const [customNote, setCustomNote] = useState('');
  const [isSent, setIsSent] = useState(false);

  if (!isOpen) return null;

  const categories = [
    {
      id: 'Medical emergency',
      title: 'ವೈದ್ಯಕೀಯ ತುರ್ತು (Medical Emergency)',
      hindi: 'चिकित्सा आपातकाल',
      sub: 'Chest pain, breathing difficulty, severe pain',
      icon: HeartPulse,
      color: 'bg-rose-600 text-white',
    },
    {
      id: 'Fall or injury',
      title: 'ಕೆಳಗೆ ಬಿದ್ದೆ ಅಥವಾ ಪೆಟ್ಟು (Fall or Injury)',
      hindi: 'गिर गए या चोट लगी',
      sub: 'Slipped on floor, cannot stand, bleeding',
      icon: UserX,
      color: 'bg-amber-600 text-white',
    },
    {
      id: 'Feeling unwell',
      title: 'ಅಸ್ವಸ್ಥತೆ / ತಲೆಸುತ್ತು (Feeling Unwell)',
      hindi: 'चक्कर या घबराहट',
      sub: 'Dizziness, extreme nausea, tremors',
      icon: Activity,
      color: 'bg-orange-600 text-white',
    },
    {
      id: 'Need immediate assistance',
      title: 'ತಕ್ಷಣದ ಮಾನವ ಸಹಾಯ (Immediate Assistance)',
      hindi: 'तुरंत मदद चाहिए',
      sub: 'Need caregiver immediately in room',
      icon: ShieldAlert,
      color: 'bg-red-700 text-white',
    },
  ];

  const handleSendSOS = () => {
    triggerEmergency({
      residentId: currentUser?.id || 'res-1',
      residentName: currentUser?.name || 'Ramachandra Rao',
      room: currentUser?.room || 'Room 104 (Lotus Wing)',
      type: selectedCategory,
      description: customNote || `Elderly resident requested immediate help for: ${selectedCategory}`,
      relativeName: 'Vikram Rao (Son)',
      relativePhone: '+91 98451 23456',
    });

    setIsSent(true);
  };

  const handleResetAndClose = () => {
    setIsSent(false);
    setCustomNote('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Emergency SOS Confirmation"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-rose-600 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-700 via-red-600 to-rose-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-2xl animate-pulse">
              <AlertOctagon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-wide">
                ತುರ್ತು ಸಹಾಯ / SOS EMERGENCY
              </h2>
              <p className="text-xs sm:text-sm text-rose-100 font-medium">
                Resident: {currentUser?.name || 'Ramachandra Rao'} ({currentUser?.room || 'Room 104'})
              </p>
            </div>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-7 space-y-6">
          {!isSent ? (
            <>
              <div>
                <p className="text-base sm:text-lg font-bold text-slate-800 mb-2">
                  1. ಸಮಸ್ಯೆಯ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆಮಾಡಿ (Select Emergency Type):
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categories.map((c) => {
                    const Icon = c.icon;
                    const isSelected = selectedCategory === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCategory(c.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition flex items-start gap-3.5 ${
                          isSelected
                            ? 'border-rose-600 bg-rose-50 shadow-md ring-4 ring-rose-600/10'
                            : 'border-slate-200 hover:border-rose-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`p-3 rounded-xl ${c.color}`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <p className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                            {c.title}
                          </p>
                          <p className="text-xs text-rose-700 font-semibold mt-0.5">{c.hindi}</p>
                          <p className="text-xs text-slate-500 mt-1">{c.sub}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm sm:text-base font-bold text-slate-800 mb-1.5">
                  2. ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ / ಸಮಸ್ಯೆ ತಿಳಿಸಿ (Optional Details):
                </label>
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="ಉದಾಹರಣೆಗೆ: ಸ್ನಾನದ ಕೋಣೆಯಲ್ಲಿ ಕಾಲು ಜಾರಿದೆ / ತಲೆಸುತ್ತು ಬರುತ್ತಿದೆ..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-rose-600 focus:ring-4 focus:ring-rose-500/10 text-sm sm:text-base outline-none transition"
                />
              </div>

              {/* Emergency Trigger Big Button */}
              <button
                type="button"
                onClick={handleSendSOS}
                className="w-full py-5 px-6 rounded-2xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-700 hover:to-red-800 text-white font-black text-lg sm:text-xl tracking-wider uppercase shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-3 animate-pulse"
              >
                <AlertOctagon className="w-7 h-7" />
                <span>ಈಗಲೇ ತುರ್ತು ಸಹಾಯ ಕೋರಿ / SEND EMERGENCY SOS NOW</span>
              </button>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-900 text-xs sm:text-sm">
                <Volume2 className="w-5 h-5 text-amber-700 shrink-0" />
                <p>
                  This triggers a loud emergency broadcast at the on-duty Nurse Station, notifies the Chief Administrator, and sends an SMS to your son Vikram Rao.
                </p>
              </div>
            </>
          ) : (
            /* Sent Confirmation Screen */
            <div className="text-center py-6 space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center border-4 border-emerald-500 animate-bounce">
                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                  ಸಹಾಯ ಬರುತ್ತಿದೆ! / HELP IS ON THE WAY!
                </h3>
                <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-md mx-auto">
                  ಆತಂಕಪಡಬೇಡಿ. ಡ್ಯೂಟಿ ನರ್ಸ್ ಮತ್ತು ಕೇರ್‌ಟೇಕರ್ ನಿಮ್ಮ ಕೋಣೆಗೆ ({currentUser?.room || 'Room 104'}) ತಕ್ಷಣ ಧಾವಿಸುತ್ತಿದ್ದಾರೆ.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl max-w-md mx-auto text-left space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold text-rose-600 uppercase tracking-wide">🚨 Active SOS Dispatched</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-bold text-slate-800">{selectedCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Family Notified:</span>
                  <span className="font-bold text-slate-800">Vikram Rao (+91 98451 23456)</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a
                  href="tel:+919845123456"
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 text-sm shadow"
                >
                  <PhoneCall className="w-4 h-4" /> Call Son Directly
                </a>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-sm transition"
                >
                  Close Window
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

