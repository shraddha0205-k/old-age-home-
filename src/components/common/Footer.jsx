import React from 'react';
import { Link } from 'react-router-dom';
import {
  HeartHandshake,
  Phone,
  Mail,
  MapPin,
  Heart,
  ShieldCheck,
  Activity,
  AlertOctagon,
  Video,
  Mic,
  Users,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-300 pt-14 pb-10 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Brand & Mission */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-800 flex items-center justify-center text-white border border-teal-700">
                <HeartHandshake className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                ElderCare<span className="text-teal-400">Connect</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-400 leading-relaxed">
              An integrated old-age home coordination, volunteer mobilization, and family connectivity platform built around dignity, safety, and attentive senior care.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-teal-400 font-medium">
              <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
              <span>24/7 Assisted Living &amp; Geriatric Care</span>
            </div>
          </div>

          {/* Col 2: Dashboards & Role Links */}
          <div>
            <h4 className="text-white text-xs font-bold tracking-wider uppercase mb-4">
              Care Portals
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link to="/resident/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <Heart className="w-3.5 h-3.5 text-teal-400" />
                  Elderly Resident Portal
                </Link>
              </li>
              <li>
                <Link to="/volunteer/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-teal-400" />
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
                  <Video className="w-3.5 h-3.5 text-teal-400" />
                  Relative &amp; Family Portal
                </Link>
              </li>
              <li>
                <Link to="/doctor/dashboard" className="hover:text-teal-400 transition flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-teal-400" />
                  Doctor Healthcare Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Care Capabilities */}
          <div>
            <h4 className="text-white text-xs font-bold tracking-wider uppercase mb-4">
              Core Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-400">
              <li className="flex items-center gap-2 text-stone-200">
                <Mic className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>SAATHI Voice Companion (ಕನ್ನಡ, ತುಳು, हिन्दी)</span>
              </li>
              <li className="flex items-center gap-2">
                <AlertOctagon className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                <span>1-Tap Emergency SOS Dispatch</span>
              </li>
              <li className="flex items-center gap-2">
                <Video className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>WebRTC Resident-Family Video Calls</span>
              </li>
              <li className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>Geriatric Vitals &amp; Trend Charts</span>
              </li>
              <li className="flex items-center gap-2">
                <HeartHandshake className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                <span>Verified Volunteer Scheduling</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Locations */}
          <div className="space-y-3">
            <h4 className="text-white text-xs font-bold tracking-wider uppercase mb-4">
              Campus Desk
            </h4>
            <div className="flex items-start gap-3 text-xs sm:text-sm text-stone-400">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>
                ElderCare Campus, Kadri Hills, Mangaluru, Karnataka 575004
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-stone-400 tabular-nums">
              <Phone className="w-4 h-4 text-teal-400 shrink-0" />
              <span>+91 824-2210456 / +91 98451 23456</span>
            </div>
            <div className="flex items-center gap-3 text-xs sm:text-sm text-stone-400">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <span>contact@eldercareconnect.org</span>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-8 border-t border-stone-800 text-center text-xs text-stone-500 space-y-1.5">
          <p>
            © {new Date().getFullYear()} ElderCareConnect. Designed for elderly dignity, volunteer coordination, and family peace of mind.
          </p>
          <p className="text-[11px] text-stone-500">
            SAATHI Voice Companion supports senior comfort and daily routine coordination. For urgent medical situations, use the SOS Emergency button to alert duty staff.
          </p>
        </div>
      </div>
    </footer>
  );
}
