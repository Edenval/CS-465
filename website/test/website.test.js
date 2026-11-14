const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const app = require('../app');

const tripsFile = path.join(__dirname, '..', 'data', 'trips.json');
const trips = JSON.parse(fs.readFileSync(tripsFile, 'utf8'));
let server;
let baseUrl;

before(async () => {
  server = await new Promise((resolve) => {
    const listening = app.listen(0, () => resolve(listening));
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

test('the Travel page renders each trip from trips.json', async () => {
  const response = await fetch(baseUrl + '/travel');
  assert.equal(response.status, 200);
  const html = await response.text();

  // The destination names, descriptions, and images should come from JSON.
  for (const trip of trips) {
    assert.ok(html.includes(trip.name), `missing destination: ${trip.name}`);
    assert.ok(html.includes(trip.description), `missing description: ${trip.name}`);
    assert.ok(html.includes(trip.description2), `missing second paragraph: ${trip.name}`);
    assert.ok(html.includes(trip.image), `missing image: ${trip.name}`);
    assert.ok(trip.description.includes(trip.name), `description should name ${trip.name}`);
  }

  assert.equal((html.match(/<li>\s*<a href="\/travel"><img src="\/images\/reef/g) || []).length, trips.length);
});

test('changes in trips.json appear on the Travel page', async () => {
  const original = fs.readFileSync(tripsFile, 'utf8');

  try {
    const updatedTrips = JSON.parse(original);
    updatedTrips[0].description = 'Gale Reef updated directly from the JSON file.';
    fs.writeFileSync(tripsFile, JSON.stringify(updatedTrips, null, 2), 'utf8');

    const response = await fetch(baseUrl + '/travel');
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes(updatedTrips[0].description));
    assert.ok(!html.includes(trips[0].description));
  } finally {
    // Put the original JSON back after the test.
    fs.writeFileSync(tripsFile, original, 'utf8');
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
