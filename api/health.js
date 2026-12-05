// api/health.js - Vercel Serverless Function for ElderCareConnect health check

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  return res.status(200).json({
    status: 'healthy',
    service: 'ElderCareConnect Production API',
    version: '1.0.0',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    mode: 'demo_mode_active',
    timestamp: new Date().toISOString(),
  });
}

