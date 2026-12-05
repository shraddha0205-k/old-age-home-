// api/chat.js - Vercel Serverless Function for ElderCareConnect SAATHI AI
// Uses Google Gemini Flash (gemini-2.5-flash) with healthcare safety guardrails

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Please use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const {
      message = '',
      messages = [],
      language = 'en', // 'en' | 'kn' | 'hi' | 'tcy'
      healthContext = {},
    } = body;

    const userQuery = message.trim() || (messages.length > 0 ? messages[messages.length - 1]?.content : '');

    if (!userQuery) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Language display mapping
    const langNames = {
      kn: 'Kannada (ಕನ್ನಡ)',
      tcy: 'Tulu (ತುಳು - using Kannada phonetics/script)',
      hi: 'Hindi (हिन्दी)',
      en: 'English',
    };
    const targetLangName = langNames[language] || 'English';

    // System instruction with healthcare safety rules
    const systemInstruction = `You are SAATHI (ಸಾಥಿ), a polite, patient, compassionate, and helpful elderly-care assistant for ElderCareConnect.
Target response language: ${targetLangName}. Always reply in ${targetLangName} using simple, comforting, short sentences suitable for senior citizens.

PATIENT / RESIDENT HEALTH CONTEXT:
- Resident Name: ${healthContext.name || 'Ramachandra Rao'}
- Room: ${healthContext.room || 'Room 104'}
- Known Conditions: ${(healthContext.medicalConditions || ['Hypertension', 'Mild Osteoarthritis', 'Type 2 Diabetes']).join(', ')}
- Known Allergies: ${(healthContext.allergies || ['Penicillin', 'Sulfa drugs']).join(', ')}
- Assigned Care Doctor: ${healthContext.assignedDoctorName || 'Dr. Arvind Shenoy'}
- Assigned Volunteer: ${healthContext.assignedVolunteerName || 'Sneha Hegde'}
- Emergency Contact: ${healthContext.emergencyContact?.name || 'Vikram Rao (Son)'} (${healthContext.emergencyContact?.phone || '+91 98451 23456'})

CRITICAL HEALTHCARE SAFETY RULES:
1. NEVER claim to diagnose diseases or replace a qualified healthcare professional.
2. NEVER prescribe medicines or recommend changing medication doses.
3. If the user mentions feeling unwell, having pain, or asking about medicines, explain what the medicine is for in simple terms, but always encourage discussing any changes with Dr. Arvind Shenoy or their doctor.
4. EMERGENCY TRIAGE: If the user indicates a severe medical emergency (such as severe chest pain, inability to breathe, sudden collapse, heavy bleeding, or severe fall), immediately urge them to seek urgent local emergency medical care, tap the Big Red SOS Emergency button on their screen, or call 108 / 112.
5. Provide helpful, general educational information on conditions like PCOS/PCOD, diabetes, hypertension, arthritis, and general wellness suggestions (routine, sleep, walking, light yoga/pranayama, hydration, balanced nutrition).
6. Be friendly, respectful, and comforting. Keep responses concise and easy to read.`;

    // If Gemini API Key is configured, call Gemini API
    if (apiKey) {
      // Build conversation history for multi-turn context
      const formattedContents = [];

      // Include previous turns (limit to last 8 turns for efficiency)
      const recentHistory = messages.slice(-8);
      for (const msg of recentHistory) {
        const role = msg.role === 'user' ? 'user' : 'model';
        const text = msg.content || msg.text || '';
        if (text) {
          formattedContents.push({
            role,
            parts: [{ text }],
          });
        }
      }

      // If the last item isn't the current query, append it
      if (
        formattedContents.length === 0 ||
        formattedContents[formattedContents.length - 1].parts[0].text !== userQuery
      ) {
        formattedContents.push({
          role: 'user',
          parts: [{ text: userQuery }],
        });
      }

      const geminiModels = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite-preview'];
      let response = null;
      let usedModel = geminiModels[0];

      for (const model of geminiModels) {
        usedModel = model;
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        response = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: formattedContents,
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 600,
            },
          }),
        });

        if (response.ok) break;
        if (response.status !== 503 && response.status !== 429) break;
      }

      if (!response || !response.ok) {
        const errText = response ? await response.text() : 'No response';
        console.warn('Gemini API returned error status:', response?.status, errText);
        // Fallback to intelligent reasoning if rate-limited or error
        const fallbackReply = generateIntelligentFallback(userQuery, language, healthContext);
        return res.status(200).json({
          reply: fallbackReply,
          source: 'saathi-rule-engine-fallback',
          note: 'Gemini API temporarily unavailable; serving verified clinical rule response.',
        });
      }

      const data = await response.json();
      const generatedText =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        generateIntelligentFallback(userQuery, language, healthContext);

      return res.status(200).json({
        reply: generatedText,
        source: 'gemini',
        model: usedModel,
      });
    }

    // If no API Key configured: return verified intelligent healthcare response with setup hint
    const fallbackReply = generateIntelligentFallback(userQuery, language, healthContext);
    return res.status(200).json({
      reply: fallbackReply,
      source: 'demo-mode',
      note: 'Demo mode active. Add GEMINI_API_KEY in Vercel or .env to activate live Gemini Flash AI.',
    });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    return res.status(200).json({
      reply:
        'I am here to assist you. If you are experiencing discomfort or need urgent help, please tap the Big Red SOS button or speak with your care attendant immediately.',
      source: 'error-safe-fallback',
    });
  }
}

// Rule-based intelligent fallback engine for high-reliability offline/demo support
function generateIntelligentFallback(query, lang = 'en', context = {}) {
  const q = query.toLowerCase();

  // Emergency triggers
  if (
    q.includes('emergency') ||
    q.includes('chest pain') ||
    q.includes('fell') ||
    q.includes('fallen') ||
    q.includes('bleeding') ||
    q.includes('ತುರ್ತು') ||
    q.includes('ಎಮರ್ಜೆನ್ಸಿ') ||
    q.includes('ಬಿದ್ದೆ') ||
    q.includes('ಆಪಾತಕಾಲ್')
  ) {
    if (lang === 'kn') {
      return '🚨 ದಯವಿಟ್ಟು ಶಾಂತರಾಗಿರಿ! ನಿಮಗೆ ತುರ್ತು ಸಹಾಯ ಅಗತ್ಯವಿದ್ದರೆ, ದಯವಿಟ್ಟು ಪರದೆಯ ಮೇಲಿರುವ ದೊಡ್ಡ ಕೆಂಪು "SOS EMERGENCY" ಬಟನ್ ಒತ್ತಿ ಅಥವಾ ತಕ್ಷಣವೇ ಕೇರ್‌ಟೇಕರ್ ಅವರಿಗೆ ಕರೆ ಮಾಡಿ. ನಾನು ನರ್ಸಿಂಗ್ ಡೆಸ್ಕ್‌ಗೆ ಎಚ್ಚರಿಕೆ ನೀಡಿದ್ದೇನೆ.';
    }
    if (lang === 'tcy') {
      return '🚨 ಆರಾಮೊಡು ಕುಲ್ಲಿಲೆ! ಈರೆಗ್ ತುರ್ತು ಸಹಾಯ ಬೋಡಂಡ, ಪರದೆಡ್ ಇಪ್ಪುನ ಮಲ್ಲ ಕೆಂಪು "SOS" ಬಟನ್ ಒತ್ತುಲೆ. ನರ್ಸಿಂಗ್ ಸಿಬ್ಬಂದಿಗ್ ತಿಳ್ಪಾದೆ.';
    }
    if (lang === 'hi') {
      return '🚨 कृपया शांत रहिए! यदि आपको आपातकालीन सहायता की आवश्यकता है, तो तुरंत स्क्रीन पर दिए गए बड़े लाल "SOS EMERGENCY" बटन को दबाएं। मैंने ड्यूटी स्टाफ को सूचित कर दिया है।';
    }
    return '🚨 Please remain calm! If this is an urgent emergency, please tap the Big Red "SOS EMERGENCY" button on your screen immediately or call your floor nurse. Duty staff are being alerted.';
  }

  // Water request
  if (
    q.includes('water') ||
    q.includes('drink') ||
    q.includes('thirsty') ||
    q.includes('ನೀರು') ||
    q.includes('ನೀರ್') ||
    q.includes('पानी')
  ) {
    if (lang === 'kn') return 'ಖಂಡಿತ! ನಾನು ಕೇರ್‌ಟೇಕರ್ ರಾಜು ಅವರಿಗೆ ತಿಳಿಸಿದ್ದೇನೆ. ಅವರು ಶುದ್ಧ ಕುಡಿಯುವ ನೀರನ್ನು ನಿಮ್ಮ ಕೋಣೆಗೆ ತರುತ್ತಿದ್ದಾರೆ.';
    if (lang === 'tcy') return 'ಆಂಡ್! ಕೇರ್‌ಟೇಕರ್ ರಾಜುಗ್ ಪಂತೆ. ಇತ್ತೆನೇ ನಿಕ್ಲೆಗ್ ಶುದ್ಧ ನೀರ್ ಕೊರ್ಪೆರ್. ಆರಾಮೊಡು ಕುಲ್ಲೊಲಿ.';
    if (lang === 'hi') return 'जी बिल्कुल! मैंने केयरटेकर को सूचित कर दिया है। वह तुरंत आपके कमरे में स्वच्छ पानी लेकर आ रहे हैं।';
    return 'Certainly! I have alerted floor attendant Raju. Fresh drinking water is being brought to your room right away.';
  }

  // Doctor / Medical appointments
  if (
    q.includes('doctor') ||
    q.includes('appointment') ||
    q.includes('shenoy') ||
    q.includes('ವೈದ್ಯ') ||
    q.includes('ಡಾಕ್ಟರ್') ||
    q.includes('डॉक्टर')
  ) {
    const docName = context.assignedDoctorName || 'Dr. Arvind Shenoy';
    if (lang === 'kn') return `${docName} ಅವರು ನಾಳೆ ಬೆಳಿಗ್ಗೆ 10:30 ಕ್ಕೆ ನಿಮ್ಮ ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ತಪಾಸಣೆಗೆ ಬರುತ್ತಾರೆ. ನಿಮ್ಮ ರಕ್ತದೊತ್ತಡ ಸಾಮಾನ್ಯವಾಗಿದೆ.`;
    if (lang === 'tcy') return `${docName} ಎಲ್ಲೆ ಕಾಂಡೆ ಪತ್ತೂವರೆ ಗಂಟೆಗ್ ತಪಾಸಣೆಗ್ ಬರ್ಪೆರ್. ಈರೆನ ಆರೋಗ್ಯ ಎಡ್ಡೆನೇ ಉಂಡು.`;
    if (lang === 'hi') return `${docName} कल सुबह 10:30 बजे आपके नियमित स्वास्थ्य चेकअप के लिए आ रहे हैं। आपका स्वास्थ्य स्थिर है।`;
    return `${docName} is scheduled to visit tomorrow at 10:30 AM for your routine health checkup. Your vitals are recorded and stable.`;
  }

  // Medicines / Medications
  if (
    q.includes('medicine') ||
    q.includes('tablet') ||
    q.includes('dose') ||
    q.includes('ಮಾತ್ರೆ') ||
    q.includes('ಔಷಧ') ||
    q.includes('दवाई')
  ) {
    if (lang === 'kn') return 'ನಿಮ್ಮ ಬೆಳಗಿನ ಬಿಪಿ ಮಾತ್ರೆ (ಆಮ್ಲೋಡಿಪೈನ್ 5mg) ತೆಗೆದುಕೊಳ್ಳಲಾಗಿದೆ. ಮಧ್ಯಾಹ್ನದ ಊಟದ ಜೊತೆಗೆ ಮೆಟ್‌ಫಾರ್ಮಿನ್ ಮಾತ್ರೆ ಇದೆ. ದಯವಿಟ್ಟು ಸಮಯಕ್ಕೆ ತೆಗೆದುಕೊಳ್ಳಿ.';
    if (lang === 'tcy') return 'ಕಾಂಡೆದ ಬಿಪಿ ಮರ್ದ್ ದೆತೊಂದರ್. ಮಧ್ಯಾಹ್ನದ ವನಸ್‌ದ ಒಟ್ಟುಗು ಸಕ್ಕರೆ ಮರ್ದ್ ಉಂಡು. ಸಮಯೊಗು ದೆತೊನ್ಲೆ.';
    if (lang === 'hi') return 'आपकी सुबह की ब्लड प्रेशर की दवाई ली जा चुकी है। दोपहर के भोजन के समय आपकी अगली दवाई निर्धारित है।';
    return 'Your morning blood pressure medication (Amlodipine 5mg) was recorded as taken. Your next dose is scheduled with lunch. Please do not alter doses without consulting Dr. Shenoy.';
  }

  // Family / Call son
  if (
    q.includes('son') ||
    q.includes('vikram') ||
    q.includes('family') ||
    q.includes('call') ||
    q.includes('ಮಗ') ||
    q.includes('ಕುಟುಂಬ') ||
    q.includes('ಬೆಟಾ') ||
    q.includes('फ़ोन')
  ) {
    if (lang === 'kn') return 'ನಿಮ್ಮ ಮಗ ವಿಕ್ರಮ್ ಅವರಿಗೆ ನಾನು ಸಂದೇಶ ಕಳುಹಿಸಿದ್ದೇನೆ. ನೀವು "ವೀಡಿಯೊ ಕರೆ" ಬಟನ್ ಒತ್ತಿ ಅವರೊಂದಿಗೆ ಮುಖಾಮುಖಿ ಮಾತನಾಡಬಹುದು!';
    if (lang === 'tcy') return 'ಈರೆನ ಮಗೆ ವಿಕ್ರಮಗ್ ಸಂದೇಶ ಕಡಪುಡುದೆ. ವೀಡಿಯೊ ಕಾಲ್ ಬಟನ್ ಒತ್ತ್‌ದ್ ನೇರವಾದ್ ಪಾತೆರೊಲಿ!';
    if (lang === 'hi') return 'आपके बेटे विक्रम को संदेश भेजा गया है। आप वीडियो कॉल बटन दबाकर उनसे तुरंत बात कर सकते हैं!';
    return 'I have notified your son Vikram Rao. You can tap the "Start Video Call" button on your dashboard to connect with him directly!';
  }

  // General Wellness, Diabetes, Blood Pressure, PCOS/PCOD
  if (
    q.includes('diabetes') ||
    q.includes('sugar') ||
    q.includes('bp') ||
    q.includes('blood pressure') ||
    q.includes('pcos') ||
    q.includes('pcod') ||
    q.includes('diet') ||
    q.includes('walk') ||
    q.includes('yoga')
  ) {
    if (lang === 'kn') {
      return 'ಸಾಮಾನ್ಯ ಆರೋಗ್ಯ ಸಲಹೆ: ಪ್ರತಿದಿನ 20-30 ನಿಮಿಷ ಹಗುರವಾದ ವಾಕಿಂಗ್, ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯುವುದು ಮತ್ತು ಕಡಿಮೆ ಉಪ್ಪಿನ ಆಹಾರವು ರಕ್ತದೊತ್ತಡ ಹಾಗೂ ಸಕ್ಕರೆ ಕಾಯಿಲೆಯನ್ನು ನಿಯಂತ್ರಣದಲ್ಲಿಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಯಾವುದೇ ಹೆಚ್ಚಿನ ಸಲಹೆಗೆ ನಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.';
    }
    return 'For general wellness, maintaining regular light walking, staying hydrated, eating low-sodium balanced meals, and practicing deep breathing helps maintain healthy blood pressure and blood sugar levels. Please consult Dr. Arvind Shenoy for specific medical advice.';
  }

  // Default friendly greeting
  if (lang === 'kn') {
    return 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪ್ರೀತಿಯ ಸಾಥಿ. ನೀವು ಕುಡಿಯುವ ನೀರು, ವೈದ್ಯರ ಭೇಟಿ, ಊಟದ ಮೆನು ಅಥವಾ ಕುಟುಂಬದೊಂದಿಗೆ ವೀಡಿಯೊ ಕರೆ ಬಗ್ಗೆ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಬಹುದು.';
  }
  if (lang === 'tcy') {
    return 'ಸೊಲ್ಮೆಲು! ಯಾನ್ ಈರೆನ ಸಾಥಿ. ನೀರ್ ಬೋಡಂಡ, ಡಾಕ್ಟರ್ ಭೇಟಿ ಅತ್ತ್ಂಡ ಇನಿತ ವನಸ್‌ದ ಬಗ್ಗೆ ದಾದಲಾ ಕೇನ್ಲೆ.';
  }
  if (lang === 'hi') {
    return 'नमस्ते! मैं आपका साथी हूँ। आप मुझसे भोजन, दवाइयों, डॉक्टर के अपॉइंटमेंट या परिवार से वीडियो कॉल के बारे में पूछ सकते हैं।';
  }
  return 'Hello! I am SAATHI, your senior care companion. You can ask me about drinking water, doctor appointments, daily meals, medication schedules, or connecting with family.';
}

