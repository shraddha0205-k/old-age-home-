// src/config/firebase.js - Firebase Initialization & Google Authentication Service
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

// Read configuration from environment variables (Vite prefix VITE_)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if valid Firebase configuration is present
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'your_firebase_api_key_here' &&
  firebaseConfig.projectId
);

let app = null;
let auth = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
  } catch (err) {
    console.warn('Firebase initialization error, operating in demo mode:', err);
  }
}

/**
 * Verify a Firebase ID token or Google OAuth ID token on the backend (/api/auth/google)
 */
async function verifyGoogleTokenOnBackend({ firebaseIdToken, idToken, accessToken }) {
  const res = await fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firebaseIdToken, idToken, accessToken }),
  });

  const data = await res.json();
  if (!res.ok || !data?.verified) {
    throw new Error(data?.error || 'Google token verification failed on backend.');
  }
  return data;
}

/**
 * Strict Google OAuth 2.0 Sign-In for Volunteer Registration (no fake/demo email fallback)
 */
export async function authenticateGoogleVolunteer() {
  // 1. Firebase Google OAuth flow
  if (isFirebaseConfigured && auth && googleProvider) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const firebaseIdToken = await user.getIdToken();
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const verified = await verifyGoogleTokenOnBackend({
        firebaseIdToken,
        idToken: credential?.idToken,
        accessToken: credential?.accessToken,
      });

      return {
        success: true,
        user: {
          googleId: verified.googleId || user.uid,
          uid: verified.uid || user.uid,
          email: verified.email || user.email,
          emailVerified: true,
          name: verified.name || user.displayName || '',
          photo: verified.photo || user.photoURL || '',
          provider: verified.provider || 'firebase-google-verified',
        },
      };
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Google sign-in popup was closed before completing.' };
      }
      return {
        success: false,
        error: error.message || 'Google authentication failed. Please try again.',
      };
    }
  }

  // 2. Direct Google Identity Services (OAuth 2.0) flow if VITE_GOOGLE_CLIENT_ID is configured
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (googleClientId && typeof window !== 'undefined') {
    try {
      await new Promise((resolve, reject) => {
        if (window.google?.accounts?.id) return resolve();
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Failed to load Google Sign-In script.'));
        document.head.appendChild(script);
      });

      const idToken = await new Promise((resolve, reject) => {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (resp) => {
            if (resp?.credential) resolve(resp.credential);
            else reject(new Error('No Google credential returned.'));
          },
        });
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            reject(new Error('Google sign-in prompt was dismissed or blocked by browser.'));
          }
        });
      });

      const verified = await verifyGoogleTokenOnBackend({ idToken });
      return {
        success: true,
        user: {
          googleId: verified.googleId,
          uid: verified.uid,
          email: verified.email,
          emailVerified: true,
          name: verified.name || '',
          photo: verified.photo || '',
          provider: 'google-oauth2-verified',
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Google OAuth 2.0 sign-in failed.',
      };
    }
  }

  return {
    success: false,
    needsConfig: true,
    error:
      'Google OAuth is not configured yet. Add VITE_FIREBASE_API_KEY & VITE_FIREBASE_PROJECT_ID (or VITE_GOOGLE_CLIENT_ID) to .env.local.',
  };
}

/**
 * Sign In with Google via Firebase Popup (with intelligent demo fallback)
 * @param {string} role - 'resident' | 'volunteer' | 'admin' | 'relative' | 'doctor'
 * @param {object} defaultProfile - fallback persona profile
 */
export async function signInWithGoogleAuth(role = 'resident', defaultProfile = null) {
  if (isFirebaseConfigured && auth && googleProvider) {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      return {
        success: true,
        user: {
          id: user.uid,
          uid: user.uid,
          name: user.displayName || defaultProfile?.name || 'Google User',
          email: user.email,
          photo: user.photoURL || defaultProfile?.photo,
          role,
          provider: 'firebase-google',
        },
      };
    } catch (error) {
      // If user cancelled popup or closed it, propagate message
      if (error.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Sign-in cancelled by user.' };
      }
      console.warn('Firebase Google Auth error, falling back to simulated session:', error);
      // Fallback if domain is not whitelisted in Firebase Console
      return {
        success: true,
        isDemoFallback: true,
        user: {
          id: 'google-user-' + Date.now(),
          name: defaultProfile?.name || 'Google User',
          email: defaultProfile?.email || 'google.user@example.com',
          photo: defaultProfile?.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
          role,
          provider: 'google-simulated',
        },
        notice: 'Connected in simulated Google mode. Whitelist your domain in Firebase Console for production.',
      };
    }
  }

  // Graceful Demo / Development Mode when VITE_FIREBASE_API_KEY is not yet added
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        isDemoFallback: true,
        user: {
          id: defaultProfile?.id || 'google-' + role + '-' + Date.now(),
          name: defaultProfile?.name || `Google ${role.charAt(0).toUpperCase() + role.slice(1)}`,
          email: defaultProfile?.email || `${role}.google@example.com`,
          photo: defaultProfile?.photo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
          role,
          provider: 'google-demo',
        },
        notice: 'Demo Google authentication active. Add VITE_FIREBASE_API_KEY to .env for live Firebase OAuth.',
      });
    }, 600);
  });
}

export async function signOutFirebase() {
  if (isFirebaseConfigured && auth) {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Firebase signOut notice:', err);
    }
  }
}

export { app, auth, googleProvider };
