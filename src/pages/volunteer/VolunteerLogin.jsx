import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import GoogleSignInButton from '../../components/common/GoogleSignInButton';
import {
  Users,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Heart,
  CheckCircle2,
} from 'lucide-react';

export default function VolunteerLogin() {
  const { switchRole, addNotification, volunteers } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('sneha.hegde@example.com');
  const [password, setPassword] = useState('Volunteer@123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const defaultVolunteer = volunteers[0] || {
    name: 'Sneha Hegde',
    email: 'sneha.hegde@example.com',
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      switchRole('volunteer');
      addNotification({
        type: 'success',
        title: 'Volunteer Authenticated',
        message: `Welcome back, ${defaultVolunteer.name}. Your active care duties are ready.`,
      });
      setIsLoading(false);
      navigate('/volunteer/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-gradient-to-b from-blue-50/60 via-slate-50 to-slate-100">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-blue-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-teal-700 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mb-3 shadow-inner">
            <Users className="w-9 h-9 text-blue-200" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-900 mb-2">
            ಸ್ವಯಂಸೇವಕರ ಲಾಗಿನ್ • Volunteer Duty Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Volunteer Sign-In</h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">
            Accept tasks, record attendance streaks, and care for seniors
          </p>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Volunteer Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 text-sm outline-none font-medium transition"
                  placeholder="name@example.com"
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
                  className="w-full pl-10 pr-12 py-3 rounded-2xl border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 text-sm outline-none font-medium transition"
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
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In as Volunteer'}</span>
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
            role="volunteer"
            defaultProfile={{
              name: defaultVolunteer.name,
              email: defaultVolunteer.email,
              photo: defaultVolunteer.photo,
            }}
            destination="/volunteer/dashboard"
            label="Sign in with Google (Volunteer)"
          />

          {/* Links */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/login" className="text-teal-700 font-bold hover:underline">
              ← All Portals
            </Link>
            <Link to="/volunteer/register" className="text-blue-700 font-bold hover:underline">
              New Volunteer? Apply Here →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
