import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { formatCurrencyINR, formatDate } from '../../utils/formatters';
import {
  Shield,
  Users,
  HeartHandshake,
  AlertOctagon,
  Calendar,
  CheckSquare,
  CreditCard,
  Plus,
  Check,
  X,
  Trash2,
  PhoneCall,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  UserCheck,
  AlertTriangle,
  Stethoscope,
  Eye,
  FileText,
  DollarSign,
  Activity,
} from 'lucide-react';

export default function AdminDashboard() {
  const {
    residents,
    volunteers,
    updateVolunteerStatus,
    assignVolunteerToResident,
    tasks,
    createTask,
    updateTaskStatus,
    deleteTask,
    events,
    createEvent,
    deleteEvent,
    addResident,
    emergencyAlerts,
    updateEmergencyStatus,
    payments,
    payInvoice,
    doctors,
    addNotification,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const setActiveTab = (tab) => setSearchParams({ tab });

  // Modals state
  const [isAddResidentModalOpen, setIsAddResidentModalOpen] = useState(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState(false);
  const [isCreateEventModalOpen, setIsCreateEventModalOpen] = useState(false);
  const [eventToRemove, setEventToRemove] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // New Resident Form State
  const [newResForm, setNewResForm] = useState({
    name: '',
    age: '',
    gender: 'Male',
    room: '',
    bloodGroup: 'B+',
    primaryLanguage: 'Kannada / Tulu',
    assignedDoctorName: 'Dr. Arvind Shenoy',
    assignedDoctorId: 'doc-1',
    medicalConditions: '',
    emergencyName: '',
    emergencyRelationship: 'Son',
    emergencyPhone: '',
    emergencyEmail: '',
    notes: '',
  });

  // New Task Form State
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    description: '',
    residentId: 'res-1',
    volunteerId: 'vol-1',
    time: '10:00 AM - 11:00 AM',
    priority: 'Medium',
    category: 'Companionship',
  });

  // New Event Form State
  const [newEventForm, setNewEventForm] = useState({
    title: '',
    date: '2026-11-20',
    time: '04:00 PM - 06:00 PM',
    location: 'Central Courtyard',
    description: '',
    volunteersNeeded: 4,
    category: 'Cultural Celebration',
  });

  // Calculations for overview stats
  const totalResidents = residents.length;
  const totalVolunteers = volunteers.length;
  const activeVolunteers = volunteers.filter((v) => v.status === 'Approved').length;
  const pendingVolunteers = volunteers.filter((v) => v.status === 'Pending').length;
  const upcomingEventsCount = events.filter((e) => e.status === 'Upcoming').length;
  const pendingTasksCount = tasks.filter((t) => t.status !== 'Completed').length;
  const activeEmergencies = emergencyAlerts.filter(
    (a) => a.status === 'Active' || a.status === 'Responding'
  );

  // Handlers
  const handleAddResidentSubmit = (e) => {
    e.preventDefault();
    if (!newResForm.name || !newResForm.room) return;

    addResident({
      name: newResForm.name,
      age: Number(newResForm.age || 75),
      gender: newResForm.gender,
      room: newResForm.room,
      bloodGroup: newResForm.bloodGroup,
      primaryLanguage: newResForm.primaryLanguage,
      assignedDoctorId: newResForm.assignedDoctorId,
      assignedDoctorName: newResForm.assignedDoctorName,
      medicalConditions: newResForm.medicalConditions
        ? newResForm.medicalConditions.split(',').map((s) => s.trim())
        : ['Hypertension'],
      emergencyContact: {
        name: newResForm.emergencyName || 'Family Member',
        relationship: newResForm.emergencyRelationship || 'Relative',
        phone: newResForm.emergencyPhone || '+91 98450 00000',
        email: newResForm.emergencyEmail || '',
        verified: true,
      },
      notes: newResForm.notes || 'Admitted with care.',
    });

    setIsAddResidentModalOpen(false);
    setNewResForm({
      name: '',
      age: '',
      gender: 'Male',
      room: '',
      bloodGroup: 'B+',
      primaryLanguage: 'Kannada / Tulu',
      assignedDoctorName: 'Dr. Arvind Shenoy',
      assignedDoctorId: 'doc-1',
      medicalConditions: '',
      emergencyName: '',
      emergencyRelationship: 'Son',
      emergencyPhone: '',
      emergencyEmail: '',
      notes: '',
    });
  };

  const handleCreateTaskSubmit = (e) => {
    e.preventDefault();
    const res = residents.find((r) => r.id === newTaskForm.residentId) || residents[0];
    const vol = volunteers.find((v) => v.id === newTaskForm.volunteerId) || volunteers[0];

    createTask({
      title: newTaskForm.title,
      description: newTaskForm.description,
      residentId: res.id,
      residentName: res.name,
      room: res.room,
      volunteerId: vol.id,
      volunteerName: vol.name,
      time: newTaskForm.time,
      priority: newTaskForm.priority,
      category: newTaskForm.category,
    });

    setIsCreateTaskModalOpen(false);
    setNewTaskForm({
      title: '',
      description: '',
      residentId: 'res-1',
      volunteerId: 'vol-1',
      time: '10:00 AM - 11:00 AM',
      priority: 'Medium',
      category: 'Companionship',
    });
  };

  const handleCreateEventSubmit = (e) => {
    e.preventDefault();
    createEvent(newEventForm);
    setIsCreateEventModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Top Header */}
        <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-cyan-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-teal-300">
              <Shield className="w-9 h-9" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-slate-900">
                  Master Control Center
                </span>
                <span className="text-xs text-teal-200">
                  Campus: Kadri Hills, Mangaluru
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                Administrator Dashboard
              </h1>
              <p className="text-xs sm:text-sm text-teal-100 mt-1 max-w-xl">
                Comprehensive oversight of elderly care, verified volunteer mobilization, task allocations, and 24/7 emergency dispatch.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAddResidentModalOpen(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Admit New Resident</span>
            </button>
            <button
              onClick={() => setIsCreateTaskModalOpen(true)}
              className="px-4 py-2.5 bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Task</span>
            </button>
          </div>
        </div>

        {/* Overview Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          <div
            onClick={() => setActiveTab('residents')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400 cursor-pointer transition text-center"
          >
            <p className="text-[11px] font-bold text-slate-500 uppercase">Residents</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{totalResidents}</h3>
            <span className="text-[10px] text-teal-600 font-semibold">100% Monitored</span>
          </div>

          <div
            onClick={() => setActiveTab('volunteers')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400 cursor-pointer transition text-center"
          >
            <p className="text-[11px] font-bold text-slate-500 uppercase">Volunteers</p>
            <h3 className="text-2xl font-black text-teal-700 mt-1">{totalVolunteers}</h3>
            <span className="text-[10px] text-teal-600 font-semibold">{activeVolunteers} Active</span>
          </div>

          <div
            onClick={() => setActiveTab('volunteers')}
            className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm hover:border-amber-400 cursor-pointer transition text-center bg-amber-50/30"
          >
            <p className="text-[11px] font-bold text-amber-700 uppercase">Pending Apps</p>
            <h3 className="text-2xl font-black text-amber-600 mt-1">{pendingVolunteers}</h3>
            <span className="text-[10px] text-amber-800 font-semibold">Needs Approval</span>
          </div>

          <div
            onClick={() => setActiveTab('tasks')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400 cursor-pointer transition text-center"
          >
            <p className="text-[11px] font-bold text-slate-500 uppercase">Pending Tasks</p>
            <h3 className="text-2xl font-black text-blue-700 mt-1">{pendingTasksCount}</h3>
            <span className="text-[10px] text-blue-600 font-semibold">Allocated Today</span>
          </div>

          <div
            onClick={() => setActiveTab('events')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400 cursor-pointer transition text-center"
          >
            <p className="text-[11px] font-bold text-slate-500 uppercase">Events</p>
            <h3 className="text-2xl font-black text-purple-700 mt-1">{upcomingEventsCount}</h3>
            <span className="text-[10px] text-purple-600 font-semibold">Upcoming</span>
          </div>

          <div
            onClick={() => setActiveTab('emergency')}
            className={`p-4 rounded-2xl border shadow-sm cursor-pointer transition text-center ${activeEmergencies.length > 0
                ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500/20 animate-pulse'
                : 'bg-white border-slate-200'
              }`}
          >
            <p className="text-[11px] font-bold text-rose-700 uppercase">SOS Alerts</p>
            <h3 className="text-2xl font-black text-rose-700 mt-1">
              {activeEmergencies.length} Active
            </h3>
            <span className="text-[10px] text-rose-600 font-semibold">
              {emergencyAlerts.length} Total Logs
            </span>
          </div>

          <div
            onClick={() => setActiveTab('payments')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-400 cursor-pointer transition text-center"
          >
            <p className="text-[11px] font-bold text-slate-500 uppercase">Accounts</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">
              {payments.filter((p) => p.status === 'Pending').length} Pending
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold">Monthly Invoices</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Overview & Analytics', icon: Activity },
            { id: 'emergency', label: `Emergency Panel (${activeEmergencies.length})`, icon: AlertOctagon, badge: activeEmergencies.length > 0 },
            { id: 'volunteers', label: `Volunteer Management (${volunteers.length})`, icon: Users },
            { id: 'tasks', label: `Task Assignments (${tasks.length})`, icon: CheckSquare },
            { id: 'residents', label: `Resident Management (${residents.length})`, icon: HeartHandshake },
            { id: 'events', label: `Event Management (${events.length})`, icon: Calendar },
            { id: 'payments', label: `Payments & Accounts (${payments.length})`, icon: CreditCard },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 rounded-t-2xl font-bold text-xs sm:text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${isActive
                    ? 'border-teal-700 text-teal-900 bg-white shadow-sm'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
              >
                <Icon className={`w-4 h-4 ${tab.badge ? 'text-rose-600 animate-ping' : ''}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. OVERVIEW & ANALYTICS TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Emergency Status Quick Card */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <AlertOctagon className="w-5 h-5 text-rose-600" />
                    Live Emergency Center
                  </h3>
                  <button
                    onClick={() => setActiveTab('emergency')}
                    className="text-xs text-teal-700 font-bold hover:underline"
                  >
                    View All
                  </button>
                </div>

                {activeEmergencies.length > 0 ? (
                  activeEmergencies.map((alert) => (
                    <div
                      key={alert.id}
                      className="p-4 bg-rose-50 border-2 border-rose-200 rounded-2xl text-xs space-y-2 animate-pulse"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-rose-800 text-sm">{alert.residentName}</span>
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-mono font-bold">
                          {alert.status}
                        </span>
                      </div>
                      <p className="text-rose-950 font-medium">{alert.room} — {alert.type}</p>
                      <p className="text-slate-600">{alert.description}</p>
                      <button
                        onClick={() => updateEmergencyStatus(alert.id, 'Responding', 'Admin dispatched chief nurse')}
                        className="w-full py-1.5 bg-rose-600 text-white font-bold rounded-lg text-xs"
                      >
                        Acknowledge & Dispatch Response
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-slate-500 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                    <p className="text-xs font-bold text-emerald-900">All Quiet & Peaceful</p>
                    <p className="text-[11px] text-slate-500">No active SOS alerts at this moment.</p>
                  </div>
                )}
              </div>

              {/* Pending Volunteer Approvals */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-amber-600" />
                    Pending Volunteer Approvals
                  </h3>
                  <span className="text-xs font-bold text-amber-700">{pendingVolunteers} waiting</span>
                </div>

                <div className="space-y-3">
                  {volunteers
                    .filter((v) => v.status === 'Pending')
                    .map((v) => (
                      <div
                        key={v.id}
                        className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{v.name} ({v.age}y)</p>
                          <p className="text-slate-500">{v.languages?.join(', ')}</p>
                          <p className="text-teal-700 text-[11px]">{v.preferredTimings}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateVolunteerStatus(v.id, 'Approved')}
                            className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl"
                            title="Approve Volunteer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => updateVolunteerStatus(v.id, 'Rejected')}
                            className="p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl"
                            title="Reject Volunteer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  {pendingVolunteers === 0 && (
                    <p className="text-xs text-slate-400 py-6 text-center">No pending applications.</p>
                  )}
                </div>
              </div>

              {/* Scheduled Activities Today */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-teal-600" />
                    Upcoming Community Events
                  </h3>
                  <button
                    onClick={() => setIsCreateEventModalOpen(true)}
                    className="text-xs text-teal-700 font-bold hover:underline"
                  >
                    + Add
                  </button>
                </div>

                <div className="space-y-3">
                  {events.slice(0, 3).map((e) => (
                    <div key={e.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                      <div className="flex justify-between font-bold text-slate-900">
                        <span>{e.title}</span>
                        <span className="text-teal-700">{e.date}</span>
                      </div>
                      <p className="text-slate-500 mt-1">{e.location} • {e.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. EMERGENCY MANAGEMENT PANEL TAB */}
        {activeTab === 'emergency' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <AlertOctagon className="w-6 h-6 text-rose-600" />
                    Emergency SOS Monitoring & Dispatch Station
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Instant alerts generated when residents press bedside SOS, SAATHI emergency voice alert, or pendant alarms.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full">
                    Active: {activeEmergencies.length}
                  </span>
                  <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full">
                    Total Logged: {emergencyAlerts.length}
                  </span>
                </div>
              </div>

              {/* Alert List */}
              <div className="mt-6 space-y-4">
                {emergencyAlerts.map((alert) => {
                  const isActive = alert.status === 'Active';
                  const isResponding = alert.status === 'Responding';
                  const isResolved = alert.status === 'Resolved';

                  return (
                    <div
                      key={alert.id}
                      className={`p-6 rounded-3xl border-2 transition-all ${isActive
                          ? 'border-rose-500 bg-rose-50/50 shadow-lg'
                          : isResponding
                            ? 'border-amber-400 bg-amber-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`p-3 rounded-2xl ${isActive
                                ? 'bg-rose-600 text-white animate-bounce'
                                : isResponding
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                          >
                            <AlertTriangle className="w-6 h-6" />
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-black text-lg text-slate-900">
                                {alert.residentName}
                              </h3>
                              <span className="text-xs font-mono font-bold text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                                {alert.room}
                              </span>
                              <span
                                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${isActive
                                    ? 'bg-rose-600 text-white'
                                    : isResponding
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                              >
                                {alert.status}
                              </span>
                            </div>
                            <p className="text-xs text-rose-700 font-bold mt-0.5">
                              Alert Category: {alert.type} • Triggered: {alert.timestamp}
                            </p>
                          </div>
                        </div>

                        {/* Relative Contact Card */}
                        <div className="p-3 bg-white rounded-2xl border border-slate-200 text-xs space-y-1 shadow-sm">
                          <p className="text-slate-500 font-semibold">Registered Relative Contact:</p>
                          <p className="font-bold text-slate-800">{alert.relativeName}</p>
                          <a
                            href={`tel:${alert.relativePhone}`}
                            className="text-teal-700 font-bold hover:underline flex items-center gap-1"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            {alert.relativePhone}
                          </a>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 mb-4 bg-white/80 p-3 rounded-xl border border-slate-200">
                        <strong>Incident Notes:</strong> {alert.description}
                      </p>

                      {/* Action Timeline */}
                      {alert.actionLog && alert.actionLog.length > 0 && (
                        <div className="mb-4 p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
                          <span className="font-bold text-slate-600 uppercase text-[10px] tracking-wider block mb-1">
                            Response Trail & Action Log:
                          </span>
                          {alert.actionLog.map((log, i) => (
                            <div key={i} className="flex items-center gap-2 text-slate-600">
                              <span className="font-mono text-slate-400">[{log.time}]</span>
                              <span>{log.note}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-slate-200/60">
                        {isActive && (
                          <button
                            onClick={() =>
                              updateEmergencyStatus(
                                alert.id,
                                'Responding',
                                'Duty Nurse Anitha and Caretaker Raju dispatched with first aid kit.'
                              )
                            }
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow transition"
                          >
                            Dispatch Staff & Mark Responding
                          </button>
                        )}

                        {isResponding && (
                          <button
                            onClick={() =>
                              updateEmergencyStatus(
                                alert.id,
                                'Resolved',
                                'Resident attended, vitals checked, and stabilized. Son informed.'
                              )
                            }
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Mark Emergency Resolved
                          </button>
                        )}

                        {isResolved && (
                          <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            Case Closed Safely
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 3. VOLUNTEER MANAGEMENT TAB */}
        {activeTab === 'volunteers' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Registered Volunteers Directory ({volunteers.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Review applications, assign volunteers to residents, and track volunteer hours.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {volunteers.map((vol) => {
                  const isApproved = vol.status === 'Approved';
                  const isPending = vol.status === 'Pending';

                  return (
                    <div
                      key={vol.id}
                      className="bg-white rounded-3xl p-5 border-2 border-slate-200 shadow-sm flex flex-col justify-between hover:border-teal-300 transition"
                    >
                      <div>
                        <div className="flex items-center gap-3 mb-3">
                          <img
                            src={vol.photo}
                            alt={vol.name}
                            className="w-14 h-14 rounded-2xl object-cover border border-teal-200"
                          />
                          <div>
                            <h3 className="font-bold text-base text-slate-900">{vol.name}</h3>
                            <p className="text-xs text-slate-500">{vol.gender}, {vol.age} years</p>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isApproved
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : isPending
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                            >
                              {vol.status}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs text-slate-600 mb-4">
                          <p><strong>Contact:</strong> {vol.phone} | {vol.email}</p>
                          <p><strong>Languages:</strong> {vol.languages?.join(', ')}</p>
                          <p><strong>Available Days:</strong> {vol.availableDays?.join(', ')}</p>
                          <p><strong>Preferred Hours:</strong> {vol.preferredTimings}</p>
                          <p className="p-2 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 italic">
                            "{vol.reason}"
                          </p>
                        </div>
                      </div>

                      {/* Approval / Allocation controls */}
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        {isPending && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => updateVolunteerStatus(vol.id, 'Approved')}
                              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => updateVolunteerStatus(vol.id, 'Rejected')}
                              className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
                            >
                              Reject
                            </button>
                          </div>
                        )}

                        {isApproved && (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-500">Completed Service:</span>
                              <span className="font-bold text-teal-700">{vol.hoursCompleted} Hours</span>
                            </div>

                            {/* Quick Resident Assigner */}
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                Assign to Senior Resident:
                              </label>
                              <select
                                onChange={(e) => {
                                  if (e.target.value) {
                                    assignVolunteerToResident(vol.id, e.target.value);
                                  }
                                }}
                                defaultValue=""
                                className="w-full text-xs p-2 rounded-xl border border-slate-300 bg-white"
                              >
                                <option value="" disabled>Select resident...</option>
                                {residents.map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.name} ({r.room})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 4. TASK ASSIGNMENT TAB */}
        {activeTab === 'tasks' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Task Allocations & Duty Management ({tasks.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Assign and oversee companionship, reading, walking, and assistance duties.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateTaskModalOpen(true)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create New Task</span>
                </button>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="p-3.5 rounded-l-xl">Task Title & Category</th>
                      <th className="p-3.5">Elder Resident</th>
                      <th className="p-3.5">Assigned Volunteer</th>
                      <th className="p-3.5">Date & Time</th>
                      <th className="p-3.5">Priority</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 rounded-r-xl text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tasks.map((task) => (
                      <tr key={task.id} className="hover:bg-slate-50 transition">
                        <td className="p-3.5">
                          <p className="font-bold text-slate-900">{task.title}</p>
                          <p className="text-slate-500 text-xs">{task.category}</p>
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold text-slate-800">{task.residentName}</p>
                          <p className="text-slate-500 text-xs">{task.room}</p>
                        </td>
                        <td className="p-3.5">
                          <span className="font-medium text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
                            {task.volunteerName}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-600">
                          {task.date}, {task.time}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-bold ${task.priority === 'High'
                                ? 'bg-rose-100 text-rose-800'
                                : task.priority === 'Medium'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${task.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : task.status === 'In Progress'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                          >
                            {task.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                            title="Delete Task"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. RESIDENT MANAGEMENT TAB */}
        {activeTab === 'residents' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Elderly Residents Roster ({residents.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Monitor admissions, medical diagnoses, emergency contacts, and assigned caregivers.
                  </p>
                </div>
                <button
                  onClick={() => setIsAddResidentModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Admit New Resident</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {residents.map((res) => (
                  <div
                    key={res.id}
                    className="p-6 rounded-3xl border border-slate-200 bg-white hover:border-teal-300 shadow-sm transition space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={res.photo}
                        alt={res.name}
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-teal-200"
                      />
                      <div>
                        <h3 className="font-extrabold text-lg text-slate-900">
                          {res.name}
                        </h3>
                        <p className="text-xs text-teal-700 font-bold">
                          {res.room} • {res.gender}, Age {res.age}
                        </p>
                        <p className="text-xs text-slate-500">
                          Blood Group: <strong>{res.bloodGroup}</strong> | Language: {res.primaryLanguage}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-500 block mb-0.5 font-medium">Assigned Doctor:</span>
                        <span className="font-bold text-slate-800">{res.assignedDoctorName}</span>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-slate-500 block mb-0.5 font-medium">Volunteer Companion:</span>
                        <span className="font-bold text-slate-800">{res.assignedVolunteerName || 'Unassigned'}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-teal-50/50 rounded-xl border border-teal-100 text-xs space-y-1">
                      <p className="font-bold text-teal-900">Registered Relative / Emergency Contact:</p>
                      <p className="text-slate-700">
                        {res.emergencyContact?.name} ({res.emergencyContact?.relationship}) — {res.emergencyContact?.phone}
                      </p>
                    </div>

                    <div className="text-xs text-slate-600">
                      <strong>Medical Conditions:</strong> {res.medicalConditions?.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 6. EVENT MANAGEMENT TAB */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Community Events & Celebrations ({events.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Organize bhajans, medical checkup camps, festivals, and cultural entertainment.
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateEventModalOpen(true)}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Event</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {events.length === 0 ? (
                  <div className="md:col-span-2 p-10 text-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 text-stone-500 text-sm">
                    No events scheduled. Click <strong>Create Event</strong> to add one.
                  </div>
                ) : (
                  events.map((evt) => (
                    <div
                      key={evt.id}
                      className="p-6 rounded-2xl border border-stone-200 bg-white shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                            {evt.category}
                          </span>
                          <span className="text-xs font-semibold text-stone-500">
                            {evt.status}
                          </span>
                        </div>

                        <h3 className="font-extrabold text-lg text-stone-900 mb-1">
                          {evt.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">
                          {evt.description}
                        </p>

                        <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-xs space-y-1">
                          <p><strong>Date & Time:</strong> {evt.date} • {evt.time}</p>
                          <p><strong>Venue:</strong> {evt.location}</p>
                          <p><strong>Volunteers Needed:</strong> {evt.volunteersNeeded} slots</p>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-3 text-xs text-stone-500">
                        <span className="truncate">
                          Assigned: {evt.volunteersAssigned?.join(', ') || 'No volunteers allocated'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEventToRemove(evt)}
                          className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold flex items-center gap-1.5 shrink-0 transition"
                          title={`Remove ${evt.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Remove Event Quick Section */}
              {events.length > 0 && (
                <div className="mt-8 pt-6 border-t border-stone-200">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="text-sm font-bold text-stone-900">
                        Remove Event
                      </h3>
                      <p className="text-xs text-stone-500">
                        Select an event below to cancel and remove it from the community calendar.
                      </p>
                    </div>
                  </div>
                  <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-stone-50/60 overflow-hidden">
                    {events.map((evt) => (
                      <div
                        key={`remove-${evt.id}`}
                        className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 bg-white hover:bg-stone-50 transition"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-stone-900 truncate">{evt.title}</p>
                          <p className="text-xs text-stone-500">
                            {evt.date} • {evt.time} • {evt.location}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEventToRemove(evt)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Event</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. PAYMENT MANAGEMENT TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-xl font-black text-slate-900">
                    Resident Fee & Care Accounts
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Monthly resident boarding, nursing care fees, dietary support, and payment receipts.
                  </p>
                </div>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="p-3.5 rounded-l-xl">Invoice ID</th>
                      <th className="p-3.5">Elder Resident</th>
                      <th className="p-3.5">Relative / Payer</th>
                      <th className="p-3.5">Month</th>
                      <th className="p-3.5">Total Amount</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 rounded-r-xl text-right">Invoice Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 transition">
                        <td className="p-3.5 font-mono font-bold text-slate-900">{inv.id}</td>
                        <td className="p-3.5 font-semibold text-slate-800">{inv.residentName}</td>
                        <td className="p-3.5 text-slate-600">{inv.relativeName}</td>
                        <td className="p-3.5 text-slate-600">{inv.month}</td>
                        <td className="p-3.5 font-bold text-slate-900">
                          {formatCurrencyINR(inv.total)}
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${inv.status === 'Paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : inv.status === 'Pending'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                          >
                            {inv.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="px-3 py-1 bg-slate-100 hover:bg-teal-50 text-teal-800 rounded-lg text-xs font-bold transition flex items-center gap-1 ml-auto"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>View Bill</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL: ADMIT NEW RESIDENT */}
      {isAddResidentModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-xl font-bold text-slate-900">Admit New Elderly Resident</h3>
              <button
                onClick={() => setIsAddResidentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddResidentSubmit} className="space-y-4 mt-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newResForm.name}
                    onChange={(e) => setNewResForm({ ...newResForm, name: e.target.value })}
                    placeholder="e.g. Subrahmanya Shastri"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Room Number *</label>
                  <input
                    type="text"
                    required
                    value={newResForm.room}
                    onChange={(e) => setNewResForm({ ...newResForm, room: e.target.value })}
                    placeholder="Room 106 (Lotus Wing)"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    value={newResForm.age}
                    onChange={(e) => setNewResForm({ ...newResForm, age: e.target.value })}
                    placeholder="76"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gender</label>
                  <select
                    value={newResForm.gender}
                    onChange={(e) => setNewResForm({ ...newResForm, gender: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Blood Group</label>
                  <input
                    type="text"
                    value={newResForm.bloodGroup}
                    onChange={(e) => setNewResForm({ ...newResForm, bloodGroup: e.target.value })}
                    placeholder="B+"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assigned Doctor</label>
                <select
                  value={newResForm.assignedDoctorName}
                  onChange={(e) => {
                    const doc = doctors.find((d) => d.name === e.target.value);
                    setNewResForm({
                      ...newResForm,
                      assignedDoctorName: e.target.value,
                      assignedDoctorId: doc ? doc.id : 'doc-1',
                    });
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.name}>{d.name} ({d.specialty})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Medical Conditions (comma separated)</label>
                <input
                  type="text"
                  value={newResForm.medicalConditions}
                  onChange={(e) => setNewResForm({ ...newResForm, medicalConditions: e.target.value })}
                  placeholder="e.g. Mild Hypertension, Cataract surgery"
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Emergency Relative Name</label>
                  <input
                    type="text"
                    value={newResForm.emergencyName}
                    onChange={(e) => setNewResForm({ ...newResForm, emergencyName: e.target.value })}
                    placeholder="Son / Daughter Name"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Emergency Phone Number</label>
                  <input
                    type="tel"
                    value={newResForm.emergencyPhone}
                    onChange={(e) => setNewResForm({ ...newResForm, emergencyPhone: e.target.value })}
                    placeholder="+91 98450 XXXXX"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddResidentModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold"
                >
                  Save Resident Admission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE TASK */}
      {isCreateTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Assign Volunteer Duty</h3>
              <button
                onClick={() => setIsCreateTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-3 mt-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Task Title *</label>
                <input
                  type="text"
                  required
                  value={newTaskForm.title}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  placeholder="e.g. Evening Bhajans & Lawn Walk"
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Resident *</label>
                <select
                  value={newTaskForm.residentId}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, residentId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                >
                  {residents.map((r) => (
                    <option key={r.id} value={r.id}>{r.name} ({r.room})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assign to Volunteer *</label>
                <select
                  value={newTaskForm.volunteerId}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, volunteerId: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                >
                  {volunteers.map((v) => (
                    <option key={v.id} value={v.id}>{v.name} ({v.status})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Time Slot</label>
                  <input
                    type="text"
                    value={newTaskForm.time}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, time: e.target.value })}
                    placeholder="10:30 AM - 11:30 AM"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Priority</label>
                  <select
                    value={newTaskForm.priority}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, priority: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none bg-white"
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description / Care Instructions</label>
                <textarea
                  rows={2}
                  value={newTaskForm.description}
                  onChange={(e) => setNewTaskForm({ ...newTaskForm, description: e.target.value })}
                  placeholder="Special instructions for the volunteer..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateTaskModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE EVENT */}
      {isCreateEventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">Create Community Event</h3>
              <button
                onClick={() => setIsCreateEventModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEventSubmit} className="space-y-3 mt-4 text-xs sm:text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={newEventForm.title}
                  onChange={(e) => setNewEventForm({ ...newEventForm, title: e.target.value })}
                  placeholder="e.g. Classical Flute & Bhajan Evening"
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={newEventForm.date}
                    onChange={(e) => setNewEventForm({ ...newEventForm, date: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={newEventForm.time}
                    onChange={(e) => setNewEventForm({ ...newEventForm, time: e.target.value })}
                    placeholder="05:00 PM - 07:00 PM"
                    className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Location / Venue</label>
                <input
                  type="text"
                  value={newEventForm.location}
                  onChange={(e) => setNewEventForm({ ...newEventForm, location: e.target.value })}
                  placeholder="Central Courtyard & Lawn"
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newEventForm.description}
                  onChange={(e) => setNewEventForm({ ...newEventForm, description: e.target.value })}
                  placeholder="Event details..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 outline-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateEventModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold"
                >
                  Schedule Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRM REMOVE EVENT */}
      {eventToRemove && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="text-lg font-extrabold text-stone-900 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-600" />
                <span>Confirm Event Removal</span>
              </h3>
              <button
                type="button"
                onClick={() => setEventToRemove(null)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              Are you sure you want to remove <strong className="text-stone-900">{eventToRemove.title}</strong> scheduled for <span className="font-semibold">{eventToRemove.date}</span>?
            </p>
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setEventToRemove(null)}
                className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteEvent(eventToRemove.id);
                  setEventToRemove(null);
                }}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition"
              >
                Remove Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VIEW INVOICE */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Invoice: {selectedInvoice.id}</h3>
                <p className="text-xs text-slate-500">{selectedInvoice.month}</p>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs sm:text-sm">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Resident:</span>
                  <span className="font-bold text-slate-800">{selectedInvoice.residentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Billed To (Relative):</span>
                  <span className="font-bold text-slate-800">{selectedInvoice.relativeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className={`font-bold ${selectedInvoice.status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                    {selectedInvoice.status}
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-b border-slate-200 py-3">
                <div className="flex justify-between">
                  <span className="text-slate-600">Base Room & Boarding:</span>
                  <span className="font-bold">{formatCurrencyINR(selectedInvoice.baseCareFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Nursing & Medical Support:</span>
                  <span className="font-bold">{formatCurrencyINR(selectedInvoice.medicalSupportFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Nutritional Dietary Meals:</span>
                  <span className="font-bold">{formatCurrencyINR(selectedInvoice.dietaryMealsFee)}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t">
                  <span>Total Amount:</span>
                  <span className="text-teal-700">{formatCurrencyINR(selectedInvoice.total)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              {selectedInvoice.status !== 'Paid' && (
                <button
                  onClick={() => {
                    payInvoice(selectedInvoice.id);
                    setSelectedInvoice(null);
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow"
                >
                  Mark as Paid (Receive Payment)
                </button>
              )}
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 bg-slate-800 text-white font-semibold text-xs rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

