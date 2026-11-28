const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const createApp = require('../app');

const tripsFile = path.join(__dirname, '..', 'data', 'trips.json');
const trips = JSON.parse(fs.readFileSync(tripsFile, 'utf8'));
let server;
let baseUrl;
let records = trips.map(trip => ({ ...trip }));
let queryError = false;
const queries = [];

// Supply test data through the same find() interface used by the API.
const Trip = {
  find(filter) {
    queries.push(filter);
    const query = {
      sort() { return query; },
      async exec() {
        if (queryError) throw new Error('Test database error');
        return records.filter(trip => !filter.code || trip.code === filter.code);
      }
    };
    return query;
  }
};
const app = createApp(Trip);

before(async () => {
  server = await new Promise((resolve) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve) => server.close(resolve)));

for (const [route, heading] of [
  ['/', 'Enjoy the Summer with Us!'],
  ['/travel', 'Travel'],
  ['/rooms', 'Rooms'],
  ['/meals', 'Meals'],
  ['/news', 'News'],
  ['/about', 'About'],
  ['/contact', 'Contact']
]) {
  test(`${route} renders an HBS page with shared navigation`, async () => {
    const response = await fetch(baseUrl + route);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /<html lang="en">/);
    assert.match(html, /id="header"/);
    assert.match(html, /id="footer"/);
    assert.match(html, /href="\/travel"/);
    assert.ok(html.includes(heading));
    assert.match(html, /\/images\/logo\.png/);
  });
}

test('the Travel page renders each trip returned by the API', async () => {
  const response = await fetch(baseUrl + '/travel');
  assert.equal(response.status, 200);
  const html = await response.text();

  // The destination names, descriptions, and images should come from the API JSON.
  for (const trip of trips) {
    assert.ok(html.includes(trip.name), `missing destination: ${trip.name}`);
    assert.ok(html.includes(trip.description), `missing description: ${trip.name}`);
    assert.ok(html.includes(trip.description2), `missing second paragraph: ${trip.name}`);
    assert.ok(html.includes(trip.image), `missing image: ${trip.name}`);
    assert.ok(trip.description.includes(trip.name), `description should name ${trip.name}`);
  }

  assert.equal((html.match(/<li>\s*<a href="\/travel"><img src="\/images\/reef/g) || []).length, trips.length);
});

test('changes in the API data appear on the Travel page', async () => {
  const original = records[0].description;
  const updated = 'Gale Reef updated through the trip model.';
  try {
    records[0].description = updated;
    const response = await fetch(baseUrl + '/travel');
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(updated));
    assert.ok(!html.includes(original));
  } finally {
    // Put the original description back after the test.
    records[0].description = original;
  }
});

test('Travel template uses the trip loop and reusable partial', () => {
  const template = fs.readFileSync(path.join(__dirname, '..', 'app_server', 'views', 'travel.hbs'), 'utf8');
  assert.ok(template.includes('{{#each trips}}'));
  assert.ok(template.includes('{{> trip}}'));
  assert.ok(template.includes('{{/each}}'));
  assert.doesNotMatch(template, /reef[123]\.jpg/);
});

test('the supplied image and stylesheet files are accessible', async () => {
  for (const file of ['/css/style.css', '/images/bg-pattern.jpg', '/images/reef1.jpg', '/images/reef2.jpg', '/images/reef3.jpg', '/images/logo.png']) {
    const response = await fetch(baseUrl + file);
    assert.equal(response.status, 200, file);
  }
});

test('legacy .html URLs redirect to the controller route', async () => {
  const response = await fetch(baseUrl + '/travel.html', { redirect: 'manual' });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('location'), '/travel');
});

test('missing pages return 404', async () => {
  const response = await fetch(baseUrl + '/does-not-exist');
  assert.equal(response.status, 404);
  assert.match(await response.text(), /Page Not Found/);
});

async function getJson(route, status) {
  const response = await fetch(baseUrl + route);
  assert.equal(response.status, status);
  assert.match(response.headers.get('content-type'), /application\/json/);
  return response.json();
}

test('GET /api/trips returns the collection as JSON', async () => {
  queries.length = 0;
  assert.deepEqual(await getJson('/api/trips', 200), trips);
  assert.deepEqual(queries, [{}]);
});

for (const trip of trips) {
  test(`GET /api/trips/${trip.code} returns the selected trip`, async () => {
    queries.length = 0;
    assert.deepEqual(await getJson('/api/trips/' + trip.code, 200), trip);
    assert.deepEqual(queries, [{ code: trip.code }]);
  });
}

test('trip codes are case insensitive', async () => {
  assert.deepEqual(await getJson('/api/trips/gale001', 200), trips[0]);
});

test('missing trips return JSON and HTTP 404', async () => {
  assert.deepEqual(await getJson('/api/trips/UNKNOWN', 404), { message: 'Trip not found.' });
});

test('unknown API paths return JSON and HTTP 404', async () => {
  assert.deepEqual(await getJson('/api/unknown', 404), { message: 'API route not found.' });
});

test('invalid URL encoding returns JSON and HTTP 400', async () => {
  assert.deepEqual(await getJson('/api/trips/%ZZ', 400), { message: 'Invalid request.' });
});

test('an empty collection returns an empty JSON array', async () => {
  const original = records;
  try {
    records = [];
    assert.deepEqual(await getJson('/api/trips', 200), []);
    const response = await fetch(baseUrl + '/travel');
    assert.equal(response.status, 200);
    assert.match(await response.text(), /There are no trips available right now/);
  } finally {
    records = original;
  }
});

test('failed model queries return HTTP 500 with a JSON message', async () => {
  queryError = true;
  try {
    assert.deepEqual(await getJson('/api/trips', 500), { message: 'Unable to retrieve trips.' });
    assert.deepEqual(await getJson('/api/trips/GALE001', 500), { message: 'Unable to retrieve the trip.' });
  } finally {
    queryError = false;
  }
});
