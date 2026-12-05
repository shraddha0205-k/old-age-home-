// api/pincode.js - Strict Indian Postal PIN Code verification via India Post API
const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    let pin = '';
    if (req.method === 'GET') {
      const urlObj = new URL(req.url, 'http://localhost');
      pin = (urlObj.searchParams.get('pin') || '').trim();
    } else if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      pin = String(body.pin || '').trim();
    } else {
      return res.status(405).json({ valid: false, error: 'Method not allowed' });
    }

    if (!INDIAN_PIN_REGEX.test(pin)) {
      return res.status(200).json({
        valid: false,
        pin,
        error: 'Enter a valid 6-digit Indian PIN code (cannot start with 0).',
      });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const apiRes = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timeoutId);

    if (!apiRes.ok) {
      return res.status(502).json({
        valid: false,
        pin,
        error: 'India Post verification service is temporarily unavailable. Please try again.',
      });
    }

    const data = await apiRes.json();
    const record = Array.isArray(data) ? data[0] : null;
    const offices = Array.isArray(record?.PostOffice) ? record.PostOffice : [];

    if (!record || record.Status !== 'Success' || offices.length === 0) {
      return res.status(200).json({
        valid: false,
        pin,
        error: `PIN code ${pin} is not a registered Indian postal PIN code.`,
      });
    }

    const primary = offices[0];
    return res.status(200).json({
      valid: true,
      pin,
      primaryPostOffice: primary.Name,
      postOffices: offices.map((o) => o.Name).filter(Boolean),
      district: primary.District || '',
      division: primary.Division || '',
      block: primary.Block || '',
      state: primary.State || '',
      country: primary.Country || 'India',
    });
  } catch (err) {
    console.error('PIN code verification error:', err);
    return res.status(500).json({
      valid: false,
      error: 'Unable to verify Indian PIN code right now. Please try again.',
    });
  }
}
