import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Stethoscope,
  Activity,
  Heart,
  Video,
  FileText,
  Plus,
  CheckCircle2,
  Calendar,
  Clock,
  AlertCircle,
  Pill,
  User,
  Shield,
  Eye,
  Send,
} from 'lucide-react';

export default function DoctorDashboard() {
  const {
    currentUser,
    residents,
    updateResidentVitals,
    addConsultationNote,
    consultationNotes,
    startVideoCall,
    addNotification,
  } = useApp();

  const [selectedResidentId, setSelectedResidentId] = useState('res-1');
  const [activeTab, setActiveTab] = useState('vitals'); // 'vitals' | 'notes' | 'teleconsult'

  // Form states for entering vitals
  const [vitalsForm, setVitalsForm] = useState({
    bp: '128/82',
    heartRate: '72',
    spo2: '98',
    temperature: '98.4',
    bloodSugar: '135',
    weight: '66',
  });

  // Form state for consultation note
  const [noteForm, setNoteForm] = useState({
    diagnosis: '',
    prescription: '',
    nextReview: '2026-11-20',
  });

  // Filter residents assigned to this doctor
  const doctorResidents = residents.filter(
    (r) =>
      r.assignedDoctorId === currentUser?.id ||
      r.assignedDoctorName === currentUser?.name ||
      residents.slice(0, 2)
  );

  const selectedResident =
    residents.find((r) => r.id === selectedResidentId) || residents[0];

  const residentNotes = consultationNotes.filter(
    (n) => n.residentId === selectedResident.id
  );

  const handleVitalsSubmit = (e) => {
    e.preventDefault();
    updateResidentVitals(selectedResident.id, {
      bp: `${vitalsForm.bp} mmHg`,
      heartRate: Number(vitalsForm.heartRate),
      spo2: Number(vitalsForm.spo2),
      temperature: Number(vitalsForm.temperature),
      bloodSugar: Number(vitalsForm.bloodSugar),
      weight: Number(vitalsForm.weight),
    });
  };

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!noteForm.diagnosis.trim()) return;

    addConsultationNote({
      residentId: selectedResident.id,
      residentName: selectedResident.name,
      doctorId: currentUser?.id || 'doc-1',
      doctorName: currentUser?.name || 'Dr. Arvind Shenoy',
      diagnosis: noteForm.diagnosis,
      prescription: noteForm.prescription,
      nextReview: noteForm.nextReview,
    });

    setNoteForm({ diagnosis: '', prescription: '', nextReview: '2026-11-20' });
  };

  const handleStartConsultationCall = () => {
    startVideoCall({
      peerName: selectedResident.name,
      peerRole: 'Resident',
      residentName: selectedResident.name,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Doctor Header Banner */}
        <div className="bg-gradient-to-r from-cyan-800 via-teal-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-cyan-300">
              <Stethoscope className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-400 text-slate-950">
                  Geriatric Healthcare Portal
                </span>
                <span className="text-xs text-cyan-200">
                  Consultant: <strong>{currentUser?.name || 'Dr. Arvind Shenoy'}</strong>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                Clinical Rounds & Telemedicine Desk
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                Real-time vital recording, electronic prescription dispatch, and video teleconsultation with elderly residents.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleStartConsultationCall}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-white font-bold text-xs sm:text-sm shadow-xl flex items-center gap-2"
            >
              <Video className="w-5 h-5" />
              <span>Join Video Consultation with {selectedResident.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>

        {/* Resident Selection Strip */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Select Assigned Resident for Clinical Review:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {residents.map((r) => {
              const isSelected = selectedResidentId === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedResidentId(r.id)}
                  className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-3 ${
                    isSelected
                      ? 'border-cyan-600 bg-cyan-50/60 ring-2 ring-cyan-500/20 font-bold shadow-sm'
                      : 'border-slate-200 hover:border-cyan-300'
                  }`}
                >
                  <img
                    src={r.photo}
                    alt={r.name}
                    className="w-12 h-12 rounded-xl object-cover border border-cyan-200"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-slate-900 truncate">{r.name}</p>
                    <p className="text-xs text-cyan-800">{r.room}</p>
                    <p className="text-[11px] text-slate-500">BP: {r.vitals?.bp}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Resident Medical Profile Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-4">
              <img
                src={selectedResident.photo}
                alt={selectedResident.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400"
              />
              <div>
                <h2 className="text-2xl font-black text-slate-900">
                  {selectedResident.name}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {selectedResident.gender}, Age {selectedResident.age} • Room: <strong>{selectedResident.room}</strong> • Blood: <strong>{selectedResident.bloodGroup}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleStartConsultationCall}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
              >
                <Video className="w-4 h-4" /> Start Teleconsultation
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="font-bold text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">
                Pre-Existing Conditions
              </span>
              <p className="font-semibold text-slate-800">{selectedResident.medicalConditions?.join(', ')}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="font-bold text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">
                Reported Allergies
              </span>
              <p className="font-semibold text-rose-700">{selectedResident.allergies?.join(', ') || 'No known allergies'}</p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
              <span className="font-bold text-slate-500 block mb-1 uppercase tracking-wider text-[10px]">
                Emergency Family Contact
              </span>
              <p className="font-semibold text-slate-800">
                {selectedResident.emergencyContact?.name} ({selectedResident.emergencyContact?.phone})
              </p>
            </div>
          </div>

          {/* Form Tabs */}
          <div className="flex border-b border-slate-200 gap-2">
            <button
              onClick={() => setActiveTab('vitals')}
              className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs sm:text-sm border-b-2 transition ${
                activeTab === 'vitals'
                  ? 'border-cyan-600 text-cyan-900 bg-cyan-50/40'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Log New Clinical Vitals
            </button>
            <button
              onClick={() => setActiveTab('notes')}
              className={`px-4 py-2.5 rounded-t-2xl font-bold text-xs sm:text-sm border-b-2 transition ${
                activeTab === 'notes'
                  ? 'border-cyan-600 text-cyan-900 bg-cyan-50/40'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Add Consultation Note & Rx ({residentNotes.length})
            </button>
          </div>

          {/* TAB 1: RECORD VITALS */}
          {activeTab === 'vitals' && (
            <form onSubmit={handleVitalsSubmit} className="space-y-4 pt-2">
              <p className="text-xs text-slate-500">
                Update clinical measurements for {selectedResident.name}. These update in real-time on the Family and Resident dashboards.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">BP (mmHg)</label>
                  <input
                    type="text"
                    required
                    value={vitalsForm.bp}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, bp: e.target.value })}
                    placeholder="128/82"
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pulse (bpm)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.heartRate}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, heartRate: e.target.value })}
                    placeholder="72"
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SpO2 (%)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.spo2}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })}
                    placeholder="98"
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sugar (mg/dL)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.bloodSugar}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, bloodSugar: e.target.value })}
                    placeholder="135"
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Temp (°F)</label>
                  <input
                    type="text"
                    required
                    value={vitalsForm.temperature}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: e.target.value })}
                    placeholder="98.4"
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    required
                    value={vitalsForm.weight}
                    onChange={(e) => setVitalsForm({ ...vitalsForm, weight: e.target.value })}
                    placeholder="66"
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-cyan-700 hover:bg-cyan-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow transition flex items-center gap-2"
                >
                  <Activity className="w-4 h-4" />
                  <span>Save Clinical Vitals</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: CONSULTATION NOTE & RX */}
          {activeTab === 'notes' && (
            <div className="space-y-6 pt-2">
              <form onSubmit={handleNoteSubmit} className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h4 className="font-bold text-sm text-slate-900">Add Clinical Assessment & Prescription:</h4>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Observation / Diagnosis *</label>
                  <input
                    type="text"
                    required
                    value={noteForm.diagnosis}
                    onChange={(e) => setNoteForm({ ...noteForm, diagnosis: e.target.value })}
                    placeholder="e.g. Mild systolic hypertension; fasting blood sugar controlled."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm outline-none bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Medication Instructions & Dosage *</label>
                  <textarea
                    rows={2}
                    required
                    value={noteForm.prescription}
                    onChange={(e) => setNoteForm({ ...noteForm, prescription: e.target.value })}
                    placeholder="e.g. Continue Amlodipine 5mg morning. Add calcium carbonate 500mg post dinner."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-sm outline-none bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Next Follow-Up Date</label>
                    <input
                      type="date"
                      value={noteForm.nextReview}
                      onChange={(e) => setNoteForm({ ...noteForm, nextReview: e.target.value })}
                      className="w-full p-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <div className="flex items-end justify-end">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Log Note & Update Resident Chart</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Previous Notes */}
              <div>
                <h4 className="font-bold text-sm text-slate-800 mb-3">Previous Consultation History:</h4>
                <div className="space-y-3">
                  {residentNotes.map((note) => (
                    <div key={note.id} className="p-4 rounded-xl border border-slate-200 bg-white text-xs space-y-1">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{note.doctorName}</span>
                        <span className="text-teal-700">{note.date}</span>
                      </div>
                      <p><strong>Diagnosis:</strong> {note.diagnosis}</p>
                      <p className="text-slate-700"><strong>Rx:</strong> {note.prescription}</p>
                    </div>
                  ))}
                  {residentNotes.length === 0 && (
                    <p className="text-xs text-slate-400 py-4 text-center">No previous notes logged yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

