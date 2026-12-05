import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { authenticateGoogleVolunteer } from '../../config/firebase';
import {
  Users,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Loader2,
  Lock,
} from 'lucide-react';

export default function VolunteerRegister() {
  const { registerVolunteer, switchRole, volunteers, addNotification } = useApp();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Female',
    email: '',
    phone: '',
    address: '',
    pinCode: '',
    skills: ['Reading books', 'Conversational Kannada & Tulu'],
    languages: ['Kannada', 'English'],
    availableDays: ['Saturday', 'Sunday'],
    preferredTimings: 'Morning (9:00 AM - 1:00 PM)',
    emergencyContact: '',
    previousExperience: '',
    reason: '',
    photo: '',
  });

  const [googleAuth, setGoogleAuth] = useState(null); // { googleId, email, verified }
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [pinStatus, setPinStatus] = useState({
    checking: false,
    valid: false,
    details: null,
    error: '',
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

  const verifyIndianPinCode = async (pinValue, addressValue = formData.address) => {
    const cleanPin = String(pinValue || '').trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      const errMsg = 'Enter a valid 6-digit Indian PIN code (cannot start with 0).';
      setPinStatus({ checking: false, valid: false, details: null, error: errMsg });
      return { valid: false, error: errMsg };
    }

    setPinStatus({ checking: true, valid: false, details: null, error: '' });
    try {
      const res = await fetch(`/api/pincode?pin=${encodeURIComponent(cleanPin)}`);
      const data = await res.json();

      if (!res.ok || !data?.valid) {
        const errMsg = data?.error || `PIN code ${cleanPin} does not exist in India Post records.`;
        setPinStatus({ checking: false, valid: false, details: null, error: errMsg });
        return { valid: false, error: errMsg };
      }

      // Cross-check city/district/state if mentioned in Residential Address
      const addrLower = (addressValue || '').toLowerCase();
      if (addrLower.trim().length > 3) {
        const expectedState = (data.state || '').toLowerCase();
        const knownStates = [
          'andhra pradesh', 'arunachal pradesh', 'assam', 'bihar', 'chhattisgarh', 'goa',
          'gujarat', 'haryana', 'himachal pradesh', 'jharkhand', 'karnataka', 'kerala',
          'madhya pradesh', 'maharashtra', 'manipur', 'meghalaya', 'mizoram', 'nagaland',
          'odisha', 'punjab', 'rajasthan', 'sikkim', 'tamil nadu', 'telangana', 'tripura',
          'uttar pradesh', 'uttarakhand', 'west bengal', 'delhi', 'puducherry', 'chandigarh',
        ];
        const mentionedOtherState = knownStates.find(
          (st) => st !== expectedState && addrLower.includes(st)
        );
        if (mentionedOtherState) {
          const mismatchMsg = `PIN ${cleanPin} belongs to ${data.district}, ${data.state}, which does not match "${mentionedOtherState}" in your address.`;
          setPinStatus({ checking: false, valid: false, details: data, error: mismatchMsg });
          return { valid: false, error: mismatchMsg };
        }
      }

      setPinStatus({ checking: false, valid: true, details: data, error: '' });
      setErrors((prev) => ({ ...prev, pinCode: undefined }));
      return { valid: true, details: data };
    } catch {
      const errMsg = 'Unable to verify PIN code with India Post right now. Please try again.';
      setPinStatus({ checking: false, valid: false, details: null, error: errMsg });
      return { valid: false, error: errMsg };
    }
  };

  const handleContinueWithGoogle = async () => {
    setIsGoogleLoading(true);
    setErrors((prev) => ({ ...prev, email: undefined }));

    try {
      const result = await authenticateGoogleVolunteer();
      if (!result.success || !result.user) {
        setErrors((prev) => ({
          ...prev,
          email: result.error || 'Google authentication failed.',
        }));
        addNotification({
          type: 'danger',
          title: 'Google Authentication Required',
          message: result.error || 'Please sign in with a valid Google account.',
        });
        return;
      }

      const gUser = result.user;
      const normalizedEmail = (gUser.email || '').trim().toLowerCase();
      const duplicate = volunteers.find(
        (v) =>
          (gUser.googleId && v.googleId === gUser.googleId) ||
          (normalizedEmail && (v.email || '').trim().toLowerCase() === normalizedEmail)
      );

      if (duplicate) {
        const dupMsg = `This Google account (${gUser.email}) is already registered as a volunteer.`;
        setErrors((prev) => ({ ...prev, email: dupMsg }));
        addNotification({
          type: 'danger',
          title: 'Duplicate Google Account',
          message: dupMsg,
        });
        return;
      }

      setGoogleAuth({
        googleId: gUser.googleId,
        uid: gUser.uid,
        email: gUser.email,
        verified: true,
      });

      setFormData((prev) => ({
        ...prev,
        email: gUser.email,
        name: prev.name.trim() ? prev.name : (gUser.name || ''),
        photo: prev.photo.trim() ? prev.photo : (gUser.photo || ''),
      }));

      addNotification({
        type: 'success',
        title: 'Google Account Verified',
        message: `Authenticated as ${gUser.email}`,
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const validate = async () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.age || Number(formData.age) < 16 || Number(formData.age) > 80)
      errs.age = 'Age must be between 16 and 80';

    if (!googleAuth?.verified || !formData.email.trim()) {
      errs.email = 'Please click "Continue with Google" to verify your email address.';
    } else {
      const normalizedEmail = formData.email.trim().toLowerCase();
      const duplicate = volunteers.find(
        (v) =>
          (googleAuth.googleId && v.googleId === googleAuth.googleId) ||
          (normalizedEmail && (v.email || '').trim().toLowerCase() === normalizedEmail)
      );
      if (duplicate) {
        errs.email = 'This Google account is already registered. Duplicate registrations are not allowed.';
      }
    }

    if (!formData.phone.trim() || formData.phone.length < 10)
      errs.phone = 'Valid phone number is required (10 digits)';
    if (!formData.address.trim()) errs.address = 'Residential address is required';

    const pinCheck = await verifyIndianPinCode(formData.pinCode, formData.address);
    if (!pinCheck.valid) {
      errs.pinCode = pinCheck.error || 'Valid 6-digit Indian PIN code is required';
    }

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = await validate();
    if (!isValid) {
      window.scrollTo({ top: 150, behavior: 'smooth' });
      return;
    }

    const newVol = registerVolunteer({
      ...formData,
      googleId: googleAuth.googleId,
      googleVerified: true,
      pinDetails: pinStatus.details,
    });
    if (!newVol) return;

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

                {/* Google OAuth 2.0 Verification Bar (Non-intrusive, preserves existing form layout) */}
                <div className="mb-4 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-slate-700">
                    {googleAuth?.verified ? (
                      <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        Verified Google Account: {googleAuth.email}
                      </span>
                    ) : (
                      <span>
                        <strong>Google Verification Required:</strong> Authenticate with Google to auto-fill &amp; lock your verified email address.
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueWithGoogle}
                    disabled={isGoogleLoading}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 transition shrink-0 disabled:opacity-60"
                  >
                    {isGoogleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                    ) : (
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.36 24 12 24z" />
                        <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z" />
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                      </svg>
                    )}
                    <span>{googleAuth?.verified ? 'Switch Google Account' : 'Continue with Google'}</span>
                  </button>
                </div>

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
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Email Address *</span>
                      {googleAuth?.verified && (
                        <span className="text-[10px] text-emerald-700 font-bold inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      readOnly
                      placeholder="Continue with Google to populate"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.email
                          ? 'border-rose-500 bg-rose-50'
                          : googleAuth?.verified
                            ? 'border-emerald-400 bg-emerald-50/40 text-slate-800'
                            : 'border-slate-300 bg-slate-100 text-slate-500'
                      } text-sm outline-none cursor-not-allowed`}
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
                      onChange={(e) => {
                        const nextAddr = e.target.value;
                        setFormData({ ...formData, address: nextAddr });
                        if (/^[1-9][0-9]{5}$/.test(formData.pinCode)) {
                          verifyIndianPinCode(formData.pinCode, nextAddr);
                        }
                      }}
                      placeholder="Street, Area, City, State (e.g. Kadri Hills, Mangaluru, Karnataka)"
                      className={`w-full px-4 py-2.5 rounded-xl border ${
                        errors.address ? 'border-rose-500 bg-rose-50' : 'border-slate-300'
                      } text-sm focus:border-teal-600 outline-none`}
                    />
                    {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}

                    {/* Strict Indian Postal PIN Code Verification */}
                    <div className="mt-3 flex flex-col sm:flex-row sm:items-start gap-3">
                      <div className="w-full sm:w-56">
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Indian PIN Code (6 digits) *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={formData.pinCode}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                            setFormData({ ...formData, pinCode: digits });
                            if (digits.length === 6) {
                              verifyIndianPinCode(digits, formData.address);
                            } else {
                              setPinStatus({ checking: false, valid: false, details: null, error: '' });
                            }
                          }}
                          placeholder="e.g. 575002"
                          className={`w-full px-4 py-2.5 rounded-xl border ${
                            errors.pinCode || pinStatus.error
                              ? 'border-rose-500 bg-rose-50'
                              : pinStatus.valid
                                ? 'border-emerald-400 bg-emerald-50/40'
                                : 'border-slate-300'
                          } text-sm focus:border-teal-600 outline-none font-mono`}
                        />
                      </div>
                      <div className="flex-1 sm:pt-6 text-xs">
                        {pinStatus.checking && (
                          <span className="inline-flex items-center gap-1.5 text-teal-700 font-semibold">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Verifying with India Post...
                          </span>
                        )}
                        {!pinStatus.checking && pinStatus.valid && pinStatus.details && (
                          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold">
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            Verified: {pinStatus.details.primaryPostOffice} PO, {pinStatus.details.district}, {pinStatus.details.state}
                          </span>
                        )}
                        {!pinStatus.checking && (errors.pinCode || pinStatus.error) && (
                          <p className="text-rose-600 font-medium">
                            {errors.pinCode || pinStatus.error}
                          </p>
                        )}
                      </div>
                    </div>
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

