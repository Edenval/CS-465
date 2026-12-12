const { createHmac, timingSafeEqual } = require('node:crypto');
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const sign = (data, secret) => createHmac('sha256', secret).update(data).digest();

function issueToken(user, secret, now = Math.floor(Date.now() / 1000)) {
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({ sub: String(user._id), email: user.email, name: user.name,
    role: 'admin', iss: 'travlr', aud: 'travlr-admin', iat: now, exp: now + 3600 });
  const data = `${header}.${payload}`;
  return `${data}.${sign(data, secret).toString('base64url')}`;
}

function verifyToken(token, secret, now = Math.floor(Date.now() / 1000)) {
  if (!secret || typeof token !== 'string' || token.length > 4096) throw new Error('Invalid token');
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some(part => !/^[A-Za-z0-9_-]+$/.test(part))) throw new Error('Invalid token');
  const [header, payload, signature] = parts;
  const actual = Buffer.from(signature, 'base64url');
  const expected = sign(`${header}.${payload}`, secret);
  if (actual.toString('base64url') !== signature || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new Error('Invalid signature');
  }
  const metadata = JSON.parse(Buffer.from(header, 'base64url').toString('utf8'));
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (metadata.alg !== 'HS256' || metadata.typ !== 'JWT' || claims.iss !== 'travlr' ||
      claims.aud !== 'travlr-admin' || claims.role !== 'admin' || typeof claims.sub !== 'string' || !claims.sub ||
      !Number.isInteger(claims.exp) || !Number.isInteger(claims.iat) || claims.iat > now || claims.exp <= now) {
    throw new Error('Invalid or expired token');
  }
  return claims;
}

function requireAdmin(secret) {
  return (req, res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') || '');
    try {
      if (!match) throw new Error('Missing token');
      req.auth = verifyToken(match[1], secret);
    } catch {
      res.set('WWW-Authenticate', 'Bearer');
      return res.status(401).json({ message: 'A valid admin login is required.' });
    }
    next();
  };
}

module.exports = { issueToken, verifyToken, requireAdmin };
