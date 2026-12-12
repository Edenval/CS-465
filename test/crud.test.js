const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const createApp = require('../app');
const trips = require('../data/trips.json');
const { issueToken } = require('../app_api/security/tokens');
const secret = 'test-only-secret-not-for-deployment-123';
const token = issueToken({ _id: 'admin1', email: 'test@example.com', name: 'Test Admin' }, secret);
const records = trips.map(trip => ({ ...trip }));
let server;
let baseUrl;

const Trip = {
  find(filter) {
    const query = {
      sort() { return query; },
      async exec() { return records.filter(trip => !filter.code || trip.code === filter.code); }
    };
    return query;
  },
  async create(trip) {
    if (records.some(record => record.code === trip.code)) {
      throw Object.assign(new Error('Duplicate code'), { code: 11000 });
    }
    records.push({ ...trip });
    return trip;
  },
  findOneAndUpdate(filter, update) {
    return { async exec() {
      const trip = records.find(record => record.code === filter.code);
      return trip ? Object.assign(trip, update.$set) : null;
    } };
  },
  findOneAndDelete(filter) {
    return { async exec() {
      const index = records.findIndex(record => record.code === filter.code);
      return index === -1 ? null : records.splice(index, 1)[0];
    } };
  }
};

before(async () => {
  server = await new Promise(resolve => {
    const listening = createApp(Trip, { secret }).listen(0, '127.0.0.1', () => resolve(listening));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise(resolve => server.close(resolve)));

async function request(method, route, body, status) {
  const response = await fetch(baseUrl + route, {
    method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  assert.equal(response.status, status);
  assert.match(response.headers.get('content-type'), /application\/json/);
  return response.json();
}

const sample = { ...trips[0], code: 'TEST006', name: 'Harbor Reef', start: '2027-06-12' };

test('add, retrieve, update and delete a trip through the API', async () => {
  const created = await request('POST', '/api/trips', sample, 201);
  assert.equal(created.code, sample.code);
  assert.equal(created.start, '2027-06-12T00:00:00.000Z');
  assert.equal((await request('GET', '/api/trips/TEST006', undefined, 200)).name, sample.name);
  assert.ok((await request('GET', '/api/trips', undefined, 200)).some(trip => trip.code === sample.code));
  let html = await (await fetch(baseUrl + '/travel')).text();
  assert.ok(html.includes(sample.name));

  await request('POST', '/api/trips', sample, 409);
  const updated = await request('PUT', '/api/trips/test006', { ...sample, name: 'Harbor Reef Updated', perPerson: '$480' }, 200);
  assert.equal(updated.perPerson, '$480');
  assert.equal((await request('GET', '/api/trips/TEST006', undefined, 200)).name, 'Harbor Reef Updated');
  html = await (await fetch(baseUrl + '/travel')).text();
  assert.ok(html.includes('Harbor Reef Updated'));

  await request('DELETE', '/api/trips/TEST006', undefined, 200);
  await request('GET', '/api/trips/TEST006', undefined, 404);
  html = await (await fetch(baseUrl + '/travel')).text();
  assert.ok(!html.includes('Harbor Reef Updated'));
  await request('DELETE', '/api/trips/TEST006', undefined, 404);
});

test('reject incomplete or invalid trip requests', async () => {
  await request('POST', '/api/trips', {}, 400);
  await request('POST', '/api/trips', { ...sample, start: 'not a date' }, 400);
  await request('POST', '/api/trips', { ...sample, code: 'bad code' }, 400);
  await request('PUT', '/api/trips/GALE001', sample, 400);
  await request('PUT', '/api/trips/TEST006', sample, 404);
});
