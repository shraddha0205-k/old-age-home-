import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import {
  HeartHandshake,
  AlertOctagon,
  Menu,
  X,
  LogIn,
  LogOut,
  Heart,
} from 'lucide-react';
import SOSModal from '../emergency/SOSModal';

export default function Navbar() {
  const { currentUser, logout, emergencyAlerts } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSOSOpen, setIsSOSOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const activeEmergencies = emergencyAlerts.filter(
    (a) => a.status === 'Active' || a.status === 'Responding'
  );

  // Smooth scroll or navigate helper
  const handleSectionNav = (hash) => {
    if (location.pathname === '/') {
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${hash}`);
    }
    setMobileMenuOpen(false);
  };

  // Navigate to persona dashboard if authenticated as that role, otherwise to its private login page
  const handleRoleNav = (role, dashboardPath) => {
    if (currentUser?.role === role) {
      navigate(dashboardPath);
    } else {
      navigate(`/${role}/login`);
    }
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    const role = currentUser?.role;
    await logout();
    setMobileMenuOpen(false);
    navigate(role ? `/${role}/login` : '/login');
  };

  const isResidentActive = location.pathname.startsWith('/resident');
  const isVolunteerDashActive = location.pathname.startsWith('/volunteer/dashboard');
  const isAdminActive = location.pathname.startsWith('/admin');

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-teal-100 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-2">
            {/* Logo on the Left */}
            <Link to="/" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                <HeartHandshake className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
              </div>
              <div>
                <span className="text-lg sm:text-xl xl:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-1">
                  ElderCare<span className="text-teal-600">Connect</span>
                </span>
                <span className="block text-[9px] sm:text-[10px] uppercase font-bold tracking-widest text-teal-700">
                  Elderly Care Portal
                </span>
              </div>
            </Link>

            {/* Direct Horizontal Top Navigation Bar (No Dropdowns) */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-xs xl:text-sm font-semibold text-slate-700">
              {/* 1. Home */}
              <Link
                to="/"
                className={`px-2.5 py-1.5 rounded-xl transition ${
                  location.pathname === '/' && !location.hash
                    ? 'text-teal-700 bg-teal-50 font-bold'
                    : 'hover:text-teal-600 hover:bg-slate-50'
                }`}
              >
                Home
              </Link>

              {/* 2. About Us */}
              <button
                type="button"
                onClick={() => handleSectionNav('about')}
                className="px-2.5 py-1.5 rounded-xl transition hover:text-teal-600 hover:bg-slate-50"
              >
                About Us
              </button>

              {/* 3. Care Services */}
              <button
                type="button"
                onClick={() => handleSectionNav('services')}
                className="px-2.5 py-1.5 rounded-xl transition hover:text-teal-600 hover:bg-slate-50"
              >
                Care Services
              </button>

              {/* 4. Volunteer (Registration & Opportunities) */}
              <Link
                to="/volunteer/register"
                className={`px-2.5 py-1.5 rounded-xl transition ${
                  location.pathname === '/volunteer/register'
                    ? 'text-teal-700 bg-teal-50 font-bold'
                    : 'hover:text-teal-600 hover:bg-slate-50'
                }`}
              >
                Volunteer
              </Link>

              {/* 5. SAATHI Voice */}
              <button
                type="button"
                onClick={() => handleSectionNav('saathi')}
                className="px-2.5 py-1.5 rounded-xl transition text-teal-700 hover:text-teal-900 hover:bg-teal-50 flex items-center gap-1 font-bold"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span>SAATHI Voice</span>
              </button>

              <div className="h-5 w-px bg-slate-200 mx-1" />

              {/* 6. Resident (Direct Dashboard Link) */}
              <button
                type="button"
                onClick={() => handleRoleNav('resident', '/resident/dashboard')}
                className={`px-2.5 py-1.5 rounded-xl transition font-bold flex items-center gap-1 ${
                  isResidentActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/80'
                }`}
                title="Open Elderly Resident Dashboard"
              >
                <span>Resident</span>
              </button>

              {/* 7. Volunteer Dashboard (Direct Dashboard Link) */}
              <button
                type="button"
                onClick={() => handleRoleNav('volunteer', '/volunteer/dashboard')}
                className={`px-2.5 py-1.5 rounded-xl transition font-bold flex items-center gap-1 ${
                  isVolunteerDashActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-blue-700 bg-blue-50/70 hover:bg-blue-100/80 border border-blue-200/80'
                }`}
                title="Open Volunteer Duty Dashboard"
              >
                <span>Volunteer Dashboard</span>
              </button>

              {/* 8. Admin (Direct Dashboard Link) */}
              <button
                type="button"
                onClick={() => handleRoleNav('admin', '/admin/dashboard')}
                className={`px-2.5 py-1.5 rounded-xl transition font-bold flex items-center gap-1 ${
                  isAdminActive
                    ? 'bg-teal-800 text-white shadow-sm'
                    : 'text-teal-800 bg-teal-50/70 hover:bg-teal-100/80 border border-teal-200/80'
                }`}
                title="Open Administrator Management Dashboard"
              >
                <span>Admin</span>
              </button>
            </nav>

            {/* Right Action Buttons: SOS Help + User Profile/Login */}
            <div className="hidden sm:flex items-center gap-2 xl:gap-3 shrink-0">
              {/* 9. SOS Help Button */}
              <button
                type="button"
                onClick={() => setIsSOSOpen(true)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs xl:text-sm tracking-wide uppercase shadow-sm hover:shadow transition-all ${
                  activeEmergencies.length > 0 ? 'ring-2 ring-rose-300 animate-pulse' : ''
                }`}
                title="Immediate Emergency Assistance Button"
              >
                <AlertOctagon className="w-4 h-4" />
                <span>SOS Help</span>
                {activeEmergencies.length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-white" />
                )}
              </button>

              {/* Login / Active User Pill + Sign Out */}
              {currentUser ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        currentUser.role === 'admin'
                          ? '/admin/dashboard'
                          : currentUser.role === 'volunteer'
                          ? '/volunteer/dashboard'
                          : currentUser.role === 'relative'
                          ? '/relative/dashboard'
                          : currentUser.role === 'doctor'
                          ? '/doctor/dashboard'
                          : '/resident/dashboard'
                      )
                    }
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-teal-200 bg-teal-50/80 hover:bg-teal-100 text-teal-900 transition"
                    title={`Logged in as ${currentUser.name} (${currentUser.role})`}
                  >
                    <img
                      src={
                        currentUser.photo ||
                        'https://images.unsplash.com/photo-1544717305-2782549b5136?w=100&auto=format&fit=crop&q=80'
                      }
                      alt={currentUser.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='%230d9488' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
                      }}
                      className="w-6 h-6 rounded-full object-cover border border-teal-400"
                    />
                    <span className="text-xs font-bold capitalize max-w-[90px] truncate hidden xl:inline">
                      {currentUser.role}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-stone-600 hover:text-stone-900 transition"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </Link>
              )}
            </div>

            {/* Mobile Hamburger & SOS Button for Small Screens */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setIsSOSOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm"
              >
                <AlertOctagon className="w-4 h-4" /> SOS Help
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                aria-label="Toggle mobile menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in fade-in duration-150">
            {/* 1. Home */}
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-teal-50 hover:text-teal-700"
            >
              Home
            </Link>

            {/* 2. About Us */}
            <button
              type="button"
              onClick={() => handleSectionNav('about')}
              className="w-full text-left py-2 px-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-teal-50 hover:text-teal-700"
            >
              About Us
            </button>

            {/* 3. Care Services */}
            <button
              type="button"
              onClick={() => handleSectionNav('services')}
              className="w-full text-left py-2 px-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-teal-50 hover:text-teal-700"
            >
              Care Services
            </button>

            {/* 4. Volunteer */}
            <Link
              to="/volunteer/register"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 px-3 rounded-xl text-sm font-semibold text-slate-800 hover:bg-teal-50 hover:text-teal-700"
            >
              Volunteer
            </Link>

            {/* 5. SAATHI Voice */}
            <button
              type="button"
              onClick={() => handleSectionNav('saathi')}
              className="w-full text-left py-2 px-3 rounded-xl text-sm font-bold text-teal-700 hover:bg-teal-50 flex items-center gap-1.5"
            >
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>SAATHI Voice</span>
            </button>

            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3">
                Direct Dashboards:
              </p>

              {/* 6. Resident */}
              <button
                type="button"
                onClick={() => handleRoleNav('resident', '/resident/dashboard')}
                className="w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100"
              >
                <span>Resident</span>
                <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-normal">
                  Open
                </span>
              </button>

              {/* 7. Volunteer Dashboard */}
              <button
                type="button"
                onClick={() => handleRoleNav('volunteer', '/volunteer/dashboard')}
                className="w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-bold text-blue-800 bg-blue-50 hover:bg-blue-100"
              >
                <span>Volunteer Dashboard</span>
                <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-normal">
                  Open
                </span>
              </button>

              {/* 8. Admin */}
              <button
                type="button"
                onClick={() => handleRoleNav('admin', '/admin/dashboard')}
                className="w-full flex items-center justify-between py-2 px-3 rounded-xl text-xs font-bold text-teal-900 bg-teal-50 hover:bg-teal-100"
              >
                <span>Admin</span>
                <span className="text-[10px] bg-teal-700 text-white px-2 py-0.5 rounded-full font-normal">
                  Open
                </span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 py-2 text-center bg-teal-800 hover:bg-teal-900 text-white rounded-xl text-xs font-bold transition shadow-sm"
              >
                Portal Login
              </Link>
              {currentUser && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold transition flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* SOS Modal Dialog */}
      <SOSModal isOpen={isSOSOpen} onClose={() => setIsSOSOpen(false)} />
    </>
  );
}
