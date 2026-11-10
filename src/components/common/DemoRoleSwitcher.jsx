import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  Shield,
  HeartHandshake,
  UserCheck,
  Stethoscope,
  Home,
  ChevronDown,
  Sparkles,
  HelpCircle,
  Eye,
} from 'lucide-react';

export default function DemoRoleSwitcher() {
  const { currentUser, switchRole, triggerEmergency } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const roles = [
    {
      id: 'resident',
      label: 'Elderly Resident',
      name: 'Ramachandra Rao',
      sub: 'Room 104 • Big UI • SAATHI Voice',
      path: '/resident/dashboard',
      icon: HeartHandshake,
      color: 'bg-emerald-600 text-white',
    },
    {
      id: 'admin',
      label: 'Administrator',
      name: 'Chief Admin',
      sub: 'Approvals • SOS Control • Finance',
      path: '/admin/dashboard',
      icon: Shield,
      color: 'bg-teal-700 text-white',
    },
    {
      id: 'volunteer',
      label: 'Volunteer',
      name: 'Sneha Hegde',
      sub: 'Tasks • Schedule • Hours Tracker',
      path: '/volunteer/dashboard',
      icon: Users,
      color: 'bg-blue-600 text-white',
    },
    {
      id: 'relative',
      label: 'Relative / Family',
      name: 'Vikram Rao (Son)',
      sub: 'Vitals Chart • Video Call • Visits',
      path: '/relative/dashboard',
      icon: UserCheck,
      color: 'bg-indigo-600 text-white',
    },
    {
      id: 'doctor',
      label: 'Doctor / Healthcare',
      name: 'Dr. Arvind Shenoy',
      sub: 'Vitals Recording • Prescriptions',
      path: '/doctor/dashboard',
      icon: Stethoscope,
      color: 'bg-cyan-700 text-white',
    },
  ];

  const handleSelectRole = (role) => {
    switchRole(role.id);
    navigate(role.path);
    setIsOpen(false);
  };

  const handleSimulateSOS = () => {
    triggerEmergency({
      residentId: 'res-1',
      residentName: 'Ramachandra Rao',
      room: 'Room 104 (Lotus Wing)',
      type: 'Fall or injury',
      description: 'Test SOS broadcast initiated from Quick Role bar.',
      relativeName: 'Vikram Rao (Son)',
      relativePhone: '+91 98451 23456',
    });
  };

  return (
    <aside
      aria-label="Demo role switcher and quick test controls"
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end"
    >
      {isOpen && (
        <div
          role="region"
          aria-label="Demo Persona Switcher"
          className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-teal-100 overflow-hidden transform transition-all animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <div className="bg-gradient-to-r from-teal-700 to-cyan-800 text-white p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <div>
                <h4 className="font-bold text-sm">Demo Persona Switcher</h4>
                <p className="text-[11px] text-teal-100">Switch any of the 5 user roles instantly</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white text-xs px-2 py-1 rounded bg-white/10"
            >
              ✕ Close
            </button>
          </div>

          <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
            {roles.map((r) => {
              const Icon = r.icon;
              const isCurrent = currentUser?.role === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => handleSelectRole(r)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition ${
                    isCurrent
                      ? 'border-teal-500 bg-teal-50 shadow-sm ring-2 ring-teal-500/20'
                      : 'border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`p-2.5 rounded-xl ${r.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs text-slate-900">{r.label}</span>
                      {isCurrent && (
                        <span className="text-[10px] bg-teal-600 text-white font-bold px-1.5 py-0.5 rounded">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-teal-700 font-medium truncate">{r.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{r.sub}</p>
                  </div>
                </button>
              );
            })}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                onClick={() => {
                  navigate('/');
                  setIsOpen(false);
                }}
                className="flex-1 py-1.5 px-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center justify-center gap-1.5"
              >
                <Home className="w-3.5 h-3.5" /> Landing Page
              </button>
              <button
                onClick={handleSimulateSOS}
                className="py-1.5 px-2.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1"
                title="Simulate immediate SOS siren and alert across Admin & Relatives"
              >
                🚨 Test SOS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 bg-gradient-to-r from-teal-700 to-cyan-800 text-white px-4 py-2.5 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all border-2 border-white/80"
        title="Switch between Administrator, Volunteer, Resident, Relative, and Doctor dashboards"
      >
        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-xs font-bold tracking-wide uppercase">
          Persona: <span className="text-amber-300 capitalize">{currentUser?.role || 'Guest'}</span>
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
    </aside>
  );
}

