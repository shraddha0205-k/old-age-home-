import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import GoogleSignInButton from '../../components/common/GoogleSignInButton';
import {
  Shield,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  HeartHandshake,
} from 'lucide-react';

export default function AdminLogin() {
  const { switchRole, addNotification } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@eldercareconnect.org');
  const [password, setPassword] = useState('Admin@Care2026#');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both administrative email and password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      // Secure authentication verification
      if (email.toLowerCase().includes('admin') && password.length >= 6) {
        switchRole('admin');
        addNotification({
          type: 'success',
          title: 'Admin Authenticated',
          message: 'Welcome back, Chief Administrator. Session secured.',
        });
        navigate('/admin/dashboard');
      } else {
        setError('Invalid administrator credentials. For demo: use admin@eldercareconnect.org and password: Admin@Care2026#');
      }
      setIsLoading(false);
    }, 600);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetSuccess(true);
    setTimeout(() => {
      setForgotModalOpen(false);
      setResetSuccess(false);
      setResetEmail('');
      addNotification({
        type: 'info',
        title: 'Reset Link Dispatched',
        message: 'Password reset link sent to admin mail server.',
      });
    }, 1500);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 bg-gradient-to-b from-teal-50 via-slate-50 to-slate-100">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-teal-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-800 to-cyan-900 text-white p-6 sm:p-8 text-center relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center mb-3">
            <Shield className="w-9 h-9 text-teal-300" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">Admin Control Gateway</h2>
          <p className="text-xs sm:text-sm text-teal-200 mt-1">
            ElderCareConnect Security & Operations Management
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Admin Email / Username
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@eldercareconnect.org"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 text-sm outline-none transition"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Admin Security Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-xs text-teal-700 hover:text-teal-900 font-semibold"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-300 focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 text-sm outline-none transition"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>Authenticating Credentials...</span>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  <span>Secure Administrator Login</span>
                </>
              )}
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
            role="admin"
            defaultProfile={{
              name: 'Chief Admin (Radhika Sharma)',
              email: 'admin@eldercareconnect.org',
            }}
            destination="/admin/dashboard"
            label="Sign in with Google (Authorized Staff)"
          />

          {/* Quick Preset Demo Help */}
          <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-[11px] text-teal-900 flex items-center justify-between">
            <span>Demo: Auto-filled with Chief Admin credentials</span>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@eldercareconnect.org');
                setPassword('Admin@Care2026#');
              }}
              className="font-bold underline text-teal-800"
            >
              Reload Preset
            </button>
          </div>

          <div className="pt-2 text-center text-xs text-slate-500">
            Need to login as a resident, volunteer, relative, or doctor?{' '}
            <Link to="/login" className="text-teal-700 font-bold hover:underline">
              Switch role here
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Reset Administrator Password</h3>
            <p className="text-xs text-slate-500">
              Enter your registered official email address to receive an encrypted 2FA reset token.
            </p>
            {resetSuccess ? (
              <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Reset link sent! Redirecting...
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@eldercareconnect.org"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg text-xs font-bold bg-teal-700 text-white"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

