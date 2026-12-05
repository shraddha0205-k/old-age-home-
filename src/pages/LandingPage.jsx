import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/useApp';
import heroElderlyCare from '../assets/hero-elderly-care.jpg';
import {
  HeartHandshake,
  Users,
  Shield,
  Heart,
  Activity,
  AlertOctagon,
  PhoneCall,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Video,
  ChevronRight,
  Send,
  MessageCircle,
  UserCheck,
  Volume2,
  BookOpen,
  Footprints,
  Gamepad2,
  Music,
  Mic,
  Stethoscope,
} from 'lucide-react';
import SOSModal from '../components/emergency/SOSModal';

export default function LandingPage() {
  const { currentUser } = useApp();
  const navigate = useNavigate();

  const handleOpenPersona = (role, dashboardPath) => {
    if (currentUser?.role === role) {
      navigate(dashboardPath);
    } else {
      navigate(`/${role}/login`);
    }
  };

  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const [demoQuery, setDemoQuery] = useState('ಯೆಂಕ್ ನೀರ್ ಬೋಡು');
  const [demoResponse, setDemoResponse] = useState(
    'ಆಂಡ್ ಅಜ್ಜಾ! ಕೇರ್‌ಟೇಕರ್ ರಾಜುಗ್ ಪಂತೆ. ಇತ್ತೆನೇ ನಿಕ್ಲೆಗ್ ಶುದ್ಧ ನೀರ್ ಕೊರ್ಪೆರ್. ಆರಾಮೊಡು ಕುಲ್ಲೊಲಿ.'
  );

  const sampleVoicePrompts = [
    {
      label: 'Tulu: Water Request (ಯೆಂಕ್ ನೀರ್ ಬೋಡು)',
      query: 'ಯೆಂಕ್ ನೀರ್ ಬೋಡು',
      res: 'ಆಂಡ್ ಅಜ್ಜಾ! ಕೇರ್‌ಟೇಕರ್ ರಾಜುಗ್ ಪಂತೆ. ಇತ್ತೆನೇ ನಿಕ್ಲೆಗ್ ಶುದ್ಧ ನೀರ್ ಕೊರ್ಪೆರ್. ಆರಾಮೊಡು ಕುಲ್ಲೊಲಿ.',
      lang: 'tcy',
    },
    {
      label: 'Tulu: Call Family (ಎನ್ನ ಮಗಗ್ ಫೋನ್ ಮಲ್ಪುಲೆ)',
      query: 'ಎನ್ನ ಮಗಗ್ ಫೋನ್ ಮಲ್ಪುಲೆ',
      res: 'ಈರೆನ ಮಗೆ ವಿಕ್ರಮಗ್ ಸಂದೇಶ ಕಡಪುಡುದೆ. ವೀಡಿಯೊ ಕಾಲ್ ಬಟನ್ ಒತ್ತ್‌ದ್ ಪಾತೆರೊಲಿ.',
      lang: 'tcy',
    },
    {
      label: 'Tulu: Today’s Meals (ಇನಿತ ವನಸ್ ದಾದ?)',
      query: 'ಇನಿತ ವನಸ್ ದಾದ ಉಂಡು?',
      res: 'ಇನಿತ ಮಧ್ಯಾಹ್ನದ ವನಸ್ ಒಂಜಿ ಗಂಟೆಗ್: ಕುಚಲಕ್ಕಿ ನುಪ್ಪು, ಪಲ್ಯ, ಸಾರ್ ಬೊಕ್ಕ ತೈರ್.',
      lang: 'tcy',
    },
    {
      label: 'Kannada: Water Request (ನನಗೆ ನೀರು ಬೇಕು)',
      query: 'ನನಗೆ ನೀರು ಬೇಕು',
      res: 'ಖಂಡಿತ ಅಜ್ಜಾ! ಕೇರ್‌ಟೇಕರ್ ರಾಜು ಅವರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಅವರು ಈಗಲೇ ಶುದ್ಧ ನೀರನ್ನು ತರುತ್ತಿದ್ದಾರೆ.',
      lang: 'kn',
    },
    {
      label: 'Hindi: Water Request (मुझे पानी चाहिए)',
      query: 'मुझे पानी चाहिए',
      res: 'जी बिल्कुल! मैंने केयरटेकर को सूचित कर दिया है। वह तुरंत आपके कमरे में पानी लेकर आ रहे हैं।',
      lang: 'hi',
    },
  ];

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, []);

  const handleTestPrompt = (prompt) => {
    setDemoQuery(prompt.query || prompt.label);
    setDemoResponse(prompt.res);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utterance = new SpeechSynthesisUtterance(prompt.res);
        const voices = window.speechSynthesis.getVoices();
        const targetLang = prompt.lang === 'hi' ? 'hi-IN' : 'kn-IN';
        let voice = voices.find(
          (v) => v.lang === targetLang || v.lang.toLowerCase() === targetLang.toLowerCase()
        );
        if (!voice) {
          voice = voices.find((v) => v.lang.startsWith(targetLang.slice(0, 2)));
        }
        if (!voice && targetLang === 'kn-IN') {
          voice = voices.find((v) => v.lang.startsWith('hi') || v.lang.includes('Hindi'));
        }
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = targetLang;
        }
        utterance.rate = 0.85;
        utterance.pitch = 1.02;
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('Speech error:', err);
      }
    }
  };

  const rolePortals = [
    {
      role: 'resident',
      path: '/resident/dashboard',
      title: 'Elderly Resident',
      subtitle: 'Senior-Accessible UI',
      desc: 'Large touch targets, high-contrast display, SAATHI voice assistant in Kannada, Tulu, Hindi & English, and 1-tap SOS.',
      icon: HeartHandshake,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      btn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    },
    {
      role: 'volunteer',
      path: '/volunteer/dashboard',
      title: 'Volunteer',
      subtitle: 'Tasks & Attendance',
      desc: 'Accept reading and walking duties, log service hours, view assigned elders, and check upcoming community events.',
      icon: Users,
      accent: 'text-sky-700 bg-sky-50 border-sky-200',
      btn: 'bg-sky-700 hover:bg-sky-800 text-white',
    },
    {
      role: 'admin',
      path: '/admin/dashboard',
      title: 'Administrator',
      subtitle: 'Operations & SOS Desk',
      desc: 'Review volunteer applications, assign caregivers, manage resident profiles, monitor SOS alerts, and track billing.',
      icon: Shield,
      accent: 'text-teal-800 bg-teal-50 border-teal-200',
      btn: 'bg-teal-800 hover:bg-teal-900 text-white',
    },
    {
      role: 'relative',
      path: '/relative/dashboard',
      title: 'Relatives & Family',
      subtitle: 'Health Trends & Visits',
      desc: 'Follow 7-day BP, SpO2, and heart-rate trends, start video calls with parents, schedule visits, and settle invoices.',
      icon: UserCheck,
      accent: 'text-amber-800 bg-amber-50 border-amber-200',
      btn: 'bg-amber-700 hover:bg-amber-800 text-white',
    },
    {
      role: 'doctor',
      path: '/doctor/dashboard',
      title: 'Doctor & Medical',
      subtitle: 'Geriatric Rounds',
      desc: 'Record clinical vitals, review chronic conditions and allergies, log consultation notes, and run teleconsultations.',
      icon: Stethoscope,
      accent: 'text-stone-800 bg-stone-100 border-stone-300',
      btn: 'bg-stone-800 hover:bg-stone-900 text-white',
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-800 flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative bg-white pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold">
                <HeartHandshake className="w-4 h-4 text-teal-700" />
                <span>Assisted Living &amp; Volunteer Coordination Portal</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-stone-900 tracking-tight leading-[1.12]">
                Connecting Hearts,{' '}
                <span className="text-teal-800">
                  Caring for Generations
                </span>
              </h1>

              <p className="text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                A thoughtful, voice-first care coordination portal for senior residents, assisted living staff, doctors, volunteers, and families—with native Kannada, Tulu, Hindi, and English support.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <Link
                  to="/volunteer/register"
                  className="px-6 py-3.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-semibold text-sm sm:text-base shadow-sm hover:shadow transition-all flex items-center gap-2"
                >
                  <Users className="w-4 h-4" />
                  <span>Become a Volunteer</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleOpenPersona('resident', '/resident/dashboard')}
                  className="px-6 py-3.5 rounded-xl bg-stone-50 hover:bg-stone-100 text-stone-900 border border-stone-300 font-semibold text-sm sm:text-base transition-all flex items-center gap-2"
                >
                  <Heart className="w-4 h-4 text-teal-700" />
                  <span>Open Resident Portal</span>
                </button>

                <a
                  href="#saathi"
                  className="px-5 py-3.5 rounded-xl text-teal-900 hover:bg-teal-50 font-semibold text-sm flex items-center gap-1.5 transition"
                >
                  <span>Try SAATHI Voice</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Grounded Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-stone-200 text-left">
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-stone-900 tabular-nums">5 Portals</div>
                  <div className="text-xs text-stone-500 mt-0.5">Role-tailored care workspaces</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-teal-800 tabular-nums">4 Languages</div>
                  <div className="text-xs text-stone-500 mt-0.5">Kannada, Tulu, Hindi &amp; English</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold text-stone-900 tabular-nums">24/7 SOS</div>
                  <div className="text-xs text-stone-500 mt-0.5">Direct nursing &amp; family alerts</div>
                </div>
              </div>
            </div>

            {/* Right Column: Editorial Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-lg border border-stone-200 bg-white">
                <img
                  src={heroElderlyCare}
                  alt="Elderly grandmother and caring young volunteer sharing a warm conversation"
                  className="w-full h-80 sm:h-96 object-cover object-top"
                />
                <div className="p-5 bg-white border-t border-stone-100">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800">
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-stone-900 text-sm">
                          Afternoon Companionship Session
                        </h4>
                        <p className="text-xs text-stone-500">
                          Volunteer Sneha with Shanthamma Amma
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      In Session
                    </span>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Volume2 className="w-4 h-4 text-teal-700" />
                      SAATHI Voice Companion Ready
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSOSOpen(true)}
                      className="px-3 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100 transition"
                    >
                      SOS Alert
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FIVE USER ROLES SECTION */}
      <section className="py-16 bg-[#faf9f6] border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-xs font-bold text-teal-800 uppercase tracking-widest mb-2">
              Role-Based Workspaces
            </h2>
            <h3 className="text-3xl font-extrabold text-stone-900 sm:text-4xl tracking-tight">
              Five Dedicated Portals for Every Care Role
            </h3>
            <p className="text-stone-600 mt-2.5 text-base">
              Each resident, volunteer, family member, doctor, and administrator has a focused interface tailored to their daily responsibilities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {rolePortals.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="rounded-2xl border border-stone-200 bg-white p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${item.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-base text-stone-900">
                      {item.title}
                    </h4>
                    <p className="text-xs text-stone-500 font-medium mb-3">
                      {item.subtitle}
                    </p>
                    <p className="text-xs text-stone-600 leading-relaxed mb-5">
                      {item.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenPersona(item.role, item.path)}
                    className={`w-full py-2.5 px-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-1 transition ${item.btn}`}
                  >
                    <span>{currentUser?.role === item.role ? 'Open Portal' : 'Sign In to Portal'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. ABOUT & CARE SERVICES */}
      <section id="about" className="py-16 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-800">
              About ElderCareConnect
            </span>
            <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">
              Built Around Senior Comfort and Family Trust
            </h2>
            <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
              Many seniors find small touchscreens and English-only menus exhausting. ElderCareConnect pairs high-contrast, large-target layouts with regional voice support so residents stay independent while families and doctors stay informed.
            </p>
          </div>

          <div id="services" className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#faf9f6] border border-stone-200 space-y-2">
              <Stethoscope className="w-5 h-5 text-teal-800" />
              <h3 className="font-bold text-stone-900 text-base">Geriatric Healthcare</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Daily vitals tracking (BP, pulse, SpO2, blood sugar), allergy alerts, and doctor consultation notes.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#faf9f6] border border-stone-200 space-y-2">
              <Users className="w-5 h-5 text-teal-800" />
              <h3 className="font-bold text-stone-900 text-base">Volunteer Mobilization</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Structured onboarding, resident pairing, daily reading or walking tasks, and service-hour tracking.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#faf9f6] border border-stone-200 space-y-2">
              <AlertOctagon className="w-5 h-5 text-rose-600" />
              <h3 className="font-bold text-stone-900 text-base">1-Tap SOS Response</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Immediate nurse station siren, admin triage log, and emergency family notification.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#faf9f6] border border-stone-200 space-y-2">
              <Video className="w-5 h-5 text-teal-800" />
              <h3 className="font-bold text-stone-900 text-base">Family Video Calls &amp; Visits</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Browser-based video calling, campus visit slot booking, and transparent monthly fee invoices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SAATHI INTERACTIVE VOICE PREVIEW */}
      <section id="saathi" className="py-16 bg-teal-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-900 border border-teal-700 text-teal-200 text-xs font-semibold">
              <Mic className="w-3.5 h-3.5 text-amber-400" />
              Zero-Typing Senior Voice Companion
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              SAATHI: Native Dialect Voice Care
            </h2>
            <p className="text-teal-100/90 text-sm sm:text-base leading-relaxed">
              Residents can speak naturally in Kannada, Tulu, Hindi, or English to request water, check lunch menus, ask about doctor visits, or call family—with calm audio playback.
            </p>

            <div className="pt-2 flex flex-wrap gap-2">
              {sampleVoicePrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleTestPrompt(p)}
                  className="px-3.5 py-2 rounded-xl bg-teal-900/80 hover:bg-teal-800 border border-teal-700 text-xs font-semibold text-teal-50 transition text-left"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-stone-900/90 border border-teal-800 p-6 space-y-4 shadow-lg">
              <div className="flex items-center justify-between text-xs text-teal-300 border-b border-stone-800 pb-3">
                <span className="font-semibold flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-amber-400" />
                  SAATHI Live Voice Preview
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenPersona('resident', '/resident/dashboard')}
                  className="text-amber-300 hover:underline font-semibold"
                >
                  Open Full Assistant →
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-teal-900/60 border border-teal-800 text-sm text-teal-50">
                  <span className="text-[11px] uppercase tracking-wider text-teal-300 block mb-1 font-semibold">
                    Resident Query
                  </span>
                  {demoQuery}
                </div>
                <div className="p-3.5 rounded-xl bg-stone-800 border border-stone-700 text-sm text-stone-100">
                  <span className="text-[11px] uppercase tracking-wider text-amber-300 block mb-1 font-semibold">
                    SAATHI Response
                  </span>
                  {demoResponse}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. VOLUNTEER ACTIVITIES */}
      <section className="py-16 bg-white border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-800">
              Community Engagement
            </span>
            <h2 className="text-3xl font-extrabold text-stone-900 mt-2 tracking-tight">
              Meaningful Volunteer Activities
            </h2>
            <p className="text-stone-600 mt-2.5 text-sm sm:text-base">
              Flexible schedules for students, working professionals, and community members to spend quality time with elders.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-stone-200 text-center space-y-2.5">
              <div className="w-11 h-11 mx-auto rounded-xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-stone-900 text-base">Reading Books &amp; News</h4>
              <p className="text-xs text-stone-600">Share morning newspapers, Kannada literature, and uplifting stories.</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-stone-200 text-center space-y-2.5">
              <div className="w-11 h-11 mx-auto rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                <Footprints className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-stone-900 text-base">Morning Garden Walks</h4>
              <p className="text-xs text-stone-600">Offer steady companionship during gentle morning and evening strolls.</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-stone-200 text-center space-y-2.5">
              <div className="w-11 h-11 mx-auto rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-stone-900 text-base">Chess &amp; Board Games</h4>
              <p className="text-xs text-stone-600">Keep minds active with relaxed carrom, chess, and memory games.</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#faf9f6] border border-stone-200 text-center space-y-2.5">
              <div className="w-11 h-11 mx-auto rounded-xl bg-teal-50 border border-teal-200 text-teal-800 flex items-center justify-center">
                <Music className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-stone-900 text-base">Festivals &amp; Bhajans</h4>
              <p className="text-xs text-stone-600">Celebrate Deepavali, Kannada Rajyotsava, and birthdays together.</p>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/volunteer/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-semibold text-sm sm:text-base shadow-sm transition"
            >
              <Calendar className="w-4 h-4" />
              <span>Apply as a Volunteer</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. CONTACT FORM */}
      <section id="contact" className="py-16 bg-[#faf9f6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-800">
                Reach Out
              </span>
              <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                We Are Here to Assist Your Family
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                Questions about resident admissions, volunteer programs, or medical care? Contact our coordination desk anytime.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-center gap-3 text-stone-700 text-sm">
                  <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-teal-800">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 font-medium">Direct Telephone</p>
                    <p className="font-bold tabular-nums">+91 824-2210456 / +91 98451 23456</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-stone-700 text-sm">
                  <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-teal-800">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 font-medium">Email Enquiries</p>
                    <p className="font-bold">admissions@eldercareconnect.org</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white p-7 sm:p-8 rounded-2xl shadow-sm border border-stone-200">
                {contactSubmitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-stone-900">Enquiry Recorded</h3>
                    <p className="text-stone-600 text-sm max-w-md mx-auto">
                      Thank you for reaching out. Our care coordinator will respond within 24 hours.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactSubmitted(false)}
                      className="px-5 py-2.5 rounded-xl bg-stone-900 text-white font-semibold text-xs"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setContactSubmitted(true);
                    }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Bhat"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:border-teal-700 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">Phone Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98450 XXXXX"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:border-teal-700 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:border-teal-700 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Subject</label>
                      <select className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:border-teal-700 outline-none bg-white">
                        <option>Resident Admission &amp; Care Plans</option>
                        <option>Volunteering Opportunities</option>
                        <option>Medical &amp; Doctor Consultation Details</option>
                        <option>Family Visit Scheduling Inquiry</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Message</label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Tell us about your requirement or elder care needs..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:border-teal-700 outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit Enquiry</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <SOSModal isOpen={isSOSOpen} onClose={() => setIsSOSOpen(false)} />
    </div>
  );
}
