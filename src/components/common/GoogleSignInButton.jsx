import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/useApp';
import { signInWithGoogleAuth, isFirebaseConfigured } from '../../config/firebase';
import { Loader2 } from 'lucide-react';

export default function GoogleSignInButton({
  role = 'resident',
  defaultProfile = null,
  destination = '/resident/dashboard',
  label = 'Sign in with Google',
  className = '',
}) {
  const { setCurrentUser, addNotification } = useApp();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const result = await signInWithGoogleAuth(role, defaultProfile);

      if (result.success && result.user) {
        setCurrentUser(result.user);
        addNotification({
          type: 'success',
          title: 'Google Sign-In Successful',
          message: `Signed in as ${result.user.name} (${role.toUpperCase()})`,
        });

        if (result.notice) {
          addNotification({
            type: 'info',
            title: 'Firebase Auth Notice',
            message: result.notice,
          });
        }

        navigate(destination);
      } else if (result.error) {
        addNotification({
          type: 'info',
          title: 'Google Sign-In',
          message: result.error,
        });
      }
    } catch (err) {
      console.error('Google sign-in error:', err);
      addNotification({
        type: 'danger',
        title: 'Sign-In Failed',
        message: 'Could not complete Google authentication. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
      className={`w-full py-3 px-4 rounded-2xl border-2 border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm sm:text-base flex items-center justify-center gap-3 transition-all shadow-sm hover:shadow disabled:opacity-60 active:scale-[0.99] ${className}`}
      title={isFirebaseConfigured ? 'Sign in with your verified Google Account via Firebase' : 'Sign in with Google (Demo mode active)'}
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 animate-spin text-slate-500" />
      ) : (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.36 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.36 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
          />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}
