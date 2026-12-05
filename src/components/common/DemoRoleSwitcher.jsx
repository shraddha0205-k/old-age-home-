import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Shield,
  HeartHandshake,
  UserCheck,
  Stethoscope,
  Home,
  ChevronDown,
  AlertOctagon,
  X,
} from 'lucide-react';

export default function DemoRoleSwitcher() {
  const { currentUser, switchRole, triggerEmergency } = useApp();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const roles = [
    {
      id: 'resident',
      label: 'Elderly Resident',
      name: 'Ramachandra Rao',
      sub: 'Room 104 • Senior UI & SAATHI Voice',
      path: '/resident/dashboard',
      icon: HeartHandshake,
      color: 'bg-emerald-700 text-white',
    },
    {
      id: 'admin',
      label: 'Administrator',
      name: 'Chief Admin',
      sub: 'Approvals • SOS Control • Billing',
      path: '/admin/dashboard',
      icon: Shield,
      color: 'bg-teal-800 text-white',
    },
    {
      id: 'volunteer',
      label: 'Volunteer',
      name: 'Sneha Hegde',
      sub: 'Tasks • Schedule • Hours Log',
      path: '/volunteer/dashboard',
      icon: Users,
      color: 'bg-sky-700 text-white',
    },
    {
      id: 'relative',
      label: 'Relative / Family',
      name: 'Vikram Rao (Son)',
      sub: 'Vitals Chart • Video Call • Visits',
      path: '/relative/dashboard',
      icon: UserCheck,
      color: 'bg-amber-700 text-white',
    },
    {
      id: 'doctor',
      label: 'Doctor / Healthcare',
      name: 'Dr. Arvind Shenoy',
      sub: 'Vitals Recording • Prescriptions',
      path: '/doctor/dashboard',
      icon: Stethoscope,
      color: 'bg-stone-800 text-white',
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
      description: 'SOS alert triggered from quick portal bar.',
      relativeName: 'Vikram Rao (Son)',
      relativePhone: '+91 98451 23456',
    });
  };

  return (
    <aside
      aria-label="Portal view switcher"
      className="fixed bottom-4 right-4 z-50 flex flex-col items-end"
    >
      {isOpen && (
        <div
          role="region"
          aria-label="Portal Switcher"
          className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden"
        >
          <div className="bg-teal-900 text-white p-3.5 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-sm">Switch Portal View</h4>
              <p className="text-[11px] text-teal-200">Preview any of the 5 role workspaces</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
              aria-label="Close switcher"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2 max-h-96 overflow-y-auto">
            {roles.map((r) => {
              const Icon = r.icon;
              const isCurrent = currentUser?.role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectRole(r)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl border text-left transition ${
                    isCurrent
                      ? 'border-teal-700 bg-teal-50/70 ring-1 ring-teal-700/20'
                      : 'border-stone-200 hover:border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${r.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-900">{r.label}</span>
                      {isCurrent && (
                        <span className="text-[10px] bg-teal-800 text-white font-semibold px-1.5 py-0.5 rounded">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-teal-800 font-medium truncate">{r.name}</p>
                    <p className="text-[11px] text-stone-500 truncate">{r.sub}</p>
                  </div>
                </button>
              );
            })}

            <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  navigate('/');
                  setIsOpen(false);
                }}
                className="flex-1 py-2 px-2.5 text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <button
                type="button"
                onClick={handleSimulateSOS}
                className="py-2 px-3 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center gap-1.5 transition"
                title="Trigger an SOS alert across Admin and Relative views"
              >
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>Trigger SOS</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-stone-900 hover:bg-teal-900 text-white px-4 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all border border-stone-700"
        title="Switch between Administrator, Volunteer, Resident, Relative, and Doctor dashboards"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        <span className="text-xs font-semibold tracking-wide">
          View: <span className="text-amber-300 capitalize">{currentUser?.role || 'Guest'}</span>
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
    </aside>
  );
}
