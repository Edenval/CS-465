const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const file = path.join(__dirname, '..', '.env');
const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
const lines = [];
for (const name of ['JWT_SECRET', 'REGISTRATION_KEY']) {
  if (!new RegExp(`^\\s*${name}\\s*=`, 'm').test(existing)) {
    lines.push(`${name}=${randomBytes(32).toString('hex')}`);
  }
}
if (lines.length) fs.appendFileSync(file, `${existing && !existing.endsWith('\n') ? '\n' : ''}${lines.join('\n')}\n`, { mode: 0o600 });
console.log('Authentication settings are in .env. Keep this file private.');
