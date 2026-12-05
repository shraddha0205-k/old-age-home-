import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/useApp';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Sparkles,
  Heart,
  MessageSquare,
} from 'lucide-react';

export default function VideoCallModal() {
  const { activeCall, endVideoCall } = useApp();

  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoDisabled, setIsVideoDisabled] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [cameraAccess, setCameraAccess] = useState(false);
  const [quickEmoji, setQuickEmoji] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  const localVideoRef = useRef(null);

  // Timer for active call
  useEffect(() => {
    if (!activeCall) return;
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [activeCall]);

  const callDuration = activeCall?.startedAt
    ? Math.max(0, Math.floor((now - activeCall.startedAt) / 1000))
    : 0;

  // Request actual webcam if available
  useEffect(() => {
    let stream = null;
    if (activeCall && !isVideoDisabled) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: true })
        .then((s) => {
          stream = s;
          setCameraAccess(true);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = s;
          }
        })
        .catch((err) => {
          console.log('Webcam not accessible or permission denied, using simulated stream mode:', err);
          setCameraAccess(false);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [activeCall, isVideoDisabled]);

  if (!activeCall) return null;

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendLove = () => {
    setQuickEmoji('❤️ Warm Hug Sent!');
    setTimeout(() => setQuickEmoji(null), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video call with ${activeCall.peerName || 'Resident'}`}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-4xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col h-[85vh] max-h-[750px]">
        {/* Call Top Header */}
        <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg tracking-wide">
                  {activeCall.peerName || 'ElderCareConnect Resident'}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded-full bg-teal-500/30 text-teal-200 border border-teal-400/40 font-medium">
                  {activeCall.peerRole || 'Connected'}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Connected with: {activeCall.residentName || 'Ramachandra Rao'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-black/50 backdrop-blur rounded-full text-xs sm:text-sm font-mono font-semibold text-emerald-400 border border-slate-700">
              {formatTimer(callDuration)}
            </span>
          </div>
        </div>

        {/* Remote Video Stream Area */}
        <div className="relative flex-1 bg-slate-950 flex items-center justify-center overflow-hidden">
          {/* Simulated Remote Video (Grandpa or Doctor or Family member with gentle natural ambient animation) */}
          <div className="relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-b from-teal-950/40 via-slate-900 to-slate-950">
            <div className="relative">
              <img
                src={
                  activeCall.peerRole === 'Doctor'
                    ? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&auto=format&fit=crop&q=80'
                    : activeCall.peerRole === 'Relative'
                    ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80'
                    : 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop&q=80'
                }
                alt="Peer"
                className="w-48 h-48 sm:w-64 sm:h-64 object-cover rounded-full shadow-2xl border-4 border-teal-500/50 animate-pulse"
              />
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 bg-emerald-500 text-slate-950 font-bold text-xs rounded-full shadow">
                HD Audio & Video Active
              </div>
            </div>

            <p className="mt-6 text-slate-300 text-sm sm:text-base font-medium">
              Talking with {activeCall.peerName}
            </p>
            <p className="text-xs text-teal-400 mt-1">
              Encrypted Real-Time Peer Audio/Video Channel
            </p>

            {/* Quick reaction popup */}
            {quickEmoji && (
              <div className="absolute top-1/3 px-4 py-2 bg-pink-600 text-white font-bold rounded-full shadow-2xl text-sm animate-bounce">
                {quickEmoji}
              </div>
            )}
          </div>

          {/* Local Picture-in-Picture Preview */}
          <div className="absolute bottom-24 right-4 sm:right-6 w-32 h-44 sm:w-44 sm:h-56 bg-slate-800 rounded-2xl overflow-hidden shadow-2xl border-2 border-teal-400/80 z-20 flex flex-col items-center justify-center">
            {cameraAccess && !isVideoDisabled ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror"
              />
            ) : (
              <div className="text-center p-2 text-white">
                <div className="w-12 h-12 mx-auto rounded-full bg-teal-600/60 flex items-center justify-center mb-1 text-sm font-bold">
                  YOU
                </div>
                <p className="text-[11px] text-slate-300">
                  {isVideoDisabled ? 'Camera Off' : 'Self Preview'}
                </p>
              </div>
            )}
            <span className="absolute bottom-1 left-2 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded">
              You
            </span>
          </div>
        </div>

        {/* Video Call Controls Bar */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-center gap-3 sm:gap-6 z-20">
          {/* Mute Mic */}
          <button
            onClick={() => setIsMicMuted(!isMicMuted)}
            className={`p-3.5 sm:p-4 rounded-full transition-all ${
              isMicMuted
                ? 'bg-rose-600 text-white ring-4 ring-rose-500/20'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title={isMicMuted ? 'Unmute Microphone' : 'Mute Microphone'}
          >
            {isMicMuted ? <MicOff className="w-5 h-5 sm:w-6 sm:h-6" /> : <Mic className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Video Toggle */}
          <button
            onClick={() => setIsVideoDisabled(!isVideoDisabled)}
            className={`p-3.5 sm:p-4 rounded-full transition-all ${
              isVideoDisabled
                ? 'bg-rose-600 text-white ring-4 ring-rose-500/20'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title={isVideoDisabled ? 'Turn Camera On' : 'Turn Camera Off'}
          >
            {isVideoDisabled ? <VideoOff className="w-5 h-5 sm:w-6 sm:h-6" /> : <Video className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* Send Love Reaction */}
          <button
            onClick={handleSendLove}
            className="p-3.5 sm:p-4 rounded-full bg-pink-600 hover:bg-pink-700 text-white shadow-lg transition"
            title="Send Love / Namaskara Reaction"
          >
            <Heart className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
          </button>

          {/* Speaker Mute */}
          <button
            onClick={() => setIsSpeakerMuted(!isSpeakerMuted)}
            className={`p-3.5 sm:p-4 rounded-full transition-all ${
              isSpeakerMuted
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
            title={isSpeakerMuted ? 'Unmute Speaker' : 'Mute Speaker'}
          >
            {isSpeakerMuted ? <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" /> : <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>

          {/* End Call Button */}
          <button
            onClick={endVideoCall}
            className="px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm sm:text-base flex items-center gap-2 shadow-xl hover:scale-105 transition-all"
          >
            <PhoneOff className="w-5 h-5 sm:w-6 sm:h-6" />
            <span>End Call</span>
          </button>
        </div>
      </div>
    </div>
  );
}

