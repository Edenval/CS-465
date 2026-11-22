const fs = require('fs');
const path = require('path');
const { connect, close } = require('./db');
const Trip = require('./travlr');

const tripsFile = path.join(__dirname, '..', '..', 'data', 'trips.json');

const seed = async () => {
  const trips = JSON.parse(fs.readFileSync(tripsFile, 'utf8'));
  if (!Array.isArray(trips) || trips.length < 3) {
    throw new Error('trips.json needs at least three trips.');
  }

  // Check the required fields before replacing the existing sample records.
  for (const trip of trips) {
    await new Trip(trip).validate();
  }

  await connect();
  // Seeding starts fresh each time, as described in the Module Four guide.
  await Trip.deleteMany({});
  await Trip.insertMany(trips);
  const saved = await Trip.find({}).lean();
  console.log(`Added ${saved.length} trips to the travlr.trips collection.`);
  console.log(JSON.stringify(saved, null, 2));
};

seed()
  .catch((error) => {
    console.error('Database seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(close);
