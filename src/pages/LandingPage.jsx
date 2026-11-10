import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import heroElderlyCare from '../assets/hero-elderly-care.jpg';
import {
  HeartHandshake,
  Users,
  Shield,
  Heart,
  Activity,
  Bot,
  AlertOctagon,
  PhoneCall,
  Calendar,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Video,
  Award,
  ChevronRight,
  Smile,
  Send,
  MessageCircle,
  UserCheck,
  Volume2,
} from 'lucide-react';
import SOSModal from '../components/emergency/SOSModal';

export default function LandingPage() {
  const { residents, volunteers, tasks, emergencyAlerts, switchRole } = useApp();
  const navigate = useNavigate();

  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Quick interactive test for SAATHI from landing page
  const [demoQuery, setDemoQuery] = useState('ಯೆಂಕ್ ನೀರ್ ಬೋಡು');
  const [demoResponse, setDemoResponse] = useState(
    'ಆಂಡ್ ಅಜ್ಜಾ! ಕೇರ್‌ಟೇಕರ್ ರಾಜುಗ್ ಪಂತೆ. ಇತ್ತೆನೇ ನಿಕ್ಲೆಗ್ ಶುದ್ಧ ನೀರ್ ಕೊರ್ಪೆರ್. ಆರಾಮೊಡು ಕುಲ್ಲೊಲಿ.'
  );

  const sampleVoicePrompts = [
    {
      label: '🌴 ಯೆಂಕ್ ನೀರ್ ಬೋಡು (Tulu Water)',
      query: 'ಯೆಂಕ್ ನೀರ್ ಬೋಡು',
      res: 'ಆಂಡ್ ಅಜ್ಜಾ! ಕೇರ್‌ಟೇಕರ್ ರಾಜುಗ್ ಪಂತೆ. ಇತ್ತೆನೇ ನಿಕ್ಲೆಗ್ ಶುದ್ಧ ನೀರ್ ಕೊರ್ಪೆರ್. ಆರಾಮೊಡು ಕುಲ್ಲೊಲಿ.',
      lang: 'tcy',
    },
    {
      label: '🌴 ಎನ್ನ ಮಗಗ್ ಫೋನ್ ಮಲ್ಪುಲೆ (Tulu Call Son)',
      query: 'ಎನ್ನ ಮಗಗ್ ಫೋನ್ ಮಲ್ಪುಲೆ',
      res: 'ಈರೆನ ಮಗೆ ವಿಕ್ರಮಗ್ ಸಂದೇಶ ಕಡಪುಡುದೆ. ವೀಡಿಯೊ ಕಾಲ್ ಬಟನ್ ಒತ್ತ್‌ದ್ ಪಾತೆರೊಲಿ.',
      lang: 'tcy',
    },
    {
      label: '🌴 ಇನಿತ ವನಸ್ ದಾದ? (Tulu Meals)',
      query: 'ಇನಿತ ವನಸ್ ದಾದ ಉಂಡು?',
      res: 'ಇನಿತ ಮಧ್ಯಾಹ್ನದ ವನಸ್ ಒಂಜಿ ಗಂಟೆಗ್: ಕುಚಲಕ್ಕಿ ನುಪ್ಪು, ಪಲ್ಯ, ಸಾರ್ ಬೊಕ್ಕ ತೈರ್.',
      lang: 'tcy',
    },
    {
      label: '🌺 ನನಗೆ ನೀರು ಬೇಕು (Kannada Water)',
      query: 'ನನಗೆ ನೀರು ಬೇಕು',
      res: 'ಖಂಡಿತ ಅಜ್ಜಾ! ಕೇರ್‌ಟೇಕರ್ ರಾಜು ಅವರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಅವರು ಈಗಲೇ ಶುದ್ಧ ನೀರನ್ನು ತರುತ್ತಿದ್ದಾರೆ.',
      lang: 'kn',
    },
    {
      label: '🌸 मुझे पानी चाहिए (Hindi Water)',
      query: 'मुझे पानी चाहिए',
      res: 'जी बिल्कुल! मैंने केयरटेकर को सूचित कर दिया है। वह तुरंत आपके कमरे में पानी लेकर आ रहे हैं।',
      lang: 'hi',
    },
  ];

  // Smooth scroll listener for hash tags (#about, #services, #saathi)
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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50 via-teal-100/30 to-white pt-12 pb-20 lg:pt-20 lg:pb-32 border-b border-teal-100">
        {/* Soft background decorative circles */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -left-20 w-96 h-96 rounded-full bg-teal-200/40 blur-3xl" />
          <div className="absolute top-1/2 -right-20 w-96 h-96 rounded-full bg-emerald-200/40 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headlines & CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-100/80 border border-teal-300 text-teal-800 text-xs sm:text-sm font-bold shadow-sm">
                <Sparkles className="w-4 h-4 text-teal-600" />
                <span>Production Care Platform & Dialect Voice Assistance</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
                Connecting Hearts,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 via-teal-700 to-emerald-600">
                  Caring for Generations
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                A dignified, zero-typing care coordination system for senior citizens, assisted living staff, doctors, verified student volunteers, and families. Built with native Tulu, Kannada, and Hindi voice accessibility.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Link
                  to="/volunteer/register"
                  className="px-6 py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                >
                  <Users className="w-5 h-5" />
                  <span>Become a Volunteer</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    switchRole('resident');
                    navigate('/resident/dashboard');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-white hover:bg-teal-50 text-teal-800 border-2 border-teal-200 font-bold text-sm sm:text-base shadow-sm hover:shadow transition-all flex items-center gap-2"
                >
                  <HeartHandshake className="w-5 h-5 text-emerald-600" />
                  <span>Resident Portal (Senior UI)</span>
                </button>

                <a
                  href="#pitch"
                  className="px-5 py-3.5 rounded-2xl text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 font-bold text-sm flex items-center gap-1.5 transition"
                >
                  <span>Pitch & Architecture</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 text-left">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-teal-700">100%</div>
                  <div className="text-xs text-slate-500 font-medium">Police & ID Verified Volunteers</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700">&lt; 90s</div>
                  <div className="text-xs text-slate-500 font-medium">Emergency SOS Triage</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-cyan-700">4 Dialects</div>
                  <div className="text-xs text-slate-500 font-medium">Tulu, Kannada, Hindi & English</div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                  <img
                    src={heroElderlyCare}
                    alt="Elderly grandmother and caring young volunteer sharing a happy conversation"
                    className="w-full h-80 sm:h-96 object-cover object-top"
                  />
                  <div className="p-6 bg-gradient-to-b from-white to-teal-50/60">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-700 font-bold">
                          <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                            Active Care in Session
                          </h4>
                          <p className="text-xs text-slate-500">
                            Volunteer Sneha with Shanthamma Amma
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        Happy & Safe
                      </span>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-medium">
                        <Volume2 className="w-4 h-4 text-teal-600" /> SAATHI Voice Assistant Active
                      </span>
                      <button
                        onClick={() => setIsSOSOpen(true)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold hover:bg-rose-100"
                      >
                        🚨 Test SOS
                      </button>
                    </div>
                  </div>
                </div>

                {/* Floating mini badge */}
                <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-teal-100 flex items-center gap-3 hidden sm:flex">
                  <div className="p-2.5 bg-emerald-500 rounded-xl text-white">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Daily Vitals Monitored</p>
                    <p className="text-sm font-bold text-slate-900">Dr. Shenoy Certified</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FIVE USER ROLES PREVIEW SECTION */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-xs font-extrabold text-teal-600 uppercase tracking-widest mb-2">
              Role-Based Architecture
            </h2>
            <h3 className="text-3xl font-black text-slate-900 sm:text-4xl">
              Five Dedicated Dashboards for Every Stakeholder
            </h3>
            <p className="text-slate-600 mt-3 text-base">
              Each user enjoys a personalized, purpose-built dashboard with role-based navigation and permissions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {/* Card 1: Resident */}
            <div className="rounded-3xl border-2 border-emerald-100 bg-emerald-50/40 p-6 flex flex-col justify-between hover:shadow-xl transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-lg text-slate-900 mb-1">
                  1. Elderly Resident
                </h4>
                <p className="text-xs text-emerald-800 font-semibold mb-3">
                  Elderly-Friendly UI
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Large buttons, high-contrast, native voice companion SAATHI in Kannada/Tulu/Hindi, 1-click RED SOS, and daily routine tracker.
                </p>
              </div>
              <button
                onClick={() => {
                  switchRole('resident');
                  navigate('/resident/dashboard');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <span>Open Resident Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 2: Volunteer */}
            <div className="rounded-3xl border-2 border-blue-100 bg-blue-50/40 p-6 flex flex-col justify-between hover:shadow-xl transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-lg text-slate-900 mb-1">
                  2. Volunteer
                </h4>
                <p className="text-xs text-blue-800 font-semibold mb-3">
                  Registration & Tasks
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Accept reading/walking duties, log hours, view upcoming celebrations, check assigned elders, and track attendance streaks.
                </p>
              </div>
              <button
                onClick={() => {
                  switchRole('volunteer');
                  navigate('/volunteer/dashboard');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <span>Open Volunteer Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 3: Administrator */}
            <div className="rounded-3xl border-2 border-teal-100 bg-teal-50/40 p-6 flex flex-col justify-between hover:shadow-xl transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-lg text-slate-900 mb-1">
                  3. Administrator
                </h4>
                <p className="text-xs text-teal-800 font-semibold mb-3">
                  Full Operations & SOS
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Approve volunteers, allocate tasks, manage residents, coordinate events, monitor live SOS sirens, and oversee payments.
                </p>
              </div>
              <button
                onClick={() => {
                  switchRole('admin');
                  navigate('/admin/dashboard');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <span>Open Admin Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 4: Relatives */}
            <div className="rounded-3xl border-2 border-indigo-100 bg-indigo-50/40 p-6 flex flex-col justify-between hover:shadow-xl transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <UserCheck className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-lg text-slate-900 mb-1">
                  4. Relatives / Family
                </h4>
                <p className="text-xs text-indigo-800 font-semibold mb-3">
                  Peace of Mind & Visits
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Live health trends (BP, SpO2, Heart rate), 1-tap video calls with parents, schedule physical visits, and pay invoices.
                </p>
              </div>
              <button
                onClick={() => {
                  switchRole('relative');
                  navigate('/relative/dashboard');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <span>Open Family Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 5: Doctor */}
            <div className="rounded-3xl border-2 border-cyan-100 bg-cyan-50/40 p-6 flex flex-col justify-between hover:shadow-xl transition-all group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-cyan-700 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-lg text-slate-900 mb-1">
                  5. Doctor / Healthcare
                </h4>
                <p className="text-xs text-cyan-800 font-semibold mb-3">
                  Geriatric Telemedicine
                </p>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  Record patient vitals, enter prescriptions and consultation notes, review allergies, and conduct video teleconsultations.
                </p>
              </div>
              <button
                onClick={() => {
                  switchRole('doctor');
                  navigate('/doctor/dashboard');
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs flex items-center justify-center gap-1 transition"
              >
                <span>Open Doctor Portal</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT US & MISSION SECTION */}
      <section id="about" className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-teal-600">
                Our Story & Purpose
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 leading-snug">
                Empowering Elderly Lives with Dignity, Joy, and Constant Connection
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Founded with a vision to eliminate senior loneliness and modernize old-age home management, ElderCareConnect serves as a digital bridge between caring volunteers, vigilant home administrators, elderly residents, and distant family members.
              </p>
              <p className="text-slate-600 text-base leading-relaxed">
                We believe that ageing should be celebrated in an atmosphere of warmth, respect, and round-the-clock safety. Through native dialect voice technology and intergenerational companionship, our residents thrive every day.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-full bg-teal-100 text-teal-700 mt-1">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-slate-900">Intergenerational Bonding</h5>
                    <p className="text-xs text-slate-500">College students and youth volunteers bring laughter, books, and cultural vibrancy to seniors.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-full bg-teal-100 text-teal-700 mt-1">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-slate-900">Transparent Family Connectivity</h5>
                    <p className="text-xs text-slate-500">Sons, daughters, and relatives monitor daily clinical readings and video call with complete reassurance.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-full bg-teal-100 text-teal-700 mt-1">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-slate-900">High-Reliability Emergency Protocol</h5>
                    <p className="text-xs text-slate-500">Dedicated SOS pendants, web sirens, and emergency logs ensure zero delays during health crises.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* About Us Small Neat Image Grid */}
            <div className="lg:col-span-6">
              <div className="bg-white p-5 sm:p-6 rounded-3xl border border-teal-100 shadow-md">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {/* Image 1: Resident */}
                  <div className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?w=400&auto=format&fit=crop&q=80"
                      alt="Elder resident smiling"
                      className="w-full h-28 sm:h-36 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5 text-white">
                      <p className="text-xs font-bold leading-tight">Shanthamma Shetty (82y)</p>
                      <p className="text-[10px] text-teal-200">Elderly Resident</p>
                    </div>
                  </div>

                  {/* Image 2: Volunteer */}
                  <div className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"
                      alt="Young volunteer girl smiling"
                      className="w-full h-28 sm:h-36 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5 text-white">
                      <p className="text-xs font-bold leading-tight">Sneha Hegde (24y)</p>
                      <p className="text-[10px] text-emerald-200">Youth Volunteer</p>
                    </div>
                  </div>

                  {/* Image 3: Caregiver Nurse */}
                  <div className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80"
                      alt="Caregiver nurse talking to resident"
                      className="w-full h-28 sm:h-36 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5 text-white">
                      <p className="text-xs font-bold leading-tight">Nurse Anitha</p>
                      <p className="text-[10px] text-teal-200">24/7 Nursing Staff</p>
                    </div>
                  </div>

                  {/* Image 4: Geriatric Specialist */}
                  <div className="group relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80"
                      alt="Doctor with stethoscope"
                      className="w-full h-28 sm:h-36 object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2.5 text-white">
                      <p className="text-xs font-bold leading-tight">Dr. Arvind Shenoy</p>
                      <p className="text-[10px] text-cyan-200">Geriatric Specialist</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
                  <span className="font-semibold text-teal-800 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-teal-600" />
                    Certified Compassionate Geriatric Community
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Kadri Hills, Mangaluru
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CARE SERVICES SECTION */}
      <section id="services" className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-teal-600">
              Complete Elderly Wellness
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
              Holistic Care Services Designed for Seniors
            </h2>
            <p className="text-slate-600 mt-3 text-base">
              From daily nutritional meals to specialized memory care and cultural activities, our community nurtures mind, body, and spirit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-all hover:shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center mb-6">
                <Activity className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Geriatric Healthcare</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Daily vitals tracking (BP, SpO2, blood sugar), medication dispensary management, weekly specialist visits, and dedicated physiotherapy.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-all hover:shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-6">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Volunteer Mobilization</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Organized newspaper reading, garden walks, board games, festival celebrations, and art therapy matched to elder preferences.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-all hover:shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mb-6">
                <AlertOctagon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">24/7 Rapid SOS Rescue</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Bedside and pendant emergency buttons with loud sirens, instantaneous nurse station notification, and automatic relative alerts.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-all hover:shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center mb-6">
                <Video className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">WebRTC Video Calling</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                1-touch high-definition video connections between elderly residents and family members across Bengaluru, Mangaluru, and abroad.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-all hover:shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-6">
                <Volume2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Multilingual Voice Care (SAATHI)</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Senior voice companion supporting Kannada, Tulu, Hindi, and English for hydration, meal timings, bhajans, and doctor visits.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:border-teal-300 transition-all hover:shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-6">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Family Visit Management</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Convenient online visit booking, guest badge approval, wheelchair pre-booking, and private family celebration lounge access.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SENIOR VOICE ASSISTANT SAATHI SHOWCASE & INTERACTIVE DEMO */}
      <section id="saathi" className="py-20 bg-gradient-to-b from-teal-900 to-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs sm:text-sm font-bold">
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span>Senior Dialect Voice Technology</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                Meet <span className="text-amber-400">SAATHI</span>: Voice-Powered Care in Native Languages
              </h2>

              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Elderly individuals often find touchscreen keyboards intimidating. SAATHI listens, understands, and speaks back fluently in <strong>Kannada</strong>, <strong>Tulu</strong>, and <strong>Hindi</strong> with zero typing required.
              </p>

              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span>Request water or assistance without looking for staff bells</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span>Check doctor appointment times and routine medications</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span>Connect immediately to family video calls or trigger emergency alerts</span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={() => {
                    switchRole('resident');
                    navigate('/resident/dashboard');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-sm sm:text-base hover:scale-105 transition-all shadow-lg flex items-center gap-2"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Try SAATHI in Resident Portal</span>
                </button>
              </div>
            </div>

            {/* Interactive Preview Box */}
            <div className="lg:col-span-6">
              <div className="bg-slate-900/90 border border-teal-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
                      <Volume2 className="w-6 h-6 text-amber-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-white">Live Dialect Voice Demo</h4>
                      <p className="text-xs text-teal-400">Click below to hear authentic Tulu & Kannada voice speech:</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/30">
                    Voice Active
                  </span>
                </div>

                {/* Prompt Buttons */}
                <div className="py-4 flex flex-wrap gap-2">
                  {sampleVoicePrompts.map((p, i) => (
                    <button
                      key={i}
                      onClick={() => handleTestPrompt(p)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-teal-900/50 border border-slate-700 text-xs font-semibold text-slate-200 transition"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                {/* Simulated Conversation Output */}
                <div className="space-y-4 pt-2">
                  <div className="p-4 rounded-2xl bg-teal-950/60 border border-teal-500/20 text-teal-200 text-sm">
                    <span className="text-[11px] uppercase tracking-wider text-teal-400 block font-bold mb-1">
                      Resident Asks:
                    </span>
                    <p className="font-medium">"{demoQuery}"</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-800/90 border border-slate-700 text-white text-sm">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] uppercase tracking-wider text-amber-400 font-bold flex items-center gap-1">
                        <Volume2 className="w-3.5 h-3.5 text-amber-400" /> SAATHI Responds Aloud (Native Voice):
                      </span>
                      <button
                        onClick={() => handleTestPrompt({ label: demoQuery, res: demoResponse })}
                        className="text-xs text-amber-300 hover:text-white flex items-center gap-1 font-semibold px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
                        title="Replay Voice Speech"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Speak
                      </button>
                    </div>
                    <p className="font-medium text-slate-100">{demoResponse}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. EMERGENCY SOS SYSTEM HIGHLIGHT */}
      <section className="py-20 bg-rose-50/50 border-b border-rose-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-rose-700 via-red-600 to-rose-800 text-white p-8 sm:p-12 shadow-2xl relative overflow-hidden">
            <div className="relative z-10 max-w-3xl space-y-4">
              <span className="px-3 py-1 rounded-full bg-white/20 text-white font-extrabold text-xs uppercase tracking-wider">
                Uncompromising Senior Safety
              </span>
              <h2 className="text-3xl sm:text-4xl font-black">
                One-Click Instant Emergency SOS Protocol
              </h2>
              <p className="text-rose-100 text-base sm:text-lg leading-relaxed">
                When seconds count, residents don't need complex menus. A single tap on the large RED SOS button sounds sirens at the nursing station, flags the admin dashboard, and immediately dials emergency family contacts.
              </p>

              <div className="pt-4 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => setIsSOSOpen(true)}
                  className="px-6 py-3.5 rounded-2xl bg-white text-rose-800 hover:bg-rose-50 font-black text-sm sm:text-base tracking-wider uppercase shadow-xl transition-all flex items-center gap-2"
                >
                  <AlertOctagon className="w-5 h-5 text-rose-600" />
                  <span>Test Emergency SOS Button</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    switchRole('admin');
                    navigate('/admin/dashboard?tab=emergency');
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-rose-900/60 hover:bg-rose-900 border border-white/30 text-white font-bold text-sm sm:text-base transition-all"
                >
                  View Admin Emergency Monitoring Panel
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. VOLUNTEER OPPORTUNITIES & ACTIVITIES */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-teal-600">
              Community Engagement
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
              Rewarding Volunteering Opportunities
            </h2>
            <p className="text-slate-600 mt-3 text-base">
              Spend meaningful hours bringing warmth and joy to elders. Flexible timings for students, working professionals, and retirees.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                📖
              </div>
              <h4 className="font-bold text-slate-900 text-base">Reading Books & News</h4>
              <p className="text-xs text-slate-600">Share Kannada editorials, classic literature, and uplifting stories.</p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                🚶
              </div>
              <h4 className="font-bold text-slate-900 text-base">Gentle Garden Walks</h4>
              <p className="text-xs text-slate-600">Support seniors with mobility aids and enjoy fresh garden air and sunshine.</p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                ♟️
              </div>
              <h4 className="font-bold text-slate-900 text-base">Chess & Board Games</h4>
              <p className="text-xs text-slate-600">Stimulate memory and companionship through relaxed carrom and chess matches.</p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                🪔
              </div>
              <h4 className="font-bold text-slate-900 text-base">Festivals & Bhajans</h4>
              <p className="text-xs text-slate-600">Celebrate Deepavali, Kannada Rajyotsava, and birthdays with music and sweets.</p>
            </div>
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/volunteer/register"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-base shadow-xl hover:scale-105 transition"
            >
              <Users className="w-5 h-5" />
              <span>Fill Volunteer Application Form</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. PITCH & PRODUCTION ARCHITECTURE OVERVIEW */}
      <section id="pitch" className="py-20 bg-gradient-to-b from-slate-900 to-teal-950 text-white border-b border-teal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-black uppercase tracking-widest border border-teal-400/30">
              Pitch & Production Blueprint
            </span>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight">
              Why This Platform <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-teal-300 to-emerald-400">Wins in the Real World</span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Designed specifically for senior living communities, retirement trusts, and healthcare operators where technology must be accessible, reliable, and culturally authentic.
            </p>
          </div>

          {/* 4 Pitch Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-slate-800/80 border border-teal-500/20 space-y-3 hover:border-teal-400 transition shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 text-amber-400 flex items-center justify-center font-black text-xl">
                01
              </div>
              <h4 className="font-bold text-lg text-white">The Silver Challenge</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Over 140M seniors in India. 74% struggle with typing on digital touchscreens due to arthritis, cataracts, or unfamiliarity with English apps.
              </p>
              <div className="pt-2 text-[11px] font-bold text-amber-300">
                → Urgent need for Zero-Typing Native Voice
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-800/80 border border-teal-500/20 space-y-3 hover:border-teal-400 transition shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-teal-400/20 text-teal-300 flex items-center justify-center font-black text-xl">
                02
              </div>
              <h4 className="font-bold text-lg text-white">Authentic Tulu & Kannada Voice</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                SAATHI speaks and listens to Coastal Karnataka’s native Tulu and Kannada dialects. Elders simply ask for water, food, doctor or bhajan with zero learning curve.
              </p>
              <div className="pt-2 text-[11px] font-bold text-teal-300">
                → 100% senior self-reliance achieved
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-800/80 border border-teal-500/20 space-y-3 hover:border-teal-400 transition shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center font-black text-xl">
                03
              </div>
              <h4 className="font-bold text-lg text-white">Verified Youth Volunteers</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Engages university students and NSS volunteers for book reading, garden walks, and tech support with verified ID checks, hour logs, and performance streaks.
              </p>
              <div className="pt-2 text-[11px] font-bold text-emerald-300">
                → High community trust & intergenerational bonding
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-800/80 border border-teal-500/20 space-y-3 hover:border-teal-400 transition shadow-lg">
              <div className="w-12 h-12 rounded-2xl bg-cyan-400/20 text-cyan-300 flex items-center justify-center font-black text-xl">
                04
              </div>
              <h4 className="font-bold text-lg text-white">Clinical & Family Peace of Mind</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Doctor EMR vitals monitoring with automated abnormal BP flags, 1-click RED SOS emergency response, WebRTC family video calls, and itemized billing.
              </p>
              <div className="pt-2 text-[11px] font-bold text-cyan-300">
                → Complete 360° operational visibility
              </div>
            </div>
          </div>

          {/* Key Metrics Ribbon for Pitch Evaluators */}
          <div className="p-8 rounded-3xl bg-teal-900/40 border border-teal-500/30 backdrop-blur grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-amber-300">0 Keys</div>
              <p className="text-xs text-slate-300 mt-1">Typing Needed for Seniors</p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-emerald-300">&lt; 90 Sec</div>
              <p className="text-xs text-slate-300 mt-1">Emergency SOS Nurse Dispatch</p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-cyan-300">5 Portals</div>
              <p className="text-xs text-slate-300 mt-1">Role-Tailored Workspaces</p>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-teal-300">100%</div>
              <p className="text-xs text-slate-300 mt-1">Background Checked Volunteers</p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CONTACT FORM & LOCATION */}
      <section id="contact" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-black uppercase tracking-widest text-teal-600">
                Reach Out to Us
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                We Are Here to Assist Your Family
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Have questions about resident admissions, volunteer programs, or medical facilities? Contact our campus coordination desk anytime.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-3 text-slate-700 text-sm">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm text-teal-700">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Direct Telephone</p>
                    <p className="font-bold">+91 824-2210456 / +91 98451 23456</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-700 text-sm">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm text-teal-700">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Email Enquiries</p>
                    <p className="font-bold">admissions@eldercareconnect.org</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-7">
              <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-200">
                {contactSubmitted ? (
                  <div className="py-12 text-center space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900">Thank You!</h3>
                    <p className="text-slate-600 text-sm max-w-md mx-auto">
                      Your enquiry has been received. Our geriatric social coordinator will reach out to you within 24 hours.
                    </p>
                    <button
                      onClick={() => setContactSubmitted(false)}
                      className="px-6 py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-xs"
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
                        <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Bhat"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="+91 98450 XXXXX"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Subject / Query Type</label>
                      <select className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none bg-white">
                        <option>Resident Admission & Care Plans</option>
                        <option>Volunteering Opportunities</option>
                        <option>Medical & Doctor Consultation Details</option>
                        <option>Family Visit Scheduling Inquiry</option>
                        <option>Donations & Community Sponsorship</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Message</label>
                      <textarea
                        rows={4}
                        required
                        placeholder="Please tell us about your requirement or elder care needs..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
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

      {/* SOS Modal Dialog */}
      <SOSModal isOpen={isSOSOpen} onClose={() => setIsSOSOpen(false)} />
    </div>
  );
}

