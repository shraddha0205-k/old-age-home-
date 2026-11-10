import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Common Components
import AccessibilityBar from './components/common/AccessibilityBar';
import EmergencyBanner from './components/common/EmergencyBanner';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import VideoCallModal from './components/common/VideoCallModal';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import VolunteerRegister from './pages/volunteer/VolunteerRegister';
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ResidentDashboard from './pages/resident/ResidentDashboard';
import RelativeDashboard from './pages/relative/RelativeDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';

// Helper component to synchronize body accessibility classes & scroll to top on navigation
function LayoutWrapper({ children }) {
  const { fontScale, highContrast, notifications, dismissNotification } = useApp();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    document.body.className = '';
    document.body.classList.add(`font-scale-${fontScale}`);
    if (highContrast) {
      document.body.classList.add('high-contrast-mode');
    }
  }, [fontScale, highContrast]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 relative selection:bg-teal-500 selection:text-white">
      {/* Accessibility & Emergency Broadcasts */}
      <AccessibilityBar />
      <EmergencyBanner />
      <Navbar />

      {/* Main Routed Page Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Global Overlays */}
      <Footer />
      <VideoCallModal />

      {/* Floating Toast Notification Stack (Empty on load, auto-dismissing on user action) */}
      {notifications.length > 0 && (
        <aside
          aria-live="polite"
          aria-label="Live toast notifications"
          className="fixed top-24 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
        >
          {notifications.slice(0, 3).map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-2xl shadow-xl border text-xs sm:text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-300 pointer-events-auto ${
                n.type === 'danger'
                  ? 'bg-rose-700 text-white border-rose-500 shadow-rose-950/20'
                  : n.type === 'success'
                  ? 'bg-emerald-700 text-white border-emerald-500 shadow-emerald-950/20'
                  : 'bg-slate-900 text-white border-slate-700 shadow-slate-950/20'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs uppercase tracking-wider opacity-90">
                  {n.title}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] opacity-70 font-mono">{n.time}</span>
                  <button
                    onClick={() => dismissNotification(n.id)}
                    className="text-white/70 hover:text-white text-xs px-1 hover:bg-white/20 rounded"
                    title="Dismiss"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <p className="mt-1 leading-snug">{n.message}</p>
            </div>
          ))}
        </aside>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <LayoutWrapper>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/volunteer/register" element={<VolunteerRegister />} />
            <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/resident/dashboard" element={<ResidentDashboard />} />
            <Route path="/relative/dashboard" element={<RelativeDashboard />} />
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            {/* Fallback route */}
            <Route path="*" element={<LandingPage />} />
          </Routes>
        </LayoutWrapper>
      </Router>
    </AppProvider>
  );
}
