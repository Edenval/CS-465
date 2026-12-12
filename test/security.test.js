const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const createApp = require('../app');
const { issueToken, verifyToken } = require('../app_api/security/tokens');
const { hashPassword, checkPassword } = require('../app_api/security/passwords');
const trips = require('../data/trips.json');
const secret = 'test-only-secret-not-for-deployment-123';
const registrationKey = 'test-registration-key';
const users = [];
const records = trips.map(trip => ({ ...trip }));
const User = {
  async create(user) {
    if (users.some(item => item.email === user.email)) throw Object.assign(new Error('Duplicate'), { code: 11000 });
    const record = { ...user, _id: String(users.length + 1) };
    users.push(record);
    return record;
  },
  findOne(filter) {
    return { select() { return this; }, async exec() { return users.find(user => user.email === filter.email); } };
  }
};
const Trip = {
  find(filter) { return { sort() { return this; }, async exec() { return records.filter(t => !filter.code || t.code === filter.code); } }; },
  async create(trip) { records.push(trip); return trip; },
  findOneAndUpdate(filter, update) { return { async exec() { const trip = records.find(t => t.code === filter.code); return trip ? Object.assign(trip, update.$set) : null; } }; },
  findOneAndDelete(filter) { return { async exec() { const index = records.findIndex(t => t.code === filter.code); return index < 0 ? null : records.splice(index, 1)[0]; } }; }
};
const account = { name: 'Mock Admin', email: 'mock@example.com', password: 'Mock-password-7!' };
const sample = { ...trips[0], code: 'TEST007', name: 'Test Reef' };
let server, baseUrl, token;
before(async () => {
  server = await new Promise(resolve => {
    const listener = createApp(Trip, { User, secret, registrationKey }).listen(0, '127.0.0.1', () => resolve(listener));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));
async function request(method, path, status, body, bearer, key) {
  const headers = { 'Content-Type': 'application/json' };
  if (bearer !== undefined) headers.Authorization = `Bearer ${bearer}`;
  if (key !== undefined) headers['X-Registration-Key'] = key;
  const response = await fetch(baseUrl + '/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  assert.equal(response.status, status, `${method} ${path}`);
  return response.json();
}

test('registration requires a key and valid input; password is not returned or stored in plaintext', async () => {
  await request('POST', '/register', 403, account);
  await request('POST', '/register', 403, account, undefined, 'wrong-key');
  await request('POST', '/register', 400, { ...account, password: 'short' }, undefined, registrationKey);
  const result = await request('POST', '/register', 201, account, undefined, registrationKey);
  assert.deepEqual(Object.keys(result), ['token']);
  assert.equal(verifyToken(result.token, secret).email, account.email);
  assert.equal(users[0].password, undefined);
  assert.notEqual(users[0].hash, account.password);
  assert.ok(await checkPassword(account.password, users[0].salt, users[0].hash));
  await request('POST', '/register', 409, account, undefined, registrationKey);
});

test('login rejects invalid credentials and issues a signed token for a valid user', async () => {
  await request('POST', '/login', 400, {});
  await request('POST', '/login', 401, { ...account, password: 'Wrong-password-7!' });
  await request('POST', '/login', 401, { ...account, email: 'missing@example.com' });
  const result = await request('POST', '/login', 200, { ...account, email: account.email.toUpperCase() });
  token = result.token;
  const claims = verifyToken(token, secret);
  assert.equal(claims.role, 'admin');
  assert.equal(claims.exp - claims.iat, 3600);
});

test('all write methods reject absent, malformed, modified and expired tokens', async () => {
  const expired = issueToken(users[0], secret, Math.floor(Date.now() / 1000) - 3601);
  const parts = token.split('.');
  const tampered = `${parts[0]}.${Buffer.from(JSON.stringify({ ...verifyToken(token, secret), sub: 'other' })).toString('base64url')}.${parts[2]}`;
  const foreign = issueToken(users[0], 'different-signing-secret-for-testing');
  for (const bad of [undefined, 'invalid', tampered, expired, foreign]) {
    await request('POST', '/trips', 401, sample, bad);
    await request('PUT', '/trips/GALE001', 401, sample, bad);
    await request('DELETE', '/trips/GALE001', 401, undefined, bad);
  }
  assert.equal(records.length, trips.length);
  assert.equal(records[0].name, trips[0].name);
  await request('GET', '/trips', 200);
  assert.equal((await fetch(baseUrl + '/travel')).status, 200);
});

test('authenticated admin can create, read, update and delete a trip', async () => {
  await request('POST', '/trips', 201, sample, token);
  assert.equal((await request('GET', '/trips/TEST007', 200)).name, sample.name);
  await request('PUT', '/trips/TEST007', 200, { ...sample, name: 'Updated Reef' }, token);
  assert.equal((await request('GET', '/trips/TEST007', 200)).name, 'Updated Reef');
  await request('DELETE', '/trips/TEST007', 200, undefined, token);
  await request('GET', '/trips/TEST007', 404);
});

test('password salts are unique even when passwords match', async () => {
  const a = await hashPassword(account.password);
  const b = await hashPassword(account.password);
  assert.notEqual(a.salt, b.salt);
  assert.notEqual(a.hash, b.hash);
  assert.ok(await checkPassword(account.password, a.salt, a.hash));
  assert.equal(await checkPassword('wrong password', a.salt, a.hash), false);
});
