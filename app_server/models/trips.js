const fs = require('fs');
const path = require('path');

const tripsFile = path.join(__dirname, '..', '..', 'data', 'trips.json');

// Read the trip list from JSON so the Travel page uses the current file data.
const listTrips = () => JSON.parse(fs.readFileSync(tripsFile, 'utf8'));

module.exports = { listTrips };
