// api/auth/google.js - Backend Google OAuth 2.0 / Firebase ID Token verification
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
    return res.status(405).json({ verified: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { idToken, firebaseIdToken, accessToken } = body;

    // 1. Verify Firebase ID Token via Identity Toolkit if provided & VITE_FIREBASE_API_KEY is available
    const firebaseWebKey = process.env.VITE_FIREBASE_API_KEY;
    if (firebaseIdToken && firebaseWebKey && firebaseWebKey !== 'your_firebase_api_key_here') {
      const fbRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: firebaseIdToken }),
        }
      );

      if (fbRes.ok) {
        const fbData = await fbRes.json();
        const fbUser = fbData?.users?.[0];
        if (fbUser?.email && fbUser.emailVerified !== false) {
          const googleProviderInfo = (fbUser.providerUserInfo || []).find(
            (p) => p.providerId === 'google.com'
          );
          return res.status(200).json({
            verified: true,
            googleId: googleProviderInfo?.rawId || fbUser.localId,
            uid: fbUser.localId,
            email: fbUser.email,
            emailVerified: Boolean(fbUser.emailVerified),
            name: fbUser.displayName || '',
            photo: fbUser.photoUrl || '',
            provider: 'firebase-google-verified',
          });
        }
      }
    }

    // 2. Verify Google OAuth 2.0 ID token directly with Google's tokeninfo endpoint
    if (idToken) {
      const tokenRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
      );
      if (!tokenRes.ok) {
        return res.status(401).json({
          verified: false,
          error: 'Invalid or expired Google ID token.',
        });
      }

      const info = await tokenRes.json();
      const emailVerified = info.email_verified === true || info.email_verified === 'true';
      if (!info.email || !emailVerified || !info.sub) {
        return res.status(401).json({
          verified: false,
          error: 'Google account email is not verified.',
        });
      }

      return res.status(200).json({
        verified: true,
        googleId: info.sub,
        uid: info.sub,
        email: info.email,
        emailVerified: true,
        name: info.name || '',
        photo: info.picture || '',
        provider: 'google-oauth2-verified',
      });
    }

    // 3. Verify Google OAuth 2.0 access token via Google userinfo endpoint
    if (accessToken) {
      const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!userRes.ok) {
        return res.status(401).json({
          verified: false,
          error: 'Invalid Google access token.',
        });
      }

      const info = await userRes.json();
      if (!info.email || info.email_verified !== true || !info.sub) {
        return res.status(401).json({
          verified: false,
          error: 'Google account email is not verified.',
        });
      }

      return res.status(200).json({
        verified: true,
        googleId: info.sub,
        uid: info.sub,
        email: info.email,
        emailVerified: true,
        name: info.name || '',
        photo: info.picture || '',
        provider: 'google-oauth2-verified',
      });
    }

    return res.status(400).json({
      verified: false,
      error: 'Missing Google ID token or access token.',
    });
  } catch (err) {
    console.error('Google token verification error:', err);
    return res.status(500).json({
      verified: false,
      error: 'Failed to verify Google authentication token.',
    });
  }
}
