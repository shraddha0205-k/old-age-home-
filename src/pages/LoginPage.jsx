import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  HeartHandshake,
  Users,
  Shield,
  UserCheck,
  Stethoscope,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function LoginPage() {
  const { switchRole, addNotification } = useApp();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState('resident');
  const [email, setEmail] = useState('ramachandra@eldercare.org');
  const [password, setPassword] = useState('Resident@123');
  const [showPassword, setShowPassword] = useState(false);

  const rolePresets = [
    {
      id: 'resident',
      title: 'Elderly Resident',
      email: 'ramachandra@eldercare.org',
      pass: 'Resident@123',
      dest: '/resident/dashboard',
      icon: HeartHandshake,
      color: 'bg-emerald-600',
    },
    {
      id: 'volunteer',
      title: 'Volunteer',
      email: 'sneha.hegde@example.com',
      pass: 'Volunteer@123',
      dest: '/volunteer/dashboard',
      icon: Users,
      color: 'bg-blue-600',
    },
    {
      id: 'admin',
      title: 'Administrator',
      email: 'admin@eldercareconnect.org',
      pass: 'Admin@Care2026#',
      dest: '/admin/dashboard',
      icon: Shield,
      color: 'bg-teal-700',
    },
    {
      id: 'relative',
      title: 'Relative / Family',
      email: 'vikram.rao@example.com',
      pass: 'Family@123',
      dest: '/relative/dashboard',
      icon: UserCheck,
      color: 'bg-indigo-600',
    },
    {
      id: 'doctor',
      title: 'Doctor / Healthcare',
      email: 'dr.shenoy@eldercareconnect.org',
      pass: 'Doctor@123',
      dest: '/doctor/dashboard',
      icon: Stethoscope,
      color: 'bg-cyan-700',
    },
  ];

  const handleSelectRole = (roleItem) => {
    setSelectedRole(roleItem.id);
    setEmail(roleItem.email);
    setPassword(roleItem.pass);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const roleConfig = rolePresets.find((r) => r.id === selectedRole);
    switchRole(selectedRole);
    addNotification({
      type: 'success',
      title: 'Login Successful',
      message: `Signed in as ${roleConfig.title}`,
    });
    navigate(roleConfig.dest);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-gradient-to-b from-teal-50/50 via-slate-50 to-slate-100">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-teal-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-700 to-cyan-800 text-white p-6 sm:p-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold text-amber-300 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Role-Based Authentication Portal
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">ElderCareConnect Sign-In</h2>
          <p className="text-xs sm:text-sm text-teal-100 mt-1">
            Select your account profile to access your personalized dashboard
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Role selector tiles */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
              Select Your Role:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {rolePresets.map((r) => {
                const Icon = r.icon;
                const isSelected = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRole(r)}
                    className={`p-3 rounded-2xl border text-left transition flex items-center gap-2.5 ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-500/20 font-bold text-teal-950 shadow-sm'
                        : 'border-slate-200 hover:border-teal-300 text-slate-700'
                    }`}
                  >
                    <div className={`p-2 rounded-xl text-white ${r.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs">{r.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email / Username</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-teal-600 text-sm outline-none font-medium"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-300 focus:border-teal-600 text-sm outline-none font-medium"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              <span>Access {rolePresets.find((r) => r.id === selectedRole)?.title} Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Registration link */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>New volunteer?</span>
            <Link
              to="/volunteer/register"
              className="text-teal-700 font-bold hover:underline"
            >
              Register here as Volunteer →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

