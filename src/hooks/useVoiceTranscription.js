import { useState, useRef, useEffect, useCallback } from 'react';

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * High-accuracy Speech-to-Text hook:
 * - Records clean mic audio via MediaRecorder with Web Audio silence detection
 *   (waits for speech, then auto-stops after 1.5s of silence or manual stop)
 * - Transcribes recorded audio via /api/transcribe (Gemini STT)
 * - Uses Web Speech API in parallel for live interim preview and offline fallback
 */
export function useVoiceTranscription({
  speechLang = 'en-IN',
  languageHint = 'auto',
  mode = 'chat',
  onInterim,
  onTranscribed,
  onError,
} = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);
  const speechTranscriptRef = useRef('');
  const isActiveRef = useRef(false);
  const vadRafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const maxTimerRef = useRef(null);

  const callbacksRef = useRef({ onInterim, onTranscribed, onError });
  useEffect(() => {
    callbacksRef.current = { onInterim, onTranscribed, onError };
  }, [onInterim, onTranscribed, onError]);

  const cleanupStreams = useCallback(() => {
    if (vadRafRef.current) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (maxTimerRef.current) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!isActiveRef.current) return;
    isActiveRef.current = false;
    setIsListening(false);

    if (vadRafRef.current) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (maxTimerRef.current) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        cleanupStreams();
      }
    } else {
      cleanupStreams();
      const fallbackText = speechTranscriptRef.current.trim();
      if (fallbackText) {
        callbacksRef.current.onTranscribed?.(fallbackText, 'web-speech');
      }
    }
  }, [cleanupStreams]);

  const startVoiceActivityDetector = useCallback(
    (stream) => {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);

        const data = new Uint8Array(analyser.fftSize);
        let speechDetected = false;
        let silenceStart = null;
        const SILENCE_THRESHOLD = 0.015; // RMS threshold for speech
        const SILENCE_DURATION_MS = 1500; // Stop 1.5s after user finishes speaking

        const checkLevel = () => {
          if (!isActiveRef.current) return;

          analyser.getByteTimeDomainData(data);
          let sumSquares = 0;
          for (let i = 0; i < data.length; i++) {
            const normalized = (data[i] - 128) / 128;
            sumSquares += normalized * normalized;
          }
          const rms = Math.sqrt(sumSquares / data.length);

          if (rms > SILENCE_THRESHOLD) {
            speechDetected = true;
            silenceStart = null;
          } else if (speechDetected) {
            if (!silenceStart) {
              silenceStart = performance.now();
            } else if (performance.now() - silenceStart > SILENCE_DURATION_MS) {
              stopListening();
              return;
            }
          }

          vadRafRef.current = requestAnimationFrame(checkLevel);
        };

        vadRafRef.current = requestAnimationFrame(checkLevel);
      } catch {
        // Ignore VAD setup errors; user can tap Stop manually
      }
    },
    [stopListening]
  );

  const startListening = useCallback(async () => {
    if (isActiveRef.current || isTranscribing) return;

    speechTranscriptRef.current = '';
    setLiveTranscript('');
    chunksRef.current = [];
    isActiveRef.current = true;
    setIsListening(true);

    // 1. Start Web Speech API for live interim words & fallback
    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = speechLang;

        recognition.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i++) {
            combined += event.results[i][0]?.transcript || '';
          }
          const cleaned = combined.trim();
          if (cleaned) {
            speechTranscriptRef.current = cleaned;
            setLiveTranscript(cleaned);
            callbacksRef.current.onInterim?.(cleaned);
          }
        };

        recognition.onerror = (event) => {
          if (event.error === 'not-allowed') {
            callbacksRef.current.onError?.('Microphone permission denied. Please allow microphone access.');
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        // Web Speech API optional when MediaRecorder works
      }
    }

    // 2. Start MediaRecorder + VAD for accurate Gemini Speech-to-Text
    if (
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== 'undefined'
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        if (!isActiveRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        startVoiceActivityDetector(stream);

        // Safety cap at 20 seconds
        maxTimerRef.current = window.setTimeout(() => {
          if (isActiveRef.current) {
            stopListening();
          }
        }, 20000);

        const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm')
            ? 'audio/webm'
            : '';

        const recorder = preferredMime
          ? new MediaRecorder(stream, { mimeType: preferredMime })
          : new MediaRecorder(stream);

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          const mimeType = recorder.mimeType || 'audio/webm';
          const blob = new Blob(chunksRef.current, { type: mimeType });
          chunksRef.current = [];
          cleanupStreams();

          const webSpeechFallback = speechTranscriptRef.current.trim();

          let transcribeUnavailableMsg = '';
          if (blob.size > 400) {
            setIsTranscribing(true);
            try {
              const audioBase64 = await blobToBase64(blob);
              const res = await fetch('/api/transcribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64,
                  mimeType,
                  languageHint,
                  mode,
                }),
              });

              if (res.ok) {
                const data = await res.json();
                const geminiText = (data?.text || '').trim();
                if (geminiText) {
                  setIsTranscribing(false);
                  setLiveTranscript('');
                  callbacksRef.current.onTranscribed?.(geminiText, 'gemini-stt');
                  return;
                }
                if (data?.unavailable && data?.error) {
                  transcribeUnavailableMsg = data.error;
                }
              }
            } catch {
              transcribeUnavailableMsg = 'Speech transcription is temporarily unavailable. Please try again.';
            } finally {
              setIsTranscribing(false);
            }
          }

          setLiveTranscript('');
          if (webSpeechFallback) {
            callbacksRef.current.onTranscribed?.(webSpeechFallback, 'web-speech');
          } else {
            callbacksRef.current.onError?.(
              transcribeUnavailableMsg ||
                'Could not hear clear speech. Please tap the mic and speak clearly.'
            );
          }
        };

        mediaRecorderRef.current = recorder;
        recorder.start(250);
      } catch (err) {
        if (!recognitionRef.current) {
          isActiveRef.current = false;
          setIsListening(false);
          cleanupStreams();
          callbacksRef.current.onError?.(
            err?.name === 'NotAllowedError'
              ? 'Microphone permission denied. Please allow microphone access.'
              : 'Microphone is unavailable on this device.'
          );
        }
      }
    } else if (!recognitionRef.current) {
      isActiveRef.current = false;
      setIsListening(false);
      callbacksRef.current.onError?.('Speech-to-text is not supported in this browser.');
    }
  }, [cleanupStreams, isTranscribing, languageHint, mode, speechLang, startVoiceActivityDetector, stopListening]);

  const toggleListening = useCallback(() => {
    if (isActiveRef.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [startListening, stopListening]);

  useEffect(() => {
    return () => {
      isActiveRef.current = false;
      cleanupStreams();
    };
  }, [cleanupStreams]);

  return {
    isListening,
    isTranscribing,
    liveTranscript,
    startListening,
    stopListening,
    toggleListening,
  };
}
