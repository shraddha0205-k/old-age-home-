import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/useApp';
import {
  SAATHI_LANGUAGES,
  matchSaathiQuery,
} from './saathiResponses';
import { extractSongQuery, searchYouTubeSongs } from '../../utils/songSearch';
import { useVoiceTranscription } from '../../hooks/useVoiceTranscription';

let clientTtsCooldownUntil = 0;
const isClientTtsCoolingDown = () => Date.now() < clientTtsCooldownUntil;
const setClientTtsCooldown = (seconds = 300) => {
  clientTtsCooldownUntil = Date.now() + seconds * 1000;
};
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Send,
  HelpCircle,
  Gauge,
  CheckCircle2,
  Loader2,
  Music,
  ExternalLink,
  PhoneCall,
  Calendar,
  Pill,
  BookOpen,
  Sparkles,
  Globe,
  Heart,
} from 'lucide-react';

export default function SaathiAssistant({
  onTriggerSOS,
  onStartCall,
  onAttendantRequest,
  onCallDoctor,
}) {
  const { addNotification, currentUser, residents } = useApp();

  // Find active resident context for personalized healthcare guidance
  const resident =
    residents.find((r) => r.id === currentUser?.id || r.name === currentUser?.name) ||
    residents[0] ||
    {};

  const [selectedLang, setSelectedLang] = useState('kn'); // kn = Kannada, tcy = Tulu, hi = Hindi, en = English
  const [inputText, setInputText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isWaitingResponse, setIsWaitingResponse] = useState(false);
  const [voiceSpeed, setVoiceSpeed] = useState(0.85); // Gentle tempo for elderly ears
  const [availableVoices, setAvailableVoices] = useState([]);
  const [selectedVideosByMsg, setSelectedVideosByMsg] = useState({});
  const msgIdCounter = useRef(3);
  const ttsAudioRef = useRef(null);
  const ttsRequestIdRef = useRef(0);
  const ttsQuotaNotifiedRef = useRef(false);

  // Chat conversation logs
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'saathi',
      text: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ (SAATHI). ನೀವು ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್, ತುಳು ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಮಾತನಾಡಬಹುದು. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
      voiceText: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ. ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ?',
      lang: 'kn',
      source: 'clinical-assistant',
      time: 'Just now',
    },
  ]);

  const messagesEndRef = useRef(null);

  // Auto scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load voices asynchronously and listen for onvoiceschanged
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        try {
          const voices = window.speechSynthesis.getVoices();
          if (voices && voices.length > 0) {
            setAvailableVoices(voices);
          }
        } catch {
          // ignore
        }
      };

      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Text cleaner to remove markdown, asterisks, hashtags, URLs, and emojis before Text-to-Speech
  const cleanTextForSpeech = (rawText) => {
    if (!rawText) return '';
    return rawText
      .replace(/\*\*(.*?)\*\*/g, '$1') // remove bold
      .replace(/\*(.*?)\*/g, '$1')     // remove italic
      .replace(/#{1,6}\s+/g, '')       // remove markdown headers
      .replace(/`{1,3}[^`]*`{1,3}/g, '') // remove code
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '') // emojis
      .replace(/\s+/g, ' ')
      .trim();
  };

  // Phonetic smoothing for Kannada & Tulu speech synthesis
  const formatTextForTTS = (text, langCode) => {
    if (!text) return '';
    let formatted = cleanTextForSpeech(text);

    if (langCode === 'tcy') {
      formatted = formatted
        .replace(/\b10:30\b/g, 'ಪತ್ತೂವರೆ')
        .replace(/\b1:00\b/g, 'ಒಂಜಿ')
        .replace(/\b4:30\b/g, 'ನಾಲ್ ಮೂವತ್ತ್')
        .replace(/\b6:30\b/g, 'ಆಜಿ ಮೂವತ್ತ್')
        .replace(/\b5\b/g, 'ಐನ್')
        .replace(/128\/82\s*mmHg/gi, 'ನಾರ್ಮಲ್')
        .replace(/128\/82/g, 'ನಾರ್ಮಲ್')
        .replace(/\bSOS\b/gi, 'ಎಸ್ ಓ ಎಸ್')
        .replace(/\bBP\b/gi, 'ಬಿಪಿ');
    } else if (langCode === 'kn') {
      formatted = formatted
        .replace(/\b10:30\b/g, 'ಹತ್ತು ಮೂವತ್ತು')
        .replace(/\b1:00\b/g, 'ಒಂದು')
        .replace(/\b4:30\b/g, 'ನಾಲ್ಕು ಮೂವತ್ತು')
        .replace(/\b6:30\b/g, 'ಆರು ಮೂವತ್ತು')
        .replace(/\b5\b/g, 'ಐದು')
        .replace(/128\/82\s*mmHg/gi, 'ಸಾಮಾನ್ಯ')
        .replace(/128\/82/g, 'ಸಾಮಾನ್ಯ')
        .replace(/\bSOS\b/gi, 'ಎಸ್ ಓ ಎಸ್')
        .replace(/\bBP\b/gi, 'ರಕ್ತದೊತ್ತಡ ಬಿಪಿ');
    }

    return formatted;
  };

  // Text to Speech playback: uses Gemini Multilingual TTS (/api/tts) for Kannada, Tulu, Hindi & English,
  // with automatic fallback to browser speechSynthesis
  const speakWithBrowserTTS = (speechScript, langCode) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const utterance = new SpeechSynthesisUtterance(speechScript);
      const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();

      const langMap = {
        kn: 'kn-IN',
        tcy: 'kn-IN',
        hi: 'hi-IN',
        en: 'en-IN',
      };
      const targetLang = langMap[langCode] || 'en-IN';

      let matchVoice = voices.find(
        (v) => v.lang === targetLang || v.lang.toLowerCase() === targetLang.toLowerCase()
      );
      if (!matchVoice) {
        matchVoice = voices.find((v) => v.lang.startsWith(targetLang.slice(0, 2)));
      }
      if (!matchVoice && (targetLang === 'kn-IN' || langCode === 'tcy')) {
        matchVoice = voices.find((v) => v.lang.startsWith('hi') || v.lang.includes('Hindi'));
      }
      if (!matchVoice) {
        matchVoice = voices.find((v) => v.lang === 'en-IN' || v.lang.toLowerCase().includes('india'));
      }

      if (matchVoice) {
        utterance.voice = matchVoice;
        utterance.lang = matchVoice.lang;
      } else {
        utterance.lang = targetLang;
      }

      utterance.rate = voiceSpeed;
      utterance.pitch = 1.02;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Browser speech synthesis error:', err);
      setIsSpeaking(false);
      setIsPaused(false);
    }
  };

  const speakText = async (text, langCode = selectedLang) => {
    if (typeof window === 'undefined') return;
    const speechScript = formatTextForTTS(text, langCode);
    if (!speechScript) return;

    stopSpeaking();
    const reqId = ++ttsRequestIdRef.current;

    if (isClientTtsCoolingDown()) {
      speakWithBrowserTTS(speechScript, langCode);
      return;
    }

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: speechScript, language: langCode }),
      });

      if (reqId !== ttsRequestIdRef.current) return;

      if (res.ok) {
        const data = await res.json();
        if (data?.quotaExceeded) {
          setClientTtsCooldown(data.retryAfterSec || 300);
          if (!ttsQuotaNotifiedRef.current) {
            ttsQuotaNotifiedRef.current = true;
            addNotification({
              type: 'info',
              title: 'Voice Playback Switched to Browser',
              message: data.message || 'Cloud voice quota reached; using browser speech synthesis.',
            });
          }
          speakWithBrowserTTS(speechScript, langCode);
          return;
        }
        if (data?.audioBase64) {
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          audio.playbackRate = Math.min(1.15, Math.max(0.75, voiceSpeed + 0.08));
          ttsAudioRef.current = audio;

          audio.onplay = () => {
            if (reqId !== ttsRequestIdRef.current) return;
            setIsSpeaking(true);
            setIsPaused(false);
          };
          audio.onpause = () => {
            if (ttsAudioRef.current === audio && !audio.ended) {
              setIsPaused(true);
            }
          };
          audio.onended = () => {
            if (ttsAudioRef.current === audio) {
              ttsAudioRef.current = null;
              setIsSpeaking(false);
              setIsPaused(false);
            }
          };
          audio.onerror = () => {
            if (ttsAudioRef.current === audio) {
              ttsAudioRef.current = null;
              speakWithBrowserTTS(speechScript, langCode);
            }
          };

          await audio.play();
          return;
        }
      }
    } catch (err) {
      console.warn('Gemini TTS fallback to browser speech:', err);
    }

    if (reqId === ttsRequestIdRef.current) {
      speakWithBrowserTTS(speechScript, langCode);
    }
  };

  // Voice Controls: Pause / Resume / Stop
  const pauseSpeaking = () => {
    if (ttsAudioRef.current && !ttsAudioRef.current.paused) {
      ttsAudioRef.current.pause();
      setIsPaused(true);
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
        setIsPaused(true);
      } catch (e) {
        /* ignore */
      }
    }
  };

  const resumeSpeaking = () => {
    if (ttsAudioRef.current && ttsAudioRef.current.paused) {
      ttsAudioRef.current.play().catch(() => {});
      setIsPaused(false);
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } catch (e) {
        /* ignore */
      }
    }
  };

  const stopSpeaking = () => {
    ttsRequestIdRef.current += 1;
    if (ttsAudioRef.current) {
      try {
        ttsAudioRef.current.pause();
        ttsAudioRef.current.currentTime = 0;
      } catch (e) {
        /* ignore */
      }
      ttsAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        /* ignore */
      }
    }
    setIsSpeaking(false);
    setIsPaused(false);
  };

  // Process user input through Backend API with graceful offline fallback
  const handleUserMessage = async (queryText) => {
    if (!queryText || !queryText.trim()) return;

    const trimmedQuery = queryText.trim();
    const userMsg = {
      id: msgIdCounter.current++,
      sender: 'user',
      text: trimmedQuery,
      time: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsWaitingResponse(true);

    // Detect non-emergency attendant & doctor requests from speech/text and dispatch via existing handlers
    const qLower = trimmedQuery.toLowerCase();
    if (/water|thirsty|drink|ನೀರು|ನೀರ್|पानी/.test(qLower)) {
      onAttendantRequest?.('Drinking Water');
    } else if (/food|snack|hungry|tea|coffee|breakfast|lunch|dinner|ತಿಂಡಿ|ಊಟ|ಚಹಾ|ವನಸ್|खाना|भोजन|चाय/.test(qLower)) {
      onAttendantRequest?.('Meal & Snack Help');
    } else if (/walk|walking|mobility|stroll|ವಾಕಿಂಗ್|ನಡೆಯಲು|चलना|टहलना/.test(qLower)) {
      onAttendantRequest?.('Walking & Mobility Support');
    } else if (/(call|connect|video|speak|talk).*(doctor|shenoy|ವೈದ್ಯ|ಡಾಕ್ಟರ್|डॉक्टर)|(doctor|ವೈದ್ಯ|ಡಾಕ್ಟರ್|डॉक्टर).*(call|connect|video)/.test(qLower)) {
      onCallDoctor?.();
    } else if (/doctor|shenoy|ವೈದ್ಯ|ಡಾಕ್ಟರ್|डॉक्टर/.test(qLower)) {
      onAttendantRequest?.('Doctor Assistance');
    }

    // Check if the user is asking for Today's Schedule (uses real resident.dailySchedule)
    if (/(today'?s\s*)?(schedule|routine|activities|program)|ದಿನಚರಿ|कार्यक्रम/.test(qLower)) {
      const scheduleList = Array.isArray(resident.dailySchedule) ? resident.dailySchedule : [];
      setIsWaitingResponse(false);
      if (scheduleList.length === 0) {
        const emptyMsg = {
          id: msgIdCounter.current++,
          sender: 'saathi',
          text: 'Your daily schedule is currently empty. Please check with your care coordinator.',
          voiceText: 'Your daily schedule is currently empty.',
          lang: selectedLang,
          source: 'resident-schedule',
          time: 'Just now',
        };
        setMessages((prev) => [...prev, emptyMsg]);
        speakText(emptyMsg.voiceText, selectedLang);
        return;
      }

      const upcoming = scheduleList.filter((item) => !item.done);
      const lines = scheduleList.map(
        (item) => `${item.done ? '✓' : '•'} ${item.time} — ${item.task}`
      );
      const voiceSummary =
        upcoming.length > 0
          ? `You have ${upcoming.length} upcoming activities today. Next is ${upcoming[0].task} at ${upcoming[0].time}.`
          : 'All scheduled activities for today are completed.';

      const scheduleMsg = {
        id: msgIdCounter.current++,
        sender: 'saathi',
        text: `📅 Today's Schedule for ${resident.name || 'You'}:\n${lines.join('\n')}`,
        voiceText: voiceSummary,
        lang: selectedLang,
        source: 'resident-schedule',
        time: 'Just now',
      };
      setMessages((prev) => [...prev, scheduleMsg]);
      speakText(scheduleMsg.voiceText, selectedLang);
      return;
    }

    // Check if the user is asking for Medicine Reminders (read-only from resident.medications)
    if (/(medicine|medication|medications|tablet|pill|dose)\s*(reminder|schedule|time|list|check)?|ಮಾತ್ರೆ|ಔಷಧ|दवाई/.test(qLower)) {
      const meds = Array.isArray(resident.medications) ? resident.medications : [];
      setIsWaitingResponse(false);
      if (meds.length === 0) {
        const noMedsMsg = {
          id: msgIdCounter.current++,
          sender: 'saathi',
          text: 'No medications are currently listed on your profile. Please consult your care nurse or doctor.',
          voiceText: 'No medications are currently listed on your profile.',
          lang: selectedLang,
          source: 'resident-medications',
          time: 'Just now',
        };
        setMessages((prev) => [...prev, noMedsMsg]);
        speakText(noMedsMsg.voiceText, selectedLang);
        return;
      }

      const upcomingMeds = meds.filter((m) => m.status !== 'Taken');
      const lines = meds.map(
        (m) => `• ${m.name} — ${m.time} (${m.purpose}) [${m.status}]`
      );
      const voiceSummary =
        upcomingMeds.length > 0
          ? `Your next medicine reminder is ${upcomingMeds[0].name} at ${upcomingMeds[0].time} for ${upcomingMeds[0].purpose}.`
          : 'All your prescribed medicines for today are marked as taken.';

      const medsMsg = {
        id: msgIdCounter.current++,
        sender: 'saathi',
        text: `💊 Medicine Schedule (Read-Only Prescribed List):\n${lines.join('\n')}`,
        voiceText: voiceSummary,
        lang: selectedLang,
        source: 'resident-medications',
        time: 'Just now',
      };
      setMessages((prev) => [...prev, medsMsg]);
      speakText(medsMsg.voiceText, selectedLang);
      return;
    }

    // Check if the user is asking to call family (triggers existing VideoCallModal)
    if (/(call|video|phone|connect).*(family|son|daughter|vikram|priya|relative)|ಮಗ|ಕುಟುಂಬ|बेटे|परिवार/.test(qLower) && onStartCall) {
      setIsWaitingResponse(false);
      const contactName = resident.emergencyContact?.name || 'your family';
      const callMsg = {
        id: msgIdCounter.current++,
        sender: 'saathi',
        text: `📞 Starting a Family Video Call with ${contactName} now.`,
        voiceText: `Starting a family video call with ${contactName} now.`,
        lang: selectedLang,
        source: 'family-video-call',
        time: 'Just now',
      };
      setMessages((prev) => [...prev, callMsg]);
      speakText(callMsg.voiceText, selectedLang);
      onStartCall();
      return;
    }

    // Check if the user is asking for a song / music (Voice-Activated Music Assistant)
    const songQuery = extractSongQuery(trimmedQuery);
    if (songQuery) {
      try {
        const songData = await searchYouTubeSongs(songQuery);
        setIsWaitingResponse(false);

        if (songData?.found && Array.isArray(songData.results) && songData.results.length > 0) {
          const results = songData.results.slice(0, 5);
          const friendlyText = `Sure! I found ${results.length} songs on YouTube for "${songQuery}". Which one would you like to listen to? Tap Play on any song below.`;
          const saathiSongMsg = {
            id: msgIdCounter.current++,
            sender: 'saathi',
            text: friendlyText,
            voiceText: `Sure! Let me find ${songQuery} for you. I found ${results.length} songs. Which one would you like to listen to?`,
            youtubeQuery: songQuery,
            youtubeResults: results,
            lang: selectedLang,
            source: 'youtube-music-assistant',
            time: 'Just now',
          };
          setMessages((prev) => [...prev, saathiSongMsg]);
          speakText(saathiSongMsg.voiceText, selectedLang === 'tcy' ? 'kn' : selectedLang);
          return;
        } else {
          const notFoundMsg = {
            id: msgIdCounter.current++,
            sender: 'saathi',
            text: `Sorry, I couldn't find YouTube results for "${songQuery}". Could you please say the song or singer's name again?`,
            voiceText: `Sorry, I could not find results for ${songQuery}. Please try saying the song name again.`,
            lang: selectedLang,
            source: 'youtube-music-assistant',
            time: 'Just now',
          };
          setMessages((prev) => [...prev, notFoundMsg]);
          speakText(notFoundMsg.voiceText, selectedLang);
          return;
        }
      } catch (songErr) {
        console.warn('YouTube song lookup failed, continuing with chat:', songErr);
      }
    }

    try {
      // 1. Prepare conversation history for context memory
      const historyContext = messages.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        content: m.text,
      }));

      // 2. Call backend serverless API endpoint
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmedQuery,
          messages: historyContext,
          language: selectedLang,
          healthContext: {
            name: resident.name,
            room: resident.room,
            medicalConditions: resident.medicalConditions,
            medications: resident.medications,
            vitals: resident.vitals,
            allergies: resident.allergies,
            assignedDoctorName: resident.assignedDoctorName,
            assignedVolunteerName: resident.assignedVolunteerName,
            emergencyContact: resident.emergencyContact,
          },
        }),
      });

      let replyText = '';
      let source = 'gemini';

      if (res.ok) {
        const data = await res.json();
        replyText = data.reply || '';
        source = data.source || 'gemini';
      } else {
        // Fallback to local verified engine if API is unreachable
        const localMatch = matchSaathiQuery(trimmedQuery, selectedLang);
        replyText = localMatch.text;
        source = 'clinical-rule-fallback';
      }

      setIsWaitingResponse(false);

      const saathiMsg = {
        id: msgIdCounter.current++,
        sender: 'saathi',
        text: replyText,
        voiceText: cleanTextForSpeech(replyText),
        lang: selectedLang,
        source,
        time: 'Just now',
      };

      setMessages((prev) => [...prev, saathiMsg]);

      // Speak response aloud naturally
      speakText(saathiMsg.voiceText, selectedLang);

      // Emergency auto-detection: If response indicates emergency, suggest SOS
      if (
        trimmedQuery.toLowerCase().includes('emergency') ||
        trimmedQuery.toLowerCase().includes('chest pain') ||
        trimmedQuery.includes('ತುರ್ತು')
      ) {
        if (onTriggerSOS) {
          addNotification({
            type: 'danger',
            title: 'Emergency Detected',
            message: 'SOS modal ready. Tap to confirm immediate dispatch.',
          });
        }
      }
    } catch (err) {
      console.warn('API error, using local fallback:', err);
      setIsWaitingResponse(false);

      const localResult = matchSaathiQuery(trimmedQuery, selectedLang);
      const saathiMsg = {
        id: msgIdCounter.current++,
        sender: 'saathi',
        text: localResult.text,
        voiceText: cleanTextForSpeech(localResult.voice || localResult.text),
        lang: selectedLang,
        source: 'clinical-engine-offline',
        time: 'Just now',
      };

      setMessages((prev) => [...prev, saathiMsg]);
      speakText(saathiMsg.voiceText, selectedLang);

      if (localResult.action) {
        if (localResult.action.type === 'TRIGGER_SOS_MODAL' && onTriggerSOS) {
          onTriggerSOS();
        } else if (localResult.action.type === 'OPEN_CALL_PROMPT' && onStartCall) {
          onStartCall();
        }
      }
    }
  };

  // Keep latest handleUserMessage in a ref so speech recognition never calls a stale closure
  const handleUserMessageRef = useRef(null);
  useEffect(() => {
    handleUserMessageRef.current = handleUserMessage;
  });

  const activeLangConfig = SAATHI_LANGUAGES.find((l) => l.code === selectedLang);

  const {
    isListening,
    isTranscribing,
    liveTranscript,
    toggleListening: toggleVoiceRecognition,
  } = useVoiceTranscription({
    speechLang: activeLangConfig ? activeLangConfig.speechCode : 'kn-IN',
    languageHint: activeLangConfig ? activeLangConfig.name : 'auto',
    mode: 'chat',
    onInterim: (text) => {
      setInputText(text);
    },
    onTranscribed: (finalText) => {
      setInputText(finalText);
      handleUserMessageRef.current?.(finalText);
    },
    onError: (msg) => {
      addNotification({
        type: 'info',
        title: 'Voice Transcription',
        message: msg,
      });
    },
  });

  useEffect(() => {
    scrollToBottom();
  }, [messages, isListening, isSpeaking, isWaitingResponse]);

  // Toggle voice recognition safely
  const toggleListening = () => {
    if (isSpeaking) {
      stopSpeaking();
    }
    toggleVoiceRecognition();
  };

  // Switch language and greet politely
  const handleLanguageSwitch = (langCode) => {
    setSelectedLang(langCode);
    stopSpeaking();

    const greetings = {
      kn: {
        text: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ (SAATHI). ನೀವು ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಬಹುದು. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
        voice: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ. ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ? ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
      },
      tcy: {
        text: 'ಸೊಲ್ಮೆಲು! ಯಾನ್ ಈರೆನ ಪ್ರೀತಿಯ ಸಾಥಿ (SAATHI). ಈರ್ ತುಳುಟು ಪಾತೆರೊಲಿ. ಈರೆಗ್ ಎಂಚ ಸಹಾಯ ಮಲ್ಪೊಡು?',
        voice: 'ಸೊಲ್ಮೆಲು! ಯಾನ್ ಈರೆನ ಸಾಥಿ. ಈರೆಗ್ ಎಂಚ ಸಹಾಯ ಮಲ್ಪೊಡು? ಆರಾಮೊಡು ಪನ್ಲೆ.',
      },
      hi: {
        text: 'नमस्ते! मैं आपका प्यारा साथी (SAATHI) हूँ। आप मुझसे हिन्दी में बात कर सकते हैं। आज मैं आपकी क्या मदद करूँ?',
        voice: 'नमस्ते! मैं आपका साथी हूँ। आज मैं आपकी क्या मदद करूँ?',
      },
      en: {
        text: 'Hello! I am SAATHI, your senior care voice companion. How may I assist you today?',
        voice: 'Hello! I am SAATHI, your care companion. How can I assist you today?',
      },
    };

    const g = greetings[langCode] || greetings.kn;
    const greetingMsg = {
      id: msgIdCounter.current++,
      sender: 'saathi',
      text: g.text,
      voiceText: g.voice,
      lang: langCode,
      source: 'greeting',
      time: 'Just now',
    };

    setMessages((prev) => [...prev, greetingMsg]);
  };

  // Quick Assistance Prompts (8 real, connected capabilities)
  const devotionalQueryByLang = {
    kn: 'Play Kannada devotional songs',
    tcy: 'Play Kannada and Tulu devotional songs',
    hi: 'Play Hindi devotional bhajans',
    en: 'Play soothing Indian devotional songs',
  };

  const handlePlayMusicPrompt = () => {
    const promptMsg = {
      id: msgIdCounter.current++,
      sender: 'saathi',
      text: '🎵 Please say the song or singer name you would like to listen to (for example: "Play Hanuman Chalisa" or "Play old Hindi songs").',
      voiceText: 'Please say the song or singer name you would like to listen to.',
      lang: selectedLang,
      source: 'music-prompt',
      time: 'Just now',
    };
    setMessages((prev) => [...prev, promptMsg]);
    if (!isListening) {
      toggleListening();
    }
  };

  const handleQuickAction = (actionId) => {
    switch (actionId) {
      case 'play-music':
        handlePlayMusicPrompt();
        break;
      case 'call-family':
        handleUserMessage('Call my family');
        break;
      case 'todays-schedule':
        handleUserMessage("Today's schedule");
        break;
      case 'medicine-reminder':
        handleUserMessage('Medicine reminder');
        break;
      case 'tell-story':
        handleUserMessage(
          selectedLang === 'kn'
            ? 'ನನಗೆ ಒಂದು ಚಿಕ್ಕ ಸುಂದರವಾದ ಕಥೆ ಹೇಳು'
            : selectedLang === 'hi'
              ? 'मुझे एक छोटी और अच्छी कहानी सुनाओ'
              : 'Tell me a short, heartwarming story'
        );
        break;
      case 'devotional-songs':
        handleUserMessage(devotionalQueryByLang[selectedLang] || devotionalQueryByLang.en);
        break;
      case 'change-language': {
        const cycle = ['kn', 'en', 'hi'];
        const currentIdx = cycle.indexOf(selectedLang);
        const nextLang = cycle[(currentIdx + 1) % cycle.length];
        handleLanguageSwitch(nextLang);
        break;
      }
      case 'talk-saathi':
        handleUserMessage(
          selectedLang === 'kn'
            ? 'ನಮಸ್ಕಾರ ಸಾಥಿ, ನನ್ನ ಜೊತೆ ಸ್ವಲ್ಪ ಮಾತನಾಡು'
            : selectedLang === 'hi'
              ? 'नमस्ते साथी, मुझसे थोड़ी बात करो'
              : 'Hello Saathi, let us have a friendly chat'
        );
        break;
      default:
        break;
    }
  };

  const quickActions = [
    {
      id: 'play-music',
      icon: Music,
      label: selectedLang === 'kn' ? 'ಸಂಗೀತ ಕೇಳಿ (Play Music)' : selectedLang === 'hi' ? 'संगीत सुनें (Play Music)' : 'Play Music',
      colorClass: 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-900',
    },
    {
      id: 'call-family',
      icon: PhoneCall,
      label: selectedLang === 'kn' ? 'ಕುಟುಂಬಕ್ಕೆ ಕರೆ (Call Family)' : selectedLang === 'hi' ? 'परिवार को कॉल (Call Family)' : 'Call My Family',
      colorClass: 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-900',
    },
    {
      id: 'todays-schedule',
      icon: Calendar,
      label: selectedLang === 'kn' ? 'ಇಂದಿನ ದಿನಚರಿ (Schedule)' : selectedLang === 'hi' ? 'आज की दिनचर्या (Schedule)' : "Today's Schedule",
      colorClass: 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-sky-900',
    },
    {
      id: 'medicine-reminder',
      icon: Pill,
      label: selectedLang === 'kn' ? 'ಮಾತ್ರೆ ಸಮಯ (Medicines)' : selectedLang === 'hi' ? 'दवाई रिमाइंडर (Medicines)' : 'Medicine Reminder',
      colorClass: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-900',
    },
    {
      id: 'tell-story',
      icon: BookOpen,
      label: selectedLang === 'kn' ? 'ಕಥೆ ಹೇಳು (Tell a Story)' : selectedLang === 'hi' ? 'कहानी सुनाओ (Tell a Story)' : 'Tell Me a Story',
      colorClass: 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-900',
    },
    {
      id: 'devotional-songs',
      icon: Sparkles,
      label: selectedLang === 'kn' ? 'ಭಕ್ತಿ ಗೀತೆಗಳು (Devotional)' : selectedLang === 'hi' ? 'भक्ति गीत (Devotional)' : 'Devotional Songs',
      colorClass: 'bg-orange-50 hover:bg-orange-100 border-orange-200 text-orange-900',
    },
    {
      id: 'change-language',
      icon: Globe,
      label:
        selectedLang === 'kn'
          ? 'ಭಾಷೆ ಬದಲಿಸಿ (English/Hindi)'
          : selectedLang === 'hi'
            ? 'भाषा बदलें (Kannada/Eng)'
            : 'Change Language',
      colorClass: 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-900',
    },
    {
      id: 'talk-saathi',
      icon: Heart,
      label: selectedLang === 'kn' ? 'ಸಾಥಿ ಜೊತೆ ಮಾತನಾಡಿ (Talk)' : selectedLang === 'hi' ? 'साथी से बात करें (Talk)' : 'Talk to Saathi',
      colorClass: 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-900',
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden flex flex-col h-full min-h-[600px]">
      {/* Header with Title & Dialect Selector */}
      <div className="bg-teal-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-800 border border-teal-700 flex items-center justify-center text-amber-300">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-extrabold tracking-tight">
                SAATHI (ಸಾಥಿ)
              </h3>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-400 text-stone-900">
                Voice Companion
              </span>
            </div>
            <p className="text-xs text-teal-200 font-medium">
              ಕನ್ನಡ, ತುಳು, हिन्दी &amp; English
            </p>
          </div>
        </div>

        {/* Language Selection Buttons */}
        <div className="flex items-center gap-1.5 bg-black/20 p-1.5 rounded-2xl backdrop-blur flex-wrap">
          {SAATHI_LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => handleLanguageSwitch(l.code)}
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1 ${selectedLang === l.code
                  ? 'bg-white text-teal-900 shadow-md scale-105'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
            >
              <span>{l.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Safety Notice, Speed Control & Voice Status Banner */}
      <div className="bg-teal-50/80 border-b border-teal-100 px-4 py-2.5 text-[11px] sm:text-xs text-teal-900 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span>
            {selectedLang === 'tcy' ? (
              <strong>ತುಳು ಧ್ವನಿ (Coastal Tulu Dialect Active - kn-IN Phonetics)</strong>
            ) : (
              `Active Dialect: ${SAATHI_LANGUAGES.find((l) => l.code === selectedLang)?.name}`
            )}
          </span>
        </span>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Voice Speed Selector */}
          <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
            <Gauge className="w-3.5 h-3.5 text-teal-700" />
            <span className="text-[10px] uppercase text-slate-500">Speed:</span>
            <button
              onClick={() => setVoiceSpeed(0.82)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${voiceSpeed <= 0.85 ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              title="Gentle tempo for elderly ease"
            >
              Gentle
            </button>
            <button
              onClick={() => setVoiceSpeed(0.95)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${voiceSpeed > 0.85 ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              title="Standard tempo"
            >
              Normal
            </button>
          </div>

          {/* Voice Controls: Play / Pause / Stop */}
          {isSpeaking && (
            <div className="flex items-center gap-1.5">
              {isPaused ? (
                <button
                  onClick={resumeSpeaking}
                  className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] transition shadow-sm"
                  title="Resume voice playback"
                >
                  <Play className="w-3 h-3 fill-current" /> Resume
                </button>
              ) : (
                <button
                  onClick={pauseSpeaking}
                  className="flex items-center gap-1 px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-[11px] transition shadow-sm"
                  title="Pause voice playback"
                >
                  <Pause className="w-3 h-3" /> Pause
                </button>
              )}
              <button
                onClick={stopSpeaking}
                className="flex items-center gap-1 px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[11px] transition shadow-sm"
                title="Stop voice playback"
              >
                <VolumeX className="w-3 h-3" /> Stop
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-gradient-to-b from-teal-50/20 to-white max-h-[460px]">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow">
                  S
                </div>
              )}
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 shadow-sm text-sm sm:text-base leading-relaxed ${isUser
                    ? 'bg-teal-700 text-white rounded-br-none'
                    : 'bg-white border-2 border-teal-100 text-slate-800 rounded-bl-none'
                  }`}
              >
                <p className="font-medium whitespace-pre-line">{m.text}</p>
                {Array.isArray(m.youtubeResults) && m.youtubeResults.length > 0 && (() => {
                  const activeTrack = selectedVideosByMsg[m.id] || null;
                  return (
                    <div className="mt-3 space-y-3">
                      {/* Embedded YouTube Player when resident selects a song */}
                      {activeTrack && (
                        <div className="p-2.5 rounded-2xl bg-teal-50 border-2 border-teal-200 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-teal-900 flex items-center gap-1.5 truncate">
                              <Music className="w-4 h-4 text-teal-700 shrink-0" />
                              Now Playing: {activeTrack.title}
                            </span>
                            <a
                              href={activeTrack.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1 shrink-0"
                            >
                              YouTube <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                          <div className="rounded-xl overflow-hidden aspect-video bg-black">
                            <iframe
                              key={activeTrack.youtubeId}
                              title={activeTrack.title}
                              src={`https://www.youtube.com/embed/${activeTrack.youtubeId}?autoplay=1&rel=0`}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="w-full h-full"
                            />
                          </div>
                        </div>
                      )}

                      {/* YouTube Search Results List with Thumbnails, Titles, Play & Open on YouTube */}
                      <div className="space-y-2">
                        {m.youtubeResults.map((track) => {
                          const isSelected = activeTrack?.youtubeId === track.youtubeId;
                          return (
                            <div
                              key={track.id}
                              className={`p-2.5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center gap-3 transition ${
                                isSelected
                                  ? 'bg-teal-50 border-teal-400'
                                  : 'bg-slate-50 border-slate-200 hover:border-teal-300'
                              }`}
                            >
                              <img
                                src={track.artwork}
                                alt={track.title}
                                className="w-full sm:w-24 h-32 sm:h-16 rounded-xl object-cover shrink-0 bg-slate-200"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                                  {track.title}
                                </p>
                                <p className="text-xs text-slate-600 mt-0.5 truncate">
                                  {track.channel}
                                  {track.duration ? ` • ${track.duration}` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopSpeaking();
                                    setSelectedVideosByMsg((prev) => ({ ...prev, [m.id]: track }));
                                  }}
                                  className="px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition active:scale-95"
                                >
                                  <Play className="w-4 h-4 fill-current" />
                                  <span>{isSelected ? 'Playing' : 'Play'}</span>
                                </button>
                                <a
                                  href={track.sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="px-3 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold text-xs flex items-center gap-1 transition"
                                  title="Open on YouTube"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span className="hidden sm:inline">YouTube</span>
                                </a>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
                <div className="mt-2 flex items-center justify-between gap-4 text-[10px] opacity-75">
                  <span className="font-mono">{m.time}</span>
                  {!isUser && (
                    <button
                      onClick={() => speakText(m.voiceText || m.text, m.lang || selectedLang)}
                      className="flex items-center gap-1 text-teal-700 font-bold hover:underline"
                      title="Replay Voice Speech"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Thinking / Processing indicator */}
        {isWaitingResponse && (
          <div className="flex items-center gap-2.5 p-3 bg-teal-50 border border-teal-200 rounded-2xl text-teal-900 text-xs sm:text-sm animate-pulse w-fit">
            <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />
            <span className="font-semibold">
              {selectedLang === 'kn'
                ? 'ಸಾಥಿ ಯೋಚಿಸುತ್ತಿದೆ... (SAATHI is thinking)...'
                : selectedLang === 'tcy'
                  ? 'ಸಾಥಿ ಯೋಚನೆ ಮಲ್ತೊಂದುಂಡು... (Thinking)...'
                  : 'SAATHI is thinking... Please wait a moment.'}
            </span>
          </div>
        )}

        {/* Listening indicator with live speech-to-text transcription */}
        {(isListening || isTranscribing) && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs sm:text-sm animate-pulse">
            <Mic className="w-4 h-4 text-rose-600 animate-bounce shrink-0" />
            <span className="font-semibold">
              {isTranscribing
                ? 'Refining accurate speech transcription...'
                : liveTranscript
                  ? `Transcribing: "${liveTranscript}"`
                  : selectedLang === 'tcy'
                    ? 'SAATHI ತುಳು ಪಾತೆರ ಕೇನೊಂದುಂಡು... (Listening to Tulu voice)...'
                    : `SAATHI is listening (${selectedLang.toUpperCase()})... Speak now!`}
            </span>
          </div>
        )}

        {/* Speaking indicator */}
        {isSpeaking && (
          <div className="flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-medium">
            <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>
              {isPaused
                ? 'Voice playback paused. Tap Resume to continue.'
                : selectedLang === 'tcy'
                  ? 'SAATHI ತುಳುಟು ಪಾತೆರೊಂದುಂಡು (Speaking in Tulu)...'
                  : 'SAATHI is speaking aloud...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Assistance Prompts (Real Connected SAATHI Actions) */}
      <div className="p-3 sm:p-4 bg-slate-50 border-t border-slate-200">
        <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-teal-600" />
          <span>
            {selectedLang === 'tcy'
              ? 'ಒತ್ತಿ ಕೇನ್ಲೆ / Quick SAATHI Assistance:'
              : 'Quick Assistance Prompts:'}
          </span>
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {quickActions.map((action) => {
            const IconComp = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleQuickAction(action.id)}
                className={`px-3 py-2.5 rounded-xl border font-bold text-xs sm:text-sm shadow-sm transition active:scale-[0.98] flex items-center gap-2 text-left ${action.colorClass}`}
              >
                <IconComp className="w-4 h-4 shrink-0" />
                <span className="leading-tight">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Voice & Input Controls Footer */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2.5">
        {/* Big Mic Button with clear elderly-friendly label */}
        <button
          type="button"
          onClick={toggleListening}
          disabled={isTranscribing}
          className={`px-4 py-3.5 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 shrink-0 font-bold text-sm sm:text-base ${
            isListening
              ? 'bg-rose-600 text-white ring-4 ring-rose-400/30 scale-105 animate-pulse'
              : 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white hover:scale-105 disabled:opacity-60'
          }`}
          title={isListening ? 'Stop Listening' : 'Tap to Speak (Voice Interaction)'}
        >
          {isTranscribing ? (
            <Loader2 className="w-6 h-6 animate-spin" />
          ) : isListening ? (
            <MicOff className="w-6 h-6" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
          <span>{isTranscribing ? 'Reading...' : isListening ? 'Stop' : 'Speak'}</span>
        </button>

        {/* Text Box with Submit */}
        <div className="flex-1 relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isWaitingResponse && handleUserMessage(inputText)}
            placeholder={
              selectedLang === 'kn'
                ? 'ಪ್ರಶ್ನೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮೈಕ್ ಒತ್ತಿ...'
                : selectedLang === 'tcy'
                  ? 'ಪಾತೆರೊಡು ಪಂಡ ಮೈಕ್ ಒತ್ತುಲೆ ಅತ್ತ್ಂಡ ಬರೆಲೆ...'
                  : selectedLang === 'hi'
                    ? 'यहाँ पूछें या माइक दबाकर बोलें...'
                    : 'Type your question or tap mic...'
            }
            className="w-full pl-4 pr-12 py-3.5 rounded-2xl border-2 border-slate-200 focus:border-teal-600 focus:ring-4 focus:ring-teal-500/10 text-sm sm:text-base outline-none transition font-medium"
            disabled={isWaitingResponse}
          />
          <button
            type="button"
            onClick={() => handleUserMessage(inputText)}
            disabled={!inputText.trim() || isWaitingResponse}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-teal-700 hover:text-teal-900 disabled:opacity-30 disabled:hover:text-teal-700 transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
