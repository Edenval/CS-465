const { connect, close } = require('./db');
const Trip = require('./travlr');
const tripsInFile = require('../../data/trips.json');

const checkDatabase = async () => {
  await connect();
  const trips = await Trip.find({}).lean();
  console.log(JSON.stringify(trips, null, 2));

  if (trips.length !== tripsInFile.length) {
    throw new Error(`Expected ${tripsInFile.length} trips, but found ${trips.length}.`);
  }
  for (const expected of tripsInFile) {
    if (!trips.some((trip) => trip.code === expected.code && trip.name === expected.name)) {
      throw new Error(`Could not find ${expected.name} in MongoDB.`);
    }
  }
  console.log('All sample trips were found in MongoDB.');
};

checkDatabase()
  .catch((error) => {
    console.error('Database check failed:', error.message);
    process.exitCode = 1;
  })
  .finally(close);
