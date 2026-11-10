import React from 'react';
import { Link } from 'react-router-dom';
import {
  HeartHandshake,
  Phone,
  Mail,
  MapPin,
  Heart,
  ShieldCheck,
  Bot,
  Activity,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white shadow-md">
                <HeartHandshake className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-black tracking-tight text-white">
                ElderCare<span className="text-teal-400">Connect</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Connecting hearts and caring for generations. An integrated old-age home management, volunteer mobilization, and resident care platform dedicated to dignity, safety, and affection for seniors.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-teal-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>HIPAA & Geriatric Care Standard Compliant</span>
            </div>
          </div>

          {/* Col 2: Dashboards & Role Links */}
          <div>
            <h4 className="text-white text-sm font-bold tracking-wider uppercase mb-4">
              Role Portals
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link to="/resident/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  Elderly Resident Dashboard
                </Link>
              </li>
              <li>
                <Link to="/volunteer/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <HeartHandshake className="w-3.5 h-3.5 text-blue-400" />
                  Volunteer Coordination
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                  Administrator Portal
                </Link>
              </li>
              <li>
                <Link to="/relative/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-indigo-400" />
                  Relative & Family Portal
                </Link>
              </li>
              <li>
                <Link to="/doctor/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  Doctor Healthcare Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Voice Assistant & Care Innovations */}
          <div>
            <h4 className="text-white text-sm font-bold tracking-wider uppercase mb-4">
              Care Innovations
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li className="flex items-center gap-2 text-amber-300">
                <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                <span>SAATHI Voice Care (ಕನ್ನಡ, ತುಳು, हिन्दी)</span>
              </li>
              <li>
                <span className="text-slate-400">🚨 Instant Red SOS & Emergency Dispatch</span>
              </li>
              <li>
                <span className="text-slate-400">📹 WebRTC Resident-Family Video Calls</span>
              </li>
              <li>
                <span className="text-slate-400">📊 Geriatric Health Trends & BP Charts</span>
              </li>
              <li>
                <span className="text-slate-400">🌸 Intergenerational Volunteer Activities</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Locations */}
          <div className="space-y-3">
            <h4 className="text-white text-sm font-bold tracking-wider uppercase mb-4">
              Get in Touch
            </h4>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-slate-400">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                ElderCare Campus, Kadri Hills, Mangaluru, Karnataka 575004
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-400">
              <Phone className="w-4 h-4 text-teal-400 shrink-0" />
              <span>+91 824-2210456 / +91 98451 23456</span>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-400">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <span>contact@eldercareconnect.org</span>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-8 border-t border-slate-800 text-center text-xs text-slate-500 space-y-2">
          <p>
            © {new Date().getFullYear()} ElderCareConnect. All rights reserved. Designed for elderly empowerment, compassionate volunteer coordination, and seamless family connectivity.
          </p>
          <p className="text-[11px] text-slate-600">
            Notice: SAATHI Voice Companion is designed for senior comfort, companionship, and routine coordination. For medical emergencies, use the 1-touch SOS button to alert human emergency responders.
          </p>
        </div>
      </div>
    </footer>
  );
}

