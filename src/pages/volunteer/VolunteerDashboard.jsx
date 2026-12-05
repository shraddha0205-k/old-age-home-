import React, { useState } from 'react';
import { useApp } from '../../context/useApp';
import {
  Users,
  CheckCircle,
  Clock,
  Calendar,
  Heart,
  Award,
  BookOpen,
  ArrowRight,
  AlertCircle,
  Bell,
  Check,
  ChevronRight,
  MapPin,
  Sparkles,
  Smile,
  ListTodo,
} from 'lucide-react';

export default function VolunteerDashboard() {
  const {
    currentUser,
    tasks,
    updateTaskStatus,
    events,
    residents,
    volunteers,
    addNotification,
  } = useApp();

  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'schedule' | 'residents' | 'events'
  const [taskFilter, setTaskFilter] = useState('All'); // 'All' | 'Pending' | 'In Progress' | 'Completed'

  // Current volunteer object
  const volunteer =
    volunteers.find((v) => v.email === currentUser?.email || v.name === currentUser?.name) ||
    volunteers[0];

  // Filter tasks assigned to this volunteer or open tasks
  const myTasks = tasks.filter(
    (t) => t.volunteerId === volunteer.id || t.volunteerName === volunteer.name
  );

  const displayedTasks =
    taskFilter === 'All'
      ? myTasks
      : myTasks.filter((t) => t.status === taskFilter);

  // Assigned residents
  const myResidents = residents.filter(
    (r) =>
      r.assignedVolunteerId === volunteer.id ||
      r.assignedVolunteerName === volunteer.name ||
      volunteer.assignedResidentIds?.includes(r.id)
  );

  const pendingCount = myTasks.filter((t) => t.status === 'Pending').length;
  const inProgressCount = myTasks.filter((t) => t.status === 'In Progress').length;
  const completedCount = myTasks.filter((t) => t.status === 'Completed').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Top Banner */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-cyan-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={volunteer.photo || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80'}
              alt={volunteer.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 24 24' fill='none' stroke='%230d9488' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='12' cy='7' r='4'/%3E%3C/svg%3E";
              }}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/50 shadow"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-slate-900">
                  {volunteer.status === 'Approved' ? '★ Verified Volunteer' : '⏳ Application Under Review'}
                </span>
                <span className="text-xs text-teal-100 font-mono">
                  ID: {volunteer.id}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mt-1">
                Namaskara, {volunteer.name}!
              </h1>
              <p className="text-xs sm:text-sm text-teal-100 mt-1 max-w-xl">
                Thank you for touching lives today. You have {pendingCount} tasks awaiting your care.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur px-4 py-2.5 rounded-2xl border border-white/20 text-center">
              <span className="text-xs text-teal-200 uppercase font-bold tracking-wider block">Completed Hours</span>
              <span className="text-2xl sm:text-3xl font-black text-amber-300">
                {volunteer.hoursCompleted} hrs
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur px-4 py-2.5 rounded-2xl border border-white/20 text-center">
              <span className="text-xs text-teal-200 uppercase font-bold tracking-wider block">Attendance Streak</span>
              <span className="text-2xl sm:text-3xl font-black text-emerald-300">
                {volunteer.attendanceStreak} days
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Assigned Elders</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{myResidents.length} Residents</h3>
              <p className="text-xs text-teal-600 mt-0.5">Primary Care Companion</p>
            </div>
            <div className="p-3 bg-teal-50 rounded-xl text-teal-700">
              <Heart className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Duties</p>
              <h3 className="text-2xl font-black text-amber-600 mt-1">{pendingCount} Tasks</h3>
              <p className="text-xs text-slate-500 mt-0.5">Awaiting Acceptance</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-amber-700">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">In Progress</p>
              <h3 className="text-2xl font-black text-blue-600 mt-1">{inProgressCount} Tasks</h3>
              <p className="text-xs text-slate-500 mt-0.5">Active with residents</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-700">
              <ListTodo className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Completed Tasks</p>
              <h3 className="text-2xl font-black text-emerald-600 mt-1">{completedCount} Tasks</h3>
              <p className="text-xs text-emerald-600 mt-0.5">Verified by Admin</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-700">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Admin Announcements & Notification Ribbon */}
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-950">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-amber-200/80 rounded-xl text-amber-900">
              <Bell className="w-4 h-4" />
            </span>
            <span>
              <strong>Admin Notice:</strong> Deepavali Cultural Night is this Saturday at 5:00 PM. Volunteers needed for lighting safe diyas and flower rangoli in Central Courtyard.
            </span>
          </div>
          <button
            onClick={() => setActiveTab('events')}
            className="px-3 py-1 bg-amber-200 hover:bg-amber-300 text-amber-950 font-bold rounded-lg text-xs shrink-0"
          >
            View Event
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('tasks')}
            className={`px-5 py-3 rounded-t-2xl font-bold text-sm transition-all border-b-2 ${
              activeTab === 'tasks'
                ? 'border-teal-600 text-teal-800 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Assigned Tasks ({myTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('residents')}
            className={`px-5 py-3 rounded-t-2xl font-bold text-sm transition-all border-b-2 ${
              activeTab === 'residents'
                ? 'border-teal-600 text-teal-800 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Assigned Elderly Residents ({myResidents.length})
          </button>
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-5 py-3 rounded-t-2xl font-bold text-sm transition-all border-b-2 ${
              activeTab === 'schedule'
                ? 'border-teal-600 text-teal-800 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Duty Schedule & Attendance
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`px-5 py-3 rounded-t-2xl font-bold text-sm transition-all border-b-2 ${
              activeTab === 'events'
                ? 'border-teal-600 text-teal-800 bg-white shadow-sm'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Upcoming Events ({events.length})
          </button>
        </div>

        {/* TAB 1: ASSIGNED TASKS */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            {/* Filter buttons */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-1.5 bg-slate-200/60 p-1 rounded-xl text-xs font-semibold">
                {['All', 'Pending', 'In Progress', 'Completed'].map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTaskFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg transition ${
                      taskFilter === filter
                        ? 'bg-white text-slate-900 font-bold shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Showing {displayedTasks.length} tasks
              </p>
            </div>

            {/* Task Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedTasks.map((t) => {
                const isPending = t.status === 'Pending';
                const isInProgress = t.status === 'In Progress';
                const isCompleted = t.status === 'Completed';

                return (
                  <div
                    key={t.id}
                    className={`p-6 rounded-3xl bg-white border-2 transition-all shadow-sm hover:shadow-md flex flex-col justify-between ${
                      isCompleted
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : isInProgress
                        ? 'border-blue-300 ring-2 ring-blue-500/10'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            t.priority === 'High'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : t.priority === 'Medium'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {t.priority} Priority • {t.category}
                        </span>

                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-xl ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-800'
                              : isInProgress
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>

                      <h3 className="font-extrabold text-base sm:text-lg text-slate-900 mb-1">
                        {t.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                        {t.description}
                      </p>

                      <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1 mb-4">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Resident / Location:</span>
                          <span className="font-bold text-slate-800">{t.residentName} ({t.room})</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Scheduled Time:</span>
                          <span className="font-bold text-teal-700">{t.date}, {t.time}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                      {isPending && (
                        <button
                          onClick={() => updateTaskStatus(t.id, 'In Progress')}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-sm transition flex items-center gap-1.5"
                        >
                          <span>Accept Task</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {isInProgress && (
                        <button
                          onClick={() => updateTaskStatus(t.id, 'Completed')}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-sm transition flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Completed (+1 Hour)</span>
                        </button>
                      )}

                      {isCompleted && (
                        <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          Duty Successfully Accomplished
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ASSIGNED RESIDENTS */}
        {activeTab === 'residents' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myResidents.map((res) => (
              <div
                key={res.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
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
                        {res.room} • Age: {res.age}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Language: {res.primaryLanguage}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-100">
                      <span className="font-bold text-teal-900 block mb-1">Preferences & Personality:</span>
                      <p className="text-slate-700">{res.notes}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="font-bold text-slate-800 block mb-1">Care & Precaution:</span>
                      <div className="flex flex-wrap gap-1">
                        {res.medicalConditions?.map((c, i) => (
                          <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[11px] text-slate-700">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Doctor In-Charge:</span>
                  <span className="font-bold text-slate-800">{res.assignedDoctorName}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: SCHEDULE & ATTENDANCE */}
        {activeTab === 'schedule' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Weekly Volunteer Duty Schedule</h3>
              <p className="text-xs text-slate-500">
                Your preferred timings: <strong>{volunteer.preferredTimings}</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {['Monday', 'Wednesday', 'Friday', 'Saturday'].map((day, idx) => (
                <div key={day} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-extrabold text-sm text-slate-900">{day}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800">
                      Active Slot
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mb-1">09:30 AM – 12:30 PM</p>
                  <p className="text-xs text-slate-500">Ramachandra Rao (Room 104) & Recreation Hall</p>
                </div>
              ))}
            </div>

            {/* Attendance streak meter */}
            <div className="p-5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-extrabold text-base text-slate-900">Attendance Badge & Star Rating</h4>
                <p className="text-xs text-slate-600">
                  Your consistency brings comfort to seniors. Current rating: <strong>★ {volunteer.rating} / 5.0</strong>
                </p>
              </div>
              <button
                onClick={() =>
                  addNotification({
                    type: 'success',
                    title: 'Attendance Confirmed',
                    message: "Today's volunteer session check-in recorded.",
                  })
                }
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition"
              >
                ✓ Check-In for Today's Duty
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: UPCOMING EVENTS */}
        {activeTab === 'events' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((evt) => (
              <div
                key={evt.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800">
                      {evt.category}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {evt.status}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-lg text-slate-900 mb-1">
                    {evt.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                    {evt.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-teal-600" />
                      <span>{evt.date} • {evt.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-teal-600" />
                      <span>{evt.location}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Volunteers assigned: <strong>{evt.volunteersAssigned?.join(', ') || 'None yet'}</strong>
                  </span>
                  <button
                    onClick={() =>
                      addNotification({
                        type: 'success',
                        title: 'Event Signed Up',
                        message: `You registered to volunteer for: ${evt.title}`,
                      })
                    }
                    className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition"
                  >
                    Volunteer for Event
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

