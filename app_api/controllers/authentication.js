const { createHash, timingSafeEqual } = require('node:crypto');
const { hashPassword, checkPassword } = require('../security/passwords');
const { issueToken } = require('../security/tokens');

const digest = value => createHash('sha256').update(value).digest();
const validEmail = email => typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
const validPassword = password => typeof password === 'string' && password.length >= 12 && password.length <= 128;

function createAuthController({ User, secret, registrationKey }) {
  function respond(res, user, status) {
    res.set('Cache-Control', 'no-store');
    return res.status(status).json({ token: issueToken(user, secret) });
  }

  // Only someone with the setup key can create an administrator.
  async function register(req, res) {
    if (!User || !secret || !registrationKey) return res.status(503).json({ message: 'Registration is not configured.' });
    const key = req.get('X-Registration-Key') || '';
    if (!timingSafeEqual(digest(key), digest(registrationKey))) {
      return res.status(403).json({ message: 'Registration requires the setup key.' });
    }
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100 || !validEmail(email) || !validPassword(password)) {
      return res.status(400).json({ message: 'Enter a name, valid email and password (12-128 characters).' });
    }
    try {
      const credentials = await hashPassword(password);
      const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), ...credentials });
      return respond(res, user, 201);
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ message: 'An account with that email already exists.' });
      return res.status(500).json({ message: 'Unable to register.' });
    }
  }

  async function login(req, res) {
    if (!User || !secret) return res.status(503).json({ message: 'Authentication is not configured.' });
    const { email, password } = req.body || {};
    if (!validEmail(email) || !validPassword(password)) return res.status(400).json({ message: 'Enter a valid email and password.' });
    try {
      const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+salt +hash').exec();
      // Derive a key even for unknown users to reduce account discovery through timing.
      const matches = await checkPassword(password, user?.salt || '0'.repeat(32), user?.hash || '0'.repeat(128));
      if (!user || !matches) return res.status(401).json({ message: 'Incorrect email or password.' });
      return respond(res, user, 200);
    } catch {
      return res.status(500).json({ message: 'Unable to log in.' });
    }
  }
  return { register, login };
}

module.exports = createAuthController;
