import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrencyINR, formatDate } from '../../utils/formatters';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import {
  UserCheck,
  Video,
  Heart,
  Activity,
  Calendar,
  CreditCard,
  Bell,
  Clock,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Plus,
  Stethoscope,
  Smile,
  ShieldCheck,
  Eye,
  Download,
} from 'lucide-react';

export default function RelativeDashboard() {
  const {
    currentUser,
    residents,
    visits,
    requestVisit,
    payments,
    payInvoice,
    startVideoCall,
    consultationNotes,
    callHistory,
    emergencyAlerts,
    addNotification,
  } = useApp();

  const [activeTab, setActiveTab] = useState('health'); // 'health' | 'video' | 'visits' | 'payments' | 'notes'
  const [isVisitModalOpen, setIsVisitModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // New Visit Request Form State
  const [newVisit, setNewVisit] = useState({
    date: '2026-11-14',
    timeSlot: '04:00 PM - 05:30 PM',
    visitorCount: 2,
    names: 'Vikram Rao, Sunita Rao',
    purpose: 'Weekend family visit with grandchildren',
  });

  // Current relative's linked resident
  const resident =
    residents.find((r) => r.id === currentUser?.linkedResidentId || r.name === currentUser?.linkedResidentName) ||
    residents[0];

  // Filter relative's payments
  const myPayments = payments.filter(
    (p) => p.residentId === resident.id || p.residentName === resident.name
  );

  // Filter relative's visits
  const myVisits = visits.filter(
    (v) => v.residentId === resident.id || v.residentName === resident.name
  );

  // Filter emergency alerts involving this resident
  const residentEmergencies = emergencyAlerts.filter(
    (a) => a.residentId === resident.id || a.residentName === resident.name
  );

  // Filter doctor notes for this resident
  const residentNotes = consultationNotes.filter(
    (n) => n.residentId === resident.id || n.residentName === resident.name
  );

  const handleStartCall = () => {
    startVideoCall({
      peerName: resident.name,
      peerRole: 'Resident',
      residentName: resident.name,
    });
  };

  const handleVisitSubmit = (e) => {
    e.preventDefault();
    requestVisit({
      relativeName: currentUser?.name || 'Vikram Rao',
      relationship: currentUser?.relationship || 'Son',
      residentId: resident.id,
      residentName: resident.name,
      room: resident.room,
      date: newVisit.date,
      timeSlot: newVisit.timeSlot,
      visitorCount: Number(newVisit.visitorCount),
      names: newVisit.names,
      purpose: newVisit.purpose,
    });
    setIsVisitModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Relative & Resident Link Card */}
        <div className="bg-gradient-to-r from-teal-800 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={resident.photo}
              alt={resident.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-teal-400 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-400 text-slate-950">
                  ✓ Verified Family Link
                </span>
                <span className="text-xs text-indigo-200">
                  Relationship: <strong>{currentUser?.relationship || 'Son'}</strong>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                Parent Care: {resident.name}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Staying in <strong>{resident.room}</strong> • Assigned Doctor: <strong>{resident.assignedDoctorName}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleStartCall}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white font-bold text-xs sm:text-sm shadow-xl hover:scale-105 transition flex items-center gap-2"
            >
              <Video className="w-5 h-5" />
              <span>Start Video Call with {resident.name.split(' ')[0]}</span>
            </button>
            <button
              onClick={() => setIsVisitModalOpen(true)}
              className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Visit</span>
            </button>
          </div>
        </div>

        {/* Emergency Alert Ribbon if parent triggered SOS */}
        {residentEmergencies.some((a) => a.status === 'Active' || a.status === 'Responding') && (
          <div className="p-4 bg-rose-600 text-white rounded-2xl shadow-lg flex items-center justify-between gap-4 animate-pulse">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-300" />
              <div>
                <p className="font-bold text-sm">
                  🚨 Priority Emergency Alert for {resident.name}!
                </p>
                <p className="text-xs text-rose-100">
                  Nursing team and Doctor Shenoy have been dispatched to {resident.room}.
                </p>
              </div>
            </div>
            <button
              onClick={handleStartCall}
              className="px-4 py-2 bg-white text-rose-800 font-bold text-xs rounded-xl shadow"
            >
              Video Call Room Now
            </button>
          </div>
        )}

        {/* Quick Vitals Overview Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Blood Pressure</span>
            <span className="text-xl font-black text-slate-900 mt-1 block">{resident.vitals?.bp}</span>
            <span className="text-[10px] text-emerald-600 font-semibold">Normal range</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Heart Rate</span>
            <span className="text-xl font-black text-rose-600 mt-1 block">{resident.vitals?.heartRate} bpm</span>
            <span className="text-[10px] text-slate-500 font-semibold">Resting pulse</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Oxygen (SpO2)</span>
            <span className="text-xl font-black text-teal-600 mt-1 block">{resident.vitals?.spo2}%</span>
            <span className="text-[10px] text-emerald-600 font-semibold">Optimal</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Blood Sugar</span>
            <span className="text-xl font-black text-amber-600 mt-1 block">{resident.vitals?.bloodSugar} mg/dL</span>
            <span className="text-[10px] text-amber-600 font-semibold">Post-prandial</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Body Temp</span>
            <span className="text-xl font-black text-slate-900 mt-1 block">{resident.vitals?.temperature} °F</span>
            <span className="text-[10px] text-emerald-600 font-semibold">No fever</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase block">Body Weight</span>
            <span className="text-xl font-black text-slate-900 mt-1 block">{resident.vitals?.weight} kg</span>
            <span className="text-[10px] text-slate-500 font-semibold">Stable</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
          {[
            { id: 'health', label: 'Clinical Vitals & Charts', icon: Activity },
            { id: 'video', label: 'Video Call & Call History', icon: Video },
            { id: 'visits', label: `Scheduled Visits (${myVisits.length})`, icon: Calendar },
            { id: 'payments', label: `Care Payments & Bills (${myPayments.length})`, icon: CreditCard },
            { id: 'notes', label: `Doctor Notes & Prescriptions (${residentNotes.length})`, icon: Stethoscope },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 rounded-t-2xl font-bold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
                  isActive
                    ? 'border-indigo-600 text-indigo-900 bg-white shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. HEALTH MONITORING WITH RECHARTS TAB */}
        {activeTab === 'health' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-teal-600" />
                    7-Day Blood Pressure & Heart Rate Trends
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Continuous clinical vitals recorded by nursing staff (Sample verified demo data)
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="flex items-center gap-1 text-teal-700">
                    <span className="w-3 h-3 rounded-full bg-teal-600 inline-block" /> Systolic BP
                  </span>
                  <span className="flex items-center gap-1 text-indigo-700">
                    <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" /> Diastolic BP
                  </span>
                  <span className="flex items-center gap-1 text-rose-600">
                    <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" /> Heart Rate
                  </span>
                </div>
              </div>

              {/* Chart Container */}
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={resident.vitalsHistory || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} domain={[60, 160]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="bpSys"
                      name="Systolic (mmHg)"
                      stroke="#0d9488"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="bpDia"
                      name="Diastolic (mmHg)"
                      stroke="#6366f1"
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="heartRate"
                      name="Heart Rate (bpm)"
                      stroke="#f43f5e"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Blood Sugar & Oxygen Area Chart */}
              <div className="pt-6 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-bold text-sm text-slate-800 mb-2">Blood Sugar Profile (mg/dL)</h4>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={resident.vitalsHistory || []}>
                        <CartesianGrid strokeDasharray="2 2" stroke="#f1f5f9" />
                        <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={10} domain={[80, 180]} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="bloodSugar"
                          stroke="#d97706"
                          fill="#fef3c7"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-800 mb-2">Blood Oxygen SpO2 Levels (%)</h4>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={resident.vitalsHistory || []}>
                        <CartesianGrid strokeDasharray="2 2" stroke="#f1f5f9" />
                        <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={10} domain={[90, 100]} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="spo2"
                          stroke="#059669"
                          fill="#d1fae5"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. VIDEO CALL & CALL LOGS TAB */}
        {activeTab === 'video' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <Video className="w-5 h-5 text-teal-600" />
                    High-Definition Video Calling
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Connect seamlessly with {resident.name} in Room {resident.room}.
                  </p>
                </div>
                <button
                  onClick={handleStartCall}
                  className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Start Live Video Call Now</span>
                </button>
              </div>

              {/* Call History Table */}
              <div>
                <h4 className="font-bold text-sm text-slate-800 mb-3">Previous Video Connections:</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-100 text-slate-700 text-[11px] uppercase">
                      <tr>
                        <th className="p-3 rounded-l-xl">Date & Time</th>
                        <th className="p-3">Duration</th>
                        <th className="p-3">Role / Channel</th>
                        <th className="p-3 rounded-r-xl">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {callHistory.map((call) => (
                        <tr key={call.id} className="hover:bg-slate-50">
                          <td className="p-3 font-semibold text-slate-800">{call.date}</td>
                          <td className="p-3 text-slate-600 font-mono">{call.duration}</td>
                          <td className="p-3 text-teal-700">{call.type} ({call.role})</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                              ✓ {call.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. SCHEDULED VISITS TAB */}
        {activeTab === 'visits' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Physical Campus Visits & Bookings
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Schedule family visits, guest lounge tea, or weekend celebrations with your loved one.
                  </p>
                </div>
                <button
                  onClick={() => setIsVisitModalOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Request New Visit</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myVisits.map((vis) => (
                  <div
                    key={vis.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm text-slate-900">
                        {vis.date} ({vis.timeSlot})
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          vis.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : vis.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {vis.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1">
                      <p><strong>Visitors ({vis.visitorCount}):</strong> {vis.names}</p>
                      <p><strong>Purpose:</strong> {vis.purpose}</p>
                      {vis.adminNotes && (
                        <p className="text-teal-800 bg-teal-50 p-2 rounded-lg border border-teal-100">
                          <strong>Admin Note:</strong> {vis.adminNotes}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 4. CARE PAYMENTS & BILLS TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h3 className="text-xl font-black text-slate-900">
                    Monthly Care Fee Invoices & Receipts
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Transparent billing for accommodation, medical monitoring, and dietary meals.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myPayments.map((inv) => (
                  <div
                    key={inv.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono font-bold text-xs text-slate-500">{inv.id}</span>
                        <h4 className="font-extrabold text-base text-slate-900">{inv.month}</h4>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-600 border-t border-slate-100 pt-2">
                      <div className="flex justify-between">
                        <span>Boarding & Accommodation:</span>
                        <span>{formatCurrencyINR(inv.baseCareFee)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Medical & Nurse Support:</span>
                        <span>{formatCurrencyINR(inv.medicalSupportFee)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Nutritional Diet & Snacks:</span>
                        <span>{formatCurrencyINR(inv.dietaryMealsFee)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t">
                        <span>Total Due:</span>
                        <span className="text-teal-700">{formatCurrencyINR(inv.total)}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">
                        {inv.status === 'Paid'
                          ? `Paid on ${inv.paidDate} via ${inv.paymentMethod}`
                          : `Due by ${inv.dueDate}`}
                      </span>

                      {inv.status !== 'Paid' ? (
                        <button
                          onClick={() => payInvoice(inv.id)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow"
                        >
                          Pay {formatCurrencyINR(inv.total)} (UPI/Card)
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedInvoice(inv)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" /> Receipt
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. DOCTOR NOTES TAB */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
              <div className="pb-4 border-b border-slate-200">
                <h3 className="text-xl font-black text-slate-900">
                  Doctor Clinical Observations & Prescriptions
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Logged by Dr. Arvind Shenoy and visiting specialists.
                </p>
              </div>

              <div className="space-y-4">
                {residentNotes.map((note) => (
                  <div key={note.id} className="p-5 rounded-2xl bg-teal-50/40 border border-teal-200 text-xs sm:text-sm space-y-2">
                    <div className="flex justify-between text-teal-900 font-bold">
                      <span>{note.doctorName} (Geriatric Specialist)</span>
                      <span>Review Date: {note.date}</span>
                    </div>
                    <p><strong>Clinical Assessment:</strong> {note.diagnosis}</p>
                    <p className="bg-white p-3 rounded-xl border border-teal-100 text-slate-800">
                      <strong>Rx / Instructions:</strong> {note.prescription}
                    </p>
                    <p className="text-slate-500 text-[11px]">Next Scheduled Evaluation: {note.nextReview}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* VISIT REQUEST MODAL */}
      {isVisitModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Request Family Campus Visit</h3>
              <button
                onClick={() => setIsVisitModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleVisitSubmit} className="space-y-3 mt-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Preferred Date *</label>
                <input
                  type="date"
                  required
                  value={newVisit.date}
                  onChange={(e) => setNewVisit({ ...newVisit, date: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Time Slot *</label>
                <select
                  value={newVisit.timeSlot}
                  onChange={(e) => setNewVisit({ ...newVisit, timeSlot: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                >
                  <option>10:00 AM - 11:30 AM (Morning)</option>
                  <option>04:00 PM - 05:30 PM (Evening Garden)</option>
                  <option>06:00 PM - 07:30 PM (After Dinner)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Number of Visitors & Names *</label>
                <input
                  type="text"
                  required
                  value={newVisit.names}
                  onChange={(e) => setNewVisit({ ...newVisit, names: e.target.value })}
                  placeholder="Vikram Rao, Sunita Rao (Daughter-in-law)"
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Purpose of Visit</label>
                <input
                  type="text"
                  value={newVisit.purpose}
                  onChange={(e) => setNewVisit({ ...newVisit, purpose: e.target.value })}
                  placeholder="e.g. Birthday celebration, bringing homemade sweets"
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsVisitModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Submit Visit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVOICE RECEIPT MODAL */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4 text-xs sm:text-sm">
            <div className="text-center pb-2 border-b">
              <h3 className="font-extrabold text-base text-slate-900">ElderCareConnect Receipt</h3>
              <p className="text-[11px] text-slate-500">Official Payment Voucher</p>
            </div>
            <div className="space-y-1 text-slate-600">
              <p><strong>Receipt #:</strong> {selectedInvoice.id}</p>
              <p><strong>Resident:</strong> {selectedInvoice.residentName}</p>
              <p><strong>Period:</strong> {selectedInvoice.month}</p>
              <p><strong>Amount Paid:</strong> {formatCurrencyINR(selectedInvoice.total)}</p>
              <p><strong>Transaction ID:</strong> {selectedInvoice.transactionId || 'TXN-9821034'}</p>
            </div>
            <button
              onClick={() => setSelectedInvoice(null)}
              className="w-full py-2 bg-slate-800 text-white font-semibold rounded-xl text-xs"
            >
              Close Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

