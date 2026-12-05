import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import GoogleSignInButton from '../../components/common/GoogleSignInButton';
import {
  UserCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Heart,
  Video,
} from 'lucide-react';

export default function RelativeLogin() {
  const { switchRole, addNotification, residents } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('vikram.rao@example.com');
  const [password, setPassword] = useState('Family@123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const parent = residents[0] || { name: 'Ramachandra Rao', room: 'Room 104' };

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      switchRole('relative');
      addNotification({
        type: 'success',
        title: 'Family Portal Connected',
        message: `Welcome Vikram Rao. Connected to ${parent.name}'s care desk.`,
      });
      setIsLoading(false);
      navigate('/relative/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-gradient-to-b from-indigo-50/60 via-slate-50 to-slate-100">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-indigo-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-800 via-indigo-700 to-purple-800 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mb-3 shadow-inner">
            <UserCheck className="w-9 h-9 text-indigo-300" />
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-900 mb-2">
            ಕುಟುಂಬಸ್ಥರ ಲಾಗಿನ್ • Family Care Gateway
          </span>
          <h1 className="text-2xl sm:text-3xl font-black">Family & Relative Access</h1>
          <p className="text-xs sm:text-sm text-indigo-100 mt-1">
            Check live vitals, video call your parent, and schedule campus visits
          </p>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 flex items-center gap-3">
            <img
              src={parent.photo}
              alt={parent.name}
              className="w-12 h-12 rounded-xl object-cover border-2 border-indigo-400"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[10px] uppercase font-bold text-indigo-700 tracking-wider">
                Linked Resident:
              </span>
              <p className="text-sm font-black text-slate-900 truncate">{parent.name}</p>
              <p className="text-xs text-slate-500">{parent.room}</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Relative Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 text-sm outline-none font-medium transition"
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
                  className="w-full pl-10 pr-12 py-3 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 text-sm outline-none font-medium transition"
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
              className="w-full py-3.5 rounded-2xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 active:scale-[0.99]"
            >
              <span>{isLoading ? 'Connecting...' : 'Enter Family Portal'}</span>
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
            role="relative"
            defaultProfile={{
              name: 'Vikram Rao',
              email: 'vikram.rao@example.com',
            }}
            destination="/relative/dashboard"
            label="Sign in with Google (Family)"
          />

          {/* Links */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <Link to="/login" className="text-teal-700 font-bold hover:underline">
              ← All Portals
            </Link>
            <Link to="/resident/login" className="text-teal-800 font-bold hover:underline">
              Resident Login →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
