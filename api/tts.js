// api/tts.js - Multilingual Text-to-Speech endpoint powered by Gemini 2.5 Flash TTS
// Includes quota cooldown tracking so exhausted free-tier quota is not repeatedly called

let quotaCooldownUntil = 0;

function pcm16ToWavBase64(pcmBase64, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const pcmBuffer = Buffer.from(pcmBase64, 'base64');
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;

  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]).toString('base64');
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
    const { text = '' } = body;

    const cleanText = String(text).trim().slice(0, 600);
    if (!cleanText) {
      return res.status(400).json({ error: 'Missing text for TTS.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({
        audioBase64: '',
        source: 'no-api-key',
        message: 'Cloud voice key not configured; using browser speech synthesis.',
      });
    }

    const now = Date.now();
    if (now < quotaCooldownUntil) {
      return res.status(200).json({
        audioBase64: '',
        source: 'tts-quota-exceeded',
        quotaExceeded: true,
        retryAfterSec: Math.ceil((quotaCooldownUntil - now) / 1000),
        message: 'Cloud voice quota reached; using browser speech synthesis.',
      });
    }

    const ttsUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;

    let inline = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      let response;
      try {
        response = await fetch(ttsUrl, {
          method: 'POST',
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: cleanText }],
              },
            ],
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: 'Kore',
                  },
                },
              },
            },
          }),
        });
      } catch (netErr) {
        clearTimeout(timeoutId);
        console.warn('Gemini TTS network notice:', netErr?.code || netErr?.message);
        if (attempt === 0) continue;
        return res.status(200).json({
          audioBase64: '',
          source: 'tts-unavailable',
          message: 'Cloud voice temporarily unavailable; using browser speech synthesis.',
        });
      }
      clearTimeout(timeoutId);

      if (response.status === 429) {
        const errText = await response.text();
        const isDailyQuota = /PerDay|daily/i.test(errText);
        const cooldownMs = isDailyQuota ? 60 * 60 * 1000 : 60 * 1000;
        quotaCooldownUntil = Date.now() + cooldownMs;
        console.warn('Gemini TTS quota reached (cooldown active):', isDailyQuota ? '1h' : '60s');
        return res.status(200).json({
          audioBase64: '',
          source: 'tts-quota-exceeded',
          quotaExceeded: true,
          retryAfterSec: Math.ceil(cooldownMs / 1000),
          message: 'Cloud voice quota reached; using browser speech synthesis.',
        });
      }

      if (!response.ok) {
        const errText = await response.text();
        console.warn('Gemini TTS error:', response.status, errText);
        if (response.status === 503 && attempt === 0) continue;
        return res.status(200).json({
          audioBase64: '',
          source: 'tts-unavailable',
          message: 'Cloud voice unavailable; using browser speech synthesis.',
        });
      }

      const data = await response.json();
      inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (inline?.data) break;
    }

    if (!inline?.data) {
      return res.status(200).json({
        audioBase64: '',
        source: 'tts-empty',
        message: 'Cloud voice returned empty audio; using browser speech synthesis.',
      });
    }

    const rateMatch = (inline.mimeType || '').match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    const wavBase64 = pcm16ToWavBase64(inline.data, sampleRate);

    return res.status(200).json({
      audioBase64: wavBase64,
      mimeType: 'audio/wav',
      source: 'gemini-tts',
    });
  } catch (err) {
    console.error('TTS endpoint error:', err);
    return res.status(200).json({
      audioBase64: '',
      source: 'tts-unavailable',
      message: 'Cloud voice unavailable; using browser speech synthesis.',
    });
  }
}
