const { test } = require('node:test');
const assert = require('node:assert/strict');
const createAuth = require('../app_api/controllers/authentication');
const { verifyToken } = require('../app_api/security/tokens');

test('register and login with a mock user model', async () => {
  const records = [];
  const User = {
    async create(user) {
      if (records.some(item => item.email === user.email)) throw Object.assign(new Error(), { code: 11000 });
      const record = { ...user, _id: '1' }; records.push(record); return record;
    },
    findOne({ email }) { return { select() { return this; }, async exec() { return records.find(item => item.email === email); } }; }
  };
  const secret = 'mock-test-secret-not-for-production';
  const registrationKey = 'mock-key';
  const auth = createAuth({ User, secret, registrationKey });
  const account = { name: 'Admin', email: 'admin@example.test', password: 'Test-password-7!' };
  async function invoke(fn, body, key) {
    const res = { code: 0, body: null, status(code) { this.code = code; return this; }, json(value) { this.body = value; return this; }, set() {} };
    await fn({ body, get: () => key }, res);
    return res;
  }
  assert.equal((await invoke(auth.register, account)).code, 403);
  assert.equal((await invoke(auth.register, { ...account, password: 'short' }, registrationKey)).code, 400);
  const registered = await invoke(auth.register, account, registrationKey);
  assert.equal(registered.code, 201);
  assert.deepEqual(Object.keys(registered.body), ['token']);
  assert.equal(verifyToken(registered.body.token, secret).email, account.email);
  assert.equal(records[0].password, undefined);
  assert.notEqual(records[0].hash, account.password);
  assert.equal((await invoke(auth.register, account, registrationKey)).code, 409);
  assert.equal((await invoke(auth.login, { ...account, password: 'Wrong-password-7!' })).code, 401);
  assert.equal((await invoke(auth.login, { ...account, email: 'other@example.test' })).code, 401);
  const loggedIn = await invoke(auth.login, account);
  assert.equal(loggedIn.code, 200);
  assert.equal(verifyToken(loggedIn.body.token, secret).sub, '1');
});
