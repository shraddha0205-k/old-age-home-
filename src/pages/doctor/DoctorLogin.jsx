import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import GoogleSignInButton from '../../components/common/GoogleSignInButton';
import {
  Stethoscope,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Shield,
  Activity,
} from 'lucide-react';

export default function DoctorLogin() {
  const { switchRole, addNotification, doctors } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('dr.shenoy@eldercareconnect.org');
  const [password, setPassword] = useState('Doctor@123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const doc = doctors[0] || {
    name: 'Dr. Arvind Shenoy',
    specialty: 'Chief Geriatric Physician',
    email: 'dr.shenoy@eldercareconnect.org',
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      switchRole('doctor');
      addNotification({
        type: 'success',
        title: 'Doctor Authenticated',
        message: `Welcome, ${doc.name}. Clinical rounds workspace loaded.`,
      });
      setIsLoading(false);
      navigate('/doctor/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-gradient-to-b from-cyan-50/60 via-slate-50 to-slate-100">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-cyan-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-800 via-teal-700 to-slate-800 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mb-3 shadow-inner">
            <Stethoscope className="w-9 h-9 text-cyan-300" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-900 mb-2">
            ವೈದ್ಯಕೀಯ ಲಾಗಿನ್ • Healthcare Provider Gateway
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Doctor Sign-In</h1>
          <p className="text-xs sm:text-sm text-cyan-100 mt-1">
            Record clinical vitals, prescribe medications & teleconsult
          </p>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-teal-800 text-white flex items-center justify-center">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-black text-slate-900 truncate">{doc.name}</p>
              <p className="text-xs text-cyan-800 font-semibold">{doc.specialty}</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Doctor Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-500/10 text-sm outline-none font-medium transition"
                  placeholder="doctor@eldercareconnect.org"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 rounded-2xl border border-slate-200 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-500/10 text-sm outline-none font-medium transition"
                  placeholder="••••••••"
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
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <span>{isLoading ? 'Verifying Credentials...' : 'Sign In as Doctor'}</span>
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

          {/* Google Firebase Sign In */}
          <GoogleSignInButton
            role="doctor"
            defaultProfile={{
              name: doc.name,
              email: doc.email,
            }}
            destination="/doctor/dashboard"
            label="Sign in with Google (Doctor)"
          />

          {/* Links */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/login" className="text-teal-700 font-bold hover:underline">
              ← All Portals
            </Link>
            <Link to="/admin/login" className="text-teal-800 font-bold hover:underline">
              Admin Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
