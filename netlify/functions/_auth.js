// Shared auth helpers — prefixed with _ so Netlify doesn't expose it as an endpoint
const crypto = require('crypto');

function getToken(event) {
  const auth = event.headers.authorization || '';
  return auth.startsWith('Bearer ') ? auth.slice(7) : '';
}

function createToken(username) {
  const payload = Buffer.from(JSON.stringify({
    u: username,
    exp: Date.now() + 24 * 60 * 60 * 1000
  })).toString('base64url');
  const secret = process.env.JWT_SECRET || 'cambiar-este-secreto';
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const secret = process.env.JWT_SECRET || 'cambiar-este-secreto';
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now();
  } catch {
    return false;
  }
}

module.exports = { getToken, createToken, verifyToken };
