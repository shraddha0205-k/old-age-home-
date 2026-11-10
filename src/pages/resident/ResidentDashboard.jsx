import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import SaathiAssistant from '../../components/saathi/SaathiAssistant';
import SOSModal from '../../components/emergency/SOSModal';
import {
  HeartHandshake,
  AlertOctagon,
  Video,
  PhoneCall,
  Calendar,
  Clock,
  Pill,
  Coffee,
  CheckCircle2,
  Heart,
  Bot,
  Volume2,
  Activity,
  Smile,
  ShieldAlert,
  User,
  Sparkles,
} from 'lucide-react';

export default function ResidentDashboard() {
  const {
    currentUser,
    residents,
    startVideoCall,
    triggerEmergency,
    addNotification,
  } = useApp();

  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('assistant'); // 'assistant' | 'schedule' | 'health' | 'family'
  const [helpRequestSent, setHelpRequestSent] = useState(false);

  // Current resident
  const resident =
    residents.find((r) => r.id === currentUser?.id || r.name === currentUser?.name) ||
    residents[0];

  const handleNormalHelp = (helpType) => {
    setHelpRequestSent(true);
    addNotification({
      type: 'info',
      title: 'Attendant Notified',
      message: `Assistance requested for: ${helpType}. Floor attendant Raju is visiting Room ${resident.room}.`,
    });
    setTimeout(() => setHelpRequestSent(false), 4000);
  };

  const handleCallFamily = () => {
    startVideoCall({
      peerName: resident.emergencyContact?.name || 'Vikram Rao (Son)',
      peerRole: 'Relative',
      residentName: resident.name,
    });
  };

  const handleCallDoctor = () => {
    startVideoCall({
      peerName: resident.assignedDoctorName || 'Dr. Arvind Shenoy',
      peerRole: 'Doctor',
      residentName: resident.name,
    });
  };

  return (
    <div className="min-h-screen bg-teal-50/40 py-6 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {/* ELDERLY-FRIENDLY TOP WELCOME & EMERGENCY SOS BAR */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-xl border-2 border-teal-200">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            {/* Resident Profile Badge */}
            <div className="flex items-center gap-4 sm:gap-6 w-full lg:w-auto">
              <img
                src={resident.photo}
                alt={resident.name}
                className="w-20 h-20 sm:w-28 sm:h-28 rounded-3xl object-cover border-4 border-teal-500 shadow-md"
              />
              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-extrabold bg-teal-100 text-teal-800 mb-1">
                  {resident.room}
                </span>
                <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
                  {resident.name}
                </h1>
                <p className="text-base sm:text-lg text-teal-800 font-bold mt-0.5">
                  {resident.kannadaName || 'ರಾಮಚಂದ್ರ ರಾವ್'}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  Companion: <strong>{resident.assignedVolunteerName || 'Sneha Hegde'}</strong> • Doctor: <strong>{resident.assignedDoctorName}</strong>
                </p>
              </div>
            </div>

            {/* GIANT ACTION BUTTONS: RED SOS & VIDEO CALL */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
              {/* BIG RED SOS BUTTON */}
              <button
                type="button"
                onClick={() => setIsSOSOpen(true)}
                className="py-5 px-6 sm:px-8 rounded-3xl bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 hover:from-rose-700 hover:to-red-800 text-white font-black text-lg sm:text-xl tracking-wider uppercase shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 border-4 border-rose-300 ring-4 ring-rose-500/20 animate-pulse"
              >
                <AlertOctagon className="w-8 h-8 text-white" />
                <div className="text-left">
                  <div className="text-xl sm:text-2xl leading-none">🚨 SOS EMERGENCY</div>
                  <div className="text-xs font-semibold text-rose-100 tracking-normal mt-0.5">
                    ತುರ್ತು ಸಹಾಯ / ಎಮರ್ಜೆನ್ಸಿ
                  </div>
                </div>
              </button>

              {/* VIDEO CALL FAMILY BUTTON */}
              <button
                type="button"
                onClick={handleCallFamily}
                className="py-5 px-6 sm:px-8 rounded-3xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-black text-lg sm:text-xl tracking-wide shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 border-4 border-teal-300"
              >
                <Video className="w-8 h-8 text-white" />
                <div className="text-left">
                  <div className="text-lg sm:text-xl leading-none">Family Video Call</div>
                  <div className="text-xs font-semibold text-teal-100 tracking-normal mt-0.5">
                    ಮಗನೊಂದಿಗೆ ವೀಡಿಯೊ ಕರೆ
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* NORMAL NON-EMERGENCY ASSISTANCE BAR (LARGE TOUCH TARGETS) */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-md border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800 flex items-center gap-2">
              <Smile className="w-5 h-5 text-teal-600" />
              ದೈನಂದಿನ ಸಹಾಯ / Quick Attendant Requests (Non-Emergency):
            </h3>
            {helpRequestSent && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full animate-bounce">
                ✓ Attendant Dispatched to {resident.room}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={() => handleNormalHelp('Drinking Water')}
              className="p-4 rounded-2xl bg-cyan-50 hover:bg-cyan-100 border-2 border-cyan-200 text-cyan-900 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <span className="text-2xl">💧</span>
              <span>ಕುಡಿಯುವ ನೀರು (Water)</span>
            </button>

            <button
              onClick={() => handleNormalHelp('Meal & Snack Help')}
              className="p-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 text-amber-900 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <span className="text-2xl">🍛</span>
              <span>ತಿಂಡಿ / ಊಟ (Food)</span>
            </button>

            <button
              onClick={() => handleNormalHelp('Walking & Mobility Support')}
              className="p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-900 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <span className="text-2xl">🚶</span>
              <span>ವಾಕಿಂಗ್ ಸಹಾಯ (Walk)</span>
            </button>

            <button
              onClick={handleCallDoctor}
              className="p-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 text-indigo-900 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <span className="text-2xl">🩺</span>
              <span>ಡಾಕ್ಟರ್ ಸಂಪರ್ಕ (Doctor)</span>
            </button>
          </div>
        </div>

        {/* TWO-COLUMN CORE INTERFACE: LEFT = SAATHI VOICE CARE, RIGHT = ROUTINE / VITALS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: SAATHI VOICE COMPANION */}
          <div className="lg:col-span-7 h-full">
            <SaathiAssistant
              onTriggerSOS={() => setIsSOSOpen(true)}
              onStartCall={handleCallFamily}
            />
          </div>

          {/* RIGHT COLUMN: SENIOR DAILY ROUTINE, MEALS & MEDICATIONS */}
          <div className="lg:col-span-5 space-y-6">
            {/* Daily Schedule Card */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-teal-100 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-teal-100 rounded-xl text-teal-800">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      ಇಂದಿನ ದಿನಚರಿ (Today's Routine)
                    </h3>
                    <p className="text-xs text-slate-500">Live schedule with volunteer assistance</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {resident.dailySchedule?.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border flex items-center justify-between text-xs sm:text-sm font-medium ${
                      item.done
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950 line-through opacity-75'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-teal-700">{item.time}</span>
                      <span>{item.task}</span>
                    </div>
                    {item.done && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Meals Today Card */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-amber-100 space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200">
                <div className="p-2.5 bg-amber-100 rounded-xl text-amber-800">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    ಇಂದಿನ ಊಟದ ಮೆನು (Nutritional Meals)
                  </h3>
                  <p className="text-xs text-slate-500">Pure vegetarian, low sodium Ayurvedic balanced</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <span className="font-bold text-amber-900 block mb-0.5">ತಿಂಡಿ (Breakfast):</span>
                  <p className="text-slate-700">{resident.mealsToday?.breakfast}</p>
                </div>
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <span className="font-bold text-amber-900 block mb-0.5">ಮಧ್ಯಾಹ್ನದ ಊಟ (Lunch):</span>
                  <p className="text-slate-700">{resident.mealsToday?.lunch}</p>
                </div>
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <span className="font-bold text-amber-900 block mb-0.5">ಸಂಜೆ ಕಾಫಿ (Evening Tea):</span>
                  <p className="text-slate-700">{resident.mealsToday?.snack}</p>
                </div>
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                  <span className="font-bold text-amber-900 block mb-0.5">ರಾತ್ರಿ ಊಟ (Dinner):</span>
                  <p className="text-slate-700">{resident.mealsToday?.dinner}</p>
                </div>
              </div>
            </div>

            {/* Prescribed Medications Checklist */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-indigo-100 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-indigo-100 rounded-xl text-indigo-800">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      ಮಾತ್ರೆಗಳ ನೆನಪೋಲೆ (Medication Schedule)
                    </h3>
                    <p className="text-xs text-slate-500">Supervised by floor nursing staff</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {resident.medications?.map((med, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-200 flex items-center justify-between text-xs sm:text-sm"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{med.name}</p>
                      <p className="text-slate-500 text-xs">{med.time} • For: {med.purpose}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        med.status === 'Taken'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {med.status === 'Taken' ? '✓ Taken' : 'Upcoming'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Current Vitals Mini Widget */}
            <div className="bg-white rounded-3xl p-6 shadow-xl border-2 border-cyan-100">
              <h3 className="text-base font-black text-slate-900 mb-3 flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-600" />
                ಇತ್ತೀಚಿನ ಆರೋಗ್ಯ ತಪಾಸಣೆ (Latest Health Readings):
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-teal-50 rounded-2xl border border-teal-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">BP</span>
                  <span className="text-base sm:text-lg font-black text-teal-800">{resident.vitals?.bp}</span>
                </div>
                <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Pulse</span>
                  <span className="text-base sm:text-lg font-black text-rose-800">{resident.vitals?.heartRate} bpm</span>
                </div>
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">SpO2</span>
                  <span className="text-base sm:text-lg font-black text-emerald-800">{resident.vitals?.spo2}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SOS EMERGENCY MODAL */}
      <SOSModal isOpen={isSOSOpen} onClose={() => setIsSOSOpen(false)} />
    </div>
  );
}

