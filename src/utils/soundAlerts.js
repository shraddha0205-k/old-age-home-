// Sound alert generator using custom SOS audio + Web Audio API fallback + Service Worker OS Notifications
const SOS_AUDIO_PATH = '/sos-alert.mp3';

let audioCtx = null;
let buzzIntervalId = null;
let sosAudio = null;
let isBuzzing = false;

function getAudioContext() {
  if (!audioCtx && typeof window !== 'undefined') {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSynthSirenBurst() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    const now = ctx.currentTime;

    osc.frequency.setValueAtTime(780, now);
    osc.frequency.linearRampToValueAtTime(1240, now + 0.25);
    osc.frequency.linearRampToValueAtTime(780, now + 0.5);
    osc.frequency.linearRampToValueAtTime(1240, now + 0.75);
    osc.frequency.linearRampToValueAtTime(780, now + 1.0);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 1.2);
  } catch (err) {
    console.warn('Audio alert error:', err);
  }
}

function startFallbackBuzzInterval() {
  if (buzzIntervalId || typeof window === 'undefined') return;
  playSynthSirenBurst();
  buzzIntervalId = window.setInterval(() => {
    playSynthSirenBurst();
  }, 1500);
}

// Single high-urgency SOS siren burst
export function playEmergencyAlertSound() {
  try {
    if (typeof window !== 'undefined' && typeof Audio !== 'undefined') {
      const audio = new Audio(SOS_AUDIO_PATH);
      audio.volume = 1.0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          playSynthSirenBurst();
        });
      }
    } else {
      playSynthSirenBurst();
    }

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([400, 150, 400]);
    }
  } catch (err) {
    console.warn('Audio alert error:', err);
    playSynthSirenBurst();
  }
}

// Continuous looping SOS siren while any app tab is open until silenced/resolved
export function startContinuousEmergencyBuzz() {
  if (typeof window === 'undefined') return;
  if (isBuzzing) return;
  isBuzzing = true;

  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate([400, 150, 400]);
  }

  try {
    if (typeof Audio !== 'undefined') {
      if (!sosAudio) {
        sosAudio = new Audio(SOS_AUDIO_PATH);
        sosAudio.loop = true;
        sosAudio.volume = 1.0;
      }
      sosAudio.currentTime = 0;
      const playPromise = sosAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (isBuzzing) {
            startFallbackBuzzInterval();
          }
        });
      }
      return;
    }
  } catch (err) {
    console.warn('Audio loop error:', err);
  }

  startFallbackBuzzInterval();
}

export function stopContinuousEmergencyBuzz() {
  isBuzzing = false;
  if (sosAudio) {
    try {
      sosAudio.pause();
      sosAudio.currentTime = 0;
    } catch (err) {
      console.warn('Audio stop error:', err);
    }
  }
  if (buzzIntervalId && typeof window !== 'undefined') {
    window.clearInterval(buzzIntervalId);
    buzzIntervalId = null;
  }
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate(0);
  }
}

export function isEmergencyBuzzing() {
  return isBuzzing;
}

// Persistent OS-level Service Worker notification (remains visible & alerts even after tab closes)
export async function dispatchBackgroundSOSNotification(alert) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;

  try {
    let permission = Notification.permission;
    if (permission === 'default') {
      permission = await Notification.requestPermission();
    }
    if (permission !== 'granted') return;

    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      if (registration?.active) {
        registration.active.postMessage({
          type: 'TRIGGER_SOS_NOTIFICATION',
          alert,
        });
        return;
      }
    }

    // Fallback to standard Web Notification if SW is not active yet
    new Notification(`SOS EMERGENCY: ${alert.residentName || 'Resident'}`, {
      body: `${alert.type} in ${alert.room}. Immediate response required.`,
      tag: 'eldercare-sos-alert',
      requireInteraction: true,
    });
  } catch (err) {
    console.warn('Background SOS notification notice:', err);
  }
}

export async function clearBackgroundSOSNotification() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.ready;
    registration?.active?.postMessage({ type: 'CLEAR_SOS_NOTIFICATION' });
  } catch {
    // ignore
  }
}

// Success chime for task completion / save
export function playSuccessChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    const now = ctx.currentTime;

    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + 0.12); // E5
    osc.frequency.setValueAtTime(783.99, now + 0.24); // G5
    osc.frequency.setValueAtTime(1046.50, now + 0.36); // C6

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.6);
  } catch (err) {
    console.warn('Audio chime error:', err);
  }
}

// Video call incoming ringtone
export function playCallRingtone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    const now = ctx.currentTime;
    osc1.type = 'sine';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(440, now);
    osc2.frequency.setValueAtTime(480, now);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.8);
    osc2.stop(now + 0.8);
  } catch (err) {
    console.warn('Audio ringtone error:', err);
  }
}
