const { connect, disconnect } = require('../app_api/models/db');
const Trip = require('../app_api/models/travlr');
const trips = require('../data/trips.json');

async function seed() {
  try {
    await connect();
    await Trip.init();

    // Read the trip list from JSON to populate the database.
    for (const trip of trips) {
      await Trip.updateOne({ code: trip.code }, { $set: trip }, {
        upsert: true,
        runValidators: true
      });
    }
    console.log(`Imported ${trips.length} trips.`);
  } catch (error) {
    console.error('Could not import trips:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnect();
  }
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
