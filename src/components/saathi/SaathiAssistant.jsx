import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  SAATHI_LANGUAGES,
  matchSaathiQuery,
} from './saathiResponses';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  HelpCircle,
  Gauge,
  CheckCircle2,
} from 'lucide-react';

export default function SaathiAssistant({ onTriggerSOS, onStartCall }) {
  const { addNotification } = useApp();

  const [selectedLang, setSelectedLang] = useState('kn'); // kn = Kannada, tcy = Tulu, hi = Hindi, en = English
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceSpeed, setVoiceSpeed] = useState(0.85); // Gentle tempo for elderly ears
  const [recognitionSupported] = useState(() => {
    return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  });
  const [availableVoices, setAvailableVoices] = useState([]);
  const msgIdCounter = useRef(2);

  // Chat conversation logs
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'saathi',
      text: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ (SAATHI). ನೀವು ಕನ್ನಡ, ತುಳು ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಮಾತನಾಡಬಹುದು. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
      voiceText: 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ. ನೀವು ಹೇಗೆ ಇದ್ದೀರಿ?',
      lang: 'kn',
      time: 'Just now',
    },
  ]);

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Auto scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isListening, isSpeaking]);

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

  // Phonetic smoothing for Kannada & Tulu speech synthesis
  // Normalizes numbers, times, and medical abbreviations into natural native phonetics
  const formatTextForTTS = (text, langCode) => {
    if (!text) return '';
    let formatted = text;

    if (langCode === 'tcy') {
      // Natural Tulu phonetic expansions for browser speech engines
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

  // Text to Speech playback with robust multi-voice fallback
  const speakText = (text, langCode = selectedLang) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      // Chrome pause workaround
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }

      const speechScript = formatTextForTTS(text, langCode);
      const utterance = new SpeechSynthesisUtterance(speechScript);
      const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();

      // Language selection strategy
      const langMap = {
        kn: 'kn-IN',
        tcy: 'kn-IN', // Tulu utilizes regional Kannada phonetics for natural coastal cadence
        hi: 'hi-IN',
        en: 'en-IN',
      };
      const targetLang = langMap[langCode] || 'kn-IN';

      // Find best match voice:
      // 1. Exact match
      // 2. Language prefix match (e.g. 'kn', 'hi')
      // 3. Indian Hindi or English voice for subcontinental phonetic cadence
      let matchVoice = voices.find(
        (v) => v.lang === targetLang || v.lang.toLowerCase() === targetLang.toLowerCase()
      );

      if (!matchVoice) {
        matchVoice = voices.find((v) => v.lang.startsWith(targetLang.slice(0, 2)));
      }

      // If Kannada voice isn't installed in OS, fallback to Hindi voice (handles Indian phonology naturally)
      if (!matchVoice && (targetLang === 'kn-IN' || langCode === 'tcy')) {
        matchVoice = voices.find((v) => v.lang.startsWith('hi') || v.lang.includes('Hindi'));
      }

      // Fallback to Indian English
      if (!matchVoice) {
        matchVoice = voices.find((v) => v.lang === 'en-IN' || v.lang.toLowerCase().includes('india'));
      }

      if (matchVoice) {
        utterance.voice = matchVoice;
        utterance.lang = matchVoice.lang;
      } else {
        utterance.lang = targetLang;
      }

      utterance.rate = voiceSpeed; // Gentle & comfortable for seniors
      utterance.pitch = 1.02; // Warm, friendly pitch

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis event:', e);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis error:', err);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        /* ignore */
      }
      setIsSpeaking(false);
    }
  };

  // Process user input
  const handleUserMessage = (queryText) => {
    if (!queryText || !queryText.trim()) return;

    const userMsg = {
      id: msgIdCounter.current++,
      sender: 'user',
      text: queryText,
      time: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Query SAATHI intelligence engine
    setTimeout(() => {
      const result = matchSaathiQuery(queryText, selectedLang);

      const saathiMsg = {
        id: msgIdCounter.current++,
        sender: 'saathi',
        text: result.text,
        voiceText: result.voice,
        intent: result.intent,
        lang: selectedLang,
        time: 'Just now',
      };

      setMessages((prev) => [...prev, saathiMsg]);

      // Speak response aloud
      speakText(result.voice || result.text, selectedLang);

      // Perform context action if triggered
      if (result.action) {
        if (result.action.type === 'TRIGGER_SOS_MODAL' && onTriggerSOS) {
          onTriggerSOS();
        } else if (result.action.type === 'OPEN_CALL_PROMPT' && onStartCall) {
          onStartCall();
        } else if (result.action.message) {
          addNotification({
            type: 'info',
            title: 'SAATHI Action',
            message: result.action.message,
          });
        }
      }
    }, 400);
  };

  // Setup Web Speech Recognition
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      // Map language: Tulu utilizes Kannada phonetics as official fallback
      const langConfig = SAATHI_LANGUAGES.find((l) => l.code === selectedLang);
      recognition.lang = langConfig ? langConfig.speechCode : 'kn-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        handleUserMessage(transcript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition event:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          addNotification({
            type: 'info',
            title: 'Microphone Permission Needed',
            message: 'Please allow microphone access in your browser or tap the quick prompt buttons below.',
          });
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.warn('Speech recognition init warning:', e);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          /* ignore */
        }
      }
    };
  }, [selectedLang]);

  // Toggle voice recognition safely
  const toggleListening = () => {
    if (isSpeaking) {
      stopSpeaking();
    }

    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch (e) {
        /* ignore */
      }
      setIsListening(false);
    } else {
      if (!recognitionSupported || !recognitionRef.current) {
        // Fallback simulate spoken prompt if browser lacks speech recognition
        const samplePrompts = {
          kn: 'ನನಗೆ ನೀರು ಬೇಕು',
          tcy: 'ಯೆಂಕ್ ನೀರ್ ಬೋಡು',
          hi: 'मुझे पानी चाहिए',
          en: 'I need some water',
        };
        handleUserMessage(samplePrompts[selectedLang] || 'I need some water');
        return;
      }

      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Speech recognition start note:', err);
        setIsListening(false);
      }
    }
  };

  // Switch language and greet immediately in that language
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
      time: 'Just now',
    };

    setMessages((prev) => [...prev, greetingMsg]);
    setTimeout(() => {
      speakText(g.voice, langCode);
    }, 250);
  };

  // Quick preset queries for elderly ease
  const quickPromptsByLang = {
    kn: [
      { label: '💧 ನನಗೆ ನೀರು ಬೇಕು (Water)', query: 'ನನಗೆ ನೀರು ಬೇಕು' },
      { label: '📞 ನನ್ನ ಮಗನಿಗೆ ಕರೆ ಮಾಡಿ (Call Son)', query: 'ನನ್ನ ಮಗನಿಗೆ ಕರೆ ಮಾಡಿ' },
      { label: '🩺 ಡಾಕ್ಟರ್ ಭೇಟಿ ಯಾವಾಗ? (Doctor)', query: 'ನನ್ನ ಮುಂದಿನ ಡಾಕ್ಟರ್ ಅಪಾಯಿಂಟ್ಮೆಂಟ್ ಯಾವಾಗ?' },
      { label: '🍛 ಇಂದಿನ ಊಟದ ಮೆನು? (Lunch Menu)', query: 'ಇಂದಿನ ಊಟ ಏನಿದೆ?' },
      { label: '☕ ಬಿಸಿ ಕಾಫಿ / ಚಹಾ ಬೇಕು (Tea)', query: 'ನನಗೆ ಬಿಸಿ ಚಹಾ ಬೇಕು' },
      { label: '💊 ಮುಂದಿನ ಮಾತ್ರೆ ಸಮಯ? (Medicine)', query: 'ನನ್ನ ಮುಂದಿನ ಮಾತ್ರೆ ಯಾವಾಗ?' },
      { label: '⚠️ ನನಗೆ ಅಸ್ವಸ್ಥತೆ ಅನ್ನಿಸುತ್ತಿದೆ (Unwell)', query: 'ನನಗೆ ಅಸ್ವಸ್ಥತೆ ಅನ್ನಿಸುತ್ತಿದೆ' },
    ],
    tcy: [
      { label: '💧 ಯೆಂಕ್ ನೀರ್ ಬೋಡು (Tulu Water)', query: 'ಯೆಂಕ್ ನೀರ್ ಬೋಡು' },
      { label: '📞 ಎನ್ನ ಮಗಗ್ ಫೋನ್ ಮಲ್ಪುಲೆ (Call Son)', query: 'ಎನ್ನ ಮಗಗ್ ಫೋನ್ ಮಲ್ಪುಲೆ' },
      { label: '🩺 ಡಾಕ್ಟರ್ ಏಪ ಬರ್ಪೆರ್? (Doctor Visit)', query: 'ಡಾಕ್ಟರ್ ಶೆಣೈ ಏಪ ಬರ್ಪೆರ್?' },
      { label: '🍛 ಇನಿತ ವನಸ್ ದಾದ? (Today\'s Meals)', query: 'ಇನಿತ ವನಸ್ ದಾದ ಉಂಡು?' },
      { label: '☕ ಬಿಸಿ ಚಾ ಕೊರ್ಲೆ (Tea / Coffee)', query: 'ಬಿಸಿ ಚಾ ಬೋಡು' },
      { label: '🎭 ಯಕ್ಷಗಾನ ಪದ ಕೇಣೊಡು (Yakshagana)', query: 'ಯಕ್ಷಗಾನ ಪದ ಕೇಣೊಡು' },
      { label: '⚠️ ಯೆಂಕ್ ಬಂಗ ಆಪುಂಡು (Need Help / Unwell)', query: 'ಯೆಂಕ್ ಬಂಗ ಆಪುಂಡು, ಸಹಾಯ ಬೋಡು' },
    ],
    hi: [
      { label: '💧 मुझे पानी चाहिए (Need Water)', query: 'मुझे पानी चाहिए' },
      { label: '📞 मेरे बेटे को फोन करो (Call Son)', query: 'मेरे बेटे विक्रम को फोन करो' },
      { label: '🩺 डॉक्टर का समय क्या है? (Doctor)', query: 'डॉक्टर कब आएंगे?' },
      { label: '🍛 आज खाने में क्या है? (Meal Menu)', query: 'आज खाने में क्या बना है?' },
      { label: '☕ गर्म चाय भेजिए (Tea)', query: 'एक कप गर्म चाय चाहिए' },
      { label: '⚠️ मुझे असहज लग रहा है (Unwell)', query: 'मुझे बेचैनी और असहज लग रहा है' },
    ],
    en: [
      { label: '💧 I need some water', query: 'I need some water' },
      { label: '📞 Please call my son', query: 'Please call my son Vikram' },
      { label: '🩺 When is my doctor visit?', query: 'When is my next doctor appointment?' },
      { label: '🍛 What is for lunch today?', query: 'What is today lunch menu?' },
      { label: '☕ Bring hot tea/coffee', query: 'I would like some hot tea' },
      { label: '⚠️ I am feeling uncomfortable', query: 'I am feeling uncomfortable and dizzy' },
    ],
  };

  const activePrompts = quickPromptsByLang[selectedLang] || quickPromptsByLang.kn;

  return (
    <div className="bg-white rounded-3xl shadow-xl border-2 border-teal-200 overflow-hidden flex flex-col h-full min-h-[580px]">
      {/* Header with Title & Dialect Selector */}
      <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-800 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur border border-white/40 flex items-center justify-center text-white shadow-inner font-black text-xl">
              🌺
            </div>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 border-2 border-teal-800 rounded-full" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-black tracking-wide">
                SAATHI (ಸಾಥಿ)
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 shadow-sm">
                Voice Care Companion
              </span>
            </div>
            <p className="text-xs text-teal-100 font-medium">
              Senior Dialect Voice Assistant • ಕನ್ನಡ, ತುಳು, हिन्दी & English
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
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1 ${
                selectedLang === l.code
                  ? 'bg-white text-teal-900 shadow-md scale-105'
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <span>{l.flag}</span>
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

        <div className="flex items-center gap-3">
          {/* Voice Speed Selector */}
          <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
            <Gauge className="w-3.5 h-3.5 text-teal-700" />
            <span className="text-[10px] uppercase text-slate-500">Speed:</span>
            <button
              onClick={() => setVoiceSpeed(0.82)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                voiceSpeed <= 0.85 ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}
              title="Gentle tempo for elderly ease"
            >
              Gentle
            </button>
            <button
              onClick={() => setVoiceSpeed(0.95)}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                voiceSpeed > 0.85 ? 'bg-teal-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}
              title="Standard tempo"
            >
              Normal
            </button>
          </div>

          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              className="flex items-center gap-1 px-2.5 py-0.5 bg-amber-200 hover:bg-amber-300 text-amber-900 font-bold rounded-lg text-[11px] transition"
            >
              <VolumeX className="w-3 h-3" /> Stop Voice
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4 bg-gradient-to-b from-teal-50/20 to-white max-h-[340px]">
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
                className={`max-w-[85%] sm:max-w-[75%] rounded-3xl p-4 shadow-sm text-sm sm:text-base leading-relaxed ${
                  isUser
                    ? 'bg-teal-700 text-white rounded-br-none'
                    : 'bg-white border-2 border-teal-100 text-slate-800 rounded-bl-none'
                }`}
              >
                <p className="font-medium whitespace-pre-line">{m.text}</p>
                <div className="mt-2 flex items-center justify-between gap-4 text-[10px] opacity-75">
                  <span>{m.time}</span>
                  {!isUser && (
                    <button
                      onClick={() => speakText(m.voiceText || m.text, m.lang || selectedLang)}
                      className="flex items-center gap-1 text-teal-700 font-bold hover:underline"
                      title="Replay Voice Speech"
                    >
                      <Volume2 className="w-3.5 h-3.5" /> Speak Aloud
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {isListening && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs sm:text-sm animate-pulse">
            <Mic className="w-4 h-4 text-rose-600 animate-bounce" />
            <span className="font-semibold">
              {selectedLang === 'tcy'
                ? 'SAATHI ತುಳು ಪಾತೆರ ಕೇನೊಂದುಂಡು... (Listening to Tulu voice)...'
                : `SAATHI is listening (${selectedLang.toUpperCase()})... Speak now!`}
            </span>
          </div>
        )}

        {isSpeaking && (
          <div className="flex items-center gap-2 p-2.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-medium">
            <Volume2 className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>
              {selectedLang === 'tcy' ? 'SAATHI ತುಳುಟು ಪಾತೆರೊಂದುಂಡು (Speaking in Tulu)...' : 'SAATHI is speaking aloud...'}
            </span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts for Seniors (Zero Typing Support) */}
      <div className="p-3 bg-slate-50 border-t border-slate-200">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-teal-600" />
          {selectedLang === 'tcy'
            ? 'ಒತ್ತಿ ಕೇನ್ಲೆ / Quick Tulu Voice Prompts:'
            : 'ಒತ್ತಿ ಮಾತನಾಡಿ / Quick Assistance Prompts:'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {activePrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleUserMessage(p.query)}
              className="px-3 py-1.5 rounded-full bg-white border border-teal-200 hover:border-teal-400 hover:bg-teal-50 text-slate-800 text-xs sm:text-sm font-semibold shadow-sm transition active:scale-95 text-left"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Voice & Input Controls Footer */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2.5">
        {/* Big Mic Button */}
        <button
          type="button"
          onClick={toggleListening}
          className={`p-4 rounded-2xl transition-all shadow-lg flex items-center justify-center shrink-0 ${
            isListening
              ? 'bg-rose-600 text-white ring-4 ring-rose-400/30 scale-105 animate-pulse'
              : 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white hover:scale-105'
          }`}
          title={isListening ? 'Stop Listening' : 'Tap to Speak (Voice Interaction)'}
        >
          {isListening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
        </button>

        {/* Text Box with Submit */}
        <div className="flex-1 relative">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUserMessage(inputText)}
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
          />
          <button
            type="button"
            onClick={() => handleUserMessage(inputText)}
            disabled={!inputText.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-teal-700 hover:text-teal-900 disabled:opacity-30 disabled:hover:text-teal-700 transition"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
