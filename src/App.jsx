import React, { useEffect, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { useApp } from './context/useApp';

// Common Components
import AccessibilityBar from './components/common/AccessibilityBar';
import EmergencyBanner from './components/common/EmergencyBanner';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import VideoCallModal from './components/common/VideoCallModal';
import DemoRoleSwitcher from './components/common/DemoRoleSwitcher';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import VolunteerRegister from './pages/volunteer/VolunteerRegister';
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import VolunteerLogin from './pages/volunteer/VolunteerLogin';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import ResidentDashboard from './pages/resident/ResidentDashboard';
import ResidentLogin from './pages/resident/ResidentLogin';
import RelativeDashboard from './pages/relative/RelativeDashboard';
import RelativeLogin from './pages/relative/RelativeLogin';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorLogin from './pages/doctor/DoctorLogin';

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
    <div className="min-h-screen flex flex-col bg-[#faf9f6] text-stone-900 relative selection:bg-teal-700 selection:text-white">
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
      <DemoRoleSwitcher />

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

// Error boundary to prevent blank screens if a route encounters a runtime error
class PageErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-12 p-6 bg-white rounded-2xl border border-rose-200 shadow-sm text-center space-y-3">
          <h2 className="text-lg font-bold text-rose-700">Something went wrong loading this page</h2>
          <p className="text-sm text-slate-600">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' });
              window.location.href = '/';
            }}
            className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-bold hover:bg-teal-800"
          >
            Return Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <LayoutWrapper>
          <PageErrorBoundary>
            <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/resident/login" element={<ResidentLogin />} />
            <Route
              path="/resident/dashboard"
              element={
                <ProtectedRoute allowedRole="resident">
                  <ResidentDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/volunteer/login" element={<VolunteerLogin />} />
            <Route path="/volunteer/register" element={<VolunteerRegister />} />
            <Route
              path="/volunteer/dashboard"
              element={
                <ProtectedRoute allowedRole="volunteer">
                  <VolunteerDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/relative/login" element={<RelativeLogin />} />
            <Route
              path="/relative/dashboard"
              element={
                <ProtectedRoute allowedRole="relative">
                  <RelativeDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/doctor/login" element={<DoctorLogin />} />
            <Route
              path="/doctor/dashboard"
              element={
                <ProtectedRoute allowedRole="doctor">
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            {/* Fallback route */}
            <Route path="*" element={<LandingPage />} />
          </Routes>
          </PageErrorBoundary>
        </LayoutWrapper>
      </Router>
    </AppProvider>
  );
}
