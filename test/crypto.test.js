const { test } = require('node:test');
const assert = require('node:assert/strict');
const { issueToken, verifyToken, requireAdmin } = require('../app_api/security/tokens');
const { hashPassword, checkPassword } = require('../app_api/security/passwords');
const secret = 'local-test-secret-at-least-32-bytes';
const user = { _id: '123', email: 'admin@example.com', name: 'Admin' };

test('signed JWT verifies only with the correct secret and before expiry', () => {
  const token = issueToken(user, secret, 1000);
  assert.equal(verifyToken(token, secret, 1001).sub, user._id);
  assert.throws(() => verifyToken(token, secret, 4600));
  assert.throws(() => verifyToken(token, 'other secret', 1001));
  const [header, payload, signature] = token.split('.');
  const altered = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload, 'base64url')), role: 'guest' })).toString('base64url');
  assert.throws(() => verifyToken(`${header}.${altered}.${signature}`, secret, 1001));
  assert.throws(() => verifyToken('not-a-jwt', secret, 1001));
});

test('middleware rejects missing or invalid tokens and accepts a valid token', () => {
  const token = issueToken(user, secret);
  for (const [header, valid] of [['', false], ['Bearer broken', false], [`Bearer ${token}`, true]]) {
    let called = false, status;
    const req = { get: () => header };
    const res = { set() {}, status(code) { status = code; return this; }, json() {} };
    requireAdmin(secret)(req, res, () => { called = true; });
    assert.equal(called, valid);
    if (!valid) assert.equal(status, 401);
    else assert.equal(req.auth.sub, '123');
  }
});

test('salted password hashes verify correct passwords and reject incorrect passwords', async () => {
  const first = await hashPassword('Test-password-7!');
  const second = await hashPassword('Test-password-7!');
  assert.notEqual(first.salt, second.salt);
  assert.notEqual(first.hash, second.hash);
  assert.ok(await checkPassword('Test-password-7!', first.salt, first.hash));
  assert.equal(await checkPassword('Wrong-password-7!', first.salt, first.hash), false);
});
