import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Users,
  CheckCircle2,
  Heart,
  Calendar,
  Clock,
  BookOpen,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Camera,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export default function VolunteerRegister() {
  const { registerVolunteer, switchRole } = useApp();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Female',
    email: '',
    phone: '',
    address: '',
    skills: ['Reading books', 'Conversational Kannada & Tulu'],
    languages: ['Kannada', 'English'],
    availableDays: ['Saturday', 'Sunday'],
    preferredTimings: 'Morning (9:00 AM - 1:00 PM)',
    emergencyContact: '',
    previousExperience: '',
    reason: '',
    photo: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [createdVolunteer, setCreatedVolunteer] = useState(null);

  const skillOptions = [
    'Reading books & newspapers',
    'Conversational Kannada & Tulu',
    'Music, Bhajan & Singing',
    'Mobility & Walking assistance',
    'Board games, Chess & Carrom',
    'Gardening & Plant care',
    'Art, Clay work & Crafts',
    'Assisting during meals',
    'Elder tech support (video calling)',
  ];

  const languageOptions = [
    'Kannada (ಕನ್ನಡ)',
    'Tulu (ತುಳು)',
    'Hindi (हिन्दी)',
    'English',
    'Konkani',
    'Malayalam',
  ];

  const dayOptions = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  const timingOptions = [
    'Morning (9:00 AM - 1:00 PM)',
    'Afternoon (1:00 PM - 4:00 PM)',
    'Evening (4:00 PM - 7:30 PM)',
    'Flexible / Full Day',
  ];

  const toggleArrayItem = (key, item) => {
    setFormData((prev) => {
      const exists = prev[key].includes(item);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((x) => x !== item) : [...prev[key], item],
      };
    });
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.age || Number(formData.age) < 16 || Number(formData.age) > 80)
      errs.age = 'Age must be between 16 and 80';
    if (!formData.email.trim() || !formData.email.includes('@'))
      errs.email = 'Valid email is required';
    if (!formData.phone.trim() || formData.phone.length < 10)
      errs.phone = 'Valid phone number is required (10 digits)';
    if (!formData.address.trim()) errs.address = 'Residential address is required';
    if (!formData.emergencyContact.trim())
      errs.emergencyContact = 'Emergency contact person and phone required';
    if (!formData.reason.trim())
      errs.reason = 'Please share your motivation for volunteering';
    if (formData.skills.length === 0)
      errs.skills = 'Select at least one skill or activity';
    if (formData.languages.length === 0)
      errs.languages = 'Select at least one spoken language';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) {
      window.scrollTo({ top: 150, behavior: 'smooth' });
      return;
    }

    const newVol = registerVolunteer(formData);
    setCreatedVolunteer(newVol);
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Registration Card */}
        <div className="bg-white rounded-3xl shadow-2xl border border-teal-100 overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-700 text-white p-6 sm:p-10 relative">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold text-amber-300 mb-3">
              <Sparkles className="w-4 h-4" />
              Community Volunteer Mobilization
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Volunteer Registration Form
            </h1>
            <p className="text-xs sm:text-base text-teal-100 mt-2 max-w-2xl leading-relaxed">
              Join ElderCareConnect to bring joy, companionship, and caring smiles to elderly residents. Please complete the verified background information below.
            </p>
          </div>

          {!isSubmitted ? (
            <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
              {/* Existing Volunteer Quick Login Link */}
              <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                <span className="text-teal-900 font-medium">
                  Already a registered volunteer in our system?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    switchRole('volunteer');
                    navigate('/volunteer/dashboard');
                  }}
                  className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl shadow-sm transition"
                >
                  Login to Volunteer Dashboard →
                </button>
              </div>

              {/* 1. PERSONAL INFORMATION */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">1</span>
                  Personal & Contact Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Sneha Hegde"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.name ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Age *
                    </label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="e.g. 24"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.age ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.age && <p className="text-xs text-rose-600 mt-1">{errors.age}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Gender *
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none bg-white"
                    >
                      <option>Female</option>
                      <option>Male</option>
                      <option>Non-Binary / Other</option>
                      <option>Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="sneha.hegde@example.com"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.email ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 99012 34567"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.phone ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Residential Address *
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Street, Area, City, Pin Code (e.g. Kadri Hills, Mangaluru, Karnataka)"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.address ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Profile Photo URL / Avatar
                    </label>
                    <input
                      type="url"
                      value={formData.photo}
                      onChange={(e) => setFormData({ ...formData, photo: e.target.value })}
                      placeholder="https://images.unsplash.com/... (optional, default provided)"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 2. SKILLS & LANGUAGES */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">2</span>
                  Skills, Activities & Languages Known
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Skills & Volunteering Interests (Select all that apply) *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {skillOptions.map((skill) => {
                        const isSelected = formData.skills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => toggleArrayItem('skills', skill)}
                            className={`p-2.5 rounded-xl border text-left text-xs font-medium transition flex items-center gap-2 ${
                              isSelected
                                ? 'bg-teal-50 border-teal-500 text-teal-900 font-bold'
                                : 'border-slate-200 hover:border-teal-300 text-slate-700'
                            }`}
                          >
                            <span className={`w-4 h-4 rounded flex items-center justify-center border text-[10px] ${isSelected ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300'}`}>
                              {isSelected ? '✓' : ''}
                            </span>
                            <span>{skill}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.skills && <p className="text-xs text-rose-600 mt-1">{errors.skills}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Languages Spoken Fluently *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {languageOptions.map((lang) => {
                        const isSelected = formData.languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => toggleArrayItem('languages', lang)}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
                              isSelected
                                ? 'bg-teal-600 text-white border-teal-600'
                                : 'border-slate-200 text-slate-700 hover:border-teal-400'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}{lang}
                          </button>
                        );
                      })}
                    </div>
                    {errors.languages && <p className="text-xs text-rose-600 mt-1">{errors.languages}</p>}
                  </div>
                </div>
              </div>

              {/* 3. AVAILABILITY & TIMINGS */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">3</span>
                  Availability & Preferred Timings
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Available Days *
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {dayOptions.map((day) => {
                        const isSelected = formData.availableDays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => toggleArrayItem('availableDays', day)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                              isSelected
                                ? 'bg-teal-700 text-white border-teal-700'
                                : 'border-slate-200 hover:border-teal-300 text-slate-700'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      Preferred Volunteering Timing Slot *
                    </label>
                    <select
                      value={formData.preferredTimings}
                      onChange={(e) => setFormData({ ...formData, preferredTimings: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none bg-white"
                    >
                      {timingOptions.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 4. EMERGENCY CONTACT & EXPERIENCE */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2 mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center">4</span>
                  Emergency Contact, Experience & Motivation
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Emergency Contact (Name, Relationship, Phone Number) *
                    </label>
                    <input
                      type="text"
                      value={formData.emergencyContact}
                      onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                      placeholder="e.g. Ramesh Hegde (Father) - +91 98450 12345"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.emergencyContact ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.emergencyContact && (
                      <p className="text-xs text-rose-600 mt-1">{errors.emergencyContact}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Previous Volunteering / Social Work Experience
                    </label>
                    <input
                      type="text"
                      value={formData.previousExperience}
                      onChange={(e) => setFormData({ ...formData, previousExperience: e.target.value })}
                      placeholder="e.g. 2 years volunteering with college NSS or community library..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-teal-600 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Reason & Motivation for Volunteering at ElderCareConnect *
                    </label>
                    <textarea
                      rows={3}
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      placeholder="Share what inspires you to spend quality time with senior citizens..."
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.reason ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.reason && <p className="text-xs text-rose-600 mt-1">{errors.reason}</p>}
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Admin verifies all submissions before active duty allocation.</span>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2"
                >
                  <Users className="w-5 h-5" />
                  <span>Submit Volunteer Registration</span>
                </button>
              </div>
            </form>
          ) : (
            /* Success confirmation screen */
            <div className="p-8 sm:p-12 text-center space-y-6">
              <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 border-4 border-emerald-500">
                <CheckCircle2 className="w-12 h-12" />
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Application Received, {createdVolunteer?.name}!
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-lg mx-auto">
                  Thank you for stepping forward to touch elderly lives. Your application has been logged in the Administrator queue under <strong>Pending Review</strong>.
                </p>
              </div>

              <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl max-w-md mx-auto text-left text-xs sm:text-sm space-y-2 text-teal-950">
                <div><strong>Volunteer ID:</strong> {createdVolunteer?.id}</div>
                <div><strong>Available Days:</strong> {createdVolunteer?.availableDays?.join(', ')}</div>
                <div><strong>Timing:</strong> {createdVolunteer?.preferredTimings}</div>
                <div><strong>Initial Status:</strong> Pending Administrator Approval</div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button
                  onClick={() => {
                    switchRole('volunteer');
                    navigate('/volunteer/dashboard');
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow"
                >
                  View Volunteer Dashboard Preview
                </button>
                <button
                  onClick={() => {
                    switchRole('admin');
                    navigate('/admin/dashboard?tab=volunteers');
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm"
                >
                  Open Admin Portal (Approve This Application)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

