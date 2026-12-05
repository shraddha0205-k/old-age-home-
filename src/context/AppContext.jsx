import React, { useState, useEffect } from 'react';
import { AppContext } from './useApp';
import {
  INITIAL_RESIDENTS,
  INITIAL_VOLUNTEERS,
  INITIAL_TASKS,
  INITIAL_EVENTS,
  INITIAL_EMERGENCY_ALERTS,
  INITIAL_VISITS,
  INITIAL_PAYMENTS,
  INITIAL_DOCTORS,
  INITIAL_CONSULTATION_NOTES,
  INITIAL_CALL_HISTORY,
} from '../data/initialData';
import {
  startContinuousEmergencyBuzz,
  stopContinuousEmergencyBuzz,
  dispatchBackgroundSOSNotification,
  clearBackgroundSOSNotification,
  playSuccessChime,
  playCallRingtone,
} from '../utils/soundAlerts';
import { signOutFirebase } from '../config/firebase';

export function AppProvider({ children }) {
  // Current active logged-in user profile
  // Roles: 'admin' | 'volunteer' | 'resident' | 'relative' | 'doctor'
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('ecc_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    // Default demo user: Elderly Resident Ramachandra Rao for instant experience
    return {
      role: 'resident',
      id: 'res-1',
      name: 'Ramachandra Rao',
      room: 'Room 104',
      photo: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=250&auto=format&fit=crop&q=80',
    };
  });

  // State collections initialized from localStorage or rich initial seed data
  const [residents, setResidents] = useState(() => {
    const saved = localStorage.getItem('ecc_residents');
    return saved ? JSON.parse(saved) : INITIAL_RESIDENTS;
  });

  const [volunteers, setVolunteers] = useState(() => {
    const saved = localStorage.getItem('ecc_volunteers');
    return saved ? JSON.parse(saved) : INITIAL_VOLUNTEERS;
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('ecc_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [events, setEvents] = useState(() => {
    const saved = localStorage.getItem('ecc_events');
    return saved ? JSON.parse(saved) : INITIAL_EVENTS;
  });

  const [emergencyAlerts, setEmergencyAlerts] = useState(() => {
    const saved = localStorage.getItem('ecc_emergency');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((a) => (a.id === 'sos-1' && a.status === 'Responding' ? { ...a, status: 'Resolved' } : a));
      } catch (e) {
        /* ignore */
      }
    }
    return INITIAL_EMERGENCY_ALERTS;
  });

  const [visits, setVisits] = useState(() => {
    const saved = localStorage.getItem('ecc_visits');
    return saved ? JSON.parse(saved) : INITIAL_VISITS;
  });

  const [payments, setPayments] = useState(() => {
    const saved = localStorage.getItem('ecc_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [doctors, setDoctors] = useState(() => {
    const saved = localStorage.getItem('ecc_doctors');
    return saved ? JSON.parse(saved) : INITIAL_DOCTORS;
  });

  const [consultationNotes, setConsultationNotes] = useState(() => {
    const saved = localStorage.getItem('ecc_notes');
    return saved ? JSON.parse(saved) : INITIAL_CONSULTATION_NOTES;
  });

  const [callHistory, setCallHistory] = useState(() => {
    const saved = localStorage.getItem('ecc_call_history');
    return saved ? JSON.parse(saved) : INITIAL_CALL_HISTORY;
  });

  // Global video call state
  const [activeCall, setActiveCall] = useState(null); // { isOpen, peerName, peerRole, residentName, duration }

  // Accessibility state
  const [fontScale, setFontScale] = useState(() => localStorage.getItem('ecc_font_scale') || 'normal');
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('ecc_high_contrast') === 'true');

  // Notification toast stack - empty by default (no unwanted popups on load)
  const [notifications, setNotifications] = useState([]);
  const [isSirenBuzzing, setIsSirenBuzzing] = useState(false);

  // Sync SOS buzzing across any open browser tabs
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
    const channel = new BroadcastChannel('ecc_sos_channel');
    channel.onmessage = (event) => {
      if (event.data?.type === 'SOS_BUZZ_START') {
        startContinuousEmergencyBuzz();
        setIsSirenBuzzing(true);
      } else if (event.data?.type === 'SOS_BUZZ_STOP') {
        stopContinuousEmergencyBuzz();
        setIsSirenBuzzing(false);
      }
    };
    return () => channel.close();
  }, []);

  // Sync to localStorage
  useEffect(() => { localStorage.setItem('ecc_user', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('ecc_residents', JSON.stringify(residents)); }, [residents]);
  useEffect(() => { localStorage.setItem('ecc_volunteers', JSON.stringify(volunteers)); }, [volunteers]);
  useEffect(() => { localStorage.setItem('ecc_tasks', JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('ecc_events', JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem('ecc_emergency', JSON.stringify(emergencyAlerts)); }, [emergencyAlerts]);
  useEffect(() => { localStorage.setItem('ecc_visits', JSON.stringify(visits)); }, [visits]);
  useEffect(() => { localStorage.setItem('ecc_payments', JSON.stringify(payments)); }, [payments]);
  useEffect(() => { localStorage.setItem('ecc_doctors', JSON.stringify(doctors)); }, [doctors]);
  useEffect(() => { localStorage.setItem('ecc_notes', JSON.stringify(consultationNotes)); }, [consultationNotes]);
  useEffect(() => { localStorage.setItem('ecc_call_history', JSON.stringify(callHistory)); }, [callHistory]);
  useEffect(() => { localStorage.setItem('ecc_font_scale', fontScale); }, [fontScale]);
  useEffect(() => { localStorage.setItem('ecc_high_contrast', highContrast); }, [highContrast]);

  // Push toast notification with automatic self-dismissal
  const addNotification = (notif) => {
    const id = Date.now();
    const newNotif = {
      id,
      time: 'Just now',
      ...notif,
    };
    setNotifications((prev) => [newNotif, ...prev.slice(0, 4)]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Switch demo persona instantly
  const switchRole = (role) => {
    if (role === 'admin') {
      setCurrentUser({
        role: 'admin',
        id: 'admin-1',
        name: 'Chief Admin (Radhika Sharma)',
        email: 'admin@eldercareconnect.org',
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80',
      });
      addNotification({ type: 'info', title: 'Role Switched', message: 'Logged in as Chief Administrator' });
    } else if (role === 'volunteer') {
      const vol = volunteers[0] || INITIAL_VOLUNTEERS[0];
      setCurrentUser({
        role: 'volunteer',
        id: vol.id,
        name: vol.name,
        email: vol.email,
        photo: vol.photo,
      });
      addNotification({ type: 'info', title: 'Role Switched', message: `Logged in as Volunteer (${vol.name})` });
    } else if (role === 'resident') {
      const res = residents[0] || INITIAL_RESIDENTS[0];
      setCurrentUser({
        role: 'resident',
        id: res.id,
        name: res.name,
        room: res.room,
        photo: res.photo,
      });
      addNotification({ type: 'info', title: 'Role Switched', message: `Logged in as Resident (${res.name})` });
    } else if (role === 'relative') {
      setCurrentUser({
        role: 'relative',
        id: 'rel-1',
        name: 'Vikram Rao',
        relationship: 'Son',
        linkedResidentId: 'res-1',
        linkedResidentName: 'Ramachandra Rao',
        room: 'Room 104',
        email: 'vikram.rao@example.com',
        phone: '+91 98451 23456',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80',
      });
      addNotification({ type: 'info', title: 'Role Switched', message: 'Logged in as Relative (Vikram Rao, Son of Ramachandra)' });
    } else if (role === 'doctor') {
      const doc = doctors[0] || INITIAL_DOCTORS[0];
      setCurrentUser({
        role: 'doctor',
        id: doc.id,
        name: doc.name,
        specialty: doc.specialty,
        email: doc.email,
        photo: doc.photo,
      });
      addNotification({ type: 'info', title: 'Role Switched', message: `Logged in as Doctor (${doc.name})` });
    }
  };

  const logout = async () => {
    await signOutFirebase();
    setCurrentUser(null);
    localStorage.removeItem('ecc_user');
    addNotification({
      type: 'info',
      title: 'Signed Out',
      message: 'Your session has been securely closed.',
    });
  };

  // --- EMERGENCY SOS ACTIONS ---
  const triggerEmergency = ({
    residentId = 'res-1',
    residentName = 'Ramachandra Rao',
    room = 'Room 104 (Lotus Wing)',
    type = 'Medical emergency',
    description = 'Immediate assistance requested by resident.',
    relativeName = 'Vikram Rao (Son)',
    relativePhone = '+91 98451 23456',
  }) => {
    const newAlert = {
      id: 'sos-' + Date.now(),
      residentId,
      residentName,
      room,
      type,
      severity: 'Critical',
      description,
      timestamp: 'Just now',
      relativeName,
      relativePhone,
      status: 'Active', // Active, Responding, Resolved
      assignedStaff: 'Duty Nursing Team',
      actionLog: [
        { time: 'Just now', note: `Emergency Alert triggered by ${residentName} (${type})` },
      ],
    };

    setEmergencyAlerts((prev) => [newAlert, ...prev]);
    startContinuousEmergencyBuzz();
    setIsSirenBuzzing(true);
    dispatchBackgroundSOSNotification(newAlert);

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const ch = new BroadcastChannel('ecc_sos_channel');
      ch.postMessage({ type: 'SOS_BUZZ_START', alert: newAlert });
      ch.close();
    }

    addNotification({
      type: 'danger',
      title: `EMERGENCY: ${residentName}`,
      message: `${type} in ${room}! Immediate response required.`,
    });
    return newAlert;
  };

  const silenceEmergencySiren = () => {
    stopContinuousEmergencyBuzz();
    setIsSirenBuzzing(false);
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const ch = new BroadcastChannel('ecc_sos_channel');
      ch.postMessage({ type: 'SOS_BUZZ_STOP' });
      ch.close();
    }
  };

  const updateEmergencyStatus = (alertId, newStatus, note) => {
    if (newStatus === 'Responding' || newStatus === 'Resolved') {
      silenceEmergencySiren();
    }
    if (newStatus === 'Resolved') {
      clearBackgroundSOSNotification();
    }
    setEmergencyAlerts((prev) =>
      prev.map((alert) => {
        if (alert.id === alertId) {
          return {
            ...alert,
            status: newStatus,
            actionLog: [
              ...(alert.actionLog || []),
              { time: 'Just now', note: note || `Status changed to ${newStatus}` },
            ],
          };
        }
        return alert;
      })
    );
    addNotification({
      type: 'success',
      title: 'Emergency Updated',
      message: `Alert ${alertId} status marked as ${newStatus}`,
    });
  };

  // --- VOLUNTEER ACTIONS ---
  const registerVolunteer = (formData) => {
    const normalizedEmail = (formData.email || '').trim().toLowerCase();
    const existing = volunteers.find(
      (v) =>
        (formData.googleId && v.googleId === formData.googleId) ||
        (normalizedEmail && (v.email || '').trim().toLowerCase() === normalizedEmail)
    );
    if (existing) {
      addNotification({
        type: 'danger',
        title: 'Duplicate Registration Blocked',
        message: 'A volunteer account with this Google account or email is already registered.',
      });
      return null;
    }

    const newVol = {
      id: 'vol-' + Date.now(),
      status: 'Pending',
      hoursCompleted: 0,
      attendanceStreak: 0,
      rating: 5.0,
      assignedResidentIds: [],
      googleId: formData.googleId || null,
      googleVerified: Boolean(formData.googleVerified),
      pinCode: formData.pinCode || '',
      pinDetails: formData.pinDetails || null,
      photo: formData.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
      ...formData,
    };
    setVolunteers((prev) => [newVol, ...prev]);
    playSuccessChime();
    addNotification({
      type: 'success',
      title: 'Registration Received!',
      message: `Thank you ${formData.name}. Admin will review your application shortly.`,
    });
    return newVol;
  };

  const updateVolunteerStatus = (volId, newStatus) => {
    setVolunteers((prev) =>
      prev.map((v) => (v.id === volId ? { ...v, status: newStatus } : v))
    );
    addNotification({
      type: 'info',
      title: 'Volunteer Status Updated',
      message: `Volunteer has been ${newStatus.toLowerCase()}.`,
    });
  };

  const assignVolunteerToResident = (volId, resId) => {
    const res = residents.find((r) => r.id === resId);
    const vol = volunteers.find((v) => v.id === volId);
    if (!res || !vol) return;

    setResidents((prev) =>
      prev.map((r) =>
        r.id === resId
          ? { ...r, assignedVolunteerId: volId, assignedVolunteerName: vol.name }
          : r
      )
    );
    setVolunteers((prev) =>
      prev.map((v) =>
        v.id === volId
          ? {
              ...v,
              assignedResidentIds: Array.from(new Set([...(v.assignedResidentIds || []), resId])),
            }
          : v
      )
    );
    addNotification({
      type: 'success',
      title: 'Volunteer Assigned',
      message: `${vol.name} assigned to care for ${res.name}`,
    });
  };

  // --- TASK ACTIONS ---
  const createTask = (taskData) => {
    const newTask = {
      id: 'task-' + Date.now(),
      status: 'Pending',
      date: 'Today',
      ...taskData,
    };
    setTasks((prev) => [newTask, ...prev]);
    addNotification({
      type: 'success',
      title: 'Task Created',
      message: `"${taskData.title}" assigned to ${taskData.volunteerName}`,
    });
  };

  const updateTaskStatus = (taskId, status) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          if (status === 'Completed') {
            playSuccessChime();
            // Increment volunteer hours
            setVolunteers((vols) =>
              vols.map((v) =>
                v.id === t.volunteerId
                  ? { ...v, hoursCompleted: v.hoursCompleted + 1 }
                  : v
              )
            );
          }
          return { ...t, status };
        }
        return t;
      })
    );
    addNotification({
      type: 'info',
      title: 'Task Updated',
      message: `Task marked as ${status}`,
    });
  };

  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    addNotification({
      type: 'info',
      title: 'Task Removed',
      message: 'Task has been deleted.',
    });
  };

  // --- EVENT ACTIONS ---
  const createEvent = (eventData) => {
    const newEvt = {
      id: 'evt-' + Date.now(),
      status: 'Upcoming',
      volunteersAssigned: [],
      ...eventData,
    };
    setEvents((prev) => [newEvt, ...prev]);
    addNotification({
      type: 'success',
      title: 'Event Scheduled',
      message: `"${eventData.title}" created successfully!`,
    });
  };

  const deleteEvent = (eventId) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    addNotification({
      type: 'info',
      title: 'Event Removed',
      message: target ? `"${target.title}" has been removed.` : 'Event has been removed.',
    });
  };

  // --- RESIDENT ACTIONS ---
  const addResident = (resData) => {
    const newRes = {
      id: 'res-' + Date.now(),
      admissionDate: new Date().toISOString().split('T')[0],
      photo: resData.photo || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=250&auto=format&fit=crop&q=80',
      vitals: {
        bp: '120/80 mmHg',
        heartRate: 72,
        spo2: 98,
        temperature: 98.4,
        bloodSugar: 110,
        weight: 65,
        lastRecorded: 'Just admitted',
      },
      vitalsHistory: [
        { time: 'Day 1', bpSys: 120, bpDia: 80, heartRate: 72, spo2: 98, bloodSugar: 110 },
      ],
      medications: [],
      dailySchedule: [
        { time: '07:00 AM', task: 'Morning herbal tea & lawn stroll', done: false },
        { time: '08:30 AM', task: 'Wholesome breakfast', done: false },
        { time: '01:00 PM', task: 'Lunch', done: false },
      ],
      mealsToday: {
        breakfast: 'Idli / Dosa & fresh coconut chutney',
        lunch: 'Steamed rice, dal & fresh sabzi',
        snack: 'Biscuits & warm tea',
        dinner: 'Roti with dal & warm milk',
      },
      ...resData,
    };
    setResidents((prev) => [newRes, ...prev]);
    playSuccessChime();
    addNotification({
      type: 'success',
      title: 'Resident Registered',
      message: `${newRes.name} admitted to ${newRes.room}`,
    });
    return newRes;
  };

  const updateResidentVitals = (resId, newVitals) => {
    setResidents((prev) =>
      prev.map((r) => {
        if (r.id === resId) {
          const sys = parseInt(newVitals.bp?.split('/')[0] || 120, 10);
          const dia = parseInt(newVitals.bp?.split('/')[1] || 80, 10);
          const historyEntry = {
            time: 'Now',
            bpSys: sys,
            bpDia: dia,
            heartRate: Number(newVitals.heartRate || 72),
            spo2: Number(newVitals.spo2 || 98),
            bloodSugar: Number(newVitals.bloodSugar || 120),
          };
          return {
            ...r,
            vitals: {
              ...r.vitals,
              ...newVitals,
              lastRecorded: 'Just now',
            },
            vitalsHistory: [...(r.vitalsHistory || []).slice(-6), historyEntry],
          };
        }
        return r;
      })
    );
    addNotification({
      type: 'success',
      title: 'Health Vitals Logged',
      message: 'New clinical readings successfully recorded.',
    });
  };

  // --- DOCTOR ACTIONS ---
  const addConsultationNote = (noteData) => {
    const newNote = {
      id: 'note-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      ...noteData,
    };
    setConsultationNotes((prev) => [newNote, ...prev]);
    playSuccessChime();
    addNotification({
      type: 'success',
      title: 'Doctor Note Added',
      message: `Consultation note logged for ${noteData.residentName}`,
    });
  };

  // --- VISIT ACTIONS ---
  const requestVisit = (visitData) => {
    const newVisit = {
      id: 'vis-' + Date.now(),
      status: 'Pending',
      adminNotes: '',
      ...visitData,
    };
    setVisits((prev) => [newVisit, ...prev]);
    playSuccessChime();
    addNotification({
      type: 'info',
      title: 'Visit Requested',
      message: `Visit for ${visitData.date} submitted for admin approval.`,
    });
  };

  const updateVisitStatus = (visitId, status, adminNotes = '') => {
    setVisits((prev) =>
      prev.map((v) => (v.id === visitId ? { ...v, status, adminNotes } : v))
    );
    addNotification({
      type: 'info',
      title: 'Visit Status Updated',
      message: `Visit marked as ${status}.`,
    });
  };

  // --- PAYMENT ACTIONS ---
  const payInvoice = (invoiceId) => {
    setPayments((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'Paid',
              paidDate: new Date().toISOString().split('T')[0],
              paymentMethod: 'UPI / Online Portal',
              transactionId: 'TXN-' + Math.floor(1000000000 + Math.random() * 9000000000),
            }
          : inv
      )
    );
    playSuccessChime();
    addNotification({
      type: 'success',
      title: 'Payment Successful',
      message: `Invoice ${invoiceId} has been paid successfully. Receipt generated.`,
    });
  };

  // --- VIDEO CALL ACTIONS ---
  const startVideoCall = ({
    peerName = 'Family Member',
    peerRole = 'Relative',
    residentName = 'Ramachandra Rao',
  }) => {
    playCallRingtone();
    setActiveCall({
      isOpen: true,
      peerName,
      peerRole,
      residentName,
      startedAt: Date.now(),
    });
  };

  const endVideoCall = () => {
    if (activeCall) {
      const durationSeconds = Math.round((Date.now() - activeCall.startedAt) / 1000);
      const mins = Math.floor(durationSeconds / 60);
      const secs = durationSeconds % 60;
      const durationStr = `${mins}m ${secs}s`;

      const newLog = {
        id: 'call-' + Date.now(),
        residentId: 'res-1',
        residentName: activeCall.residentName,
        peerName: activeCall.peerName,
        role: activeCall.peerRole,
        type: 'Video Call',
        date: 'Just now',
        duration: durationStr || '1 min 02s',
        status: 'Completed',
      };
      setCallHistory((prev) => [newLog, ...prev]);
    }
    setActiveCall(null);
  };

  const resetDemoData = () => {
    localStorage.removeItem('ecc_residents');
    localStorage.removeItem('ecc_volunteers');
    localStorage.removeItem('ecc_tasks');
    localStorage.removeItem('ecc_events');
    localStorage.removeItem('ecc_emergency');
    localStorage.removeItem('ecc_visits');
    localStorage.removeItem('ecc_payments');
    localStorage.removeItem('ecc_doctors');
    localStorage.removeItem('ecc_notes');
    localStorage.removeItem('ecc_call_history');

    setResidents(INITIAL_RESIDENTS);
    setVolunteers(INITIAL_VOLUNTEERS);
    setTasks(INITIAL_TASKS);
    setEvents(INITIAL_EVENTS);
    setEmergencyAlerts(INITIAL_EMERGENCY_ALERTS);
    setVisits(INITIAL_VISITS);
    setPayments(INITIAL_PAYMENTS);
    setDoctors(INITIAL_DOCTORS);
    setConsultationNotes(INITIAL_CONSULTATION_NOTES);
    setCallHistory(INITIAL_CALL_HISTORY);

    addNotification({
      type: 'info',
      title: 'Demo Data Restored',
      message: 'All default records have been restored from seed catalog.',
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        logout,
        residents,
        setResidents,
        volunteers,
        setVolunteers,
        tasks,
        setTasks,
        events,
        setEvents,
        emergencyAlerts,
        setEmergencyAlerts,
        visits,
        setVisits,
        payments,
        setPayments,
        doctors,
        consultationNotes,
        callHistory,
        activeCall,
        startVideoCall,
        endVideoCall,
        resetDemoData,
        fontScale,
        setFontScale,
        highContrast,
        setHighContrast,
        notifications,
        addNotification,
        dismissNotification,
        // Methods
        triggerEmergency,
        updateEmergencyStatus,
        silenceEmergencySiren,
        isSirenBuzzing,
        registerVolunteer,
        updateVolunteerStatus,
        assignVolunteerToResident,
        createTask,
        updateTaskStatus,
        deleteTask,
        createEvent,
        deleteEvent,
        addResident,
        updateResidentVitals,
        addConsultationNote,
        requestVisit,
        updateVisitStatus,
        payInvoice,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

