import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/useApp';
import GoogleSignInButton from '../components/common/GoogleSignInButton';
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
  ExternalLink,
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
      dedicatedLogin: '/resident/login',
      icon: HeartHandshake,
      color: 'bg-emerald-600',
      badge: 'Senior UI & Voice',
    },
    {
      id: 'volunteer',
      title: 'Volunteer',
      email: 'sneha.hegde@example.com',
      pass: 'Volunteer@123',
      dest: '/volunteer/dashboard',
      dedicatedLogin: '/volunteer/login',
      icon: Users,
      color: 'bg-blue-600',
      badge: 'Tasks & Hours',
    },
    {
      id: 'admin',
      title: 'Administrator',
      email: 'admin@eldercareconnect.org',
      pass: 'Admin@Care2026#',
      dest: '/admin/dashboard',
      dedicatedLogin: '/admin/login',
      icon: Shield,
      color: 'bg-teal-700',
      badge: 'Operations & SOS',
    },
    {
      id: 'relative',
      title: 'Relative / Family',
      email: 'vikram.rao@example.com',
      pass: 'Family@123',
      dest: '/relative/dashboard',
      dedicatedLogin: '/relative/login',
      icon: UserCheck,
      color: 'bg-indigo-600',
      badge: 'Vitals & Video Call',
    },
    {
      id: 'doctor',
      title: 'Doctor / Healthcare',
      email: 'dr.shenoy@eldercareconnect.org',
      pass: 'Doctor@123',
      dest: '/doctor/dashboard',
      dedicatedLogin: '/doctor/login',
      icon: Stethoscope,
      color: 'bg-cyan-700',
      badge: 'Clinical Rounds',
    },
  ];

  const currentRoleConfig = rolePresets.find((r) => r.id === selectedRole) || rolePresets[0];

  const handleSelectRole = (roleItem) => {
    setSelectedRole(roleItem.id);
    setEmail(roleItem.email);
    setPassword(roleItem.pass);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    switchRole(selectedRole);
    addNotification({
      type: 'success',
      title: 'Login Successful',
      message: `Signed in as ${currentRoleConfig.title}`,
    });
    navigate(currentRoleConfig.dest);
  };

  return (
    <div className="min-h-[85vh] py-10 px-4 bg-gradient-to-b from-teal-50/50 via-slate-50 to-slate-100 flex flex-col items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-100 text-teal-800 text-xs font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            ElderCareConnect Multi-Persona Access
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Choose Your Dedicated Persona Gateway
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            Each role features customized security, accessibility settings, and tailored operational dashboards
          </p>
        </div>

        {/* 5 Persona Portal Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {rolePresets.map((r) => {
            const Icon = r.icon;
            const isSelected = selectedRole === r.id;
            return (
              <div
                key={r.id}
                className={`p-4 rounded-3xl border-2 transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-teal-600 bg-white shadow-xl ring-4 ring-teal-500/10 scale-105'
                    : 'border-slate-200 bg-white/80 hover:border-teal-300 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-3 rounded-2xl text-white ${r.color} shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {r.badge}
                    </span>
                  </div>
                  <h3 className="font-black text-sm text-slate-900">{r.title}</h3>
                  <p className="text-[11px] text-slate-500 font-mono truncate mt-0.5">{r.email.split('@')[0]}</p>
                </div>

                <div className="pt-4 mt-3 border-t border-slate-100 space-y-1.5">
                  <Link
                    to={r.dedicatedLogin}
                    className="w-full py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
                  >
                    <span>Dedicated Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleSelectRole(r)}
                    className={`w-full py-1.5 px-2 rounded-xl text-xs font-semibold transition ${
                      isSelected ? 'bg-teal-50 text-teal-800' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {isSelected ? '✓ Selected' : 'Quick Select'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Master Quick Login Box */}
        <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl border border-teal-100 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-700 to-cyan-800 text-white p-6 text-center">
            <h2 className="text-xl sm:text-2xl font-black">
              Sign In as {currentRoleConfig.title}
            </h2>
            <p className="text-xs text-teal-100 mt-1">
              Authenticate using credentials or your Google Account via Firebase
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email / Username
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm outline-none font-medium transition"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 text-sm outline-none font-medium transition"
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
                className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <span>Access {currentRoleConfig.title} Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Or Sign In With Google
              </span>
            </div>

            {/* Google Firebase Sign In Button */}
            <GoogleSignInButton
              role={selectedRole}
              defaultProfile={{
                name: currentRoleConfig.title,
                email: currentRoleConfig.email,
              }}
              destination={currentRoleConfig.dest}
              label={`Sign in with Google (${currentRoleConfig.title})`}
            />

            {/* Dedicated Login Link for current role */}
            <div className="pt-2 text-center text-xs text-slate-500">
              Prefer full dedicated screen?{' '}
              <Link to={currentRoleConfig.dedicatedLogin} className="text-teal-700 font-bold hover:underline">
                Open dedicated {currentRoleConfig.title} page →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
