// api/transcribe.js - High-accuracy Speech-to-Text endpoint powered by Gemini
// Includes request timeouts and retry handling for transient ECONNRESET / network errors

const GEMINI_MODELS = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite-preview', 'gemini-3-flash-preview'];

async function callGeminiTranscribe(apiKey, model, prompt, mimeType, audioBase64) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  try {
    return await fetch(geminiUrl, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType.split(';')[0] || 'audio/webm',
                  data: audioBase64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.0,
          maxOutputTokens: 256,
        },
      }),
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { audioBase64, mimeType = 'audio/webm', languageHint = 'auto', mode = 'chat' } = body;

    if (!audioBase64) {
      return res.status(400).json({ error: 'Missing audioBase64 payload.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({
        text: '',
        source: 'no-api-key',
        unavailable: true,
        error: 'Speech transcription API key is not configured.',
      });
    }

    const modeHint =
      mode === 'song'
        ? 'The speaker is saying a song title or artist name. Transcribe the exact song name accurately.'
        : 'Transcribe the speaker accurately for an elderly-care assistant.';

    const prompt = `Listen carefully to the audio and transcribe the spoken words verbatim with high accuracy.
- Keep the exact language spoken (English, Kannada, Hindi, Tulu, or mixed). Do NOT translate.
- ${modeHint}
- Language context hint (only if ambiguous): ${languageHint}.
- Output ONLY the plain transcribed text with no quotes, labels, timestamps, or commentary.
- If there is no speech at all, output an empty string.`;

    for (let i = 0; i < GEMINI_MODELS.length; i++) {
      try {
        const response = await callGeminiTranscribe(
          apiKey,
          GEMINI_MODELS[i],
          prompt,
          mimeType,
          audioBase64
        );

        if (response.ok) {
          const data = await response.json();
          const transcribedText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
          return res.status(200).json({
            text: transcribedText,
            source: 'gemini-stt',
          });
        }

        const errText = await response.text();
        console.warn(`Gemini transcribe attempt ${i + 1} (${GEMINI_MODELS[i]}):`, response.status, errText);

        if (response.status === 503 || response.status === 429) {
          await new Promise((r) => setTimeout(r, 400 * (i + 1)));
          continue;
        }
        break;
      } catch (netErr) {
        const errCode = netErr?.cause?.code || netErr?.code || netErr?.name || 'NETWORK_ERROR';
        console.warn(`Gemini transcribe connection attempt ${i + 1} (${errCode}):`, netErr?.message);
        if (i < GEMINI_MODELS.length - 1) {
          await new Promise((r) => setTimeout(r, 400 * (i + 1)));
          continue;
        }
      }
    }

    return res.status(200).json({
      text: '',
      source: 'transcribe-unavailable',
      unavailable: true,
      error: 'Speech transcription is temporarily unavailable. Please try again or type your message.',
    });
  } catch (err) {
    console.error('Transcribe endpoint error:', err);
    return res.status(200).json({
      text: '',
      source: 'transcribe-unavailable',
      unavailable: true,
      error: 'Speech transcription is temporarily unavailable. Please try again or type your message.',
    });
  }
}
